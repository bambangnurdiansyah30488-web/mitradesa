import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ShieldCheck, ShieldAlert, FileCheck, User, Calendar, Hash, Building2, ArrowLeft, Lock, Stamp } from "lucide-react";
import QRCode from "react-qr-code";
import { suratApi } from "@/lib/mcp-client";
export const VerificationPage = () => {
    const { id } = useParams();
    const [loading, setLoading] = useState(true);
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);
    useEffect(() => {
        const verify = async () => {
            if (!id) {
                setError("ID_DOKUMEN_INVALID");
                setLoading(false);
                return;
            }
            try {
                const response = await suratApi.publicVerify(id);
                if (!response.success) {
                    setError(response.message || "DOKUMEN_TIDAK_DITEMUKAN");
                }
                else {
                    setResult(response.data);
                }
            }
            catch (err) {
                setError(err.message || "SISTEM_VERIFIKASI_ERROR");
            }
            finally {
                setLoading(false);
            }
        };
        verify();
    }, [id]);
    const DataField = ({ icon: Icon, label, value }) => (_jsxs("div", { className: "group", children: [_jsxs("div", { className: "flex items-center gap-2 mb-3 text-[#FF7F11]/50 group-hover:text-[#FF7F11] transition-colors", children: [_jsx(Icon, { className: "w-4 h-4" }), _jsx("span", { className: "text-[10px] uppercase font-black tracking-[0.3em]", children: label })] }), _jsx("div", { className: "p-5 bg-white/[0.03] border border-white/5 group-hover:border-[#FF7F11]/30 transition-all", children: _jsx("p", { className: "text-xl font-black text-white tracking-tight uppercase", children: value || "—" }) })] }));
    if (loading) {
        return (_jsxs("div", { className: "min-h-screen bg-[#0A0A0A] flex flex-col items-center justify-center p-6 font-['Space_Mono']", children: [_jsxs("div", { className: "relative w-24 h-24", children: [_jsx(motion.div, { animate: { rotate: 360 }, transition: { duration: 1.5, repeat: Infinity, ease: "linear" }, className: "absolute inset-0 border-t-2 border-[#FF7F11]" }), _jsx("div", { className: "absolute inset-0 flex items-center justify-center", children: _jsx(Lock, { className: "w-8 h-8 text-[#FF7F11] animate-pulse" }) })] }), _jsx("p", { className: "mt-12 text-[#FF7F11] uppercase tracking-[0.5em] text-[10px] font-black", children: "Authenticating Machine State..." })] }));
    }
    return (_jsxs("div", { className: "min-h-screen bg-[#0A0A0A] text-white selection:bg-[#FF7F11] selection:text-black font-['Space_Mono'] overflow-x-hidden", children: [_jsxs("div", { className: "fixed inset-0 overflow-hidden pointer-events-none opacity-30", children: [_jsx("div", { className: "absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,_rgba(255,127,17,0.05)_0%,_transparent_70%)]" }), _jsx("div", { className: "absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent" })] }), _jsxs("div", { className: "relative max-w-4xl mx-auto px-6 py-24 z-10", children: [_jsxs("div", { className: "flex justify-between items-end mb-24", children: [_jsxs("div", { children: [_jsxs(Link, { to: "/", className: "inline-flex items-center gap-3 text-white/30 hover:text-[#FF7F11] transition-all mb-8 group text-[10px] uppercase font-black tracking-[0.4em]", children: [_jsx(ArrowLeft, { className: "w-4 h-4 group-hover:-translate-x-2 transition-transform" }), "DASHBOARD_EXIT"] }), _jsxs("h1", { className: "text-8xl font-['Bebas_Neue'] tracking-tighter leading-none italic", children: ["SECURE", _jsx("span", { className: "text-[#FF7F11]", children: "." }), "GATE"] })] }), _jsxs("div", { className: "text-right hidden md:block opacity-20", children: [_jsx("p", { className: "text-[10px] font-black uppercase tracking-widest", children: "Digital Auth Protocol" }), _jsx("p", { className: "text-[10px] font-bold", children: "V6.7 INDUSTRIAL_BUILD" })] })] }), _jsx(AnimatePresence, { mode: "wait", children: error ? (_jsxs(motion.div, { initial: { opacity: 0, scale: 0.98 }, animate: { opacity: 1, scale: 1 }, className: "bg-red-950/20 border border-red-500/30 p-16 text-center", children: [_jsx(ShieldAlert, { className: "w-20 h-20 text-red-500 mx-auto mb-10" }), _jsx("h2", { className: "text-4xl font-['Bebas_Neue'] text-red-500 mb-4 tracking-tight", children: "VERIFICATION_FAILED" }), _jsxs("p", { className: "text-zinc-500 uppercase tracking-widest text-[10px] max-w-sm mx-auto leading-relaxed", children: [error, " - CODE: E_AUTH_FAIL_0X1. DOKUMEN MUNGKIN PALSU ATAU TELAH DICABUT AKSESNYA."] })] }, "error")) : (_jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-3 gap-12", children: [_jsxs(motion.div, { initial: { opacity: 0, x: -20 }, animate: { opacity: 1, x: 0 }, className: "lg:col-span-2 space-y-12", children: [_jsxs("div", { className: "bg-[#FF7F11] p-1 flex justify-between items-center mb-12", children: [_jsx("div", { className: "bg-black text-[#FF7F11] px-4 py-1 text-[10px] font-black uppercase tracking-[0.3em]", children: "Status: Document_Authenticated" }), _jsx(ShieldCheck, { className: "w-4 h-4 text-black mr-2" })] }), _jsxs("div", { className: "mb-20", children: [_jsxs("h2", { className: "text-7xl font-['Bebas_Neue'] tracking-tight italic mb-4", children: ["VERIFIED", _jsx("span", { className: "text-[#FF7F11]", children: "_" }), "OK"] }), _jsx("p", { className: "text-[#FF7F11] text-[10px] font-black uppercase tracking-[0.5em] opacity-80", children: "Dokumen ini telah divalidasi oleh otoritas desa setempat secara digital." })] }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-10", children: [_jsx(DataField, { icon: Hash, label: "Nomor Dokumen", value: result?.nomorSurat }), _jsx(DataField, { icon: FileCheck, label: "Jenis Layanan", value: result?.tipe }), _jsx(DataField, { icon: User, label: "Nama Pemegang", value: result?.nama }), _jsx(DataField, { icon: Calendar, label: "Tanggal Terbit", value: result?.tglApprove ? new Date(result.tglApprove).toLocaleDateString("id-ID", { day: 'numeric', month: 'long', year: 'numeric' }) : "—" }), _jsx(DataField, { icon: Stamp, label: "Penandatangan", value: result?.penandatangan }), _jsx(DataField, { icon: Building2, label: "Otoritas", value: "PEMERINTAH DESA SERUNI" })] })] }), _jsx(motion.div, { initial: { opacity: 0, x: 20 }, animate: { opacity: 1, x: 0 }, className: "lg:col-span-1", children: _jsxs("div", { className: "sticky top-12 space-y-10", children: [_jsxs("div", { className: "p-10 bg-white shadow-2xl border border-white/10 flex flex-col items-center justify-center", children: [_jsx(QRCode, { value: window.location.href, size: 200, style: { height: "auto", maxWidth: "100%", width: "100%" }, viewBox: `0 0 256 256`, fgColor: "#000000", bgColor: "#FFFFFF" }), _jsxs("div", { className: "mt-8 pt-8 border-t border-black/5 w-full text-center", children: [_jsx("p", { className: "text-black/30 text-[8px] font-black uppercase tracking-widest mb-1", children: "Secure Tracking ID" }), _jsxs("p", { className: "text-black font-bold text-[10px] font-mono", children: [id?.substring(0, 8), "...", id?.slice(-8)] })] })] }), _jsxs("div", { className: "p-8 border border-white/5 bg-white/[0.02]", children: [_jsx("p", { className: "text-[10px] font-black text-[#FF7F11] uppercase tracking-[0.2em] mb-4", children: "Security Advisory" }), _jsx("p", { className: "text-[9px] text-zinc-500 leading-relaxed uppercase", children: "Pastikan link pada browser adalah domain resmi desa. Scan QR di atas untuk membagikan status verifikasi ini kepada pihak ketiga yang membutuhkan." })] })] }) })] })) }), _jsx("footer", { className: "mt-32 pt-12 border-t border-white/5 text-center", children: _jsx("p", { className: "text-[10px] text-zinc-600 font-black uppercase tracking-[0.5em]", children: "\u00A9 2026 MITRA_SECURE OS. ALL_RIGHTS_RESERVED." }) })] })] }));
};
