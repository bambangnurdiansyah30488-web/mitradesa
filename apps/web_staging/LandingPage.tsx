import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { Link } from "react-router-dom";
import {
  FileText,
  Users,
  BarChart3,
  Shield,
  ArrowRight,
  ChevronDown,
  Globe,
  Zap,
  Clock,
  MapPin,
} from "lucide-react";

/* ────────────────────────────── animation variants ───── */
const fadeUp = {
  hidden: { opacity: 0, y: 60 },
  visible: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.12, duration: 0.8, ease: [0.22, 1, 0.36, 1] },
  }),
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.15 } },
};

/* ────────────────────────────── feature data ──────────── */
const FEATURES = [
  {
    icon: FileText,
    title: "E-Surat Digital",
    desc: "Pengajuan surat keterangan, domisili, dan dokumen administrasi lainnya secara online tanpa perlu mengantri.",
    color: "from-blue-500 to-cyan-400",
  },
  {
    icon: Users,
    title: "Data Kependudukan",
    desc: "Pengelolaan data warga terpusat dengan pencarian cepat, filter canggih, dan ekspor satu klik.",
    color: "from-emerald-500 to-green-400",
  },
  {
    icon: BarChart3,
    title: "Statistik & APBDes",
    desc: "Dashboard transparansi anggaran dan demografi yang interaktif, membangun kepercayaan publik.",
    color: "from-violet-500 to-purple-400",
  },
  {
    icon: Shield,
    title: "Keamanan Berlapis",
    desc: "Autentikasi berbasis NIK, role-based access control, dan audit log untuk setiap tindakan.",
    color: "from-amber-500 to-orange-400",
  },
];

const STATS = [
  { value: "24/7", label: "Layanan Online", icon: Clock },
  { value: "100%", label: "Transparansi Data", icon: Globe },
  { value: "<5 min", label: "Proses Surat", icon: Zap },
  { value: "1 Desa", label: "Seruni Mumbul", icon: MapPin },
];

