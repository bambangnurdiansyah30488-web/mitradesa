import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { MultiDirScrollTitle } from "../../components/ui/MultiDirScrollTitle";
import { Highlight } from "../../components/ui/Highlight";
import { useState, useEffect } from "react";
import { profilApi, informasiApi, getTenantDomain } from "../../lib/mcp-client";

export function InfoPortal() {
  // const { slug } = useParams();
  const [news, setNews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [villageName, setVillageName] = useState("DESA");

  useEffect(() => {
    profilApi.getTenantByDomain(getTenantDomain()).then((res: any) => {
      if (res.success && res.data) {
        setVillageName(res.data.name?.toUpperCase() || "DESA");
        informasiApi.newsList(res.data.id).then(nRes => {
          if (nRes.success && nRes.data) setNews(nRes.data);
          setLoading(false);
        });
      }
    });
  }, []);

  return (
    <div className="min-h-screen">
      {/* Dark Hero Section */}
      <div className="bg-[#1A1A1A] pt-40 pb-20 ring-1 ring-white/5">
        <div className="max-w-7xl mx-auto px-16">
          <MultiDirScrollTitle lines={["PUSAT INFORMASI", `${villageName}.`]} variant="dark" />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-16 pb-60">
        
        {/* Featured News Section (Dynamic Elite Highlights) */}
        <div className="mt-32 space-y-24">
           {news.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-20 items-center">
                 <motion.div initial={{ opacity: 0, x: -50 }} whileInView={{ opacity: 1, x: 0 }} className="md:col-span-7 aspect-video bg-[#1A1A1A] relative shadow-2xl overflow-hidden group">
                    <img src={news[0].gambar || "/assets/landing/seruni1.jpg"} alt="Featured" className="w-full h-full object-cover group-hover:scale-110 transition-all duration-1000 opacity-70" />
                    <div className="absolute top-10 left-10 p-4 bg-[#FF7F11] text-white font-['Space_Mono'] text-xs font-black uppercase tracking-[0.3em] shadow-2xl">TOP HIGHLIGHT</div>
                 </motion.div>
                 <div className="md:col-span-5 space-y-8">
                    <span className="text-xs font-['Space_Mono'] uppercase tracking-[0.4em] text-[#FF7F11] font-black">LATEST UPDATE</span>
                    <h2 className="text-7xl font-['Bebas_Neue'] uppercase leading-[0.8] tracking-tighter line-clamp-3 italic">{(news[0].judul || news[0].title).split(' ').map((w: string, i: number) => i === 1 ? <><br /><Highlight>{w}</Highlight> </> : w + ' ')}</h2>
                    <p className="text-xl font-['Raleway'] text-[#262626]/60 leading-relaxed italic line-clamp-4">
                       {news[0].konten?.substring(0, 200)}...
                    </p>
                    <div className="pt-10">
                      <Link to="/" className="inline-block px-12 py-4 bg-[#1A1A1A] text-white font-['Bebas_Neue'] text-xl uppercase hover:bg-[#FF7F11] transition-all">Portal Resmi {villageName}</Link>
                    </div>
                 </div>
              </div>
           ) : !loading && (
              <div className="h-40 flex items-center justify-center border-2 border-dashed border-[#262626]/10 text-[#262626]/20 font-['Space_Mono'] uppercase tracking-widest">Belum ada pengumuman {villageName} resmi.</div>
           )}

           {/* Filter & Grid */}
           <div className="space-y-16">
              <div className="flex flex-col md:flex-row justify-between items-end border-b border-[#262626]/10 pb-10 gap-10">
                 <h3 className="text-5xl font-['Bebas_Neue'] uppercase leading-none italic">ARSIP <Highlight>BERITA</Highlight></h3>
                 <div className="flex gap-6 overflow-x-auto no-scrollbar">
                    {["SEMUA", "PENGHARGAAN", "SOSIAL", "KESEHATAN", "PADA"].map((cat) => (
                      <button key={cat} className="text-[10px] font-['Space_Mono'] font-black uppercase tracking-[0.3em] opacity-40 hover:opacity-100 hover:text-[#FF7F11] transition-all whitespace-nowrap">{cat}</button>
                    ))}
                 </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                 {loading ? (
                    [1,2,3].map(i => <div key={i} className="aspect-[4/3] bg-gray-100 animate-pulse" />)
                 ) : news.map((item, i) => (
                    <motion.div 
                      key={item.id || i} 
                      initial={{ opacity: 0, y: 30 }} 
                      whileInView={{ opacity: 1, y: 0 }} 
                      transition={{ delay: i * 0.1 }}
                      className="group cursor-pointer"
                    >
                      <div className="aspect-[4/3] bg-[#E2E8CE]/20 mb-8 overflow-hidden relative shadow-lg">
                         <img src={item.gambar || "/assets/landing/seruni1.jpg"} alt={item.judul} className="w-full h-full object-cover grayscale transition-all duration-700 group-hover:grayscale-0 group-hover:scale-110" />
                         <div className="absolute inset-x-0 bottom-0 py-12 px-6 bg-gradient-to-t from-black/80 to-transparent flex flex-col justify-end h-1/2 opacity-0 group-hover:opacity-100 transition-all">
                            <span className="text-[10px] font-['Space_Mono'] text-[#FF7F11] mb-2">{new Date(item.createdAt).toLocaleDateString('id-ID')}</span>
                         </div>
                      </div>
                      <div className="space-y-3 px-2">
                         <span className="text-[10px] font-['Space_Mono'] uppercase tracking-widest text-[#FF7F11] font-black">{item.kategori || "UMUM"}</span>
                         <h4 className="text-3xl font-['Bebas_Neue'] uppercase leading-none group-hover:text-[#FF7F11] transition-all">{item.judul || item.title}</h4>
                      </div>
                    </motion.div>
                  ))}
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
