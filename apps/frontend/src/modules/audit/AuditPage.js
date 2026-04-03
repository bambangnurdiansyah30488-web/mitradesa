import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Table, Drawer, Badge, Button } from "@/components/ui/index";
import { auditApi } from "@/lib/mcp-client";
import { getUser } from "@/lib/auth";
export function AuditPage() {
    const user = getUser();
    const [logs, setLogs] = useState([]);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [selected, setSelected] = useState(null);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const limit = 20;
    const canAccess = user?.role === "SUPER_ADMIN";
    const fetchLogs = async () => {
        if (!user || !canAccess)
            return;
        setLoading(true);
        const res = await auditApi.list(user.tenantId, user.role, { page, limit });
        if (res.success) {
            setLogs(res.data.data ?? []);
            setTotal(res.data.total ?? 0);
        }
        setLoading(false);
    };
    useEffect(() => {
        fetchLogs();
    }, [page]);
    const columns = [
        {
            key: "createdAt",
            header: "WAKTU KEJADIAN",
            render: (r) => (_jsx("span", { className: "font-['Space_Mono'] text-[10px] text-muted font-bold tracking-[0.1em] uppercase", children: new Date(r.createdAt).toLocaleString("id-ID", {
                    dateStyle: "short",
                    timeStyle: "short",
                }).replace(/\//g, ".") })),
        },
        {
            key: "action",
            header: "PROTOKOL AKSI",
            render: (r) => (_jsx("span", { className: "font-['Space_Mono'] text-sm tracking-widest text-primary uppercase font-bold", children: r.action })),
        },
        {
            key: "entityType",
            header: "ENTITAS SASARAN",
            render: (r) => (_jsx(Badge, { label: `:: ${r.entityType}`, variant: "elite" })),
        },
        {
            key: "userId",
            header: "ID OPERATOR",
            render: (r) => (_jsxs("span", { className: "font-['Space_Mono'] text-[10px] text-muted tracking-[0.2em] uppercase", children: [":: ", r.userId?.slice(-8) || "SYSTEM_CORE"] })),
        },
    ];
    if (!canAccess) {
        return (_jsxs("div", { className: "flex flex-col items-center justify-center h-[70vh] space-y-6 border border-red-500/20 bg-red-500/[0.02] rounded-none p-10 relative overflow-hidden", children: [_jsx("div", { className: "absolute inset-0 bg-red-500/5 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-red-500/20 via-transparent to-transparent opacity-50 blur-xl pointer-events-none" }), _jsx("div", { className: "absolute inset-0 bg-scanline opacity-10 pointer-events-none" }), _jsx("span", { className: "text-6xl animate-pulse", children: "\uD83D\uDED1" }), _jsxs("div", { className: "text-center space-y-2 relative z-10", children: [_jsx("p", { className: "font-['Oswald'] text-red-500 text-3xl md:text-5xl tracking-tighter uppercase font-black", children: "ACCESS DENIED" }), _jsx("p", { className: "font-['Space_Mono'] text-red-500/60 text-xs md:text-sm tracking-[0.3em] font-black uppercase", children: ":: INSUFFICIENT_AUTHORIZATION_LEVEL" })] }), _jsx("div", { className: "w-16 h-1 bg-red-500/20 relative overflow-hidden mt-4", children: _jsx(motion.div, { initial: { x: "-100%" }, animate: { x: "100%" }, transition: { duration: 1.5, repeat: Infinity, ease: "linear" }, className: "absolute inset-0 bg-red-500" }) }), _jsxs("p", { className: "text-muted/60 text-[10px] font-['Space_Mono'] tracking-widest mt-8 uppercase text-center", children: [":: SECURITY_PROTOCOLS_RESTRICT_ACCESS", _jsx("br", {}), ":: SUPER_ADMIN_TIER_ONLY"] })] }));
    }
    const totalPages = Math.ceil(total / limit);
    return (_jsxs(motion.div, { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.3, ease: "easeOut" }, className: "space-y-10", children: [_jsxs("div", { className: "flex flex-col md:flex-row items-end justify-between gap-6 border-b border-border pb-10 relative", children: [_jsx("div", { className: "absolute inset-0 bg-grid-pattern opacity-5 pointer-events-none" }), _jsxs("div", { className: "space-y-4 relative z-10", children: [_jsxs("div", { className: "flex items-center gap-4", children: [_jsxs("div", { className: "flex items-center gap-2 px-3 py-1 bg-primary/10 border border-primary/20", children: [_jsx("div", { className: "w-2 h-2 rounded-none bg-primary animate-pulse" }), _jsx("span", { className: "text-[10px] font-['Space_Mono'] tracking-[0.2em] text-primary font-black uppercase", children: "PEMANTAUAN AKTIF" })] }), _jsx("div", { className: "w-[1px] h-4 bg-border" }), _jsx("span", { className: "text-[10px] font-['Space_Mono'] tracking-[0.3em] text-muted font-bold uppercase", children: ":: LEVEL_SUPER_ADMIN" })] }), _jsxs("h2", { className: "text-5xl md:text-7xl font-['Oswald'] tracking-tighter uppercase font-black text-white leading-none", children: ["SECURITY ", _jsx("span", { className: "text-primary pr-2 italic", children: "LOGS." })] })] }), _jsx("div", { className: "flex items-center gap-4 relative z-10", children: _jsxs("div", { className: "font-['Space_Mono'] text-[10px] text-muted tracking-widest text-right uppercase", children: [":: TOTAL_REKAMAN_TERINDEKS", _jsx("br", {}), _jsx("span", { className: "text-white font-['Oswald'] text-2xl tracking-normal", children: total })] }) })] }), _jsx("div", { className: "bg-card border border-border", children: _jsx(Table, { variant: "elite", columns: columns, data: logs, loading: loading, onRowClick: (row) => {
                        setSelected(row);
                        setDrawerOpen(true);
                    } }) }), totalPages > 1 && (_jsxs("div", { className: "flex flex-col md:flex-row items-center justify-between mt-10 gap-6 border-t border-border pt-6", children: [_jsxs("div", { className: "font-['Space_Mono'] text-[10px] tracking-[0.2em] text-muted uppercase font-bold", children: ["[ HALAMAN ", _jsx("span", { className: "text-primary font-black", children: page }), " DARI ", totalPages, " ]"] }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx(Button, { variant: "elite", className: "!px-6 !py-2 !text-xs", onClick: () => setPage((p) => Math.max(1, p - 1)), disabled: page === 1, children: "[ SHIFT_PREV ]" }), _jsx("div", { className: "w-1 h-1 bg-border" }), _jsx(Button, { variant: "elite", className: "!px-6 !py-2 !text-xs", onClick: () => setPage((p) => Math.min(totalPages, p + 1)), disabled: page === totalPages, children: "[ SHIFT_NEXT ]" })] })] })), _jsx(Drawer, { variant: "elite", open: drawerOpen, onClose: () => setDrawerOpen(false), title: ":: PROTOCOL_SUMMARY_REPORT", width: "w-[600px]", children: selected && (_jsxs("div", { className: "space-y-12", children: [_jsxs("div", { className: "flex items-start gap-6 pb-10 border-b border-border", children: [_jsx("div", { className: "w-16 h-16 bg-card border border-border flex items-center justify-center text-primary text-2xl shrink-0 group hover:border-primary/50 transition-colors", children: "\u26A1" }), _jsxs("div", { className: "space-y-2 mt-1", children: [_jsx("div", { className: "text-3xl font-['Oswald'] text-white tracking-tighter leading-none uppercase", children: selected.action }), _jsxs("div", { className: "font-['Space_Mono'] text-primary text-[10px] font-bold tracking-[0.2em] uppercase", children: ["ID_URUTAN::", selected.id?.slice(-12) || "SISTEM"] })] })] }), _jsx("div", { className: "space-y-8", children: [
                                { label: ":: WAKTU_EKSEKUSI", value: new Date(selected.createdAt).toLocaleString("id-ID").replace(/\//g, ".") },
                                { label: ":: KATEGORI_ENTITAS", value: selected.entityType },
                                { label: ":: IDENTIFIKASI_ENTITAS", value: selected.entityId || "N/A" },
                                { label: ":: IDENTITAS_OPERATOR", value: selected.userId || "SYSTEM_CORE" },
                            ].map(({ label, value }) => (_jsxs("div", { className: "group border-b border-border/50 pb-4", children: [_jsx("dt", { className: "text-[10px] font-['Space_Mono'] font-bold text-muted tracking-[0.2em] mb-2 uppercase", children: label }), _jsx("dd", { className: "text-lg font-['Space_Mono'] text-white tracking-tight break-all group-hover:text-primary transition-colors", children: value })] }, label))) }), selected.payload && (_jsxs("div", { className: "space-y-4 pt-4", children: [_jsx("p", { className: "text-[10px] font-['Space_Mono'] font-bold text-primary tracking-[0.3em] uppercase", children: ":: DATA_PAYLOAD_DUMP" }), _jsxs("div", { className: "bg-[#0A0A0A] border border-border p-6 relative overflow-hidden group", children: [_jsx("div", { className: "absolute inset-0 bg-scanline opacity-10 pointer-events-none" }), _jsx("div", { className: "absolute top-0 right-0 p-2 opacity-0 group-hover:opacity-100 transition-opacity", children: _jsx("span", { className: "text-[8px] font-['Space_Mono'] text-muted font-bold", children: "JSON_FORMAT" }) }), _jsx("pre", { className: "text-xs font-['Space_Mono'] text-muted leading-relaxed overflow-x-auto scrollbar-thin scrollbar-thumb-border scrollbar-track-transparent", children: JSON.stringify(selected.payload, null, 2) })] })] })), _jsx("div", { className: "pt-8 border-t border-border", children: _jsx(Button, { variant: "elite", className: "w-full !py-4", onClick: () => setDrawerOpen(false), children: "[ CLOSE_INCIDENT_REPORT ]" }) })] })) })] }));
}
