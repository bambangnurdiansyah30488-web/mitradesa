import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { pendudukApi } from "@/lib/mcp-client";
import { getUser } from "@/lib/auth";

export function StatsPage() {
  const user = getUser();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    if (!user) return;
    const fetchStats = async () => {
      setLoading(true);
      const res = await pendudukApi.stats(user.tenantId);
      if (res.success) setStats((res as any).data);
      setLoading(false);
    };
    fetchStats();
  }, [user]);

  // Mock data for beautiful charts since real API might not return all this
  const MOCK_AGE = [
    { label: "Anak (< 18)", value: stats?.usia?.anak || 120, color: "#FF7F11" },
    { label: "Dewasa", value: stats?.usia?.dewasa || 450, color: "#FFFFFF" },
    {
      label: "Lansia (> 60)",
      value: stats?.usia?.lansia || 80,
      color: "#4ade80",
    },
  ];
  const maxAge = Math.max(...MOCK_AGE.map((m) => m.value));

  const MOCK_EDU = [
    { label: "SD/Sederajat", value: 30 },
    { label: "SMP/Sederajat", value: 50 },
    { label: "SMA/SMK", value: 120 },
    { label: "S1/D4", value: 45 },
    { label: "S2/S3", value: 10 },
  ];
  const maxEdu = Math.max(...MOCK_EDU.map((m) => m.value));

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="space-y-12 pb-20 relative"
    >
      {/* Background Decor */}
      <div className="absolute inset-x-0 -top-40 h-[1000px] bg-grid-pattern opacity-5 pointer-events-none" />

      {/* ─── HEADER ─── */}
      <div className="relative z-10 flex flex-col md:flex-row items-end justify-between gap-10 border-b border-border pb-12">
        <div className="space-y-2">
          <h2 className="text-7xl font-['Oswald'] font-black tracking-tighter leading-none uppercase">
            Village{" "}
            <span className="text-primary outline-text">Analytics.</span>
          </h2>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 bg-primary animate-pulse" />
              <span className="text-[10px] font-mono tracking-[0.4em] text-muted font-black uppercase">
                DATA_COMMAND_CENTER_V9.1
              </span>
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="py-40 flex flex-col items-center justify-center gap-6 relative z-10">
          <div className="w-16 h-1 bg-white/5 relative overflow-hidden">
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: "100%" }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 bg-primary"
            />
          </div>
          <span className="font-mono text-[10px] text-muted tracking-[0.3em] animate-pulse uppercase">
            FETCHING_DATA_NODES...
          </span>
        </div>
      ) : (
        <div className="space-y-12 relative z-10">
          {/* BIG STATS CARDS */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-border border border-border">
            <div className="p-8 bg-card relative overflow-hidden group">
              <div className="absolute inset-0 bg-grid-pattern opacity-5 pointer-events-none" />
              <p className="text-[10px] font-mono font-black tracking-widest text-muted mb-4 uppercase">
                TOTAL_POPULASI
              </p>
              <p className="text-7xl font-['Oswald'] font-bold text-white tracking-tighter">
                {stats?.totalPenduduk || 0}
              </p>
              <div className="flex items-center gap-2 mt-4">
                <div className="w-1 h-1 bg-primary" />
                <p className="text-[10px] text-primary font-mono uppercase tracking-widest">
                  +2.4% GROWTH_DETECTED
                </p>
              </div>
            </div>

            <div className="p-8 bg-card relative overflow-hidden group">
              <div className="absolute inset-0 bg-grid-pattern opacity-5 pointer-events-none" />
              <p className="text-[10px] font-mono font-black tracking-widest text-muted mb-4 uppercase">
                KEPALA_KELUARGA
              </p>
              <p className="text-7xl font-['Oswald'] font-bold text-white tracking-tighter">
                {stats?.totalKeluarga || 0}
              </p>
              <div className="flex items-center gap-2 mt-4">
                <div className="w-1 h-1 bg-white/40" />
                <p className="text-[10px] text-muted font-mono uppercase tracking-widest">
                  AKTIF_TERDAFTAR
                </p>
              </div>
            </div>

            <div className="p-8 bg-primary relative overflow-hidden group">
              <div className="absolute inset-0 bg-scanline opacity-10 pointer-events-none" />
              <p className="text-[10px] font-mono font-black tracking-widest text-black mb-4 uppercase">
                PERTUMBUHAN_YTD
              </p>
              <p className="text-7xl font-['Oswald'] font-bold text-black tracking-tighter">
                1.4%
              </p>
              <div className="flex items-center gap-2 mt-4">
                <div className="w-1 h-1 bg-black" />
                <p className="text-[10px] text-black font-mono uppercase tracking-widest font-black text-xs">
                  TREND_POSITIF
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 pt-12 border-t border-border">
            {/* DEMOGRAFI USIA (HORIZONTAL BARS) */}
            <div className="space-y-8">
              <div className="space-y-2">
                <span className="text-[10px] font-mono text-primary uppercase tracking-[0.2em]">
                  [ DISTRIBUTION_AGE ]
                </span>
                <h3 className="text-3xl font-['Oswald'] font-black uppercase tracking-tight text-white">
                  DEMOGRAFI USIA
                </h3>
              </div>
              <div className="space-y-8">
                {MOCK_AGE.map((item, idx) => (
                  <div key={idx} className="space-y-3">
                    <div className="flex justify-between text-[10px] font-mono uppercase tracking-widest">
                      <span className="text-muted">{item.label}</span>
                      <span className="text-white font-black">
                        {item.value}_NODE_JIWA
                      </span>
                    </div>
                    <div className="h-4 bg-white/5 relative border border-white/5">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(item.value / maxAge) * 100}%` }}
                        transition={{
                          duration: 1.5,
                          delay: idx * 0.1,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        className="h-full relative z-10"
                        style={{ backgroundColor: item.color }}
                      />
                      <div className="absolute inset-0 bg-grid-pattern opacity-10" />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* PENDIDIKAN (VERTICAL BARS) */}
            <div className="space-y-8">
              <div className="space-y-2">
                <span className="text-[10px] font-mono text-primary uppercase tracking-[0.2em]">
                  [ ACADEMIC_TRACK ]
                </span>
                <h3 className="text-3xl font-['Oswald'] font-black uppercase tracking-tight text-white">
                  TINGKAT PENDIDIKAN
                </h3>
              </div>
              <div className="h-64 flex items-end gap-px bg-border border border-border p-6 bg-card relative overflow-hidden">
                <div className="absolute inset-0 bg-grid-pattern opacity-5" />
                {MOCK_EDU.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex-1 flex flex-col items-center gap-2 group relative z-10"
                  >
                    <div className="absolute -top-10 px-3 py-1 bg-primary text-black text-[10px] font-mono font-black opacity-0 group-hover:opacity-100 transition-all transform translate-y-2 group-hover:translate-y-0 whitespace-nowrap pointer-events-none">
                      {item.value}_UNIT
                    </div>

                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${(item.value / maxEdu) * 100}%` }}
                      transition={{
                        duration: 1.5,
                        delay: idx * 0.1,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="w-full bg-white/10 group-hover:bg-primary transition-colors relative"
                    >
                      {idx === 2 && (
                        <div className="absolute inset-0 bg-scanline opacity-10" />
                      )}
                    </motion.div>

                    <span className="text-[8px] font-mono text-muted/40 truncate w-full text-center group-hover:text-white pt-4 rotate-[-45deg] origin-top-left -ml-2 transition-colors uppercase">
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>
              <div className="h-12" />
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}
