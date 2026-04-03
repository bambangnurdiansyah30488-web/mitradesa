import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { MultiDirScrollTitle } from "../../components/ui/MultiDirScrollTitle";
import { suratApi, profilApi, getTenantDomain } from "../../lib/mcp-client";

export default function TrackingPage() {
  const [tenantId, setTenantId] = useState("");
  const [resi, setResi] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const domain = getTenantDomain();
    profilApi.getTenantByDomain(domain).then((res: any) => {
      if (res.success) setTenantId(res.data.id);
    });
  }, []);

  const handleTrack = async () => {
    if (!resi || !tenantId) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await suratApi.get(tenantId, resi);
      if (res.success) {
        setResult(res.data);
      } else {
        setError(res.message || "Nomor resi tidak ditemukan");
      }
    } catch (err) {
      setError("Terjadi kesalahan saat memeriksa data");
    } finally {
      setLoading(false);
    }
  };

  const getStatusStep = (status: string) => {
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

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white">
      {/* Header */}
      <div className="bg-[#1A1A1A] pt-40 pb-20 border-b border-white/5">
        <div className="max-w-7xl mx-auto px-16">
          <MultiDirScrollTitle
            lines={["Lacak Status", "Permohonan Surat."]}
            variant="dark"
          />
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-16 py-32 space-y-20">
        {/* Search Box */}
        <div className="bg-[#111111] p-12 border border-white/5 space-y-10">
          <div className="space-y-4">
            <label className="text-[10px] font-['Space_Mono'] uppercase tracking-[0.4em] text-[#FF7F11] font-bold">
              Masukkan Nomor Resi
            </label>
            <div className="flex flex-col sm:flex-row gap-6">
              <input
                type="text"
                value={resi}
                onChange={(e) => setResi(e.target.value.trim())}
                placeholder="CONTOH: 550e8400-e29b-41d4-a716-446655440000"
                className="flex-1 bg-transparent border-b border-white/10 outline-none py-6 text-2xl font-['Barlow_Condensed'] font-bold tracking-tight focus:border-[#FF7F11] transition-all"
              />
              <button
                onClick={handleTrack}
                disabled={loading || resi.length < 10}
                className="px-12 py-6 bg-white text-black font-['Bebas_Neue'] text-3xl uppercase hover:bg-[#FF7F11] hover:text-white transition-all disabled:opacity-30"
              >
                {loading ? "MENCARI..." : "LACAK →"}
              </button>
            </div>
          </div>
          {error && (
            <p className="text-red-500 font-['Space_Mono'] text-xs uppercase">
              ⚠️ {error}
            </p>
          )}
        </div>

        {/* Tracking Result */}
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-16"
          >
            {/* Multi-step Logic */}
            <div className="grid grid-cols-3 gap-4 border-t border-white/5 pt-12 relative">
              {[
                { step: 1, label: "DRAFT", desc: "Data Tersimpan" },
                { step: 2, label: "VERIFIKASI", desc: "Peninjauan Admin" },
                { step: 3, label: "SELESAI", desc: "Digital Document" },
              ].map((s) => (
                <div key={s.step} className="space-y-4">
                  <div
                    className={`h-2 transition-all duration-1000 ${currentStep >= s.step ? "bg-[#FF7F11]" : "bg-white/5"}`}
                  />
                  <div className="space-y-1">
                    <h4
                      className={`text-[10px] font-['Space_Mono'] font-bold ${currentStep >= s.step ? "text-[#FF7F11]" : "text-white/20"}`}
                    >
                      {s.label}
                    </h4>
                    <p className="text-sm font-['Barlow_Condensed'] uppercase tracking-tighter opacity-40">
                      {s.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Basic Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 bg-white/[0.02] p-12 border border-white/5">
              <div className="space-y-2">
                <label className="text-[9px] font-['Space_Mono'] uppercase tracking-widest text-white/30">
                  Nama Pemohon
                </label>
                <div className="text-4xl font-['Bebas_Neue'] uppercase text-[#FF7F11]">
                  {result.penduduk.nama}
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[9px] font-['Space_Mono'] uppercase tracking-widest text-white/30">
                  Status Saat Ini
                </label>
                <div
                  className={`text-4xl font-['Bebas_Neue'] uppercase ${result.submission.status === "DITOLAK" ? "text-red-500" : "text-white"}`}
                >
                  {result.submission.status}
                </div>
              </div>
              <div className="space-y-2 md:col-span-2">
                <label className="text-[9px] font-['Space_Mono'] uppercase tracking-widest text-white/30">
                  Tanggal Pengajuan
                </label>
                <div className="text-xl font-['Barlow_Condensed'] opacity-60">
                  {new Date(result.submission.createdAt).toLocaleString(
                    "id-ID",
                    { dateStyle: "full", timeStyle: "short" },
                  )}
                </div>
              </div>
            </div>

            {/* Action Section */}
            {result.submission.status === "SELESAI" && (
              <div className="text-center py-10 bg-[#FF7F11]/10 border border-[#FF7F11]/30">
                <p className="font-['Space_Mono'] text-xs text-[#FF7F11] mb-6">
                  Dokumen Elektronik Anda Telah Terbit
                </p>
                <button className="px-16 py-6 bg-[#FF7F11] text-white font-['Bebas_Neue'] text-4xl uppercase shadow-[0_0_50px_rgba(255,127,17,0.3)] hover:scale-105 transition-all">
                  DOWNLOAD PDF SERTIFIKAT →
                </button>
              </div>
            )}

            {result.submission.status === "DITOLAK" && (
              <div className="p-10 border-2 border-dashed border-red-500/20 bg-red-500/5 text-center">
                <h4 className="text-red-500 font-['Bebas_Neue'] text-4xl mb-2">
                  PENGAJUAN DITOLAK
                </h4>
                <p className="text-white/40 text-sm font-['Raleway']">
                  Maaf, data yang anda masukkan tidak valid. Silakan hubungi
                  operator desa.
                </p>
              </div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}
