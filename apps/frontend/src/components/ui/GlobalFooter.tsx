import { useState, useEffect } from "react";
import { profilApi, getTenantDomain } from "../../lib/mcp-client";

export function GlobalFooter() {
  const [villageName, setVillageName] = useState("MITRA DESA");
  useEffect(() => {
    profilApi.getTenantByDomain(getTenantDomain()).then((res: any) => {
      if (res.success && res.data?.name) {
        setVillageName(res.data.name.toUpperCase());
      }
    });
  }, []);

  return (
    <footer className="py-40 bg-[#1A1A1A] text-white relative border-t-8 border-[#FF7F11] overflow-hidden">
      <div className="max-w-7xl mx-auto px-16 flex flex-col md:flex-row justify-between items-end gap-20 relative z-10">
        <div className="space-y-10">
          <h4 className="text-[10vw] font-['Bebas_Neue'] leading-[0.8] text-[#FF7F11] uppercase select-none tracking-tighter italic">
            {villageName.split(' ')[0]} <br /> {villageName.split(' ').slice(1).join(' ')}.
          </h4>
          <div className="flex gap-10 text-[11px] font-bold font-['Space_Mono'] uppercase tracking-widest">
            <a href="#" className="hover:text-[#FF7F11] transition-colors">Instagram</a>
            <a href="#" className="hover:text-[#FF7F11] transition-colors">Facebook</a>
            <a href="#" className="hover:text-[#FF7F11] transition-colors">Digital Center</a>
          </div>
        </div>
        <div className="text-right space-y-8">
          <div className="text-xs font-black uppercase tracking-widest text-white/40">
            © 2026 PEMERINTAH {villageName} | MITRADESA V9.0 CORE
          </div>
          <p className="text-[8px] font-['Space_Mono'] uppercase tracking-[0.2em] text-white/20 max-w-sm ml-auto">
            Halaman ini diatur secara otomatis melalui sistem sinkronisasi database kependudukan desa terpusat. Keamanan data adalah prioritas utama kami.
          </p>
        </div>
      </div>
      
      {/* Decorative Accent */}
      <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none">
         <div className="text-[30vw] font-['Bebas_Neue'] absolute bottom-[-10%] right-[-10%] tracking-tighter uppercase whitespace-nowrap italic">{villageName}</div>
      </div>
    </footer>
  );
}
