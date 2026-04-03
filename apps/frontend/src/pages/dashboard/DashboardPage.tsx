import { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import { pendudukApi, suratApi } from "@/lib/mcp-client";
import { getUser } from "@/lib/auth";

interface DashboardStats {
  penduduk: number;
  draft: number;
  verifikasi: number;
  selesai: number;
}

export function DashboardPage() {
  const user = getUser();
  const [stats, setStats] = useState<DashboardStats>({
    penduduk: 0,
    draft: 0,
    verifikasi: 0,
    selesai: 0,
  });
  const [recentPenduduk, setRecentPenduduk] = useState<any[]>([]);
  const [recentSurat, setRecentSurat] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastSync, setLastSync] = useState<Date | null>(null);

  const loadDashboard = useCallback(async () => {
    if (!user) {
      setLoading(false);
      setError("Sesi pengguna tidak ditemukan. Silakan login ulang.");
      return;
    }
    setLoading(true);
    setError("");

    try {
      const [
        pendudukStats,
        draftRes,
        verifRes,
        selesaiRes,
        pendudukRes,
        suratRes,
      ] = await Promise.all([
        pendudukApi.stats(user.tenantId),
        suratApi.list(user.tenantId, "DRAFT", 1, 1),
        suratApi.list(user.tenantId, "VERIFIKASI", 1, 1),
        suratApi.list(user.tenantId, "SELESAI", 1, 1),
        pendudukApi.list(user.tenantId, undefined, 1, 5),
        suratApi.list(user.tenantId, "ALL", 1, 5),
      ]);

      setStats({
        penduduk: Number((pendudukStats as any)?.data?.totalPenduduk ?? 0),
        draft: Number((draftRes as any)?.data?.total ?? 0),
        verifikasi: Number((verifRes as any)?.data?.total ?? 0),
        selesai: Number((selesaiRes as any)?.data?.total ?? 0),
      });

      setRecentPenduduk((pendudukRes as any)?.data?.data ?? []);
      setRecentSurat((suratRes as any)?.data?.data ?? []);
      setLastSync(new Date());

      if (
        !pendudukStats.success ||
        !draftRes.success ||
        !verifRes.success ||
        !selesaiRes.success
      ) {
        const responses: any[] = [
          pendudukStats,
          draftRes,
          verifRes,
          selesaiRes,
          pendudukRes,
          suratRes,
        ];
        const firstFailedMessage = responses.find(
          (item) => !item.success,
        )?.message;

        setError(
          firstFailedMessage ||
            "Sebagian data dashboard belum berhasil dimuat.",
        );
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal memuat data dashboard",
      );
    } finally {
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

  return (
    <div className="space-y-10 pb-20">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 border-b border-border pb-8">
        <div>
          <h2 className="text-5xl md:text-6xl font-['Oswald'] font-black tracking-tight uppercase">
            Dashboard <span className="text-primary">Layanan Desa</span>
          </h2>
          <p className="text-sm text-muted mt-2">
            Ringkasan data real-time dari modul penduduk dan surat.
          </p>
          {lastSync && (
            <p className="text-xs text-muted mt-2">
              Sinkron terakhir: {lastSync.toLocaleTimeString("id-ID")}
            </p>
          )}
        </div>
        <button
          onClick={loadDashboard}
          className="px-6 py-3 bg-primary text-black text-xs font-bold tracking-[0.2em] uppercase hover:brightness-95 transition"
        >
          Sinkronkan Data
        </button>
      </div>

      {error && (
        <div className="px-5 py-4 border border-[#f3b3b3] bg-[#fff3f3] text-[#8a1f1f] text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card, idx) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.06 }}
            className="bg-card border border-border p-6"
          >
            <p className="text-xs text-muted uppercase tracking-[0.15em]">
              {card.label}
            </p>
            <p className="text-5xl font-['Oswald'] font-bold mt-3 leading-none">
              {loading ? "..." : card.value.toLocaleString("id-ID")}
            </p>
            <p className="text-xs text-muted mt-3">{card.sub}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <section className="bg-card border border-border p-6">
          <h3 className="text-lg font-['Oswald'] uppercase mb-4">
            Penduduk Terbaru
          </h3>
          <div className="space-y-3">
            {recentPenduduk.length === 0 && !loading && (
              <p className="text-sm text-muted">
                Belum ada data penduduk untuk ditampilkan.
              </p>
            )}
            {recentPenduduk.map((item, idx) => (
              <div
                key={item.id || idx}
                className="p-4 border border-border bg-[#fafafa]"
              >
                <p className="font-semibold">{item.nama || "Tanpa Nama"}</p>
                <p className="text-xs text-muted mt-1">
                  NIK: {item.nikMasked || "-"} • Dusun: {item.dusun || "-"}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-card border border-border p-6">
          <h3 className="text-lg font-['Oswald'] uppercase mb-4">
            Surat Terbaru
          </h3>
          <div className="space-y-3">
            {recentSurat.length === 0 && !loading && (
              <p className="text-sm text-muted">
                Belum ada data surat untuk ditampilkan.
              </p>
            )}
            {recentSurat.map((item, idx) => (
              <div
                key={item.id || idx}
                className="p-4 border border-border bg-[#fafafa]"
              >
                <p className="font-semibold uppercase">
                  {item.templateName || item.tipe || "Surat"}
                </p>
                <p className="text-xs text-muted mt-1">
                  Pemohon: {item.nama || "-"} • Status: {item.status || "-"}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
