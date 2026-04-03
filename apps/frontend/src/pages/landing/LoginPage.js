import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/index";
import { authApi, pendudukApi, profilApi, getTenantDomain } from "@/lib/mcp-client";
import { saveTokens, saveUser } from "@/lib/auth";
export function LoginPage() {
    const navigate = useNavigate();
    const [nik, setNik] = useState("");
    const [password, setPassword] = useState("");
    const [resolvedName, setResolvedName] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [tenantDomain] = useState(getTenantDomain()); // Dynamic logic
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [isResolving, setIsResolving] = useState(false);
    // Real-time NIK to Name lookup
    useEffect(() => {
        const lookupName = async () => {
            if (nik.length === 16) {
                setIsResolving(true);
                try {
                    // 1. Resolve tenantId from domain
                    const tenantRes = await profilApi.getTenantByDomain(tenantDomain);
                    if (!tenantRes.success || !tenantRes.data?.id) {
                        setError("DOMAIN_ERROR: VILLAGE_NODE_NOT_RECOGNIZED");
                        return;
                    }
                    const tenantId = tenantRes.data.id;
                    // 2. Perform public check
                    const res = await pendudukApi.publicCheck(tenantId, nik);
                    if (res.success && res.data) {
                        setResolvedName(res.data.nama);
                        setError("");
                    }
                    else {
                        setResolvedName("");
                        setError("NIK tidak terdaftar dalam database desa.");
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
        lookupName();
    }, [nik, tenantDomain]);
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!resolvedName)
            return;
        setLoading(true);
        const res = await authApi.login(nik, password, tenantDomain);
        if (!res.success) {
            setError(res.message ?? "Login gagal. Cek kembali password Anda.");
            setLoading(false);
            return;
        }
        const { accessToken, refreshToken, user } = res.data;
        saveTokens(accessToken, refreshToken);
        saveUser(user);
        navigate("/dashboard");
    };
    return (_jsxs("div", { className: "min-h-screen bg-[#0A0A0A] flex flex-col md:flex-row overflow-hidden", children: [_jsxs("div", { className: "hidden md:flex md:w-[40%] bg-[#111111] border-r border-[#FF7F11]/20 p-20 flex-col justify-between relative", children: [_jsx("div", { className: "absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none overflow-hidden", children: _jsx("div", { className: "text-[20vw] font-['Bebas_Neue'] text-white leading-none absolute -bottom-10 -left-10 select-none uppercase", children: "PORTAL" }) }), _jsxs("div", { className: "relative z-10 space-y-12", children: [_jsx(Link, { to: "/", className: "text-4xl font-bold text-[#FF7F11] tracking-tighter uppercase italic font-black", children: "MitraDesa." }), _jsxs("div", { className: "space-y-6", children: [_jsxs("h2", { className: "text-6xl font-['Bebas_Neue'] text-white uppercase leading-[0.9]", children: ["AKSES ", _jsx("br", {}), _jsx("span", { className: "text-[#FF7F11]", children: "EKOSISTEM" }), " ", _jsx("br", {}), "DIGITAL."] }), _jsx("div", { className: "h-1 w-24 bg-[#FF7F11]" })] }), _jsxs("div", { className: "space-y-8 max-w-sm text-balance", children: [_jsxs("div", { className: "space-y-2", children: [_jsx("h4", { className: "text-[10px] font-['Space_Mono'] text-[#FF7F11] uppercase tracking-[0.4em] font-bold", children: "01 / PETUNJUK AKSES" }), _jsx("p", { className: "text-sm text-white/50 leading-relaxed", children: "Masukkan 16 digit NIK Anda. Sistem akan memverifikasi identitas Anda secara otomatis dari database kependudukan pusat." })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("h4", { className: "text-[10px] font-['Space_Mono'] text-[#FF7F11] uppercase tracking-[0.4em] font-bold", children: "02 / SYARAT & KETENTUAN" }), _jsx("p", { className: "text-sm text-white/50 leading-relaxed", children: "Pastikan akun Anda telah diaktivasi. Jika NIK tidak ditemukan, silakan lakukan pendaftaran penduduk terlebih dahulu." })] })] })] }), _jsx("div", { className: "relative z-10", children: _jsxs("p", { className: "text-[10px] font-['Space_Mono'] text-white/30 uppercase tracking-[0.2em] leading-relaxed", children: ["\u00A9 2026 Pemerintah Desa Seruni Mumbul. ", _jsx("br", {}), "V.12.5.0 Elite Security Enforced."] }) })] }), _jsx("div", { className: "flex-1 flex items-center justify-center p-8 bg-[#0A0A0A]", children: _jsxs(motion.div, { initial: { opacity: 0, x: 20 }, animate: { opacity: 1, x: 0 }, className: "w-full max-w-md space-y-12", children: [_jsxs("div", { className: "space-y-2", children: [_jsxs("h3", { className: "text-4xl font-['Bebas_Neue'] text-white uppercase", children: ["AUTHENTICATION ", _jsx("span", { className: "text-[#FF7F11]", children: "GATEWAY" })] }), _jsx("p", { className: "text-[10px] font-['Space_Mono'] text-white/40 uppercase tracking-[0.3em]", children: "Silakan verifikasi identitas kependudukan anda" })] }), _jsxs("form", { onSubmit: handleSubmit, className: "space-y-6", children: [_jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-[10px] font-['Space_Mono'] text-[#FF7F11] uppercase tracking-widest font-black", children: "Username (NIK)" }), _jsxs("div", { className: "relative", children: [_jsx("input", { type: "text", maxLength: 16, value: nik, onChange: (e) => setNik(e.target.value.replace(/\D/g, '')), className: "w-full bg-[#111111] border border-[#262626] text-white p-6 outline-none focus:border-[#FF7F11] font-['Barlow_Condensed'] text-3xl tracking-widest transition-all", placeholder: "3271XXXXXXXXXXXX" }), isResolving && _jsx("div", { className: "absolute right-6 top-1/2 -translate-y-1/2 w-5 h-5 border-2 border-[#FF7F11] border-t-transparent rounded-full animate-spin" })] })] }), _jsx(AnimatePresence, { children: resolvedName && (_jsxs(motion.div, { initial: { height: 0, opacity: 0 }, animate: { height: 'auto', opacity: 1 }, exit: { height: 0, opacity: 0 }, className: "space-y-2 overflow-hidden", children: [_jsx("label", { className: "text-[10px] font-['Space_Mono'] text-emerald-500 uppercase tracking-widest font-black italic", children: "Identitas Terverifikasi" }), _jsx("input", { type: "text", readOnly: true, value: resolvedName, className: "w-full bg-emerald-500/5 border border-emerald-500/30 text-emerald-500 p-6 font-['Bebas_Neue'] text-3xl tracking-wider uppercase" })] })) }), _jsxs("div", { className: "space-y-2", children: [_jsxs("div", { className: "flex justify-between items-center", children: [_jsx("label", { className: "text-[10px] font-['Space_Mono'] text-[#FF7F11] uppercase tracking-widest font-black", children: "Private Password" }), _jsx("button", { type: "button", onClick: () => navigate("/forgot-password"), className: "text-[9px] font-['Space_Mono'] text-white/30 hover:text-[#FF7F11] uppercase", children: "Lupa Password?" })] }), _jsxs("div", { className: "relative", children: [_jsx("input", { type: showPassword ? "text" : "password", value: password, onChange: (e) => setPassword(e.target.value), className: "w-full bg-[#111111] border border-[#262626] text-white p-6 outline-none focus:border-[#FF7F11] text-xl transition-all", placeholder: "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022" }), _jsx("button", { type: "button", onClick: () => setShowPassword(!showPassword), className: "absolute right-6 top-1/2 -translate-y-1/2 text-white/20 hover:text-white transition-colors uppercase font-black text-[10px]", children: showPassword ? "HIDE" : "SHOW" })] })] }), error && _jsx("p", { className: "text-xs text-red-500 font-['Space_Mono'] uppercase tracking-tight bg-red-500/10 p-4 border-l-2 border-red-500", children: error }), _jsx(Button, { type: "submit", loading: loading, disabled: !resolvedName, className: "w-full py-8 !bg-[#FF7F11] hover:!bg-white hover:!text-[#0A0A0A] font-['Bebas_Neue'] text-4xl uppercase shadow-2xl disabled:opacity-30 transition-all duration-500 translate-y-2", children: "VERIFIKASI & MASUK \u2192" }), _jsx("div", { className: "text-center pt-8 border-t border-[#262626]", children: _jsxs("p", { className: "text-[10px] font-['Space_Mono'] text-white/30 uppercase tracking-widest", children: ["Warga Baru? ", _jsx(Link, { to: "/register", className: "text-[#FF7F11] hover:underline", children: "Daftar Akun Di Sini" })] }) })] })] }) })] }));
}