/* ═══════════════════════════════════════════════════════ */
export default function LandingPage() {
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 200]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] overflow-x-hidden">
      {/* ═══════════ NAVBAR ═══════════ */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-b border-border/50">
        <div className="max-w-7xl mx-auto flex items-center justify-between px-6 h-16">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-blue-700 flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-primary/25">
              M
            </div>
            <span className="font-bold text-lg tracking-tight">
              Mitra<span className="text-primary">Desa</span>
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-muted">
            <a href="#features" className="hover:text-primary transition-colors">Fitur</a>
            <a href="#stats" className="hover:text-primary transition-colors">Statistik</a>
            <a href="#about" className="hover:text-primary transition-colors">Tentang</a>
          </div>

          <Link
            to="/dashboard"
            className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white text-sm font-semibold rounded-btn shadow-lg shadow-primary/25 hover:shadow-primary/40 hover:scale-[1.03] active:scale-[0.98] transition-all"
          >
            Dashboard Admin
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </nav>

      {/* ═══════════ HERO ═══════════ */}
      <section ref={heroRef} className="relative min-h-screen flex items-center pt-16 overflow-hidden">
        {/* Background gradient orbs */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-40 -right-40 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[120px]" />
          <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] bg-accent/10 rounded-full blur-[100px]" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-violet-200/20 rounded-full blur-[150px]" />
        </div>

        <div className="max-w-7xl mx-auto px-6 w-full grid lg:grid-cols-2 gap-12 items-center relative z-10">
          {/* Left — Copy */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={stagger}
            className="space-y-8"
          >
            <motion.div variants={fadeUp} custom={0}>
              <span className="inline-flex items-center gap-2 px-4 py-1.5 bg-primary/10 text-primary text-xs font-bold rounded-full tracking-wide uppercase">
                <Zap className="w-3.5 h-3.5" />
                Portal Desa Digital
              </span>
            </motion.div>

            <motion.h1
              variants={fadeUp}
              custom={1}
              className="text-5xl md:text-6xl lg:text-[4.25rem] font-extrabold leading-[1.08] tracking-tight"
            >
              Transformasi
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-blue-600 to-violet-600">
                Pelayanan Desa
              </span>
              <br />
              Yang Modern.
            </motion.h1>

            <motion.p
              variants={fadeUp}
              custom={2}
              className="text-lg text-muted max-w-lg leading-relaxed"
            >
              Sistem manajemen desa terintegrasi untuk administrasi kependudukan,
              layanan surat digital, dan transparansi anggaran — semua dalam satu platform.
            </motion.p>

            <motion.div variants={fadeUp} custom={3} className="flex flex-wrap gap-4">
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 px-8 py-4 bg-primary text-white font-semibold rounded-btn shadow-xl shadow-primary/25 hover:shadow-primary/40 hover:scale-[1.03] active:scale-[0.98] transition-all text-sm"
              >
                Masuk Dashboard
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#features"
                className="inline-flex items-center gap-2 px-8 py-4 bg-white text-text font-semibold rounded-btn shadow-lg border border-border hover:border-primary/30 hover:shadow-primary/10 hover:scale-[1.03] active:scale-[0.98] transition-all text-sm"
              >
                Jelajahi Fitur
              </a>
            </motion.div>
          </motion.div>

          {/* Right — Mascot */}
          <motion.div
            style={{ y: heroY, opacity: heroOpacity }}
            className="relative flex items-center justify-center"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 40 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1], delay: 0.3 }}
              className="relative"
            >
              {/* Glow ring behind mascot */}
              <div className="absolute inset-0 -m-8 bg-gradient-to-br from-primary/20 via-violet-400/10 to-accent/20 rounded-full blur-3xl" />
              <motion.img
                src="/mascot.png"
                alt="Mitra Desa Mascot"
                className="relative z-10 w-full max-w-[420px] mx-auto drop-shadow-2xl"
                animate={{ y: [0, -15, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              />
            </motion.div>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-muted"
        >
          <span className="text-xs font-medium tracking-wider uppercase">Scroll</span>
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            <ChevronDown className="w-5 h-5" />
          </motion.div>
        </motion.div>
      </section>

      {/* ═══════════ STATS BAR ═══════════ */}
      <section id="stats" className="relative z-10 -mt-6">
        <div className="max-w-5xl mx-auto px-6">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            variants={stagger}
            className="grid grid-cols-2 md:grid-cols-4 gap-4"
          >
            {STATS.map((stat, i) => (
              <motion.div
                key={stat.label}
                variants={fadeUp}
                custom={i}
                className="bg-white rounded-card p-6 border border-border shadow-sm hover:shadow-md hover:-translate-y-1 transition-all"
              >
                <stat.icon className="w-5 h-5 text-primary mb-3" />
                <div className="text-2xl font-bold tracking-tight">{stat.value}</div>
                <div className="text-xs text-muted font-medium mt-1">{stat.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ═══════════ FEATURES ═══════════ */}
      <section id="features" className="py-32 relative">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={stagger}
            className="text-center mb-20"
          >
            <motion.span
              variants={fadeUp}
              custom={0}
              className="inline-block text-xs font-bold text-primary uppercase tracking-widest mb-4"
            >
              Mengapa MitraDesa?
            </motion.span>
            <motion.h2
              variants={fadeUp}
              custom={1}
              className="text-4xl md:text-5xl font-extrabold tracking-tight"
            >
              Fitur Unggulan
            </motion.h2>
            <motion.p
              variants={fadeUp}
              custom={2}
              className="text-muted text-lg mt-4 max-w-2xl mx-auto"
            >
              Platform lengkap untuk digitalisasi administrasi desa — dirancang
              untuk kemudahan, kecepatan, dan akuntabilitas.
            </motion.p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            variants={stagger}
            className="grid md:grid-cols-2 gap-6"
          >
            {FEATURES.map((feat, i) => (
              <motion.div
                key={feat.title}
                variants={fadeUp}
                custom={i}
                className="group relative bg-white rounded-card border border-border p-8 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden"
              >
                {/* Gradient corner glow on hover */}
                <div
                  className={`absolute -top-20 -right-20 w-40 h-40 bg-gradient-to-br ${feat.color} rounded-full opacity-0 group-hover:opacity-10 blur-3xl transition-opacity duration-500`}
                />
                <div className="relative z-10">
                  <div
                    className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feat.color} flex items-center justify-center text-white mb-5 shadow-lg`}
                  >
                    <feat.icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">{feat.title}</h3>
                  <p className="text-muted leading-relaxed">{feat.desc}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ═══════════ ABOUT / CTA ═══════════ */}
      <section id="about" className="py-32 bg-gradient-to-br from-[#0F172A] to-[#1E293B] text-white relative overflow-hidden">
        {/* Decorative orbs */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[150px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-violet-500/10 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-4xl mx-auto px-6 text-center relative z-10">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={stagger}
            className="space-y-8"
          >
            <motion.h2
              variants={fadeUp}
              custom={0}
              className="text-4xl md:text-5xl font-extrabold tracking-tight leading-tight"
            >
              Desa Seruni Mumbul
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300">
                Menuju Era Digital
              </span>
            </motion.h2>

            <motion.p
              variants={fadeUp}
              custom={1}
              className="text-lg text-white/60 max-w-2xl mx-auto leading-relaxed"
            >
              MitraDesa adalah komitmen kami untuk menghadirkan pelayanan publik
              yang transparan, efisien, dan inklusif. Setiap warga berhak mendapatkan
              akses mudah terhadap layanan administrasi desa.
            </motion.p>

            <motion.div variants={fadeUp} custom={2}>
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-3 px-10 py-5 bg-white text-[#0F172A] font-bold rounded-btn shadow-2xl hover:shadow-white/20 hover:scale-[1.04] active:scale-[0.98] transition-all text-sm"
              >
                Akses Panel Administrasi
                <ArrowRight className="w-5 h-5" />
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ═══════════ FOOTER ═══════════ */}
      <footer className="bg-[#0F172A] text-white/40 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-6 py-10 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center text-primary font-bold text-xs">
              M
            </div>
            <span className="text-sm font-medium text-white/60">
              MitraDesa © 2026
            </span>
          </div>
          <div className="flex gap-8 text-xs font-medium">
            <Link to="/dashboard" className="hover:text-white transition-colors">
              Dashboard
            </Link>
            <a href="#features" className="hover:text-white transition-colors">
              Fitur
            </a>
            <a href="#about" className="hover:text-white transition-colors">
              Tentang
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
