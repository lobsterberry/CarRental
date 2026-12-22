module.exports = [
"[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)", ((__turbopack_context__, module, exports) => {
"use strict";

module.exports = __turbopack_context__.r("[project]/node_modules/next/dist/server/route-modules/app-page/module.compiled.js [app-ssr] (ecmascript)").vendored['react-ssr'].ReactJsxDevRuntime;
}),
"[project]/src/components/site/layout/site-account.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "SiteAccountProvider",
    ()=>SiteAccountProvider,
    "useSiteAccount",
    ()=>useSiteAccount
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$account$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/account.ts [app-ssr] (ecmascript)");
"use client";
;
;
;
const SiteAccountContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["createContext"])(null);
function SiteAccountProvider({ children }) {
    const [member, setMember] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [sessionLoading, setSessionLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(true);
    const [accountError, setAccountError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const [loggingOut, setLoggingOut] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const requestVersion = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(0);
    const updateMember = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((value)=>{
        requestVersion.current += 1;
        setMember(value);
        setAccountError("");
        setSessionLoading(false);
    }, []);
    const refreshAccount = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(()=>{
        const version = ++requestVersion.current;
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$account$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["currentMember"])().then((value)=>{
            if (version === requestVersion.current) updateMember(value);
        }).catch(()=>{
            if (version === requestVersion.current) {
                setAccountError("ตรวจสอบบัญชีไม่สำเร็จ กรุณาลองอีกครั้ง");
                setSessionLoading(false);
            }
        });
    }, [
        updateMember
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        void refreshAccount();
        window.addEventListener("focus", refreshAccount);
        return ()=>{
            requestVersion.current += 1;
            window.removeEventListener("focus", refreshAccount);
        };
    }, [
        refreshAccount
    ]);
    async function logout() {
        setLoggingOut(true);
        setAccountError("");
        try {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$account$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["signOut"])();
            updateMember(null);
        } catch (cause) {
            setAccountError(cause.message);
        } finally{
            setLoggingOut(false);
        }
    }
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(SiteAccountContext.Provider, {
        value: {
            member,
            updateMember,
            sessionLoading,
            accountError,
            refreshAccount,
            loggingOut,
            logout
        },
        children: children
    }, void 0, false, {
        fileName: "[project]/src/components/site/layout/site-account.tsx",
        lineNumber: 77,
        columnNumber: 5
    }, this);
}
function useSiteAccount() {
    const account = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useContext"])(SiteAccountContext);
    if (!account) throw new Error("SiteAccountProvider is missing");
    return account;
}
}),
"[project]/src/lib/account.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "ApiError",
    ()=>ApiError,
    "api",
    ()=>api,
    "currentMember",
    ()=>currentMember,
    "signIn",
    ()=>signIn,
    "signOut",
    ()=>signOut
]);
class ApiError extends Error {
    status;
    constructor(message, status){
        super(message);
        this.status = status;
    }
}
async function api(path, body) {
    let response;
    try {
        response = await fetch(path, {
            method: body === undefined ? "GET" : "POST",
            credentials: "same-origin",
            cache: "no-store",
            headers: body === undefined ? {} : {
                "Content-Type": "application/json"
            },
            body: body === undefined ? undefined : JSON.stringify(body)
        });
    } catch  {
        throw new ApiError("เชื่อมต่อระบบไม่สำเร็จ กรุณาตรวจสอบอินเทอร์เน็ตแล้วลองอีกครั้ง", 0);
    }
    const data = await response.json().catch(()=>null);
    if (!response.ok || data?.success === false) {
        const messages = {
            400: "ข้อมูลไม่ถูกต้อง กรุณาตรวจสอบแบบฟอร์ม",
            401: "กรุณาเข้าสู่ระบบอีกครั้ง แล้วกดยืนยันจอง",
            403: "ไม่สามารถทำรายการนี้ได้ กรุณาเข้าสู่ระบบอีกครั้ง",
            409: path.includes("register") ? "อีเมลนี้มีบัญชีแล้ว กรุณาเข้าสู่ระบบ" : "ข้อมูลซ้ำ หรือรถไม่ว่างในช่วงเวลาที่เลือก กรุณาตรวจสอบอีกครั้ง",
            429: "ทำรายการบ่อยเกินไป กรุณารอสักครู่แล้วลองอีกครั้ง",
            502: "ไม่สามารถเชื่อมต่อระบบได้ กรุณาลองอีกครั้ง"
        };
        const specificMessages = {
            "No car is available for these dates and locations": "รถรุ่นนี้เต็มในช่วงเวลาและสาขาที่เลือก กรุณาเปลี่ยนวันเวลาหรือค้นหาใหม่",
            "This model cannot be returned at the selected location": "รถรุ่นนี้ยังไม่รองรับการคืนที่สาขาที่เลือก กรุณาเปลี่ยนสาขาคืนรถ",
            CAR_CHANGED: "ข้อมูลรถมีการเปลี่ยนแปลง กรุณาค้นหาใหม่",
            PRICE_CHANGED: "ราคาเปลี่ยนแปลงแล้ว กรุณาตรวจสอบราคาใหม่ก่อนยืนยันอีกครั้ง",
            "A record with these details already exists": "อีเมลนี้มีบัญชีแล้ว กรุณาเข้าสู่ระบบ",
            "Car is already booked for these dates": "รถคันนี้ถูกจองในช่วงเวลาที่เลือกแล้ว กรุณาเปลี่ยนวันเวลาหรือเลือกรถคันอื่น",
            "Car is unavailable": "รถคันนี้ไม่เปิดให้จองแล้ว กรุณาเลือกรถคันอื่น",
            "Car details changed; please refresh and try again": "ข้อมูลหรือสถานะรถมีการเปลี่ยนแปลง กรุณาโหลดข้อมูลใหม่แล้วลองอีกครั้ง",
            "Pickup must be in the future": "กรุณาเลือกวันและเวลารับรถในอนาคต"
        };
        const message = specificMessages[data?.message] || messages[response.status] || "ทำรายการไม่สำเร็จ กรุณาลองอีกครั้ง";
        throw new ApiError(message, response.status);
    }
    return data;
}
async function currentMember() {
    const session = await api("/api/auth/session");
    return session?.user ?? null;
}
async function authAction(action, credentials = {}) {
    const { csrfToken } = await api("/api/auth/csrf");
    const result = await api(`/api/auth/${action}`, {
        ...credentials,
        csrfToken
    });
    const error = new URL(result.url, window.location.origin).searchParams.get("error");
    if (error) throw new ApiError(error === "CredentialsSignin" ? "อีเมลหรือรหัสผ่านไม่ถูกต้อง" : "ยืนยันการเข้าสู่ระบบไม่สำเร็จ กรุณาลองอีกครั้ง", 401);
}
async function signIn(email, password, scope) {
    await authAction("login", {
        email,
        password,
        ...scope ? {
            scope
        } : {}
    });
    const member = await currentMember();
    if (!member) throw new ApiError("เข้าสู่ระบบไม่สำเร็จ กรุณาลองอีกครั้ง", 401);
    return member;
}
async function signOut() {
    await authAction("logout");
}
}),
];

//# sourceMappingURL=_1azq1drtajlom._.js.map