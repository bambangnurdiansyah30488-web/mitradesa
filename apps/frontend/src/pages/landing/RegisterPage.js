import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/index";
import { authApi, pendudukApi, profilApi, getTenantDomain } from "@/lib/mcp-client";
export function RegisterPage() {
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [nik, setNik] = useState("");
    const [resolvedName, setResolvedName] = useState("");
    const [password, setPassword] = useState("");
    const [phone, setPhone] = useState("");
    const [tenantDomain] = useState(getTenantDomain()); // Dynamic logic
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);
    const [isResolving, setIsResolving] = useState(false);
    // Real-time lookup for Step 1
    useEffect(() => {
        const lookup = async () => {
            if (nik.length === 16) {
                setIsResolving(true);
                try {
                    // 1. Resolve tenantId
                    const tenantRes = await profilApi.getTenantByDomain(tenantDomain);
                    if (!tenantRes.success || !tenantRes.data?.id) {
                        setError("DOMAIN_ERROR: VILLAGE_MAP_UNRESOLVED");
                        return;
                    }
                    const tenantId = tenantRes.data.id;
                    // 2. Perform check
                    const res = await pendudukApi.publicCheck(tenantId, nik);
                    if (res.success && res.data) {
                        setResolvedName(res.data.nama);
                        setError("");
                    }
                    else {
                        setResolvedName("");
                        setError("NIK tidak ditemukan. Silakan daftar sebagai penduduk terlebih dahulu.");
                    }
                }
                catch {
                    setResolvedName("");
                }
                finally {
                    setIsResolving(false);
                }
            }
            else {
                setResolvedName("");
            }
        };
        lookup();
    }, [nik, tenantDomain]);
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        const res = await authApi.register({ nik, password, phone, email: "", tenantDomain });
        if (!res.success) {
            setError(res.message ?? "Registrasi gagal");
            setLoading(false);
            return;
        }
        setSuccess("Akun berhasil dibuat! Mengalihkan ke login...");
        setTimeout(() => navigate("/login"), 2000);
    };
    return (_jsxs("div", { className: "min-h-screen bg-[#0A0A0A] flex flex-col md:flex-row overflow-hidden", children: [_jsxs("div", { className: "hidden md:flex md:w-[40%] bg-[#111111] border-r border-[#FF7F11]/20 p-20 flex-col justify-between relative text-white", children: [_jsx("div", { className: "absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none overflow-hidden", children: _jsx("div", { className: "text-[20vw] font-['Bebas_Neue'] text-white leading-none absolute -bottom-10 -left-10 select-none", children: "JOIN" }) }), _jsxs("div", { className: "relative z-10 space-y-12", children: [_jsx(Link, { to: "/", className: "text-4xl font-bold text-[#FF7F11] tracking-tighter uppercase italic", children: "MitraDesa." }), _jsxs("div", { className: "space-y-6", children: [_jsxs("h2", { className: "text-6xl font-['Bebas_Neue'] text-white uppercase leading-[0.9]", children: ["DAFTAR ", _jsx("br", {}), _jsx("span", { className: "text-[#FF7F11]", children: "WARGA" }), " ", _jsx("br", {}), "DIGITAL."] }), _jsx("div", { className: "h-1 w-24 bg-[#FF7F11]" })] }), _jsxs("div", { className: "space-y-8 max-w-sm", children: [_jsxs("div", { className: "space-y-2", children: [_jsx("h4", { className: "text-[10px] font-['Space_Mono'] text-[#FF7F11] uppercase tracking-[0.4em]", children: "01 / VERIFIKASI NIK" }), _jsx("p", { className: "text-sm text-white/50 leading-relaxed", children: "Sistem akan mencocokkan NIK Anda dengan database kependudukan desa untuk memastikan Anda adalah warga resmi." })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("h4", { className: "text-[10px] font-['Space_Mono'] text-[#FF7F11] uppercase tracking-[0.4em]", children: "02 / AKTIVASI AKUN" }), _jsx("p", { className: "text-sm text-white/50 leading-relaxed", children: "Setelah NIK terverifikasi, Anda dapat membuat password dan menautkan nomor WhatsApp untuk notifikasi layanan." })] })] })] }), _jsx("div", { className: "relative z-10", children: _jsxs("p", { className: "text-[10px] font-['Space_Mono'] text-white/30 uppercase tracking-[0.2em]", children: ["Pemerintah Desa Seruni Mumbul ", _jsx("br", {}), "Digital Transformation 2026."] }) })] }), _jsx("div", { className: "flex-1 flex items-center justify-center p-8 bg-[#0A0A0A]", children: _jsxs(motion.div, { initial: { opacity: 0, x: 20 }, animate: { opacity: 1, x: 0 }, className: "w-full max-w-md space-y-12", children: [_jsx("div", { className: "flex gap-4", children: [1, 2].map((s) => (_jsx("div", { className: `h-1 flex-1 transition-all duration-700 ${step >= s ? 'bg-[#FF7F11]' : 'bg-[#262626]'}` }, s))) }), _jsxs("div", { className: "space-y-2", children: [_jsx("h3", { className: "text-4xl font-['Bebas_Neue'] text-white uppercase", children: step === 1 ? 'Step 01 / Identity' : 'Step 02 / Security' }), _jsx("p", { className: "text-[10px] font-['Space_Mono'] text-white/40 uppercase tracking-[0.3em]", children: step === 1 ? 'Verifikasi kependudukan anda' : 'Lengkapi detail keamanan akun anda' })] }), _jsxs("form", { onSubmit: handleSubmit, className: "space-y-8", children: [_jsx(AnimatePresence, { mode: "wait", children: step === 1 ? (_jsxs(motion.div, { initial: { opacity: 0, x: 10 }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: -10 }, className: "space-y-6", children: [_jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-[10px] font-['Space_Mono'] text-[#FF7F11] uppercase tracking-widest font-black", children: "Nomor NIK (16 Digit)" }), _jsxs("div", { className: "relative", children: [_jsx("input", { type: "text", maxLength: 16, value: nik, onChange: (e) => setNik(e.target.value.replace(/\D/g, '')), className: "w-full bg-[#111111] border border-[#262626] text-white p-6 outline-none focus:border-[#FF7F11] font-['Barlow_Condensed'] text-3xl tracking-widest", placeholder: "3271XXXXXXXXXXXX" }), isResolving && _jsx("div", { className: "absolute right-6 top-1/2 -translate-y-1/2 w-5 h-5 border-2 border-[#FF7F11] border-t-transparent rounded-full animate-spin" })] })] }), resolvedName && (_jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-[10px] font-['Space_Mono'] text-emerald-500 uppercase tracking-widest font-black italic", children: "Identitas Terdeteksi" }), _jsx("input", { type: "text", readOnly: true, value: resolvedName, className: "w-full bg-emerald-500/5 border border-emerald-500/30 text-emerald-500 p-6 font-['Bebas_Neue'] text-3xl uppercase" })] })), error && (_jsxs("div", { className: "p-6 bg-red-500/10 border-l-4 border-red-500 text-red-500 space-y-4", children: [_jsx("p", { className: "text-xs font-['Space_Mono'] uppercase", children: error }), error.includes("belum ditemukan") || error.includes("daftar sebagai penduduk") ? (_jsx(Link, { to: "/layanan/pendaftaran-warga", className: "inline-block px-6 py-2 bg-red-500 text-white text-[10px] font-black uppercase tracking-widest hover:bg-white hover:text-red-500 transition-all", children: "Daftar Kependudukan Sekarang \u2192" })) : null] })), _jsx(Button, { type: "button", disabled: !resolvedName, onClick: () => setStep(2), className: "w-full py-8 bg-[#FF7F11] text-white font-['Bebas_Neue'] text-3xl uppercase shadow-2xl disabled:opacity-20", children: "Lanjutkan Aktivasi \u2192" })] }, "s1")) : (_jsxs(motion.div, { initial: { opacity: 0, x: 10 }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: -10 }, className: "space-y-6", children: [_jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-[10px] font-['Space_Mono'] text-[#FF7F11] uppercase tracking-widest font-black", children: "Nomor WhatsApp (Aktif)" }), _jsx("input", { type: "text", value: phone, onChange: (e) => setPhone(e.target.value.replace(/\D/g, '')), className: "w-full bg-[#111111] border border-[#262626] text-white p-6 outline-none text-xl", placeholder: "08XXXXXXXXXX" }), _jsx("p", { className: "text-[9px] text-white/30 uppercase", children: "Digunakan untuk notifikasi status layanan surat." })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-[10px] font-['Space_Mono'] text-[#FF7F11] uppercase tracking-widest font-black", children: "Buat Password Baru" }), _jsx("input", { type: "password", value: password, onChange: (e) => setPassword(e.target.value), className: "w-full bg-[#111111] border border-[#262626] text-white p-6 outline-none text-xl", placeholder: "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022" })] }), success && _jsx("p", { className: "text-sm text-emerald-500 font-['Space_Mono'] uppercase tracking-widest bg-emerald-500/10 p-4 border border-emerald-500/30", children: success }), error && _jsx("p", { className: "text-sm text-red-500 font-['Space_Mono'] uppercase tracking-widest bg-red-500/10 p-4 border border-red-500/30", children: error }), _jsxs("div", { className: "flex gap-4", children: [_jsx("button", { type: "button", onClick: () => setStep(1), className: "flex-1 py-8 border border-[#262626] text-white/30 font-['Bebas_Neue'] text-2xl uppercase hover:text-white", children: "Kembali" }), _jsx(Button, { type: "submit", loading: loading, className: "flex-[2] py-8 bg-[#FF7F11] text-white font-['Bebas_Neue'] text-3xl uppercase shadow-2xl", children: "Selesaikan Pendaftaran \u2192" })] })] }, "s2")) }), _jsx("div", { className: "text-center pt-8 border-t border-[#262626]", children: _jsxs("p", { className: "text-[10px] font-['Space_Mono'] text-white/30 uppercase tracking-widest", children: ["Sudah Terdaftar? ", _jsx(Link, { to: "/login", className: "text-[#FF7F11] hover:underline", children: "Masuk Di Sini" })] }) })] })] }) })] }));
}
