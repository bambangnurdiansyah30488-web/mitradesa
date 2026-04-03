import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/index";
import { authApi, pendudukApi, profilApi, getTenantDomain } from "@/lib/mcp-client";
export function ForgotPasswordPage() {
    const navigate = useNavigate();
    const [nik, setNik] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [resolvedName, setResolvedName] = useState("");
    const [tenantDomain] = useState(getTenantDomain());
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);
    const [isResolving, setIsResolving] = useState(false);
    // Real-time NIK to Name lookup (Borrowed from LoginPage for consistency)
    useEffect(() => {
        const lookupName = async () => {
            if (nik.length === 16) {
                setIsResolving(true);
                try {
                    const tenantRes = await profilApi.getTenantByDomain(tenantDomain);
                    if (tenantRes.success && tenantRes.data?.id) {
                        const res = await pendudukApi.publicCheck(tenantRes.data.id, nik);
                        if (res.success && res.data) {
                            setResolvedName(res.data.nama);
                            setError("");
                        }
                        else {
                            setResolvedName("");
                            setError("NIK tidak terdaftar dalam database desa.");
                        }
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
        setError("");
        setSuccess("");
        if (!resolvedName) {
            setError("Verifikasi identitas NIK terlebih dahulu");
            return;
        }
        if (newPassword !== confirmPassword) {
            setError("Konfirmasi password tidak cocok");
            return;
        }
        if (newPassword.length < 8) {
            setError("Password minimal 8 karakter");
            return;
        }
        setLoading(true);
        const res = await authApi.forgotPassword(nik, newPassword, tenantDomain);
        if (!res.success) {
            setError(res.message ?? "Gagal mengatur ulang password");
            setLoading(false);
            return;
        }
        setSuccess("PASSWORD BERHASIL DIATUR ULANG. MENGALIHKAN KE LOGIN...");
        setTimeout(() => navigate("/login"), 3000);
    };
    return (_jsxs("div", { className: "min-h-screen bg-[#0A0A0A] flex flex-col md:flex-row overflow-hidden", children: [_jsxs("div", { className: "hidden md:flex md:w-[40%] bg-[#111111] border-r border-[#FF7F11]/20 p-20 flex-col justify-between relative", children: [_jsx("div", { className: "absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none overflow-hidden text-white", children: _jsx("div", { className: "text-[20vw] font-['Bebas_Neue'] leading-none absolute -bottom-10 -left-10 select-none uppercase", children: "RESET" }) }), _jsxs("div", { className: "relative z-10 space-y-12", children: [_jsx(Link, { to: "/", className: "text-4xl font-bold text-[#FF7F11] tracking-tighter uppercase italic font-black", children: "MitraDesa." }), _jsxs("div", { className: "space-y-6", children: [_jsxs("h2", { className: "text-6xl font-['Bebas_Neue'] text-white uppercase leading-[0.9]", children: ["PULIHKAN ", _jsx("br", {}), _jsx("span", { className: "text-[#FF7F11]", children: "AKSES" }), " ", _jsx("br", {}), "KEAMANAN."] }), _jsx("div", { className: "h-1 w-24 bg-[#FF7F11]" })] }), _jsxs("div", { className: "space-y-8 max-w-sm text-balance", children: [_jsxs("div", { className: "space-y-2", children: [_jsx("h4", { className: "text-[10px] font-['Space_Mono'] text-[#FF7F11] uppercase tracking-[0.4em] font-bold", children: "01 / VALIDASI HUB" }), _jsx("p", { className: "text-sm text-white/50 leading-relaxed", children: "Identitas Anda akan diverifikasi secara *real-time* sebelum permintaan pengaturan ulang password diproses oleh protokol keamanan." })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("h4", { className: "text-[10px] font-['Space_Mono'] text-[#FF7F11] uppercase tracking-[0.4em] font-bold", children: "02 / PROTOKOL SANDI" }), _jsx("p", { className: "text-sm text-white/50 leading-relaxed", children: "Gunakan kombinasi karakter yang kuat. Perubahan ini akan segera menonaktifkan sesi aktif pada perangkat lain." })] })] })] }), _jsx("div", { className: "relative z-10", children: _jsxs("p", { className: "text-[10px] font-['Space_Mono'] text-white/30 uppercase tracking-[0.2em] leading-relaxed", children: ["\u00A9 2026 Pemerintah Desa Seruni Mumbul. ", _jsx("br", {}), "V.12.5.0 Elite Security Enforced."] }) })] }), _jsx("div", { className: "flex-1 flex items-center justify-center p-8 bg-[#0A0A0A]", children: _jsxs(motion.div, { initial: { opacity: 0, x: 20 }, animate: { opacity: 1, x: 0 }, className: "w-full max-w-md space-y-12", children: [_jsxs("div", { className: "space-y-2", children: [_jsxs("h3", { className: "text-4xl font-['Bebas_Neue'] text-white uppercase", children: ["SECURITY ", _jsx("span", { className: "text-[#FF7F11]", children: "RECOVERY" })] }), _jsx("p", { className: "text-[10px] font-['Space_Mono'] text-white/40 uppercase tracking-[0.3em]", children: "Prosedur pemulihan kunci akses digital" })] }), _jsxs("form", { onSubmit: handleSubmit, className: "space-y-6", children: [_jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-[10px] font-['Space_Mono'] text-[#FF7F11] uppercase tracking-widest font-black", children: "Username (NIK)" }), _jsxs("div", { className: "relative", children: [_jsx("input", { type: "text", maxLength: 16, value: nik, onChange: (e) => setNik(e.target.value.replace(/\D/g, '')), className: "w-full bg-[#111111] border border-[#262626] text-white p-6 outline-none focus:border-[#FF7F11] font-['Barlow_Condensed'] text-3xl tracking-widest transition-all rounded-none", placeholder: "3271XXXXXXXXXXXX" }), isResolving && _jsx("div", { className: "absolute right-6 top-1/2 -translate-y-1/2 w-5 h-5 border-2 border-[#FF7F11] border-t-transparent rounded-full animate-spin" })] })] }), _jsx(AnimatePresence, { children: resolvedName && (_jsxs(motion.div, { initial: { height: 0, opacity: 0 }, animate: { height: 'auto', opacity: 1 }, exit: { height: 0, opacity: 0 }, className: "space-y-2 overflow-hidden", children: [_jsx("label", { className: "text-[10px] font-['Space_Mono'] text-emerald-500 uppercase tracking-widest font-black italic", children: "Identitas Terverifikasi" }), _jsx("input", { type: "text", readOnly: true, value: resolvedName, className: "w-full bg-emerald-500/5 border border-emerald-500/30 text-emerald-500 p-6 font-['Bebas_Neue'] text-3xl tracking-wider uppercase rounded-none" })] })) }), _jsxs("div", { className: "grid grid-cols-1 gap-6", children: [_jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-[10px] font-['Space_Mono'] text-[#FF7F11] uppercase tracking-widest font-black", children: "Password Baru" }), _jsx("input", { type: "password", value: newPassword, onChange: (e) => setNewPassword(e.target.value), className: "w-full bg-[#111111] border border-[#262626] text-white p-6 outline-none focus:border-[#FF7F11] text-xl transition-all rounded-none", placeholder: "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022" })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-[10px] font-['Space_Mono'] text-[#FF7F11] uppercase tracking-widest font-black", children: "Konfirmasi Password Baru" }), _jsx("input", { type: "password", value: confirmPassword, onChange: (e) => setConfirmPassword(e.target.value), className: "w-full bg-[#111111] border border-[#262626] text-white p-6 outline-none focus:border-[#FF7F11] text-xl transition-all rounded-none", placeholder: "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022" })] })] }), error && _jsx("p", { className: "text-xs text-red-500 font-['Space_Mono'] uppercase tracking-tight bg-red-500/10 p-4 border-l-2 border-red-500", children: error }), success && _jsx("p", { className: "text-xs text-emerald-500 font-['Space_Mono'] uppercase tracking-tight bg-emerald-500/10 p-4 border-l-2 border-emerald-500", children: success }), _jsx(Button, { type: "submit", loading: loading, disabled: !resolvedName, className: "w-full py-8 !bg-[#FF7F11] hover:!bg-white hover:!text-[#0A0A0A] font-['Bebas_Neue'] text-4xl uppercase shadow-2xl disabled:opacity-30 transition-all duration-500 translate-y-2 rounded-none", children: "SET ULANG KUNCI \u2192" }), _jsx("div", { className: "text-center pt-8 border-t border-[#262626]", children: _jsxs("p", { className: "text-[10px] font-['Space_Mono'] text-white/30 uppercase tracking-widest", children: ["Sudah ingat? ", _jsx(Link, { to: "/login", className: "text-[#FF7F11] hover:underline", children: "Kembali ke Login" })] }) })] })] }) })] }));
}
