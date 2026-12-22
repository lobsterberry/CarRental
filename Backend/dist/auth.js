import "dotenv/config";
import { createHmac, timingSafeEqual } from "node:crypto";
import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { z } from "zod";
import { emailSchema, passwordSchema, registrationData, registrationSchema } from "./lib/registration.js";
import { changePassword, createUser, publicUser, publicUserById, userByEmail, userPassword, userSession } from "./lib/users.js";
import { hashPassword, verifyPassword } from "./utils/password.js";
export const SESSION_COOKIE = "funch_session";
const SESSION_TTL_MS = 24 * 60 * 60 * 1000;
const credentialsSchema = z.object({
    email: emailSchema,
    password: z.string().min(1).max(128),
    scope: z.enum(["admin"]).optional(),
});
const changePasswordSchema = z
    .object({
    currentPassword: z.string().min(1).max(128),
    newPassword: passwordSchema,
})
    .strict()
    .refine((data) => data.currentPassword !== data.newPassword, {
    message: "New password must differ from current password",
    path: ["newPassword"],
});
// Equalize the expensive password check for missing, inactive and valid users.
const dummyPassword = hashPassword("unused-password");
function authSecret() {
    const secret = process.env.AUTH_SECRET;
    if (!secret || secret.length < 32) {
        throw new Error("Set AUTH_SECRET to a random value of at least 32 characters before starting the backend.");
    }
    return secret;
}
function cookieOptions() {
    const authUrl = new URL(process.env.AUTH_URL || "http://localhost:5000");
    return {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: authUrl.protocol === "https:",
    };
}
function signToken(payload, secret) {
    const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
    const sig = createHmac("sha256", secret).update(body).digest("base64url");
    return `${body}.${sig}`;
}
function verifyToken(token, secret) {
    const dot = token.indexOf(".");
    if (dot <= 0)
        return null;
    const body = token.slice(0, dot);
    const sig = token.slice(dot + 1);
    const expected = createHmac("sha256", secret).update(body).digest("base64url");
    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expected);
    if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf))
        return null;
    try {
        const parsed = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
        if (!parsed.sub || typeof parsed.sessionVersion !== "number" || parsed.exp <= Date.now()) {
            return null;
        }
        return parsed;
    }
    catch {
        return null;
    }
}
function readCookie(req, name) {
    const header = req.headers.cookie;
    if (!header)
        return null;
    for (const part of header.split(";")) {
        const eq = part.indexOf("=");
        if (eq === -1)
            continue;
        if (part.slice(0, eq).trim() === name) {
            return decodeURIComponent(part.slice(eq + 1).trim());
        }
    }
    return null;
}
export const loadSession = async (req, res, next) => {
    try {
        res.locals.session = null;
        const raw = readCookie(req, SESSION_COOKIE);
        if (!raw) {
            next();
            return;
        }
        const payload = verifyToken(raw, authSecret());
        if (!payload) {
            next();
            return;
        }
        const current = await userSession(payload.sub);
        if (current?.isActive && current.sessionVersion === payload.sessionVersion) {
            res.locals.session = {
                user: {
                    id: payload.sub,
                    email: current.email,
                    name: current.name,
                    role: current.role,
                },
            };
        }
        next();
    }
    catch (error) {
        next(error);
    }
};
export const requireAuth = (_req, res, next) => {
    if (!res.locals.session?.user?.id) {
        res.status(401).json({ success: false, message: "Authentication required" });
        return;
    }
    next();
};
export const requireAdmin = (req, res, next) => {
    requireAuth(req, res, () => {
        if (res.locals.session.user.role !== "ADMIN") {
            res.status(403).json({ success: false, message: "Admin access required" });
            return;
        }
        next();
    });
};
// Requiring JSON also prevents cross-site HTML form submissions on custom routes.
export const requireJson = (req, res, next) => {
    if (!req.is("application/json")) {
        res.status(415).json({ success: false, message: "Content-Type must be application/json" });
        return;
    }
    next();
};
export function createAuthRoutes() {
    const secret = authSecret();
    const router = Router();
    const sensitiveLimiter = rateLimit({
        windowMs: 15 * 60 * 1000,
        limit: 30,
        standardHeaders: "draft-7",
        legacyHeaders: false,
        message: { success: false, message: "Too many attempts. Please try again later." },
    });
    router.use((_req, res, next) => {
        res.set("Cache-Control", "no-store");
        next();
    });
    router.use(["/register", "/login", "/change-password"], sensitiveLimiter);
    router.post("/register", requireJson, async (req, res, next) => {
        const parsed = registrationSchema.safeParse(req.body);
        if (!parsed.success) {
            res.status(400).json({
                success: false,
                message: "Invalid registration data",
                errors: parsed.error.flatten(),
            });
            return;
        }
        try {
            const user = await createUser(await registrationData(parsed.data));
            res.status(201).json({ success: true, data: publicUser(user) });
        }
        catch (error) {
            next(error);
        }
    });
    router.post("/login", requireJson, async (req, res, next) => {
        const parsed = credentialsSchema.safeParse(req.body);
        if (!parsed.success) {
            res.status(401).json({ success: false, message: "Invalid email or password" });
            return;
        }
        try {
            const user = await userByEmail(parsed.data.email);
            const valid = await verifyPassword(parsed.data.password, user?.password ?? (await dummyPassword));
            if (!user ||
                !user.isActive ||
                !valid ||
                (parsed.data.scope === "admin" && user.role !== "ADMIN")) {
                res.status(401).json({ success: false, message: "Invalid email or password" });
                return;
            }
            const token = signToken({ sub: user.id, sessionVersion: user.sessionVersion, exp: Date.now() + SESSION_TTL_MS }, secret);
            res.cookie(SESSION_COOKIE, token, { ...cookieOptions(), maxAge: SESSION_TTL_MS });
            res.json({ success: true, user: publicUser(user) });
        }
        catch (error) {
            next(error);
        }
    });
    router.post("/logout", (_req, res) => {
        res.clearCookie(SESSION_COOKIE, cookieOptions());
        res.json({ success: true });
    });
    router.get("/session", loadSession, (_req, res) => {
        res.json({ user: res.locals.session?.user ?? null });
    });
    router.get("/me", loadSession, requireAuth, async (_req, res, next) => {
        try {
            const user = await publicUserById(res.locals.session.user.id);
            res.json({ success: true, data: user });
        }
        catch (error) {
            next(error);
        }
    });
    router.post("/change-password", requireJson, loadSession, requireAuth, async (req, res, next) => {
        const parsed = changePasswordSchema.safeParse(req.body);
        if (!parsed.success) {
            res.status(400).json({
                success: false,
                message: "Invalid password data",
                errors: parsed.error.flatten(),
            });
            return;
        }
        try {
            const user = await userPassword(res.locals.session.user.id);
            if (!user?.isActive || !(await verifyPassword(parsed.data.currentPassword, user.password))) {
                res.status(400).json({ success: false, message: "Current password is incorrect" });
                return;
            }
            const changed = await changePassword(user, await hashPassword(parsed.data.newPassword));
            if (!changed) {
                res.status(409).json({
                    success: false,
                    message: "Password changed concurrently. Please sign in again.",
                });
                return;
            }
            res.clearCookie(SESSION_COOKIE, cookieOptions());
            res.json({
                success: true,
                message: "Password changed. Please sign in again on all devices.",
            });
        }
        catch (error) {
            next(error);
        }
    });
    return router;
}
