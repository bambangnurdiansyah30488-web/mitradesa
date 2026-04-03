import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MultiDirScrollTitle } from "../../components/ui/MultiDirScrollTitle";
import { Highlight } from "../../components/ui/Highlight";
import { profilApi, informasiApi, getTenantDomain } from "../../lib/mcp-client";

export default function GalleryPage() {
  const [gallery, setGallery] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedImg, setSelectedImg] = useState<string | null>(null);
  const [villageName, setVillageName] = useState("DESA DIGITAL");

  useEffect(() => {
    profilApi.getTenantByDomain(getTenantDomain()).then((res: any) => {
      if (res.success && res.data) {
        const tid = res.data.id;
        setVillageName(res.data.name?.toUpperCase() || "DESA DIGITAL");
        informasiApi.galleryList(tid, "GALLERY").then((gRes: any) => {
          if (gRes.success) setGallery(gRes.data);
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
          <MultiDirScrollTitle lines={["GALERI VISUAL", `${villageName}.`]} variant="dark" />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-16 pb-60">
        <div className="mt-20 grid grid-cols-1 md:grid-cols-12 gap-10 items-start">
            <div className="md:col-span-4 sticky top-40 space-y-8">
                <div className="p-10 bg-[#1A1A1A] text-white border-l-[12px] border-[#FF7F11] shadow-2xl">
                    <h4 className="text-[10px] font-black uppercase tracking-[0.5em] text-[#FF7F11] mb-6">Archive V1.0</h4>
                    <p className="text-3xl font-['Bebas_Neue'] uppercase leading-none">MEREKAM <br /> JEJAK DIGITAL.</p>
                </div>
                <p className="text-lg font-['Raleway'] text-[#262626]/60 leading-relaxed text-justify">
                    Kumpulan dokumentasi kegiatan, pembangunan, dan keindahan alam {villageName} yang diabadikan untuk <Highlight>generasi mendatang</Highlight>.
                </p>
                <div className="pt-10 border-t border-[#262626]/10">
                    <span className="text-[10px] font-['Space_Mono'] uppercase tracking-widest text-[#262626]/40">Total Koleksi: {gallery.length} Foto</span>
                </div>
            </div>

            <div className="md:col-span-8">
                {loading ? (
                    <div className="grid grid-cols-2 gap-4 animate-pulse">
                        {[1,2,3,4].map(i => <div key={i} className="aspect-square bg-gray-100 rounded-[2px]" />)}
                    </div>
                ) : (
                    <div className="columns-1 md:columns-2 gap-8 space-y-8">
                        {gallery.map((item, i) => (
                            <motion.div 
                                key={item.id}
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ delay: (i % 2) * 0.1 }}
                                viewport={{ once: true }}
                                className="relative group cursor-pointer overflow-hidden rounded-[2px] shadow-lg border border-[#262626]/5"
                                onClick={() => setSelectedImg(item.gambar)}
                            >
                                <img src={item.gambar} alt={item.keterangan} className="w-full h-auto object-cover transition-all duration-700 group-hover:scale-110 grayscale group-hover:grayscale-0" />
                                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-all flex flex-col justify-end p-8">
                                    <span className="text-[10px] font-['Space_Mono'] text-[#FF7F11] uppercase tracking-widest mb-2">{new Date(item.createdAt).toLocaleDateString('id-ID')}</span>
                                    <h5 className="text-2xl font-['Bebas_Neue'] text-white uppercase leading-none">{item.keterangan || "Kegiatan Desa"}</h5>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}

                {!loading && gallery.length === 0 && (
                    <div className="py-40 text-center border-4 border-dashed border-[#262626]/5 rounded-xl">
                        <p className="font-['Space_Mono'] text-[10px] uppercase tracking-widest text-[#262626]/20">Belum ada foto di galeri.</p>
                    </div>
                )}
            </div>
        </div>
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {selectedImg && (
            <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center p-20 cursor-zoom-out"
                onClick={() => setSelectedImg(null)}
            >
                <motion.img 
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    src={selectedImg} 
                    className="max-w-full max-h-full object-contain shadow-2xl" 
                />
                <button className="absolute top-10 right-10 text-white text-5xl font-['Bebas_Neue']">&times;</button>
            </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
