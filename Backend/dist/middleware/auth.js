import { getSession } from "@auth/express";
export function loadSession(config) {
    return async (req, res, next) => {
        try {
            res.locals.session = await getSession(req, config);
            next();
        }
        catch (error) {
            next(error);
        }
    };
}
export const requireAuth = (_req, res, next) => {
    if (!res.locals.session?.user?.id) {
        res
            .status(401)
            .json({ success: false, message: "Authentication required" });
        return;
    }
    next();
};
export const requireAdmin = (req, res, next) => {
    requireAuth(req, res, () => {
        if (res.locals.session.user.role !== "ADMIN") {
            res
                .status(403)
                .json({ success: false, message: "Admin access required" });
            return;
        }
        next();
    });
};
// Requiring JSON also prevents cross-site HTML form submissions on custom routes.
export const requireJson = (req, res, next) => {
    if (!req.is("application/json")) {
        res
            .status(415)
            .json({
            success: false,
            message: "Content-Type must be application/json",
        });
        return;
    }
    next();
};
