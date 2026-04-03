import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { profilApi, getTenantDomain } from "../../lib/mcp-client";

const MENU_DATA = [
  { category: "Layanan", items: [{ name: "E-Surat", path: "/layanan/e-surat" }, { name: "Pendaftaran Warga", path: "/layanan/pendaftaran-warga" }, { name: "Laporan Warga", path: "/layanan/laporan" }] },
  { category: "Profil", items: [{ name: "Tentang Desa", path: "/profil/tentang-desa" }, { name: "Perangkat Desa", path: "/profil/perangkat-desa" }, { name: "Lembaga Desa", path: "/profil/lembaga-desa" }, { name: "Topografi", path: "/profil/topografi" }] },
  { category: "Informasi", items: [{ name: "Kabar Desa", path: "/informasi/kabar-desa" }, { name: "Kalender Event", path: "/informasi/kalender-event" }, { name: "Galeri", path: "/informasi/galeri" }] },
  { category: "Laporan", items: [{ name: "APBDes", path: "/laporan/apbdes" }, { name: "PBB-P2", path: "/laporan/pbb-p2" }] }
];

export function AdaptiveHeader() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);

  const [villageName, setVillageName] = useState("MITRADESA");
  useEffect(() => {
    profilApi.getTenantByDomain(getTenantDomain()).then((res: any) => {
      if (res.success && res.data?.name) {
        setVillageName(res.data.name.toUpperCase());
      }
    });
    const handleScroll = () => setIsScrolled(window.scrollY > 100);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      {/* ─── Adaptive Navbar ────────────────────────────────────────────── */}
      <nav className="fixed top-0 left-0 right-0 z-[80] flex items-center justify-between px-12 py-8 transition-all duration-700">
        <div className={`flex items-center gap-4 cursor-pointer group transition-all duration-700 ${isScrolled ? 'mix-blend-normal' : 'mix-blend-difference'}`}>
          <Link to="/" className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full border-2 border-[#FF7F11] group-hover:bg-[#FF7F11] transition-all bg-transparent" />
            <AnimatePresence>
              {!isScrolled && (
                <motion.span 
                  initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} 
                  className="text-2xl font-bold tracking-tighter text-white uppercase italic"
                >
                  {villageName}
                </motion.span>
              )}
            </AnimatePresence>
          </Link>
        </div>

        <div className="flex items-center gap-10">
          <AnimatePresence>
            {!isScrolled && (
              <motion.div 
                initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} 
                className="hidden md:flex gap-10 text-[11px] font-black tracking-[0.35em] uppercase text-white/80"
              >
                <Link to="/" className="hover:text-[#FF7F11] transition-colors mix-blend-difference">Beranda</Link>
                {MENU_DATA.map((cat) => (
                  <div key={cat.category} className="relative group/nav"
                    onMouseEnter={() => setActiveDropdown(cat.category)}
                    onMouseLeave={() => setActiveDropdown(null)}
                  >
                    <button className="hover:text-[#FF7F11] transition-colors flex items-center gap-2 mix-blend-difference">
                       {cat.category}
                       <span className="text-[8px] opacity-40">▼</span>
                    </button>
                    
                    <AnimatePresence>
                      {activeDropdown === cat.category && (
                        <motion.div 
                          initial={{ opacity: 0, y: 10 }} 
                          animate={{ opacity: 1, y: 0 }} 
                          exit={{ opacity: 0, y: 10 }}
                          className="absolute top-12 left-[-20px] bg-white text-[#262626] p-5 min-w-[240px] shadow-[0_50px_100px_rgba(0,0,0,0.3)] rounded-[2px] border-t-4 border-[#FF7F11] mix-blend-normal z-[200] isolate"
                        >
                          <div className="flex flex-col gap-3">
                            {cat.items.map((it) => (
                              <Link 
                                key={it.name} 
                                to={it.path} 
                                className="text-[13px] font-black text-[#262626]/80 hover:text-[#FF7F11] hover:pl-2 transition-all block tracking-[0.12em] border-b border-gray-50 pb-2 last:border-0"
                              >
                                {it.name}
                              </Link>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
          
          <AnimatePresence>
            {isScrolled && (
              <motion.button 
                onClick={() => setIsMenuOpen(true)}
                initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0, opacity: 0 }} 
                className="w-14 h-14 rounded-full bg-[#FF7F11] text-white flex flex-col items-center justify-center gap-1.5 shadow-2xl hover:bg-[#262626] transition-all"
              >
                <div className="w-6 h-[2px] bg-white" /><div className="w-6 h-[2px] bg-white" />
              </motion.button>
            )}
          </AnimatePresence>
          
          {!isScrolled && (
            <Link to="/login" className="px-8 py-3 bg-[#FF7F11] text-white rounded-[4px] text-[10px] font-black uppercase tracking-widest hover:invert transition-all mix-blend-difference">
              Enter Dashboard
            </Link>
          )}
        </div>
      </nav>

      {/* ─── Hamburger Menu Overlay (V6.1 SOLID) ─────────────────────────── */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div 
            initial={{ y: "-100%" }}
            animate={{ y: 0 }}
            exit={{ y: "-100%" }}
            transition={{ type: "spring", damping: 35, stiffness: 150 }}
            className="fixed inset-0 z-[200] bg-[#1A1A1A] p-24 flex items-center justify-center overflow-hidden font-['Bebas_Neue']"
          >
            <button 
              onClick={() => setIsMenuOpen(false)}
              className="absolute top-12 right-12 w-20 h-20 bg-[#FF7F11] rounded-full flex items-center justify-center text-white text-5xl hover:rotate-90 transition-all duration-500"
            >
              ×
            </button>
            
            <div className="max-w-7xl w-full grid grid-cols-1 md:grid-cols-3 gap-24 items-start">
               {/* Column 1: Layanan */}
               <div className="space-y-12">
                  <h4 className="text-[#FF7F11] font-['Space_Mono'] text-[10px] font-bold uppercase tracking-[0.5em] border-b border-white/10 pb-4">01 / LAYANAN DESA</h4>
                  <div className="flex flex-col gap-8">
                    {MENU_DATA[0].items.map((it) => (
                      <Link key={it.name} to={it.path} onClick={() => setIsMenuOpen(false)} className="text-5xl text-white hover:text-[#FF7F11] hover:pl-8 transition-all duration-500 uppercase tracking-tight">
                        {it.name}
                      </Link>
                    ))}
                  </div>
               </div>

               {/* Column 2: Profil */}
               <div className="space-y-12">
                  <h4 className="text-[#FF7F11] font-['Space_Mono'] text-[10px] font-bold uppercase tracking-[0.5em] border-b border-white/10 pb-4">02 / PROFIL WILAYAH</h4>
                  <div className="flex flex-col gap-8">
                    {MENU_DATA[1].items.map((it) => (
                      <Link key={it.name} to={it.path} onClick={() => setIsMenuOpen(false)} className="text-5xl text-white hover:text-[#FF7F11] hover:pl-8 transition-all duration-500 uppercase tracking-tight">
                        {it.name}
                      </Link>
                    ))}
                  </div>
               </div>

               {/* Column 3: Informasi & Laporan */}
               <div className="space-y-16">
                  <div className="space-y-10">
                     <h4 className="text-[#FF7F11] font-['Space_Mono'] text-[10px] font-bold uppercase tracking-[0.5em] border-b border-white/10 pb-4">03 / PUSAT INFORMASI</h4>
                     <div className="flex flex-col gap-6">
                       {MENU_DATA[2].items.map((it) => (
                         <Link key={it.name} to={it.path} onClick={() => setIsMenuOpen(false)} className="text-4xl text-white hover:text-[#FF7F11] hover:pl-8 transition-all duration-500 uppercase tracking-tight">
                           {it.name}
                         </Link>
                       ))}
                     </div>
                  </div>
                  <div className="space-y-10">
                     <h4 className="text-[#FF7F11] font-['Space_Mono'] text-[10px] font-bold uppercase tracking-[0.5em] border-b border-white/10 pb-4">04 / LAPORAN PUBLIK</h4>
                     <div className="flex flex-col gap-6">
                       {MENU_DATA[3].items.map((it) => (
                         <Link key={it.name} to={it.path} onClick={() => setIsMenuOpen(false)} className="text-4xl text-white hover:text-[#FF7F11] hover:pl-8 transition-all duration-500 uppercase tracking-tight">
                           {it.name}
                         </Link>
                       ))}
                     </div>
                  </div>
               </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
