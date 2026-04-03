import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { getUser, clearTokens, clearUser } from "@/lib/auth";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { profilApi } from "@/lib/mcp-client";
const NAV_ITEMS = [
    { to: "/dashboard", label: "Ringkasan", icon: "⊞" },
    { to: "/dashboard/penduduk", label: "Penduduk", icon: "👥" },
    { to: "/dashboard/surat", label: "Layanan", icon: "📄" },
    { to: "/dashboard/informasi", label: "Informasi", icon: "📰" },
    { to: "/dashboard/stats", label: "Statistik", icon: "📊" },
    { to: "/dashboard/admin", label: "Petugas", icon: "⚙️" },
    { to: "/dashboard/profil", label: "Profil", icon: "🏘" },
];
export function DashboardLayout() {
    const navigate = useNavigate();
    const user = getUser();
    const [villageName, setVillageName] = useState("MITRA DESA");
    const isBypass = user?.id === "dev-bypass-id";
    useEffect(() => {
        if (user?.tenantId) {
            const resolveProfile = async () => {
                if (isBypass) {
                    const res = (await profilApi.getTenantByDomain(window.location.hostname === "localhost"
                        ? "serunimumbul"
                        : window.location.hostname));
                    if (res.success && res.data) {
                        const detail = (await profilApi.get(res.data.id));
                        if (detail.success && detail.data?.name)
                            setVillageName(detail.data.name);
                    }
                }
                else {
                    const res = (await profilApi.get(user.tenantId));
                    if (res.success && res.data?.name)
                        setVillageName(res.data.name);
                }
            };
            resolveProfile();
        }
    }, [user?.tenantId, isBypass]);
    function handleLogout() {
        clearTokens();
        clearUser();
        navigate("/", { replace: true });
    }
    return (_jsxs("div", { className: "dashboard-light flex h-screen bg-bg text-white font-space", children: [_jsxs("aside", { className: "w-[280px] bg-card border-r border-border flex flex-col shrink-0 relative overflow-hidden", children: [_jsx("div", { className: "absolute inset-0 bg-grid-pattern opacity-5 pointer-events-none" }), _jsxs("div", { className: "h-24 flex items-center px-10 border-b border-border relative z-10", children: [_jsx("span", { className: "font-oswald text-4xl tracking-tighter text-white truncate uppercase", children: villageName.includes("MITRA") ? (_jsxs(_Fragment, { children: ["MITRA", _jsx("span", { className: "text-primary", children: "DESA" })] })) : (_jsxs(_Fragment, { children: [villageName.split(" ")[0], _jsx("span", { className: "text-primary uppercase", children: villageName.split(" ").slice(1).join(" ") })] })) }), isBypass && (_jsx("div", { className: "absolute right-[-40px] top-6 rotate-45 bg-primary text-bg text-[8px] font-black px-10 py-1 tracking-widest shadow-2xl z-50", children: "BYPASS" }))] }), _jsx("nav", { className: "flex-1 p-6 space-y-1 relative z-10", "aria-label": "Navigasi Utama", children: NAV_ITEMS.map((item) => (_jsxs(NavLink, { to: item.to, end: item.to === "/dashboard", className: ({ isActive }) => `flex items-center gap-4 px-5 py-4 rounded-none transition-all duration-300 group relative border-l-2 ${isActive
                                ? "bg-white/5 border-primary text-white"
                                : "border-transparent text-white/40 hover:text-white hover:bg-white/[0.02]"}`, children: [_jsx("span", { className: "text-lg opacity-60 group-hover:opacity-100 transition-opacity", children: item.icon }), _jsx("span", { className: "font-space text-lg tracking-widest uppercase", children: item.label }), _jsx(motion.div, { layoutId: "activeGlow", className: "absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent opacity-0 group-hover:opacity-100" })] }, item.to))) }), _jsx("div", { className: "p-8 border-t border-border relative z-10", children: _jsxs("div", { className: "p-6 bg-white/[0.03] rounded-none border border-border space-y-4", children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsx("div", { className: "w-10 h-10 rounded-none bg-primary flex items-center justify-center text-sm font-space text-bg font-bold", children: user?.nik?.slice(-2) || "AD" }), _jsxs("div", { className: "overflow-hidden", children: [_jsx("p", { className: "text-[10px] font-space tracking-widest truncate uppercase opacity-60", children: user?.role || "ADMIN_PETUGAS" }), _jsx("p", { className: "font-space text-[12px] text-primary truncate font-bold", children: user?.nik || "5203..." })] })] }), _jsx("button", { onClick: () => navigate("/"), className: "w-full py-3 mb-2 bg-primary/10 hover:bg-primary/20 text-primary font-space text-[10px] tracking-[0.2em] transition-all border border-primary/20 rounded-none text-center", children: "BERANDA" }), _jsx("button", { onClick: handleLogout, className: "w-full py-3 bg-white/5 hover:bg-red-500/10 text-white/60 hover:text-red-500 font-space text-[10px] tracking-[0.2em] transition-all border border-border rounded-none", children: "KELUAR" })] }) })] }), _jsxs("div", { className: "flex flex-1 flex-col overflow-hidden relative", children: [_jsx("div", { className: "absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-primary/5 blur-[120px] rounded-none pointer-events-none" }), _jsxs("header", { className: "h-20 bg-card/50 backdrop-blur-3xl border-b border-border flex items-center justify-between px-12 shrink-0 relative z-20", children: [_jsxs("div", { className: "flex items-center gap-4", children: [_jsx("div", { className: "w-2 h-2 rounded-none bg-primary animate-pulse" }), _jsxs("h1", { className: "text-[10px] font-space tracking-[0.3em] text-white/60 uppercase", children: ["Antarmuka Manajemen Sistem ", _jsx("span", { className: "opacity-20", children: "//" }), " ", "v9.0-BaleData"] })] }), _jsxs("div", { className: "flex items-center gap-6", children: [_jsx(NavLink, { to: "/", target: "_blank", className: "hidden md:flex items-center gap-2 text-white/40 hover:text-primary transition-all", children: _jsx("span", { className: "text-[10px] font-space tracking-widest uppercase font-bold", children: "Portal Publik \u27B9" }) }), _jsx("div", { className: "w-[1px] h-4 bg-border hidden md:block" }), _jsxs("div", { className: "text-right hidden md:block", children: [_jsx("p", { className: "text-[9px] font-space text-primary uppercase tracking-tighter", children: "Sesi Aktif" }), _jsx("p", { className: "text-xs font-space tracking-wider uppercase", children: user?.email || "CONNECTED" })] }), _jsx("div", { className: "w-[1px] h-8 bg-border" }), _jsx("button", { className: "flex items-center gap-2 text-white/40 hover:text-white transition-all scale-90", children: _jsx("span", { className: "text-[10px] font-space tracking-wide uppercase", children: "Bantuan?" }) })] })] }), _jsx("main", { className: "flex-1 overflow-y-auto p-12 bg-bg relative z-10 scrollbar-hide", children: _jsx(Outlet, {}) })] })] }));
}
