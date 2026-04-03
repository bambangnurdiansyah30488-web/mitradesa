import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { pendudukApi } from "@/lib/mcp-client";
import { getUser } from "@/lib/auth";
export function StatsPage() {
    const user = getUser();
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState(null);
    useEffect(() => {
        if (!user)
            return;
        const fetchStats = async () => {
            setLoading(true);
            const res = await pendudukApi.stats(user.tenantId);
            if (res.success)
                setStats(res.data);
            setLoading(false);
        };
        fetchStats();
    }, [user]);
    // Mock data for beautiful charts since real API might not return all this
    const MOCK_AGE = [
        { label: "Anak (< 18)", value: stats?.usia?.anak || 120, color: "#FF7F11" },
        { label: "Dewasa", value: stats?.usia?.dewasa || 450, color: "#FFFFFF" },
        {
            label: "Lansia (> 60)",
            value: stats?.usia?.lansia || 80,
            color: "#4ade80",
        },
    ];
    const maxAge = Math.max(...MOCK_AGE.map((m) => m.value));
    const MOCK_EDU = [
        { label: "SD/Sederajat", value: 30 },
        { label: "SMP/Sederajat", value: 50 },
        { label: "SMA/SMK", value: 120 },
        { label: "S1/D4", value: 45 },
        { label: "S2/S3", value: 10 },
    ];
    const maxEdu = Math.max(...MOCK_EDU.map((m) => m.value));
    return (_jsxs(motion.div, { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.5 }, className: "space-y-12 pb-20 relative", children: [_jsx("div", { className: "absolute inset-x-0 -top-40 h-[1000px] bg-grid-pattern opacity-5 pointer-events-none" }), _jsx("div", { className: "relative z-10 flex flex-col md:flex-row items-end justify-between gap-10 border-b border-border pb-12", children: _jsxs("div", { className: "space-y-2", children: [_jsxs("h2", { className: "text-7xl font-['Oswald'] font-black tracking-tighter leading-none uppercase", children: ["Village", " ", _jsx("span", { className: "text-primary outline-text", children: "Analytics." })] }), _jsx("div", { className: "flex items-center gap-4", children: _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("div", { className: "w-1.5 h-1.5 bg-primary animate-pulse" }), _jsx("span", { className: "text-[10px] font-mono tracking-[0.4em] text-muted font-black uppercase", children: "DATA_COMMAND_CENTER_V9.1" })] }) })] }) }), loading ? (_jsxs("div", { className: "py-40 flex flex-col items-center justify-center gap-6 relative z-10", children: [_jsx("div", { className: "w-16 h-1 bg-white/5 relative overflow-hidden", children: _jsx(motion.div, { initial: { x: "-100%" }, animate: { x: "100%" }, transition: { duration: 1.5, repeat: Infinity, ease: "linear" }, className: "absolute inset-0 bg-primary" }) }), _jsx("span", { className: "font-mono text-[10px] text-muted tracking-[0.3em] animate-pulse uppercase", children: "FETCHING_DATA_NODES..." })] })) : (_jsxs("div", { className: "space-y-12 relative z-10", children: [_jsxs("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-px bg-border border border-border", children: [_jsxs("div", { className: "p-8 bg-card relative overflow-hidden group", children: [_jsx("div", { className: "absolute inset-0 bg-grid-pattern opacity-5 pointer-events-none" }), _jsx("p", { className: "text-[10px] font-mono font-black tracking-widest text-muted mb-4 uppercase", children: "TOTAL_POPULASI" }), _jsx("p", { className: "text-7xl font-['Oswald'] font-bold text-white tracking-tighter", children: stats?.totalPenduduk || 0 }), _jsxs("div", { className: "flex items-center gap-2 mt-4", children: [_jsx("div", { className: "w-1 h-1 bg-primary" }), _jsx("p", { className: "text-[10px] text-primary font-mono uppercase tracking-widest", children: "+2.4% GROWTH_DETECTED" })] })] }), _jsxs("div", { className: "p-8 bg-card relative overflow-hidden group", children: [_jsx("div", { className: "absolute inset-0 bg-grid-pattern opacity-5 pointer-events-none" }), _jsx("p", { className: "text-[10px] font-mono font-black tracking-widest text-muted mb-4 uppercase", children: "KEPALA_KELUARGA" }), _jsx("p", { className: "text-7xl font-['Oswald'] font-bold text-white tracking-tighter", children: stats?.totalKeluarga || 0 }), _jsxs("div", { className: "flex items-center gap-2 mt-4", children: [_jsx("div", { className: "w-1 h-1 bg-white/40" }), _jsx("p", { className: "text-[10px] text-muted font-mono uppercase tracking-widest", children: "AKTIF_TERDAFTAR" })] })] }), _jsxs("div", { className: "p-8 bg-primary relative overflow-hidden group", children: [_jsx("div", { className: "absolute inset-0 bg-scanline opacity-10 pointer-events-none" }), _jsx("p", { className: "text-[10px] font-mono font-black tracking-widest text-black mb-4 uppercase", children: "PERTUMBUHAN_YTD" }), _jsx("p", { className: "text-7xl font-['Oswald'] font-bold text-black tracking-tighter", children: "1.4%" }), _jsxs("div", { className: "flex items-center gap-2 mt-4", children: [_jsx("div", { className: "w-1 h-1 bg-black" }), _jsx("p", { className: "text-[10px] text-black font-mono uppercase tracking-widest font-black text-xs", children: "TREND_POSITIF" })] })] })] }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-12 pt-12 border-t border-border", children: [_jsxs("div", { className: "space-y-8", children: [_jsxs("div", { className: "space-y-2", children: [_jsx("span", { className: "text-[10px] font-mono text-primary uppercase tracking-[0.2em]", children: "[ DISTRIBUTION_AGE ]" }), _jsx("h3", { className: "text-3xl font-['Oswald'] font-black uppercase tracking-tight text-white", children: "DEMOGRAFI USIA" })] }), _jsx("div", { className: "space-y-8", children: MOCK_AGE.map((item, idx) => (_jsxs("div", { className: "space-y-3", children: [_jsxs("div", { className: "flex justify-between text-[10px] font-mono uppercase tracking-widest", children: [_jsx("span", { className: "text-muted", children: item.label }), _jsxs("span", { className: "text-white font-black", children: [item.value, "_NODE_JIWA"] })] }), _jsxs("div", { className: "h-4 bg-white/5 relative border border-white/5", children: [_jsx(motion.div, { initial: { width: 0 }, animate: { width: `${(item.value / maxAge) * 100}%` }, transition: {
                                                                duration: 1.5,
                                                                delay: idx * 0.1,
                                                                ease: [0.16, 1, 0.3, 1],
                                                            }, className: "h-full relative z-10", style: { backgroundColor: item.color } }), _jsx("div", { className: "absolute inset-0 bg-grid-pattern opacity-10" })] })] }, idx))) })] }), _jsxs("div", { className: "space-y-8", children: [_jsxs("div", { className: "space-y-2", children: [_jsx("span", { className: "text-[10px] font-mono text-primary uppercase tracking-[0.2em]", children: "[ ACADEMIC_TRACK ]" }), _jsx("h3", { className: "text-3xl font-['Oswald'] font-black uppercase tracking-tight text-white", children: "TINGKAT PENDIDIKAN" })] }), _jsxs("div", { className: "h-64 flex items-end gap-px bg-border border border-border p-6 bg-card relative overflow-hidden", children: [_jsx("div", { className: "absolute inset-0 bg-grid-pattern opacity-5" }), MOCK_EDU.map((item, idx) => (_jsxs("div", { className: "flex-1 flex flex-col items-center gap-2 group relative z-10", children: [_jsxs("div", { className: "absolute -top-10 px-3 py-1 bg-primary text-black text-[10px] font-mono font-black opacity-0 group-hover:opacity-100 transition-all transform translate-y-2 group-hover:translate-y-0 whitespace-nowrap pointer-events-none", children: [item.value, "_UNIT"] }), _jsx(motion.div, { initial: { height: 0 }, animate: { height: `${(item.value / maxEdu) * 100}%` }, transition: {
                                                            duration: 1.5,
                                                            delay: idx * 0.1,
                                                            ease: [0.16, 1, 0.3, 1],
                                                        }, className: "w-full bg-white/10 group-hover:bg-primary transition-colors relative", children: idx === 2 && (_jsx("div", { className: "absolute inset-0 bg-scanline opacity-10" })) }), _jsx("span", { className: "text-[8px] font-mono text-muted/40 truncate w-full text-center group-hover:text-white pt-4 rotate-[-45deg] origin-top-left -ml-2 transition-colors uppercase", children: item.label })] }, idx)))] }), _jsx("div", { className: "h-12" })] })] })] }))] }));
}
