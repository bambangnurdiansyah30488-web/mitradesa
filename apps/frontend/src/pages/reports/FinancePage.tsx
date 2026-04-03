import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { MultiDirScrollTitle } from "../../components/ui/MultiDirScrollTitle";
import { Highlight } from "../../components/ui/Highlight";
import { profilApi, informasiApi, getTenantDomain } from "../../lib/mcp-client";

export default function FinancePage() {
  const [finance, setFinance] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [villageName, setVillageName] = useState("DESA");

  useEffect(() => {
    profilApi.getTenantByDomain(getTenantDomain()).then((res: any) => {
      if (res.success && res.data) {
        setVillageName(res.data.name?.toUpperCase() || "DESA");
        informasiApi.financeSummary(res.data.id, 2026).then((fRes: any) => {
          if (fRes.success) setFinance(fRes.data);
          setLoading(false);
        });
      }
    });
  }, []);

  const income = finance?.pendapatan || 0;
  const spending = finance?.belanja || 0;
  const surplus = income - spending;

  return (
    <div className="min-h-screen">
      {/* Dark Hero Section */}
      <div className="bg-[#111111] pt-40 pb-20 ring-1 ring-white/5">
        <div className="max-w-7xl mx-auto px-16">
          <MultiDirScrollTitle lines={["TRANSPARANSI", `APB ${villageName} 2026.`]} variant="dark" />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-16 pb-60">
        
        {loading ? (
             <div className="mt-20 space-y-10 animate-pulse">
                <div className="h-60 bg-gray-100 rounded-xl" />
                <div className="grid grid-cols-2 gap-10">
                    <div className="h-40 bg-gray-100 rounded-xl" />
                    <div className="h-40 bg-gray-100 rounded-xl" />
                </div>
             </div>
        ) : (
            <div className="mt-20 space-y-20">
                {/* Hero Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-[#262626]/5 border-2 border-[#262626] shadow-2xl">
                    <div className="p-12 bg-[#FF7F11] text-white flex flex-col justify-between">
                        <span className="text-[10px] font-['Space_Mono'] uppercase tracking-widest font-black opacity-60">Total Pendapatan</span>
                        <h4 className="text-6xl font-['Barlow_Condensed'] font-black uppercase">Rp {income.toLocaleString('id-ID')}</h4>
                        <p className="text-[10px] leading-tight mt-4 opacity-70">Dana Desa, Alokasi Dana Desa, Pendapatan Asli Desa, dll.</p>
                    </div>
                    <div className="p-12 bg-white flex flex-col justify-between">
                        <span className="text-[10px] font-['Space_Mono'] uppercase tracking-widest font-black text-[#262626]/40">Total Belanja</span>
                        <h4 className="text-6xl font-['Barlow_Condensed'] font-black uppercase text-[#262626]">Rp {spending.toLocaleString('id-ID')}</h4>
                        <p className="text-[10px] leading-tight mt-4 text-[#262626]/40 font-bold uppercase">Penyaluran Anggaran Berjalan</p>
                    </div>
                    <div className={`p-12 flex flex-col justify-between ${surplus >= 0 ? 'bg-[#E2E8CE] text-[#262626]' : 'bg-red-500 text-white'}`}>
                        <span className="text-[10px] font-['Space_Mono'] uppercase tracking-widest font-black opacity-60">Silpa / Surplus</span>
                        <h4 className="text-6xl font-['Barlow_Condensed'] font-black uppercase">Rp {surplus.toLocaleString('id-ID')}</h4>
                        <div className="w-full h-1 bg-black/10 mt-4 overflow-hidden"><div className="h-full bg-black/40 w-1/4" /></div>
                    </div>
                </div>

                {/* Detailed Breakdown */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-20">
                    <div className="lg:col-span-4 space-y-10 sticky top-40 h-fit">
                        <div className="p-10 border-4 border-dashed border-[#262626]/10">
                            <h3 className="text-3xl font-['Bebas_Neue'] uppercase leading-none mb-6">INTEGRITAS <br /><Highlight>DATA KEUANGAN</Highlight></h3>
                            <p className="text-sm font-['Raleway'] text-[#262626]/60 text-justify italic">
                                Laporan ini disusun secara otomatis oleh sistem <Highlight>{villageName} V9.0</Highlight> yang terintegrasi dengan database perbendaharaan desa secara real-time.
                            </p>
                        </div>
                        <div className="flex gap-4">
                            <button className="flex-1 py-4 bg-[#262626] text-white font-['Bebas_Neue'] text-xl uppercase hover:bg-[#FF7F11] transition-all">Download PDF</button>
                            <button className="flex-1 py-4 border-2 border-[#262626] text-[#262626] font-['Bebas_Neue'] text-xl uppercase hover:bg-[#262626] hover:text-white transition-all">Buku Kas</button>
                        </div>
                    </div>

                    <div className="lg:col-span-8 space-y-8">
                        <h4 className="text-xs font-['Space_Mono'] uppercase tracking-[0.5em] text-[#262626]/40 font-bold">Rincian Per Kategori Anggaran</h4>
                        <div className="space-y-4">
                            {finance?.items?.map((item: any, i: number) => (
                                <motion.div 
                                    key={i} 
                                    initial={{ opacity: 0, x: -20 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    transition={{ delay: i * 0.1 }}
                                    className="group p-8 border border-[#262626]/10 hover:border-[#FF7F11] transition-all bg-white shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6"
                                >
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-3">
                                            <span className="text-[10px] font-['Space_Mono'] text-[#FF7F11] font-bold">0{i+1}</span>
                                            <h5 className="text-3xl font-['Bebas_Neue'] uppercase tracking-tight text-[#262626]">{item.kategori}</h5>
                                        </div>
                                        <p className="text-[10px] font-['Space_Mono'] uppercase tracking-widest text-[#262626]/40">Alokasi Penyaluran Sektor</p>
                                    </div>
                                    <div className="text-right w-full md:w-auto">
                                        <div className="text-2xl font-['Barlow_Condensed'] font-black uppercase text-[#262626]">Rp {parseInt(item.nominal).toLocaleString('id-ID')}</div>
                                        <div className="w-full bg-[#262626]/5 h-1 mt-2 overflow-hidden"><motion.div initial={{ width: 0 }} whileInView={{ width: '60%' }} transition={{ duration: 1.5 }} className="h-full bg-[#FF7F11]" /></div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        )}
      </div>
    </div>
  );
}
