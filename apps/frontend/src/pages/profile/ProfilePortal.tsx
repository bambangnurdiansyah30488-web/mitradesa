import { useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { MultiDirScrollTitle } from "../../components/ui/MultiDirScrollTitle";
import { Highlight } from "../../components/ui/Highlight";
import { useState, useEffect } from "react";
import { profilApi, informasiApi, pendudukApi, getTenantDomain } from "../../lib/mcp-client";


export function ProfilePortal() {
  const { slug } = useParams();
  const title = slug?.replace("-", " ").toUpperCase() || "PROFIL DESA";
  const [apparatus, setApparatus] = useState<any[]>([]);
  const [stats, setStats] = useState({ totalPenduduk: 0, totalKeluarga: 0 });
  const [villageName, setVillageName] = useState("DESA");

  useEffect(() => {
    profilApi.getTenantByDomain(getTenantDomain()).then((res: any) => {
      if (res.success && res.data) {
        setVillageName(res.data.name?.toUpperCase() || "DESA");
        fetchProfileData(res.data.id);
      }
    });
  }, []);

  const fetchProfileData = (tid: string) => {
    informasiApi.apparatusList(tid).then(res => {
      if (res.success && res.data) setApparatus(res.data);
    });
    pendudukApi.stats(tid).then(res => {
      if (res.success && res.data) setStats(res.data);
    });
  };

  const renderProfileContent = () => {
    if (slug === "perangkat-desa") {
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          {apparatus.length > 0 ? apparatus.map((p, i) => (
            <motion.div 
              key={i} 
              initial={{ opacity: 0, y: 30 }} 
              whileInView={{ opacity: 1, y: 0 }} 
              transition={{ delay: i * 0.1 }}
              viewport={{ once: true }}
              className="group bg-white p-2 shadow-[0_30px_60px_rgba(0,0,0,0.05)] border border-[#262626]/5 rounded-[2px] overflow-hidden"
            >
               <div className="aspect-[4/5] bg-[#E2E8CE]/40 relative overflow-hidden grayscale group-hover:grayscale-0 transition-all duration-700">
                  <div className="absolute inset-0 border-[20px] border-white z-10" />
                  <div className="w-full h-full bg-[#262626]/10 flex items-center justify-center text-8xl opacity-10">👤</div>
                  {p.foto && <img src={p.foto} alt={p.nama} className="absolute inset-0 w-full h-full object-cover" />}
                  <div className="absolute inset-x-8 bottom-8 z-20"><h3 className="text-4xl font-['Bebas_Neue'] text-white uppercase italic drop-shadow-lg">{p.nama}</h3></div>
               </div>
               <div className="p-8 space-y-4 bg-white">
                  <span className="text-[10px] font-['Space_Mono'] uppercase tracking-[0.4em] text-[#FF7F11] font-black">{p.jabatan}</span>
                  <p className="text-sm font-['Raleway'] text-[#262626]/60 italic">{p.visi || p.misi || "Dedikasi Untuk Desa"}</p>
                  <div className="w-12 h-[2px] bg-[#262626]/10 group-hover:w-full transition-all duration-700" />
               </div>
            </motion.div>
          )) : (
            <div className="col-span-2 py-40 text-center text-[#262626]/20 font-['Space_Mono'] uppercase tracking-[0.4em]">Memuat data perangkat...</div>
          )}
        </div>
      );
    }

    // Default "Tentang Desa" / Visi Misi
    return (
      <div className="space-y-20">
         <div className="aspect-video w-full bg-[#1A1A1A] relative shadow-2xl">
            <img src="/assets/landing/about.png" alt="Tentang Desa" className="w-full h-full object-cover opacity-60" />
            <div className="absolute inset-0 flex items-center justify-center">
               <h2 className="text-[12vw] font-['Bebas_Neue'] text-white leading-none tracking-tighter opacity-10 italic">HERITAGE</h2>
            </div>
         </div>
         <div className="grid grid-cols-1 md:grid-cols-2 gap-20">
            <div className="space-y-8">
               <h4 className="text-4xl font-['Bebas_Neue'] uppercase">SEJARAH & BUDAYA</h4>
               <p className="text-xl font-['Raleway'] leading-relaxed text-[#262626]/80 text-justify">
                  {villageName} berdiri dengan semangat kebersamaan dan kemandirian. Melalui perjalanan panjang, kini desa kami bertransformasi menjadi <Highlight>Desa Digital Pilihan</Highlight> yang tetap menjunjung tinggi adat istiadat dan kearifan lokal.
               </p>
            </div>
            <div className="p-12 bg-[#FF7F11] text-white shadow-2xl relative overflow-hidden group">
               <div className="absolute bottom-[-10%] left-[-10%] text-6xl font-['Bebas_Neue'] opacity-10 rotate-12">LEGACY</div>
               <h4 className="text-3xl font-['Bebas_Neue'] uppercase italic mb-6">VISI DESA 2026</h4>
               <p className="text-2xl font-['Barlow_Condensed'] font-black uppercase leading-tight italic">
                  "Menjadi barometer percepatan ekonomi digital tingkat nasional melalui pemberdayaan masyarakat yang mandiri dan kompetitif."
               </p>
            </div>
         </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen">
      {/* Dark Hero Section */}
      <div className="bg-[#1A1A1A] pt-40 pb-20 ring-1 ring-white/5">
        <div className="max-w-7xl mx-auto px-16">
          <MultiDirScrollTitle lines={["PROFIL WILAYAH", `${title}.`]} variant="dark" />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-16 pb-60">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-20 mt-20">
          <div className="md:col-span-4 space-y-12 h-fit md:sticky md:top-32 lg:top-40">
            <div className="p-12 bg-[#1A1A1A] text-white shadow-2xl border-l-[12px] border-[#FF7F11]">
              <h4 className="text-[10px] font-black uppercase tracking-[0.5em] text-[#FF7F11] mb-6">Informasi Profil</h4>
              <div className="space-y-4">
                 <p className="text-3xl font-['Bebas_Neue'] uppercase leading-none">OTENTIK. <br /> TERVERIFIKASI.</p>
                 <div className="w-full h-[1px] bg-white/10" />
                 <p className="font-['Space_Mono'] text-[8px] uppercase tracking-[0.2em] text-white/40">Data ini adalah representasi resmi Pemerintah {villageName} V8.0</p>
              </div>
            </div>
            <div className="p-10 border-2 border-dashed border-[#262626]/10">
               <h5 className="text-xs font-['Space_Mono'] uppercase tracking-widest text-[#262626]/60 mb-6">Statistik Singkat</h5>
               <div className="space-y-6">
                  <div className="flex justify-between items-end italic"><span className="text-sm font-bold opacity-30">LUAS WILAYAH</span><span className="text-2xl font-['Bebas_Neue']">12.5 KM²</span></div>
                  <div className="flex justify-between items-end italic"><span className="text-sm font-bold opacity-30">TOTAL WARGA</span><span className="text-2xl font-['Bebas_Neue']">{stats.totalPenduduk.toLocaleString('id-ID')} JIWA</span></div>
               </div>
            </div>
          </div>

          <div className="md:col-span-8">
             {renderProfileContent()}
          </div>
        </div>
      </div>
    </div>
  );
}
