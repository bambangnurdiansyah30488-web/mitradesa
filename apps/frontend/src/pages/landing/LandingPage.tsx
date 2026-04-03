import { useState, useEffect, useRef, type ReactNode } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { Link } from "react-router-dom";
import { profilApi, informasiApi, getTenantDomain } from "@/lib/mcp-client";

// Framer Motion variants for staggered animations
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
    },
  },
};

export function LandingPage() {
  const reduceMotion = useReducedMotion();
  const [villageName, setVillageName] = useState("MITRA");
  const [news, setNews] = useState<any[]>([]);
  const [gallery, setGallery] = useState<any[]>([]);
  const [finance, setFinance] = useState<any>(null);
  const [heroImage] = useState("/assets/landing/kades.png");
  const [tenantId, setTenantId] = useState("");
  const [consultForm, setConsultForm] = useState({
    nama: "",
    kontak: "",
    pesan: "",
  });
  const [consultSubmitting, setConsultSubmitting] = useState(false);
  const [consultNotice, setConsultNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // Parallax effects
  const yHeroObject = useTransform(scrollYProgress, [0, 0.3], [0, 70]);

  useEffect(() => {
    profilApi
      .getTenantByDomain(getTenantDomain())
      .then((res: any) => {
        if (res.success && res.data) {
          const tid = res.data.id;
          setTenantId(tid);
          setVillageName(res.data.name?.toUpperCase() || "MITRA");
          fetchEcosystemData(tid);
        }
      })
      .catch((err) => {
        console.error("Failed to resolve tenant:", err);
      });
  }, []);

  const fetchEcosystemData = async (tid: string) => {
    // News for the grid
    informasiApi
      .newsList(tid, 6)
      .then((res: any) => {
        if (res.success && res.data) {
          setNews(
            res.data.map((n: any) => ({
              ...n,
              image: n.gambar || "/assets/landing/seruni1.jpg",
            })),
          );
        }
      })
      .catch((err) => {
        console.error("Failed to fetch news:", err);
      });

    // Gallery
    informasiApi
      .galleryList(tid)
      .then((res: any) => {
        if (res.success && res.data) setGallery(res.data);
      })
      .catch((err) => {
        console.error("Failed to fetch gallery:", err);
      });

    // Finance / APBDes Summary
    informasiApi
      .financeSummary(tid, 2024)
      .then((res: any) => {
        if (res.success && res.data) setFinance(res.data);
      })
      .catch((err) => {
        console.error("Failed to fetch finance summary:", err);
      });
  };

  const handleConsultSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!tenantId) {
      setConsultNotice({
        type: "error",
        text: "Tenant belum terdeteksi. Silakan muat ulang halaman.",
      });
      return;
    }

    if (!consultForm.nama.trim() || !consultForm.pesan.trim()) {
      setConsultNotice({
        type: "error",
        text: "Nama dan pesan konsultasi wajib diisi.",
      });
      return;
    }

    try {
      setConsultSubmitting(true);
      const res = await informasiApi.laporanSubmit({
        tenantId,
        nama: consultForm.nama.trim(),
        kontak: consultForm.kontak.trim() || undefined,
        isiLaporan: consultForm.pesan.trim(),
      });

      if (res.success) {
        setConsultNotice({
          type: "success",
          text: "Konsultasi berhasil dikirim. Tim desa akan menindaklanjuti.",
        });
        setConsultForm({ nama: "", kontak: "", pesan: "" });
      } else {
        setConsultNotice({
          type: "error",
          text: res.message || "Gagal mengirim konsultasi.",
        });
      }
    } catch (err) {
      setConsultNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Terjadi kesalahan sistem.",
      });
    } finally {
      setConsultSubmitting(false);
    }
  };

  const pendapatan = Number(finance?.pendapatan || 0);
  const belanja = Number(finance?.belanja || 0);
  const sisa = Math.max(pendapatan - belanja, 0);
  const belanjaPct =
    pendapatan > 0 ? Math.min((belanja / pendapatan) * 100, 100) : 0;
  const sisaPct = pendapatan > 0 ? Math.min((sisa / pendapatan) * 100, 100) : 0;
  const efisiensiPct = pendapatan > 0 ? Math.max(100 - belanjaPct, 0) : 0;

  const budgetCards = [
    { label: "Pendapatan", value: "100%", raw: 100, color: "var(--primary)" },
    {
      label: "Belanja",
      value: `${belanjaPct.toFixed(1)}%`,
      raw: belanjaPct,
      color: "#111111",
    },
    {
      label: "Sisa Anggaran",
      value: `${sisaPct.toFixed(1)}%`,
      raw: sisaPct,
      color: "#666666",
    },
    {
      label: "Efisiensi",
      value: `${efisiensiPct.toFixed(1)}%`,
      raw: efisiensiPct,
      color: "var(--primary)",
    },
  ];

  const formatMillion = (value: number) =>
    `Rp ${(value / 1000000).toFixed(1)}M`;
  const shownNews = news.slice(0, 6);
  const shownGallery = gallery.slice(0, 8);

  const formatNewsDate = (publishedAt?: string) => {
    if (!publishedAt) return "Tanggal belum tersedia";
    const date = new Date(publishedAt);
    if (Number.isNaN(date.getTime())) return "Tanggal belum tersedia";
    return date.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getSectionMotion = (direction: "left" | "right") => ({
    initial: reduceMotion
      ? { opacity: 1, x: 0 }
      : { opacity: 0, x: direction === "left" ? -70 : 70 },
    whileInView: { opacity: 1, x: 0 },
    viewport: { once: true, amount: 0.2 },
    transition: {
      duration: reduceMotion ? 0 : 0.85,
      ease: [0.16, 1, 0.3, 1] as const,
    },
  });

  return (
    <div
      ref={containerRef}
      className="bg-bg text-text overflow-hidden selection:bg-primary selection:text-black font-['Poppins']"
    >
      <div className="grain-layer" />

      {/* ─── 1. Hero Section ──────────────────────────────────────────────────────── */}
      <motion.section
        {...getSectionMotion("left")}
        className="relative min-h-[100svh] flex flex-col justify-end px-6 lg:px-20 pb-14 md:pb-16 lg:pb-20 overflow-hidden bg-bg"
      >
        {/* Background Layer with Dark Filter */}
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-grid-pattern opacity-20" />
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-bg to-transparent z-10" />
        </div>

        {/* Marquee Layer (Behind Character) */}
        <div className="absolute top-10 md:top-12 lg:top-14 left-0 w-full overflow-hidden z-10 pointer-events-none opacity-50">
          <div className="flex whitespace-nowrap animate-marquee-slow">
            <span className="text-[clamp(5rem,18vw,250px)] font-['Oswald'] font-black text-white px-20 uppercase tracking-tighter">
              {villageName} • {villageName} • {villageName}
            </span>
            <span className="text-[clamp(5rem,18vw,250px)] font-['Oswald'] font-black text-white px-20 uppercase tracking-tighter">
              {villageName} • {villageName} • {villageName}
            </span>
          </div>
        </div>

        {/* Character Layer (Centered Mascot) */}
        <motion.div
          style={{ y: yHeroObject }}
          className="absolute top-0 sm:top-1 md:top-2 lg:top-3 left-1/2 -translate-x-1/2 w-[78vw] h-[78vw] sm:w-[65vw] sm:h-[65vw] md:w-[72vh] md:h-[72vh] lg:w-[90vh] lg:h-[90vh] max-w-[800px] max-h-[800px] z-20 pointer-events-none flex items-start justify-center"
        >
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="w-full h-full relative"
          >
            <img
              src={heroImage}
              alt="Kades Character"
              fetchPriority="high"
              className="w-full h-full object-contain object-top -translate-y-[6%] filter drop-shadow-[0_-30px_80px_rgba(255,127,17,0.18)]"
            />
          </motion.div>
        </motion.div>

        {/* Title & Subtitle (Left Bottom) */}
        <div className="absolute z-30 left-6 lg:left-20 bottom-10 md:bottom-12 lg:bottom-14 max-w-[34rem] lg:max-w-[42rem] space-y-3 md:space-y-4">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            <h1 className="text-[50px] font-['Oswald'] font-black leading-[1] tracking-tight text-white uppercase transform -skew-x-2">
              Modern <br />
              <span className="text-primary italic">Govern.</span>
            </h1>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.5 }}
            className="flex items-center gap-6"
          >
            <div className="w-12 h-[2px] bg-primary" />
            <p className="text-[14px] font-light text-muted tracking-wide font-mono max-w-md">
              [ STATUS: CONNECTED ] <br />
              Membangun masa depan{" "}
              <span className="text-white font-bold">{villageName}</span> secara
              presisi.
            </p>
          </motion.div>
        </div>

        {/* Floating Scroll Indicator */}
        <div className="absolute bottom-10 right-10 z-30 flex flex-col items-end gap-3 hidden md:flex">
          <div className="text-[10px] font-mono font-bold tracking-[0.5em] text-primary uppercase rotate-90 origin-right translate-y-12">
            Explore Sys
          </div>
          <div className="w-[1px] h-24 bg-gradient-to-b from-primary to-transparent" />
        </div>
      </motion.section>

      {/* ─── 2. Statement 1 ───────────────────────────────────────────────────────── */}
      <motion.section
        {...getSectionMotion("right")}
        className="py-20 md:py-32 px-6 lg:px-20 border-y border-black/10 relative z-10 bg-white text-black"
      >
        <div className="absolute inset-0 bg-grid-pattern opacity-5 pointer-events-none" />
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={containerVariants}
          className="max-w-7xl mx-auto relative z-10"
        >
          <SlidingSectionTitle
            direction="left"
            className="text-5xl md:text-7xl lg:text-[9rem] font-black leading-[0.85] tracking-tighter text-black uppercase transform -skew-x-2"
          >
            INOVATIF. <br />
            <span className="text-black/30">TRANSPARAN.</span>
            <br />
            DIGITAL.
          </SlidingSectionTitle>
        </motion.div>
      </motion.section>

      {/* ─── 3. Projects/Grid Section (News) ───────────────────────────────────────────── */}
      <motion.section
        {...getSectionMotion("left")}
        className="py-16 md:py-20 px-6 lg:px-20 bg-[#F2F2F2] relative z-10 text-black"
      >
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-end mb-10 md:mb-16 border-b border-black/10 pb-6 uppercase font-black tracking-[0.2em]">
            <SlidingSectionTitle
              direction="left"
              className="text-xl text-primary font-mono"
            >
              [ BERITA TERKINI ]
            </SlidingSectionTitle>
            <Link
              to="/informasi/berita"
              className="text-[10px] text-black/50 hover:text-black transition-all duration-300 font-mono"
            >
              VIEW_ALL / 06
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-black/10 border border-black/10">
            {shownNews.map((item, idx) => (
              <motion.div
                key={item.id || idx}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="aspect-[4/5] relative overflow-hidden group bg-white cursor-pointer"
              >
                <Link
                  to={
                    item.slug ? `/informasi/${item.slug}` : "/informasi/berita"
                  }
                >
                  <img
                    src={item.image}
                    alt={item.judul}
                    loading="lazy"
                    className="w-full h-full object-cover opacity-60 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700 ease-in-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-80" />
                  <div className="absolute bottom-0 left-0 p-8 w-full">
                    <span className="text-[10px] font-mono text-primary mb-3 block">
                      {formatNewsDate(item.publishedAt)}
                    </span>
                    <h4 className="text-3xl font-['Oswald'] font-bold uppercase leading-[1.1] group-hover:text-primary transition-colors">
                      {item.judul}
                    </h4>
                  </div>
                </Link>
              </motion.div>
            ))}

            {shownNews.length === 0 &&
              Array.from({ length: 3 }).map((_, idx) => (
                <div
                  key={`news-empty-${idx}`}
                  className="aspect-[4/5] bg-white p-8 border border-black/10 flex flex-col justify-end"
                >
                  <p className="text-[10px] font-mono text-primary mb-3">
                    STATUS
                  </p>
                  <h4 className="text-2xl font-['Oswald'] uppercase text-black/80">
                    Berita belum tersedia
                  </h4>
                </div>
              ))}
          </div>
        </div>
      </motion.section>

      {/* ─── 4. Gallery Section ─────────────────────────────────────────────────── */}
      <motion.section
        {...getSectionMotion("right")}
        className="py-16 md:py-24 px-6 lg:px-20 bg-white text-black relative z-10 border-y border-black/10"
      >
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-end mb-16 border-b border-black/10 pb-6 uppercase font-black tracking-[0.2em]">
            <SlidingSectionTitle
              direction="right"
              className="text-xl font-mono text-primary"
            >
              [ GALERI_DESA ]
            </SlidingSectionTitle>
            <Link
              to="/informasi/galeri"
              className="text-[10px] text-black/50 hover:text-black transition-all duration-300 font-mono"
            >
              EXPLORE.EXE
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-1">
            {shownGallery.map((item, idx) => (
              <motion.div
                key={item.id || idx}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.05 }}
                className={`relative overflow-hidden aspect-square group ${idx === 0 || idx === 7 ? "md:col-span-2 md:row-span-2" : ""}`}
              >
                <img
                  src={item.gambar || "/assets/landing/seruni2.jpg"}
                  alt={item.judul || item.nama || "Galeri Desa"}
                  loading="lazy"
                  className="w-full h-full object-cover opacity-40 group-hover:opacity-100 group-hover:scale-110 transition-all duration-700"
                />
                <div className="absolute inset-0 border border-white/0 group-hover:border-primary/50 transition-all duration-500" />
              </motion.div>
            ))}

            {shownGallery.length === 0 &&
              Array.from({ length: 4 }).map((_, idx) => (
                <div
                  key={`gallery-empty-${idx}`}
                  className="aspect-square border border-black/10 bg-black/[0.03] flex items-center justify-center"
                >
                  <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-black/50">
                    Media belum tersedia
                  </span>
                </div>
              ))}
          </div>
        </div>
      </motion.section>

      {/* ─── 5. APBDes Section (Informative) ──────────────────────────────────────── */}
      <motion.section
        {...getSectionMotion("left")}
        className="py-16 md:py-24 px-6 lg:px-20 bg-[#F2F2F2] relative z-10 border-t border-black/10 text-black"
      >
        <div className="absolute inset-0 bg-grid-pattern opacity-5 pointer-events-none" />
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-16 lg:gap-24">
          <div className="lg:col-span-1 space-y-8">
            <SlidingSectionTitle
              direction="left"
              className="text-[10px] font-bold tracking-[0.4em] text-primary uppercase font-space"
            >
              Transparansi Anggaran
            </SlidingSectionTitle>
            <h2 className="text-5xl md:text-6xl font-oswald uppercase leading-[0.9] tracking-tighter text-black">
              Realisasi <br />
              <span className="text-black/40">APBDes 2024.</span>
            </h2>
            <p className="text-lg font-space text-black/60 leading-relaxed uppercase tracking-tight">
              Komitmen kami pada kejujuran publik. Pantau setiap rupiah yang
              dialokasikan untuk pembangunan desa secara real-time.
            </p>
            <div className="pt-8 flex flex-col gap-4 font-space">
              <div className="flex justify-between items-end border-b border-black/10 pb-2 group">
                <span className="text-xs font-bold uppercase text-black/50 group-hover:text-black transition-colors tracking-widest">
                  Pendapatan
                </span>
                <span className="text-2xl font-oswald text-black">
                  {pendapatan > 0 ? formatMillion(pendapatan) : "Rp 0"}
                </span>
              </div>
              <div className="flex justify-between items-end border-b border-black/10 pb-2 group">
                <span className="text-xs font-bold uppercase text-black/50 group-hover:text-black transition-colors tracking-widest">
                  Belanja
                </span>
                <span className="text-2xl font-oswald text-black">
                  {belanja > 0 ? formatMillion(belanja) : "Rp 0"}
                </span>
              </div>
              <div className="flex justify-between items-end border-b border-black/10 pb-2 group text-primary">
                <span className="text-xs font-bold uppercase tracking-widest">
                  Sisa Anggaran
                </span>
                <span className="text-2xl font-oswald">
                  {sisa > 0 ? formatMillion(sisa) : "Rp 0"}
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-px bg-black/10 border border-black/10">
            {budgetCards.map((stat, i) => (
              <div
                key={i}
                className="bg-white p-8 md:p-12 flex flex-col justify-between aspect-square lg:aspect-auto h-60 md:h-72 group hover:bg-[#fafafa] transition-all duration-500"
              >
                <span className="text-[10px] font-space font-bold uppercase tracking-[0.3em] text-black/50 group-hover:text-primary">
                  {stat.label}
                </span>
                <div className="space-y-4">
                  <span
                    className="text-6xl md:text-8xl font-oswald leading-none tracking-tighter"
                    style={{ color: stat.color }}
                  >
                    {stat.value}
                  </span>
                  <div className="w-full h-1 bg-black/10">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{
                        width: `${Math.max(0, Math.min(stat.raw, 100))}%`,
                      }}
                      transition={{ duration: 1.5, ease: "easeOut" }}
                      className="h-full"
                      style={{ backgroundColor: stat.color }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* ─── 6. Konsultasi Warga Section ────────────────────────────────────────── */}
      <motion.section
        {...getSectionMotion("right")}
        className="px-6 lg:px-20 pb-24 md:pb-40 relative z-20 bg-[#FF7F11] text-black"
      >
        <div className="max-w-7xl mx-auto space-y-10 pt-12 md:pt-20">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 border-b border-black/20 pb-6">
            <SlidingSectionTitle
              direction="right"
              className="text-xl md:text-2xl text-black font-mono uppercase tracking-[0.25em]"
            >
              [ KONSULTASI WARGA ]
            </SlidingSectionTitle>
            <p className="text-sm md:text-base text-black/70 max-w-xl">
              Sampaikan pertanyaan, masukan, atau kebutuhan warga secara
              langsung. Tim desa akan memproses laporan konsultasi secara
              terstruktur.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-start">
            <div className="lg:col-span-2 bg-black text-white p-8 md:p-10 space-y-6 border border-black/30">
              <h3 className="text-4xl md:text-5xl font-['Oswald'] uppercase leading-[0.9]">
                Hubungi Tim Desa
              </h3>
              <p className="text-white/70 leading-relaxed">
                Gunakan form ini untuk konsultasi layanan administrasi,
                kependudukan, dan kebutuhan informasi warga.
              </p>
              <div className="space-y-3 text-[11px] font-mono uppercase tracking-[0.2em] text-white/60">
                <p>Response SLA: 1 x 24 Jam</p>
                <p>Prioritas: Laporan Mendesak Diproses Lebih Dulu</p>
              </div>
              <Link
                to="/layanan/lacak-surat"
                className="inline-flex items-center gap-3 text-xs font-mono font-bold uppercase tracking-widest text-primary hover:gap-5 transition-all"
              >
                BUKA TRACKING PORTAL <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <form
              onSubmit={handleConsultSubmit}
              className="lg:col-span-3 bg-white border border-black/10 p-8 md:p-10 space-y-6"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="text"
                  aria-label="Nama warga"
                  placeholder="Nama Lengkap"
                  value={consultForm.nama}
                  onChange={(e) => {
                    setConsultForm((prev) => ({
                      ...prev,
                      nama: e.target.value,
                    }));
                    if (consultNotice) setConsultNotice(null);
                  }}
                  className="w-full bg-[#fafafa] border border-black/20 focus:border-black p-4 text-base outline-none placeholder:text-black/40"
                  required
                />
                <input
                  type="text"
                  aria-label="Kontak warga"
                  placeholder="Nomor WA / Email (Opsional)"
                  value={consultForm.kontak}
                  onChange={(e) => {
                    setConsultForm((prev) => ({
                      ...prev,
                      kontak: e.target.value,
                    }));
                    if (consultNotice) setConsultNotice(null);
                  }}
                  className="w-full bg-[#fafafa] border border-black/20 focus:border-black p-4 text-base outline-none placeholder:text-black/40"
                />
              </div>

              <textarea
                aria-label="Pesan konsultasi"
                placeholder="Tuliskan kebutuhan atau pertanyaan warga secara jelas..."
                value={consultForm.pesan}
                onChange={(e) => {
                  setConsultForm((prev) => ({
                    ...prev,
                    pesan: e.target.value,
                  }));
                  if (consultNotice) setConsultNotice(null);
                }}
                className="w-full min-h-40 bg-[#fafafa] border border-black/20 focus:border-black p-4 text-base outline-none placeholder:text-black/40 resize-y"
                required
              />

              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <button
                  type="submit"
                  disabled={consultSubmitting}
                  className="bg-black text-white px-8 py-4 font-['Oswald'] text-2xl tracking-wider hover:bg-[#222] transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {consultSubmitting ? "MENGIRIM..." : "KIRIM KONSULTASI"}
                </button>

                {consultNotice && (
                  <p
                    className={`text-sm font-medium ${consultNotice.type === "success" ? "text-green-700" : "text-red-700"}`}
                  >
                    {consultNotice.text}
                  </p>
                )}
              </div>
            </form>
          </div>
        </div>
      </motion.section>

      {/* ─── 7. Footer ──────────────────────────────────────────────────────────── */}
      <footer className="bg-bg text-text pt-20 pb-12 px-6 lg:px-20 relative overflow-hidden flex flex-col items-center border-t border-border">
        <div className="absolute inset-0 bg-grid-pattern opacity-5 pointer-events-none" />

        <div className="relative z-20 w-full max-w-7xl mt-6">
          <h2 className="text-[18vw] md:text-[14rem] font-oswald font-black text-center mb-24 tracking-[-0.05em] text-white opacity-5 uppercase">
            {villageName.split(" ").join("_")}_INFRA
          </h2>

          <div className="border-t border-border pt-12 flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="flex flex-col gap-2 items-center md:items-start font-space">
              <span className="text-[10px] font-bold uppercase tracking-[0.4em] text-muted">
                © 2026 {villageName} • GLOBAL_GOVERNANCE_SYSTEM
              </span>
              <span className="text-[8px] text-primary/40 uppercase tracking-[0.2em] font-bold">
                Encrypted / Symmetrical_Protocol / Verified
              </span>
            </div>

            <div className="flex gap-12 text-[10px] font-space uppercase tracking-widest font-bold">
              <Link
                to="/login"
                className="text-muted hover:text-primary transition-colors"
              >
                AUTH_PORTAL
              </Link>
              <Link
                to="/profil/tentang-desa"
                className="text-muted hover:text-primary transition-colors"
              >
                VILLAGE_PROFILE
              </Link>
              <Link
                to="/layanan/lacak-surat"
                className="text-muted hover:text-primary transition-colors"
              >
                TRACKING_PORTAL
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function SlidingSectionTitle({
  children,
  className,
  direction = "left",
}: {
  children: ReactNode;
  className?: string;
  direction?: "left" | "right";
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const x = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    direction === "left" ? [-90, 0, 90] : [90, 0, -90],
  );
  const opacity = useTransform(
    scrollYProgress,
    [0, 0.15, 0.85, 1],
    [0, 1, 1, 0],
  );

  return (
    <div ref={ref} className="overflow-hidden">
      <motion.div style={{ x, opacity }} className={className}>
        {children}
      </motion.div>
    </div>
  );
}

function ArrowRight({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M14 5l7 7m0 0l-7 7m7-7H3"
      />
    </svg>
  );
}
