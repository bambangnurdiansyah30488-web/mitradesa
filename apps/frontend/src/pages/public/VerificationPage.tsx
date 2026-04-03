import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ShieldCheck, 
  ShieldAlert, 
  FileCheck, 
  User, 
  Calendar, 
  Hash, 
  Building2,
  ArrowLeft,
  Lock,
  Stamp
} from "lucide-react";
import QRCode from "react-qr-code";
import { suratApi } from "@/lib/mcp-client";

export const VerificationPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const verify = async () => {
      if (!id) {
        setError("ID_DOKUMEN_INVALID");
        setLoading(false);
        return;
      }
      try {
        const response = await suratApi.publicVerify(id);
        if (!response.success) {
          setError(response.message || "DOKUMEN_TIDAK_DITEMUKAN");
        } else {
          setResult(response.data);
        }
      } catch (err: any) {
        setError(err.message || "SISTEM_VERIFIKASI_ERROR");
      } finally {
        setLoading(false);
      }
    };
    verify();
  }, [id]);

  const DataField = ({ icon: Icon, label, value }: any) => (
    <div className="group">
      <div className="flex items-center gap-2 mb-3 text-[#FF7F11]/50 group-hover:text-[#FF7F11] transition-colors">
        <Icon className="w-4 h-4" />
        <span className="text-[10px] uppercase font-black tracking-[0.3em]">{label}</span>
      </div>
      <div className="p-5 bg-white/[0.03] border border-white/5 group-hover:border-[#FF7F11]/30 transition-all">
        <p className="text-xl font-black text-white tracking-tight uppercase">{value || "—"}</p>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] flex flex-col items-center justify-center p-6 font-['Space_Mono']">
        <div className="relative w-24 h-24">
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
            className="absolute inset-0 border-t-2 border-[#FF7F11]"
          />
          <div className="absolute inset-0 flex items-center justify-center">
             <Lock className="w-8 h-8 text-[#FF7F11] animate-pulse" />
          </div>
        </div>
        <p className="mt-12 text-[#FF7F11] uppercase tracking-[0.5em] text-[10px] font-black">
          Authenticating Machine State...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white selection:bg-[#FF7F11] selection:text-black font-['Space_Mono'] overflow-x-hidden">
      {/* BACKGROUND DECOR */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none opacity-30">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,_rgba(255,127,17,0.05)_0%,_transparent_70%)]" />
        <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      </div>

      <div className="relative max-w-4xl mx-auto px-6 py-24 z-10">
        <div className="flex justify-between items-end mb-24">
          <div>
             <Link to="/" className="inline-flex items-center gap-3 text-white/30 hover:text-[#FF7F11] transition-all mb-8 group text-[10px] uppercase font-black tracking-[0.4em]">
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-2 transition-transform" />
                DASHBOARD_EXIT
             </Link>
             <h1 className="text-8xl font-['Bebas_Neue'] tracking-tighter leading-none italic">
                SECURE<span className="text-[#FF7F11]">.</span>GATE
             </h1>
          </div>
          <div className="text-right hidden md:block opacity-20">
             <p className="text-[10px] font-black uppercase tracking-widest">Digital Auth Protocol</p>
             <p className="text-[10px] font-bold">V6.7 INDUSTRIAL_BUILD</p>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {error ? (
            <motion.div
              key="error"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-red-950/20 border border-red-500/30 p-16 text-center"
            >
              <ShieldAlert className="w-20 h-20 text-red-500 mx-auto mb-10" />
              <h2 className="text-4xl font-['Bebas_Neue'] text-red-500 mb-4 tracking-tight">VERIFICATION_FAILED</h2>
              <p className="text-zinc-500 uppercase tracking-widest text-[10px] max-w-sm mx-auto leading-relaxed">
                {error} - CODE: E_AUTH_FAIL_0X1. DOKUMEN MUNGKIN PALSU ATAU TELAH DICABUT AKSESNYA.
              </p>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="lg:col-span-2 space-y-12"
              >
                <div className="bg-[#FF7F11] p-1 flex justify-between items-center mb-12">
                   <div className="bg-black text-[#FF7F11] px-4 py-1 text-[10px] font-black uppercase tracking-[0.3em]">
                      Status: Document_Authenticated
                   </div>
                   <ShieldCheck className="w-4 h-4 text-black mr-2" />
                </div>

                <div className="mb-20">
                   <h2 className="text-7xl font-['Bebas_Neue'] tracking-tight italic mb-4">VERIFIED<span className="text-[#FF7F11]">_</span>OK</h2>
                   <p className="text-[#FF7F11] text-[10px] font-black uppercase tracking-[0.5em] opacity-80">
                      Dokumen ini telah divalidasi oleh otoritas desa setempat secara digital.
                   </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                   <DataField icon={Hash} label="Nomor Dokumen" value={result?.nomorSurat} />
                   <DataField icon={FileCheck} label="Jenis Layanan" value={result?.tipe} />
                   <DataField icon={User} label="Nama Pemegang" value={result?.nama} />
                   <DataField icon={Calendar} label="Tanggal Terbit" value={result?.tglApprove ? new Date(result.tglApprove).toLocaleDateString("id-ID", { day: 'numeric', month: 'long', year: 'numeric' }) : "—"} />
                   <DataField icon={Stamp} label="Penandatangan" value={result?.penandatangan} />
                   <DataField icon={Building2} label="Otoritas" value="PEMERINTAH DESA SERUNI" />
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="lg:col-span-1"
              >
                 <div className="sticky top-12 space-y-10">
                    <div className="p-10 bg-white shadow-2xl border border-white/10 flex flex-col items-center justify-center">
                       <QRCode 
                        value={window.location.href}
                        size={200}
                        style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                        viewBox={`0 0 256 256`}
                        fgColor="#000000"
                        bgColor="#FFFFFF"
                       />
                       <div className="mt-8 pt-8 border-t border-black/5 w-full text-center">
                          <p className="text-black/30 text-[8px] font-black uppercase tracking-widest mb-1">Secure Tracking ID</p>
                          <p className="text-black font-bold text-[10px] font-mono">{id?.substring(0, 8)}...{id?.slice(-8)}</p>
                       </div>
                    </div>

                    <div className="p-8 border border-white/5 bg-white/[0.02]">
                       <p className="text-[10px] font-black text-[#FF7F11] uppercase tracking-[0.2em] mb-4">Security Advisory</p>
                       <p className="text-[9px] text-zinc-500 leading-relaxed uppercase">
                          Pastikan link pada browser adalah domain resmi desa. Scan QR di atas untuk membagikan status verifikasi ini kepada pihak ketiga yang membutuhkan.
                       </p>
                    </div>
                 </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        <footer className="mt-32 pt-12 border-t border-white/5 text-center">
           <p className="text-[10px] text-zinc-600 font-black uppercase tracking-[0.5em]">&copy; 2026 MITRA_SECURE OS. ALL_RIGHTS_RESERVED.</p>
        </footer>
      </div>
    </div>
  );
};
