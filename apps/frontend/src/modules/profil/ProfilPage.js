import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button, Card } from "@/components/ui/index";
import { profilApi } from "@/lib/mcp-client";
import { getUser } from "@/lib/auth";
export function ProfilPage() {
    const user = getUser();
    const [profil, setProfil] = useState(null);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const nameRef = useRef(null);
    const domainRef = useRef(null);
    const [activeTab, setActiveTab] = useState("IDENTITAS");
    // Mock states for Perangkat and Lembaga since backend UI isn't fully ready
    const [perangkat] = useState([
        { id: "1", nama: "Budi Santoso", jabatan: "Kepala Desa", isActive: true },
        { id: "2", nama: "Siti Aminah", jabatan: "Sekretaris Desa", isActive: true }
    ]);
    const [lembaga] = useState([
        { id: "1", nama: "BPD", deskripsi: "Badan Permusyawaratan Desa" },
        { id: "2", nama: "Karang Taruna", deskripsi: "Organisasi Pemuda" }
    ]);
    const canEdit = user?.role === "SUPER_ADMIN";
    useEffect(() => {
        if (!user)
            return;
        setLoading(true);
        profilApi.get(user.tenantId).then((res) => {
            if (res.success && res.data)
                setProfil(res.data);
            setLoading(false);
        });
    }, [user?.tenantId]);
    const openEdit = () => {
        setError("");
        setSuccess("");
        setEditing(true);
    };
    const handleSave = async () => {
        if (!user || !profil)
            return;
        const name = nameRef.current?.value.trim() ?? "";
        const domain = domainRef.current?.value.trim() ?? "";
        if (name.length < 3) {
            setError("IDENTITY_REJECTED: NAME_MIN_LENGTH_3");
            return;
        }
        if (!/^[a-z0-9-]+$/.test(domain)) {
            setError("DOMAIN_SYNTAX_ERROR: ALPHANUMERIC_AND_HYPHEN_ONLY");
            return;
        }
        setError("");
        setSaving(true);
        const res = await profilApi.update({
            tenantId: user.tenantId,
            updatedBy: user.id,
            updatedByRole: user.role,
            name: name !== profil.name ? name : undefined,
            domain: domain !== profil.domain ? domain : undefined,
        });
        setSaving(false);
        if (!res.success) {
            setError(res.message ?? "GATEWAY_ERROR: SYNCHRONIZATION_FAILED");
            return;
        }
        setProfil(res.data);
        setEditing(false);
        setSuccess("PROTOCOL_SUCCESS: IDENTITY_REALIGNED");
        setTimeout(() => setSuccess(""), 4000);
    };
    return (_jsxs(motion.div, { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.3, ease: "easeOut" }, className: "space-y-10", children: [_jsxs("div", { className: "flex flex-col md:flex-row items-end justify-between gap-8 border-b-2 border-white/5 pb-14 overflow-hidden relative", children: [_jsx("div", { className: "absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-primary/20 to-transparent" }), _jsxs("div", { className: "space-y-4", children: [_jsxs("h2", { className: "text-8xl font-oswald tracking-tighter uppercase font-black leading-none italic text-white/90", children: ["VILLAGE ", _jsx("span", { className: "text-primary", children: "IDENTITY." })] }), _jsxs("div", { className: "flex items-center gap-6", children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsx("div", { className: "w-1.5 h-6 bg-primary" }), _jsx("span", { className: "text-[11px] font-space tracking-[0.6em] text-white/30 font-black uppercase", children: ":: CORE_DATA_REGISTRY_v6.0" })] }), _jsx("div", { className: "h-[1px] w-48 bg-white/5" })] })] })] }), _jsx("div", { className: "flex bg-black p-1 border border-white/5 w-fit", children: [
                    { id: "IDENTITAS", label: "PROFIL_DASAR", icon: "🏘" },
                    { id: "PERANGKAT", label: "PERANGKAT_DESA", icon: "👔" },
                    { id: "LEMBAGA", label: "LEMBAGA_DESA", icon: "🏛️" },
                ].map(t => (_jsxs("button", { onClick: () => setActiveTab(t.id), className: `px-10 py-5 font-space text-[11px] font-black tracking-[0.3em] transition-all flex items-center gap-4 relative overflow-hidden ${activeTab === t.id ? "bg-primary text-white shadow-[0_20px_50px_rgba(255,127,17,0.3)] z-10" : "text-white/20 hover:text-white/60 hover:bg-white/[0.02]"}`, children: [activeTab === t.id && _jsx("div", { className: "absolute top-0 left-0 w-full h-[2px] bg-white/40 animate-pulse" }), _jsx("span", { className: "opacity-50", children: t.icon }), " ", t.label] }, t.id))) }), _jsx(AnimatePresence, { children: success && (_jsxs(motion.p, { initial: { opacity: 0, x: -20 }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: 20 }, className: "text-[10px] font-space font-black text-emerald-400 bg-emerald-500/10 px-8 py-5 border-l-4 border-emerald-500 tracking-[0.5em] uppercase", children: [":: ", success] })) }), activeTab === "IDENTITAS" && (_jsxs(Card, { variant: "elite", className: "!p-12 relative overflow-hidden max-w-4xl", children: [_jsx("div", { className: "absolute -top-10 -right-10 w-40 h-40 bg-[#FF7F11]/5 blur-[80px] rounded-none" }), _jsxs("div", { className: "flex justify-between items-start mb-12", children: [_jsx("p", { className: "text-[11px] text-white/20 tracking-[0.8em] font-space font-black uppercase", children: ":: DATA_REGISTRY_MASTER" }), canEdit && !editing && profil && (_jsx(Button, { variant: "elite", className: "!px-8 !py-3 !text-[10px] font-space font-black tracking-widest text-primary border-primary/20 bg-primary/5 hover:!bg-primary hover:!text-white", onClick: openEdit, children: "[ MODIFY_IDENTITY_NODE ]" }))] }), loading ? (_jsxs("div", { className: "py-24 flex flex-col items-center justify-center gap-8", children: [_jsx("div", { className: "w-16 h-16 border-4 border-primary border-t-transparent animate-spin" }), _jsx("span", { className: "font-space text-[11px] text-white/20 tracking-[0.5em] animate-pulse uppercase", children: ":: SYNCING_REGISTRY_DATA..." })] })) : !profil ? (_jsx("div", { className: "py-12 text-center text-red-500 font-space text-[11px] tracking-[0.3em] font-black uppercase", children: ":: DATA_NOT_FOUND: NO_REGISTRY_MATCH" })) : editing ? (_jsxs("div", { className: "space-y-12 relative z-10", children: [_jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-12", children: [_jsxs("div", { className: "p-8 bg-white/[0.02] border border-white/5 space-y-6", children: [_jsx("label", { className: "text-[11px] font-space font-black text-primary tracking-[0.3em] uppercase", children: ":: VILLAGE_OFFICIAL_NAME" }), _jsx("input", { ref: nameRef, defaultValue: profil.name, className: "w-full bg-black border-l-4 border-l-primary border-white/10 p-6 text-2xl font-oswald tracking-tighter text-white outline-none focus:bg-primary/5 transition-all uppercase" })] }), _jsxs("div", { className: "p-8 bg-white/[0.02] border border-white/5 space-y-6", children: [_jsx("label", { className: "text-[11px] font-space font-black text-primary tracking-[0.3em] uppercase", children: ":: ACCESS_DOMAIN_SLUG" }), _jsx("input", { ref: domainRef, defaultValue: profil.domain, className: "w-full bg-black border-l-4 border-l-primary border-white/10 p-6 text-xl font-space font-black tracking-widest text-primary outline-none focus:bg-primary/5 transition-all" }), _jsx("div", { className: "p-5 bg-red-500/5 border-l-4 border-l-red-500", children: _jsx("p", { className: "text-[10px] font-space text-red-400 font-black tracking-[0.2em] leading-relaxed uppercase", children: "\u26A0 WARNING: MODIFICATION_DISRUPTS_GATEWAY_PROTOCOL. USER_REDIRECT_CRITICAL." }) })] })] }), error && _jsxs("div", { className: "bg-red-500/10 border-l-8 border-red-500 p-6 text-red-400 text-[11px] tracking-[0.2em] font-space font-black uppercase", children: [":: CRITICAL_FAULT: ", error] }), _jsxs("div", { className: "flex gap-8 pt-10 border-t border-white/5", children: [_jsx(Button, { variant: "elite", className: "!bg-white/5 !text-white/20 flex-1 !py-8 font-space font-black tracking-[0.2em]", onClick: () => { setEditing(false); setError(""); }, children: "[ ABORT_SYNC ]" }), _jsx(Button, { variant: "elite", loading: saving, onClick: handleSave, className: "flex-[2] !py-8 font-space font-black tracking-[0.4em] uppercase hover:!bg-primary", children: "COMMIT_DOMAIN_REALIGNMENT" })] })] })) : (_jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-12 relative z-10", children: [
                            { label: ":: REGISTRY_TENANT_ID", value: profil.id, mono: true, highlight: false },
                            { label: ":: PRIMARY_IDENTITY", value: profil.name, mono: false, highlight: true },
                            { label: ":: GATEWAY_DOMAIN_LINK", value: `${profil.domain}.mitradesa.id`, mono: true, highlight: false },
                            { label: ":: ESTABLISHMENT_DATE", value: new Date(profil.createdAt).toLocaleDateString("id-ID", { dateStyle: "long" }), mono: false, highlight: false, uppercase: true },
                        ].map(({ label, value, mono, highlight, uppercase }) => (_jsxs("div", { className: "group p-8 border border-white/5 bg-white/[0.01] hover:bg-white/[0.02] transition-all", children: [_jsx("dt", { className: "text-[11px] font-space font-black text-primary tracking-[0.5em] mb-6 opacity-30", children: label }), _jsx("dd", { className: `${mono ? "font-space text-sm tracking-widest py-3 px-4 bg-black border border-white/5" : "font-oswald text-6xl tracking-tighter uppercase font-black"} ${highlight ? "text-white" : "text-white/60"} ${uppercase ? "uppercase" : ""} group-hover:text-primary transition-all leading-none`, children: value })] }, label))) }))] })), activeTab === "PERANGKAT" && (_jsxs("div", { className: "space-y-10", children: [_jsxs("div", { className: "flex justify-between items-center bg-white/[0.02] border border-white/5 p-10", children: [_jsxs("div", { className: "space-y-2", children: [_jsx("h3", { className: "text-5xl font-oswald tracking-tighter text-white uppercase font-black italic", children: "CORE_STAFF_INFRASTRUCTURE" }), _jsxs("div", { className: "flex items-center gap-4", children: [_jsx("div", { className: "w-10 h-[1px] bg-primary" }), _jsx("p", { className: "text-[10px] font-space font-black text-white/30 tracking-[0.4em] uppercase", children: ":: PERANGKAT_DESA_MANAGEMENT_v1.0" })] })] }), _jsx(Button, { variant: "elite", className: "!py-6 !px-10 font-space font-black tracking-widest text-[11px]", children: "[ + ADD_STAFF_NODE ]" })] }), _jsx("div", { className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10", children: perangkat.map(p => (_jsxs("div", { className: "p-10 border border-white/5 bg-black hover:border-primary/50 transition-all group relative overflow-hidden shadow-2xl", children: [_jsx("div", { className: "absolute top-0 left-0 w-full h-[1px] bg-white/5" }), _jsx("div", { className: "w-20 h-20 bg-white/5 flex items-center justify-center text-4xl mb-8 group-hover:bg-primary/10 group-hover:text-primary transition-all border border-white/5 shadow-inner", children: "\uD83D\uDC64" }), _jsx("h4", { className: "text-3xl font-oswald font-black text-white tracking-tighter uppercase leading-none mb-3", children: p.nama }), _jsxs("p", { className: "text-[11px] font-space font-black tracking-[0.4em] text-primary uppercase", children: [":: ", p.jabatan] }), _jsx("div", { className: "absolute top-8 right-8", children: _jsx("span", { className: "text-[10px] font-space font-black bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-3 py-1.5 uppercase tracking-widest animate-pulse", children: "ACTIVE_STATUS" }) })] }, p.id))) })] })), activeTab === "LEMBAGA" && (_jsxs("div", { className: "space-y-10", children: [_jsxs("div", { className: "flex justify-between items-center bg-white/[0.02] border border-white/5 p-10", children: [_jsxs("div", { className: "space-y-2", children: [_jsx("h3", { className: "text-5xl font-oswald tracking-tighter text-white uppercase font-black italic", children: "INSTITUTIONAL_ARRAY" }), _jsxs("div", { className: "flex items-center gap-4", children: [_jsx("div", { className: "w-10 h-[1px] bg-primary" }), _jsx("p", { className: "text-[10px] font-space font-black text-white/30 tracking-[0.4em] uppercase", children: ":: LEMBAGA_DESA_REGISTRY" })] })] }), _jsx(Button, { variant: "elite", className: "!py-6 !px-10 font-space font-black tracking-widest text-[11px]", children: "[ + INIT_ENTITY ]" })] }), _jsx("div", { className: "space-y-6", children: lembaga.map(l => (_jsxs("div", { className: "flex justify-between items-center p-10 border border-white/5 bg-black hover:border-primary/50 transition-all group relative overflow-hidden", children: [_jsxs("div", { className: "space-y-3", children: [_jsx("h4", { className: "text-4xl font-oswald font-black text-white tracking-tighter uppercase", children: l.nama }), _jsxs("div", { className: "flex items-center gap-4", children: [_jsx("span", { className: "text-[10px] font-space font-black text-primary uppercase tracking-[0.2em]", children: ":: DESCRIPTION" }), _jsx("p", { className: "text-[11px] font-space text-white/40 uppercase tracking-widest", children: l.deskripsi })] })] }), _jsx(Button, { variant: "elite", className: "!bg-white/5 !border-white/10 !text-white/40 !text-[10px] !px-10 !py-4 font-space font-black tracking-widest hover:!bg-primary hover:!text-white uppercase transition-all", children: "[ MANAGE_NODE ]" })] }, l.id))) })] }))] }));
}
