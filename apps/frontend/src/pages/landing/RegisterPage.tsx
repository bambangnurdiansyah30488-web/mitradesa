import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/index";
import { authApi, pendudukApi, profilApi, getTenantDomain } from "@/lib/mcp-client";

export function RegisterPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [nik, setNik] = useState("");
  const [resolvedName, setResolvedName] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [tenantDomain] = useState(getTenantDomain()); // Dynamic logic
  
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [isResolving, setIsResolving] = useState(false);

  // Real-time lookup for Step 1
  useEffect(() => {
    const lookup = async () => {
      if (nik.length === 16) {
        setIsResolving(true);
        try {
          // 1. Resolve tenantId
          const tenantRes = await profilApi.getTenantByDomain(tenantDomain);
          if (!tenantRes.success || !tenantRes.data?.id) {
             setError("DOMAIN_ERROR: VILLAGE_MAP_UNRESOLVED");
             return;
          }
          const tenantId = tenantRes.data.id;

          // 2. Perform check
          const res = await pendudukApi.publicCheck(tenantId, nik);
          if (res.success && res.data) {
            setResolvedName(res.data.nama);
            setError("");
          } else {
            setResolvedName("");
            setError("NIK tidak ditemukan. Silakan daftar sebagai penduduk terlebih dahulu.");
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
    lookup();
  }, [nik, tenantDomain]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await authApi.register({ nik, password, phone, email: "", tenantDomain });

    if (!res.success) {
      setError(res.message ?? "Registrasi gagal");
      setLoading(false);
      return;
    }

    setSuccess("Akun berhasil dibuat! Mengalihkan ke login...");
    setTimeout(() => navigate("/login"), 2000);
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] flex flex-col md:flex-row overflow-hidden">
      {/* ─── Information Sidebar ────────────────────────────────────────── */}
      <div className="hidden md:flex md:w-[40%] bg-[#111111] border-r border-[#FF7F11]/20 p-20 flex-col justify-between relative text-white">
        <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none overflow-hidden">
             <div className="text-[20vw] font-['Bebas_Neue'] text-white leading-none absolute -bottom-10 -left-10 select-none">JOIN</div>
        </div>

        <div className="relative z-10 space-y-12">
          <Link to="/" className="text-4xl font-bold text-[#FF7F11] tracking-tighter uppercase italic">MitraDesa.</Link>
          
          <div className="space-y-6">
            <h2 className="text-6xl font-['Bebas_Neue'] text-white uppercase leading-[0.9]">DAFTAR <br/><span className="text-[#FF7F11]">WARGA</span> <br/>DIGITAL.</h2>
            <div className="h-1 w-24 bg-[#FF7F11]" />
          </div>

          <div className="space-y-8 max-w-sm">
             <div className="space-y-2">
                <h4 className="text-[10px] font-['Space_Mono'] text-[#FF7F11] uppercase tracking-[0.4em]">01 / VERIFIKASI NIK</h4>
                <p className="text-sm text-white/50 leading-relaxed">Sistem akan mencocokkan NIK Anda dengan database kependudukan desa untuk memastikan Anda adalah warga resmi.</p>
             </div>
             <div className="space-y-2">
                <h4 className="text-[10px] font-['Space_Mono'] text-[#FF7F11] uppercase tracking-[0.4em]">02 / AKTIVASI AKUN</h4>
                <p className="text-sm text-white/50 leading-relaxed">Setelah NIK terverifikasi, Anda dapat membuat password dan menautkan nomor WhatsApp untuk notifikasi layanan.</p>
             </div>
          </div>
        </div>

        <div className="relative z-10">
           <p className="text-[10px] font-['Space_Mono'] text-white/30 uppercase tracking-[0.2em]">Pemerintah Desa Seruni Mumbul <br/>Digital Transformation 2026.</p>
        </div>
      </div>

      {/* ─── Registration Flow ─────────────────────────────────────────── */}
      <div className="flex-1 flex items-center justify-center p-8 bg-[#0A0A0A]">
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="w-full max-w-md space-y-12">
          {/* Step Indicator */}
          <div className="flex gap-4">
             {[1, 2].map((s) => (
                <div key={s} className={`h-1 flex-1 transition-all duration-700 ${step >= s ? 'bg-[#FF7F11]' : 'bg-[#262626]'}`} />
             ))}
          </div>

          <div className="space-y-2">
             <h3 className="text-4xl font-['Bebas_Neue'] text-white uppercase">{step === 1 ? 'Step 01 / Identity' : 'Step 02 / Security'}</h3>
             <p className="text-[10px] font-['Space_Mono'] text-white/40 uppercase tracking-[0.3em]">
                {step === 1 ? 'Verifikasi kependudukan anda' : 'Lengkapi detail keamanan akun anda'}
             </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            <AnimatePresence mode="wait">
              {step === 1 ? (
                <motion.div key="s1" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="space-y-6">
                   <div className="space-y-2">
                      <label className="text-[10px] font-['Space_Mono'] text-[#FF7F11] uppercase tracking-widest font-black">Nomor NIK (16 Digit)</label>
                      <div className="relative">
                        <input
                          type="text"
                          maxLength={16}
                          value={nik}
                          onChange={(e) => setNik(e.target.value.replace(/\D/g,''))}
                          className="w-full bg-[#111111] border border-[#262626] text-white p-6 outline-none focus:border-[#FF7F11] font-['Barlow_Condensed'] text-3xl tracking-widest"
                          placeholder="3271XXXXXXXXXXXX"
                        />
                        {isResolving && <div className="absolute right-6 top-1/2 -translate-y-1/2 w-5 h-5 border-2 border-[#FF7F11] border-t-transparent rounded-full animate-spin" />}
                      </div>
                   </div>

                   {resolvedName && (
                      <div className="space-y-2">
                         <label className="text-[10px] font-['Space_Mono'] text-emerald-500 uppercase tracking-widest font-black italic">Identitas Terdeteksi</label>
                         <input type="text" readOnly value={resolvedName} className="w-full bg-emerald-500/5 border border-emerald-500/30 text-emerald-500 p-6 font-['Bebas_Neue'] text-3xl uppercase" />
                      </div>
                   )}

                   {error && (
                      <div className="p-6 bg-red-500/10 border-l-4 border-red-500 text-red-500 space-y-4">
                        <p className="text-xs font-['Space_Mono'] uppercase">{error}</p>
                        {error.includes("belum ditemukan") || error.includes("daftar sebagai penduduk") ? (
                           <Link to="/layanan/pendaftaran-warga" className="inline-block px-6 py-2 bg-red-500 text-white text-[10px] font-black uppercase tracking-widest hover:bg-white hover:text-red-500 transition-all">Daftar Kependudukan Sekarang →</Link>
                        ) : null}
                      </div>
                   )}

                   <Button type="button" disabled={!resolvedName} onClick={() => setStep(2)} className="w-full py-8 bg-[#FF7F11] text-white font-['Bebas_Neue'] text-3xl uppercase shadow-2xl disabled:opacity-20">Lanjutkan Aktivasi →</Button>
                </motion.div>
              ) : (
                <motion.div key="s2" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="space-y-6">
                   <div className="space-y-2">
                      <label className="text-[10px] font-['Space_Mono'] text-[#FF7F11] uppercase tracking-widest font-black">Nomor WhatsApp (Aktif)</label>
                      <input type="text" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g,''))} className="w-full bg-[#111111] border border-[#262626] text-white p-6 outline-none text-xl" placeholder="08XXXXXXXXXX" />
                      <p className="text-[9px] text-white/30 uppercase">Digunakan untuk notifikasi status layanan surat.</p>
                   </div>

                   <div className="space-y-2">
                      <label className="text-[10px] font-['Space_Mono'] text-[#FF7F11] uppercase tracking-widest font-black">Buat Password Baru</label>
                      <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-[#111111] border border-[#262626] text-white p-6 outline-none text-xl" placeholder="••••••••••••" />
                   </div>

                   {success && <p className="text-sm text-emerald-500 font-['Space_Mono'] uppercase tracking-widest bg-emerald-500/10 p-4 border border-emerald-500/30">{success}</p>}
                   {error && <p className="text-sm text-red-500 font-['Space_Mono'] uppercase tracking-widest bg-red-500/10 p-4 border border-red-500/30">{error}</p>}

                   <div className="flex gap-4">
                      <button type="button" onClick={() => setStep(1)} className="flex-1 py-8 border border-[#262626] text-white/30 font-['Bebas_Neue'] text-2xl uppercase hover:text-white">Kembali</button>
                      <Button type="submit" loading={loading} className="flex-[2] py-8 bg-[#FF7F11] text-white font-['Bebas_Neue'] text-3xl uppercase shadow-2xl">Selesaikan Pendaftaran →</Button>
                   </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="text-center pt-8 border-t border-[#262626]">
               <p className="text-[10px] font-['Space_Mono'] text-white/30 uppercase tracking-widest">Sudah Terdaftar? <Link to="/login" className="text-[#FF7F11] hover:underline">Masuk Di Sini</Link></p>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
