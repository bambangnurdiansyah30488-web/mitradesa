import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { MultiDirScrollTitle } from "../../components/ui/MultiDirScrollTitle";
import { Highlight } from "../../components/ui/Highlight";
import { profilApi, informasiApi, getTenantDomain } from "../../lib/mcp-client";

export function ReportPortal() {
  const { slug } = useParams();
  const title = slug?.replace("-", " ").toUpperCase() || "LAPORAN PUBLIK";
  const [finance, setFinance] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    profilApi.getTenantByDomain(getTenantDomain()).then(res => {
      if (res.success && res.data) {
        informasiApi.financeSummary(res.data.id, 2026).then(fRes => {
          if (fRes.success) setFinance(fRes.data);
          setLoading(false);
        });
      }
    });
  }, []);

  return (
    <div className="min-h-screen">
      {/* Dark Hero Section */}
      <div className="bg-[#111111] pt-40 pb-20 ring-1 ring-white/5">
        <div className="max-w-7xl mx-auto px-16">
          <MultiDirScrollTitle lines={["TRANSPARANSI PUBLIK", `${title}.`]} variant="dark" />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-16 pb-60 bg-[#E2E8CE]/20 overflow-hidden">
        
        <div className="grid grid-cols-1 md:grid-cols-12 gap-20 mt-32 items-start">
          {/* Summary Sidebar */}
          <div className="md:col-span-4 space-y-12 h-fit md:sticky md:top-32">
             <div className="p-16 bg-white border border-[#262626]/5 shadow-2xl relative">
                <div className="absolute top-0 right-0 p-6 text-[10px] font-black uppercase tracking-[0.2em] text-[#FF7F11]">Data Validated</div>
                <h3 className="text-8xl font-['Bebas_Neue'] uppercase leading-[0.7] tracking-tighter mb-10">AKUNTABILITAS <span className="text-[#FF7F11]">TOTAL.</span></h3>
                <p className="text-xl font-['Raleway'] leading-relaxed text-[#262626]/80 text-justify">
                  Laporan transparan mengenai <Highlight>{title}</Highlight> untuk memastikan setiap rupiah dana desa memberikan manfaat nyata bagi seluruh warga.
                </p>
             </div>
          </div>

          {/* Report Content */}
          <div className="md:col-span-8 space-y-20">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="p-12 bg-white border-l-[12px] border-[#FF7F11] shadow-lg">
                   <h5 className="text-[10px] font-['Space_Mono'] uppercase tracking-[0.2em] mb-4 opacity-40">TOTAL ANGGARAN (TA 2026)</h5>
                   <p className="text-6xl font-['Barlow_Condensed'] font-black uppercase tracking-tighter italic">
                     {loading ? "..." : `Rp ${(finance?.pendapatan / 1000000000).toFixed(3)} M`}
                   </p>
                </div>
                <div className="p-12 bg-white border-l-[12px] border-[#262626] shadow-lg">
                   <h5 className="text-[10px] font-['Space_Mono'] uppercase tracking-[0.2em] mb-4 opacity-40">REALISASI BELANJA</h5>
                   <p className="text-6xl font-['Barlow_Condensed'] font-black uppercase tracking-tighter italic text-[#FF7F11]">
                     {loading ? "..." : `${((finance?.belanja / finance?.pendapatan) * 100).toFixed(1)}%`}
                   </p>
                </div>
             </div>

             <div className="space-y-12">
                <h3 className="text-5xl font-['Bebas_Neue'] uppercase leading-none italic">RINCIAN REALISASI <Highlight>PROGRAM</Highlight></h3>
                <div className="space-y-4">
                   {loading ? (
                      [1,2,3].map(i => <div key={i} className="h-20 bg-white animate-pulse shadow-sm" />)
                   ) : finance?.details?.map((f: any, i: number) => (
                      <motion.div 
                         key={i} 
                         initial={{ opacity: 0, x: 20 }} 
                         whileInView={{ opacity: 1, x: 0 }} 
                         transition={{ delay: i * 0.1 }}
                         className="group flex flex-col md:flex-row items-center justify-between p-10 bg-white border border-[#262626]/5 hover:border-[#FF7F11] transition-all shadow-sm"
                      >
                        <div className="flex-1 space-y-2">
                           <h6 className="text-3xl font-['Bebas_Neue'] group-hover:pl-4 transition-all uppercase tracking-tight">{f.kategori}</h6>
                           <div className="flex gap-4 items-center">
                              <span className="text-xs font-['Space_Mono'] uppercase tracking-widest text-[#262626]/40">Allocated:</span>
                              <span className="text-sm font-black text-[#FF7F11]">Rp {parseInt(f.nominal).toLocaleString('id-ID')}</span>
                           </div>
                        </div>
                        <div className="w-full md:w-48 mt-6 md:mt-0 space-y-2 text-right">
                           <div className="h-1 bg-[#262626]/5 relative">
                              <motion.div 
                                 initial={{ width: 0 }} 
                                 whileInView={{ width: '70%' }} 
                                 transition={{ duration: 1.5, delay: 0.5 }} 
                                 className="h-full bg-[#FF7F11]" 
                              />
                           </div>
                        </div>
                      </motion.div>
                   ))}
                </div>
             </div>

             <div className="p-20 bg-[#262626] text-white text-center rounded-[2px] relative overflow-hidden group">
                <div className="text-[10vw] font-['Bebas_Neue'] absolute opacity-5 top-0 left-0">TRANSPARENCY</div>
                <h3 className="text-5xl font-['Bebas_Neue'] uppercase mb-6 leading-tight relative z-10">DOWNLOAD SALINAN <br /><span className="text-[#FF7F11]">DOKUMEN RESMI.</span></h3>
                <p className="font-['Space_Mono'] text-[10px] uppercase tracking-[0.3em] text-white/40 mb-10 max-w-md mx-auto">Format PDF tersedia untuk setiap rincian laporan anggaran desa tahun 2024-2026.</p>
                <button className="px-12 py-5 bg-[#FF7F11] text-white font-['Bebas_Neue'] text-3xl uppercase hover:bg-white hover:text-[#262626] transition-all transform hover:-translate-y-2">DAPATKAN SALINAN (.PDF)</button>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
