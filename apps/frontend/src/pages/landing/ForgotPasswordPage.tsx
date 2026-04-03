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
            } else {
              setResolvedName("");
              setError("NIK tidak terdaftar dalam database desa.");
            }
          }
        } catch {
          setResolvedName("");
        } finally {
          setIsResolving(false);
        }
      } else {
        setResolvedName("");
      }
    };
    lookupName();
  }, [nik, tenantDomain]);

  const handleSubmit = async (e: React.FormEvent) => {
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

  return (
    <div className="min-h-screen bg-[#0A0A0A] flex flex-col md:flex-row overflow-hidden">
      {/* ─── Information Sidebar ────────────────────────────────────────── */}
      <div className="hidden md:flex md:w-[40%] bg-[#111111] border-r border-[#FF7F11]/20 p-20 flex-col justify-between relative">
        <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none overflow-hidden text-white">
             <div className="text-[20vw] font-['Bebas_Neue'] leading-none absolute -bottom-10 -left-10 select-none uppercase">RESET</div>
        </div>
        
        <div className="relative z-10 space-y-12">
          <Link to="/" className="text-4xl font-bold text-[#FF7F11] tracking-tighter uppercase italic font-black">MitraDesa.</Link>
          
          <div className="space-y-6">
            <h2 className="text-6xl font-['Bebas_Neue'] text-white uppercase leading-[0.9]">PULIHKAN <br/><span className="text-[#FF7F11]">AKSES</span> <br/>KEAMANAN.</h2>
            <div className="h-1 w-24 bg-[#FF7F11]" />
          </div>

          <div className="space-y-8 max-w-sm text-balance">
             <div className="space-y-2">
                <h4 className="text-[10px] font-['Space_Mono'] text-[#FF7F11] uppercase tracking-[0.4em] font-bold">01 / VALIDASI HUB</h4>
                <p className="text-sm text-white/50 leading-relaxed">Identitas Anda akan diverifikasi secara *real-time* sebelum permintaan pengaturan ulang password diproses oleh protokol keamanan.</p>
             </div>
             <div className="space-y-2">
                <h4 className="text-[10px] font-['Space_Mono'] text-[#FF7F11] uppercase tracking-[0.4em] font-bold">02 / PROTOKOL SANDI</h4>
                <p className="text-sm text-white/50 leading-relaxed">Gunakan kombinasi karakter yang kuat. Perubahan ini akan segera menonaktifkan sesi aktif pada perangkat lain.</p>
             </div>
          </div>
        </div>

        <div className="relative z-10">
           <p className="text-[10px] font-['Space_Mono'] text-white/30 uppercase tracking-[0.2em] leading-relaxed">© 2026 Pemerintah Desa Seruni Mumbul. <br/>V.12.5.0 Elite Security Enforced.</p>
        </div>
      </div>

      {/* ─── Forgot Password Form ─────────────────────────────────────── */}
      <div className="flex-1 flex items-center justify-center p-8 bg-[#0A0A0A]">
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="w-full max-w-md space-y-12">
          <div className="space-y-2">
             <h3 className="text-4xl font-['Bebas_Neue'] text-white uppercase">SECURITY <span className="text-[#FF7F11]">RECOVERY</span></h3>
             <p className="text-[10px] font-['Space_Mono'] text-white/40 uppercase tracking-[0.3em]">Prosedur pemulihan kunci akses digital</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Field: NIK */}
            <div className="space-y-2">
              <label className="text-[10px] font-['Space_Mono'] text-[#FF7F11] uppercase tracking-widest font-black">Username (NIK)</label>
              <div className="relative">
                <input
                  type="text"
                  maxLength={16}
                  value={nik}
                  onChange={(e) => setNik(e.target.value.replace(/\D/g,''))}
                  className="w-full bg-[#111111] border border-[#262626] text-white p-6 outline-none focus:border-[#FF7F11] font-['Barlow_Condensed'] text-3xl tracking-widest transition-all rounded-none"
                  placeholder="3271XXXXXXXXXXXX"
                />
                {isResolving && <div className="absolute right-6 top-1/2 -translate-y-1/2 w-5 h-5 border-2 border-[#FF7F11] border-t-transparent rounded-full animate-spin" />}
              </div>
            </div>

            {/* Field: Nama (Resolved) */}
            <AnimatePresence>
              {resolvedName && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="space-y-2 overflow-hidden">
                  <label className="text-[10px] font-['Space_Mono'] text-emerald-500 uppercase tracking-widest font-black italic">Identitas Terverifikasi</label>
                  <input
                    type="text"
                    readOnly
                    value={resolvedName}
                    className="w-full bg-emerald-500/5 border border-emerald-500/30 text-emerald-500 p-6 font-['Bebas_Neue'] text-3xl tracking-wider uppercase rounded-none"
                  />
                </motion.div>
              )}
            </AnimatePresence>

            <div className="grid grid-cols-1 gap-6">
               <div className="space-y-2">
                  <label className="text-[10px] font-['Space_Mono'] text-[#FF7F11] uppercase tracking-widest font-black">Password Baru</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full bg-[#111111] border border-[#262626] text-white p-6 outline-none focus:border-[#FF7F11] text-xl transition-all rounded-none"
                    placeholder="••••••••••••"
                  />
               </div>
               <div className="space-y-2">
                  <label className="text-[10px] font-['Space_Mono'] text-[#FF7F11] uppercase tracking-widest font-black">Konfirmasi Password Baru</label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full bg-[#111111] border border-[#262626] text-white p-6 outline-none focus:border-[#FF7F11] text-xl transition-all rounded-none"
                    placeholder="••••••••••••"
                  />
               </div>
            </div>

            {error && <p className="text-xs text-red-500 font-['Space_Mono'] uppercase tracking-tight bg-red-500/10 p-4 border-l-2 border-red-500">{error}</p>}
            {success && <p className="text-xs text-emerald-500 font-['Space_Mono'] uppercase tracking-tight bg-emerald-500/10 p-4 border-l-2 border-emerald-500">{success}</p>}

            <Button type="submit" loading={loading} disabled={!resolvedName} className="w-full py-8 !bg-[#FF7F11] hover:!bg-white hover:!text-[#0A0A0A] font-['Bebas_Neue'] text-4xl uppercase shadow-2xl disabled:opacity-30 transition-all duration-500 translate-y-2 rounded-none">SET ULANG KUNCI →</Button>

            <div className="text-center pt-8 border-t border-[#262626]">
               <p className="text-[10px] font-['Space_Mono'] text-white/30 uppercase tracking-widest">Sudah ingat? <Link to="/login" className="text-[#FF7F11] hover:underline">Kembali ke Login</Link></p>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
