import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { MultiDirScrollTitle } from "../../components/ui/MultiDirScrollTitle";
import { suratApi, profilApi, getTenantDomain } from "../../lib/mcp-client";
export default function TrackingPage() {
    const [tenantId, setTenantId] = useState("");
    const [resi, setResi] = useState("");
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState("");
    useEffect(() => {
        const domain = getTenantDomain();
        profilApi.getTenantByDomain(domain).then((res) => {
            if (res.success)
                setTenantId(res.data.id);
        });
    }, []);
    const handleTrack = async () => {
        if (!resi || !tenantId)
            return;
        setLoading(true);
        setError("");
        setResult(null);
        try {
            const res = await suratApi.get(tenantId, resi);
            if (res.success) {
                setResult(res.data);
            }
            else {
                setError(res.message || "Nomor resi tidak ditemukan");
            }
        }
        catch (err) {
            setError("Terjadi kesalahan saat memeriksa data");
        }
        finally {
            setLoading(false);
        }
    };
    const getStatusStep = (status) => {
        switch (status) {
            case "DRAFT":
                return 1;
            case "VERIFIKASI":
                return 2;
            case "SELESAI":
                return 3;
            case "DITOLAK":
                return -1;
            default:
                return 0;
        }
    };
    const currentStep = result ? getStatusStep(result.submission.status) : 0;
    return (_jsxs("div", { className: "min-h-screen bg-[#0A0A0A] text-white", children: [_jsx("div", { className: "bg-[#1A1A1A] pt-40 pb-20 border-b border-white/5", children: _jsx("div", { className: "max-w-7xl mx-auto px-16", children: _jsx(MultiDirScrollTitle, { lines: ["Lacak Status", "Permohonan Surat."], variant: "dark" }) }) }), _jsxs("div", { className: "max-w-4xl mx-auto px-16 py-32 space-y-20", children: [_jsxs("div", { className: "bg-[#111111] p-12 border border-white/5 space-y-10", children: [_jsxs("div", { className: "space-y-4", children: [_jsx("label", { className: "text-[10px] font-['Space_Mono'] uppercase tracking-[0.4em] text-[#FF7F11] font-bold", children: "Masukkan Nomor Resi" }), _jsxs("div", { className: "flex flex-col sm:flex-row gap-6", children: [_jsx("input", { type: "text", value: resi, onChange: (e) => setResi(e.target.value.trim()), placeholder: "CONTOH: 550e8400-e29b-41d4-a716-446655440000", className: "flex-1 bg-transparent border-b border-white/10 outline-none py-6 text-2xl font-['Barlow_Condensed'] font-bold tracking-tight focus:border-[#FF7F11] transition-all" }), _jsx("button", { onClick: handleTrack, disabled: loading || resi.length < 10, className: "px-12 py-6 bg-white text-black font-['Bebas_Neue'] text-3xl uppercase hover:bg-[#FF7F11] hover:text-white transition-all disabled:opacity-30", children: loading ? "MENCARI..." : "LACAK →" })] })] }), error && (_jsxs("p", { className: "text-red-500 font-['Space_Mono'] text-xs uppercase", children: ["\u26A0\uFE0F ", error] }))] }), result && (_jsxs(motion.div, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, className: "space-y-16", children: [_jsx("div", { className: "grid grid-cols-3 gap-4 border-t border-white/5 pt-12 relative", children: [
                                    { step: 1, label: "DRAFT", desc: "Data Tersimpan" },
                                    { step: 2, label: "VERIFIKASI", desc: "Peninjauan Admin" },
                                    { step: 3, label: "SELESAI", desc: "Digital Document" },
                                ].map((s) => (_jsxs("div", { className: "space-y-4", children: [_jsx("div", { className: `h-2 transition-all duration-1000 ${currentStep >= s.step ? "bg-[#FF7F11]" : "bg-white/5"}` }), _jsxs("div", { className: "space-y-1", children: [_jsx("h4", { className: `text-[10px] font-['Space_Mono'] font-bold ${currentStep >= s.step ? "text-[#FF7F11]" : "text-white/20"}`, children: s.label }), _jsx("p", { className: "text-sm font-['Barlow_Condensed'] uppercase tracking-tighter opacity-40", children: s.desc })] })] }, s.step))) }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-12 bg-white/[0.02] p-12 border border-white/5", children: [_jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-[9px] font-['Space_Mono'] uppercase tracking-widest text-white/30", children: "Nama Pemohon" }), _jsx("div", { className: "text-4xl font-['Bebas_Neue'] uppercase text-[#FF7F11]", children: result.penduduk.nama })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-[9px] font-['Space_Mono'] uppercase tracking-widest text-white/30", children: "Status Saat Ini" }), _jsx("div", { className: `text-4xl font-['Bebas_Neue'] uppercase ${result.submission.status === "DITOLAK" ? "text-red-500" : "text-white"}`, children: result.submission.status })] }), _jsxs("div", { className: "space-y-2 md:col-span-2", children: [_jsx("label", { className: "text-[9px] font-['Space_Mono'] uppercase tracking-widest text-white/30", children: "Tanggal Pengajuan" }), _jsx("div", { className: "text-xl font-['Barlow_Condensed'] opacity-60", children: new Date(result.submission.createdAt).toLocaleString("id-ID", { dateStyle: "full", timeStyle: "short" }) })] })] }), result.submission.status === "SELESAI" && (_jsxs("div", { className: "text-center py-10 bg-[#FF7F11]/10 border border-[#FF7F11]/30", children: [_jsx("p", { className: "font-['Space_Mono'] text-xs text-[#FF7F11] mb-6", children: "Dokumen Elektronik Anda Telah Terbit" }), _jsx("button", { className: "px-16 py-6 bg-[#FF7F11] text-white font-['Bebas_Neue'] text-4xl uppercase shadow-[0_0_50px_rgba(255,127,17,0.3)] hover:scale-105 transition-all", children: "DOWNLOAD PDF SERTIFIKAT \u2192" })] })), result.submission.status === "DITOLAK" && (_jsxs("div", { className: "p-10 border-2 border-dashed border-red-500/20 bg-red-500/5 text-center", children: [_jsx("h4", { className: "text-red-500 font-['Bebas_Neue'] text-4xl mb-2", children: "PENGAJUAN DITOLAK" }), _jsx("p", { className: "text-white/40 text-sm font-['Raleway']", children: "Maaf, data yang anda masukkan tidak valid. Silakan hubungi operator desa." })] }))] }))] })] }));
}
