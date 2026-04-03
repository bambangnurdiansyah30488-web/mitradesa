import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import { pendudukApi, suratApi } from "@/lib/mcp-client";
import { getUser } from "@/lib/auth";
export function DashboardPage() {
    const user = getUser();
    const [stats, setStats] = useState({
        penduduk: 0,
        draft: 0,
        verifikasi: 0,
        selesai: 0,
    });
    const [recentPenduduk, setRecentPenduduk] = useState([]);
    const [recentSurat, setRecentSurat] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [lastSync, setLastSync] = useState(null);
    const loadDashboard = useCallback(async () => {
        if (!user) {
            setLoading(false);
            setError("Sesi pengguna tidak ditemukan. Silakan login ulang.");
            return;
        }
        setLoading(true);
        setError("");
        try {
            const [pendudukStats, draftRes, verifRes, selesaiRes, pendudukRes, suratRes,] = await Promise.all([
                pendudukApi.stats(user.tenantId),
                suratApi.list(user.tenantId, "DRAFT", 1, 1),
                suratApi.list(user.tenantId, "VERIFIKASI", 1, 1),
                suratApi.list(user.tenantId, "SELESAI", 1, 1),
                pendudukApi.list(user.tenantId, undefined, 1, 5),
                suratApi.list(user.tenantId, "ALL", 1, 5),
            ]);
            setStats({
                penduduk: Number(pendudukStats?.data?.totalPenduduk ?? 0),
                draft: Number(draftRes?.data?.total ?? 0),
                verifikasi: Number(verifRes?.data?.total ?? 0),
                selesai: Number(selesaiRes?.data?.total ?? 0),
            });
            setRecentPenduduk(pendudukRes?.data?.data ?? []);
            setRecentSurat(suratRes?.data?.data ?? []);
            setLastSync(new Date());
            if (!pendudukStats.success ||
                !draftRes.success ||
                !verifRes.success ||
                !selesaiRes.success) {
                const responses = [
                    pendudukStats,
                    draftRes,
                    verifRes,
                    selesaiRes,
                    pendudukRes,
                    suratRes,
                ];
                const firstFailedMessage = responses.find((item) => !item.success)?.message;
                setError(firstFailedMessage ||
                    "Sebagian data dashboard belum berhasil dimuat.");
            }
        }
        catch (err) {
            setError(err instanceof Error ? err.message : "Gagal memuat data dashboard");
        }
        finally {
            setLoading(false);
        }
    }, [user]);
    useEffect(() => {
        loadDashboard();
    }, [loadDashboard]);
    const cards = [
        {
            label: "Total Penduduk",
            value: stats.penduduk,
            sub: "Data kependudukan",
        },
        { label: "Draft Surat", value: stats.draft, sub: "Menunggu pengajuan" },
        {
            label: "Perlu Verifikasi",
            value: stats.verifikasi,
            sub: "Butuh tindak lanjut",
        },
        { label: "Surat Selesai", value: stats.selesai, sub: "Dokumen terbit" },
    ];
    return (_jsxs("div", { className: "space-y-10 pb-20", children: [_jsxs("div", { className: "flex flex-col md:flex-row md:items-end md:justify-between gap-6 border-b border-border pb-8", children: [_jsxs("div", { children: [_jsxs("h2", { className: "text-5xl md:text-6xl font-['Oswald'] font-black tracking-tight uppercase", children: ["Dashboard ", _jsx("span", { className: "text-primary", children: "Layanan Desa" })] }), _jsx("p", { className: "text-sm text-muted mt-2", children: "Ringkasan data real-time dari modul penduduk dan surat." }), lastSync && (_jsxs("p", { className: "text-xs text-muted mt-2", children: ["Sinkron terakhir: ", lastSync.toLocaleTimeString("id-ID")] }))] }), _jsx("button", { onClick: loadDashboard, className: "px-6 py-3 bg-primary text-black text-xs font-bold tracking-[0.2em] uppercase hover:brightness-95 transition", children: "Sinkronkan Data" })] }), error && (_jsx("div", { className: "px-5 py-4 border border-[#f3b3b3] bg-[#fff3f3] text-[#8a1f1f] text-sm", children: error })), _jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4", children: cards.map((card, idx) => (_jsxs(motion.div, { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, transition: { delay: idx * 0.06 }, className: "bg-card border border-border p-6", children: [_jsx("p", { className: "text-xs text-muted uppercase tracking-[0.15em]", children: card.label }), _jsx("p", { className: "text-5xl font-['Oswald'] font-bold mt-3 leading-none", children: loading ? "..." : card.value.toLocaleString("id-ID") }), _jsx("p", { className: "text-xs text-muted mt-3", children: card.sub })] }, card.label))) }), _jsxs("div", { className: "grid grid-cols-1 xl:grid-cols-2 gap-6", children: [_jsxs("section", { className: "bg-card border border-border p-6", children: [_jsx("h3", { className: "text-lg font-['Oswald'] uppercase mb-4", children: "Penduduk Terbaru" }), _jsxs("div", { className: "space-y-3", children: [recentPenduduk.length === 0 && !loading && (_jsx("p", { className: "text-sm text-muted", children: "Belum ada data penduduk untuk ditampilkan." })), recentPenduduk.map((item, idx) => (_jsxs("div", { className: "p-4 border border-border bg-[#fafafa]", children: [_jsx("p", { className: "font-semibold", children: item.nama || "Tanpa Nama" }), _jsxs("p", { className: "text-xs text-muted mt-1", children: ["NIK: ", item.nikMasked || "-", " \u2022 Dusun: ", item.dusun || "-"] })] }, item.id || idx)))] })] }), _jsxs("section", { className: "bg-card border border-border p-6", children: [_jsx("h3", { className: "text-lg font-['Oswald'] uppercase mb-4", children: "Surat Terbaru" }), _jsxs("div", { className: "space-y-3", children: [recentSurat.length === 0 && !loading && (_jsx("p", { className: "text-sm text-muted", children: "Belum ada data surat untuk ditampilkan." })), recentSurat.map((item, idx) => (_jsxs("div", { className: "p-4 border border-border bg-[#fafafa]", children: [_jsx("p", { className: "font-semibold uppercase", children: item.templateName || item.tipe || "Surat" }), _jsxs("p", { className: "text-xs text-muted mt-1", children: ["Pemohon: ", item.nama || "-", " \u2022 Status: ", item.status || "-"] })] }, item.id || idx)))] })] })] })] }));
}
