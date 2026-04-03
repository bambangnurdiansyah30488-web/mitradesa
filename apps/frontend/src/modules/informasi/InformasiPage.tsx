import { useState } from "react";
import { motion } from "framer-motion";
import { Button, Table, Modal } from "@/components/ui/index";

type TabType = "BERITA" | "GALERI" | "EVENT";

export function InformasiPage() {
  const [activeTab, setActiveTab] = useState<TabType>("BERITA");
  const [modalOpen, setModalOpen] = useState(false);

  // Mock states since backend doesn't have create/update for these yet
  const [beritas] = useState([
    { id: "1", judul: "Pembangunan Jalan Desa", kategori: "Infrastruktur", status: "PUBLISHED", publishedAt: "2026-04-01", penulis: "Admin" }
  ]);
  const [galeris] = useState([
    { id: "1", judul: "Kegiatan Posyandu", tipe: "GALLERY", order: 1 }
  ]);
  const [events] = useState([
    { id: "1", judul: "Rapat Desa", tanggal: "2026-04-10", lokasi: "Balai Desa" }
  ]);

  const beritaCols = [
    { key: "judul", header: ":: CONTENT_TITLE", render: (r: any) => <span className="font-oswald text-xl uppercase tracking-tighter text-white/90">{r.judul}</span> },
    { key: "kategori", header: ":: CATEGORY", render: (r: any) => (
       <div className="flex items-center gap-2">
          <div className="w-1 h-3 bg-primary" />
          <span className="text-primary font-space text-[10px] bg-primary/5 px-3 py-1 border border-primary/10 tracking-widest uppercase font-black">{r.kategori}</span>
       </div>
    )},
    { key: "status", header: ":: NODE_STATUS", render: (r: any) => (
       <span className="text-emerald-400 font-space text-[10px] font-black tracking-[0.2em] uppercase border border-emerald-500/20 px-3 py-1 bg-emerald-500/5">{r.status}</span>
    )},
    { key: "penulis", header: ":: AUTHOR_NODE", render: (r: any) => <span className="text-white/40 font-space text-[10px] tracking-widest uppercase font-black">{r.penulis}</span> },
    { key: "publishedAt", header: ":: SYNC_TIMESTAMP", render: (r: any) => <span className="text-[10px] font-space text-white/20 tracking-widest uppercase">{r.publishedAt}</span> },
  ];

  const galeriCols = [
    { key: "judul", header: ":: REPOSITORY_CAPTION", render: (r: any) => <span className="font-oswald text-xl uppercase tracking-tighter text-white/90">{r.judul || "TANPA_KAPSYUN"}</span> },
    { key: "tipe", header: ":: ASSET_TYPE", render: (r: any) => <span className="font-space text-[10px] text-primary tracking-widest uppercase font-black">{r.tipe}</span> },
    { key: "order", header: ":: INDEX_SEQUENCE", render: (r: any) => <span className="font-space text-[10px] text-white/20 tracking-widest font-black">{String(r.order).padStart(2, '0')}</span> },
  ];

  const eventCols = [
    { key: "judul", header: ":: EVENT_IDENTIFIER", render: (r: any) => <span className="font-oswald text-xl uppercase tracking-tighter text-white/90">{r.judul}</span> },
    { key: "tanggal", header: ":: SCHEDULED_SYNC", render: (r: any) => <span className="font-space text-[10px] text-primary font-black tracking-widest uppercase">{r.tanggal}</span> },
    { key: "lokasi", header: ":: ACCESS_POINT_LOC", render: (r: any) => <span className="font-space text-[10px] text-white/40 tracking-widest uppercase font-black">{r.lokasi}</span> },
  ];

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="space-y-10">
      
      {/* ─── HEADER ─── */}
      <div className="flex flex-col md:flex-row items-end justify-between gap-12 border-b-2 border-white/5 pb-16 overflow-hidden relative">
         <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-primary/20 to-transparent" />
         <div className="space-y-4">
            <h2 className="text-8xl font-oswald tracking-tighter leading-none uppercase font-black italic text-white/90">
               INFORMASI <span className="text-primary">& MEDIA.</span>
            </h2>
            <div className="flex items-center gap-6">
               <div className="flex items-center gap-3">
                  <div className="w-1.5 h-6 bg-primary" />
                  <span className="text-[11px] font-space tracking-[0.6em] text-white/30 font-black uppercase">:: CONTENT_MANAGEMENT_SYSTEM_v4.0.1</span>
               </div>
               <div className="h-[1px] w-64 bg-white/5" />
            </div>
         </div>
         <div className="flex gap-6">
            {activeTab === "BERITA" && <Button variant="elite" className="!px-12 !py-8 !bg-primary !text-white shadow-[0_20px_50px_rgba(255,127,17,0.3)] font-space font-black tracking-widest text-[11px] uppercase" onClick={() => setModalOpen(true)}>[ + SYNC_NEW_ARTICLE ]</Button>}
            {activeTab === "GALERI" && <Button variant="elite" className="!px-12 !py-8 !bg-primary !text-white shadow-[0_20px_50px_rgba(255,127,17,0.3)] font-space font-black tracking-widest text-[11px] uppercase" onClick={() => setModalOpen(true)}>[ + UPLOAD_BLOB_ASSET ]</Button>}
            {activeTab === "EVENT" && <Button variant="elite" className="!px-12 !py-8 !bg-primary !text-white shadow-[0_20px_50px_rgba(255,127,17,0.3)] font-space font-black tracking-widest text-[11px] uppercase" onClick={() => setModalOpen(true)}>[ + SCHEDULE_NEW_EVENT ]</Button>}
         </div>
      </div>

      {/* ─── TAB NAVIGATION ─── */}
       <div className="flex bg-black p-1 border border-white/5 w-fit">
         {[
           { id: "BERITA", label: "BERITA_DESA", icon: "📰" },
           { id: "GALERI", label: "GALERI_KEGIATAN", icon: "🖼️" },
           { id: "EVENT",  label: "KALENDER_EVENT", icon: "📅" },
         ].map(t => (
           <button 
             key={t.id} 
             onClick={() => setActiveTab(t.id as TabType)}
             className={`px-10 py-5 font-space text-[11px] font-black tracking-[0.3em] transition-all flex items-center gap-4 relative overflow-hidden ${activeTab === t.id ? "bg-primary text-white shadow-[0_20px_50px_rgba(255,127,17,0.3)] z-10" : "text-white/20 hover:text-white/60 hover:bg-white/[0.02]"}`}
           >
             {activeTab === t.id && <div className="absolute top-0 left-0 w-full h-[2px] bg-white/40 animate-pulse" />}
             <span className="opacity-50">{t.icon}</span> {t.label}
           </button>
         ))}
       </div>

      {/* ─── TABLE CONTENT ─── */}
      <div className="space-y-8">
        {activeTab === "BERITA" && <Table variant="elite" columns={beritaCols} data={beritas} />}
        {activeTab === "GALERI" && <Table variant="elite" columns={galeriCols} data={galeris} />}
        {activeTab === "EVENT" && <Table variant="elite" columns={eventCols} data={events} />}
      </div>

       <Modal variant="elite" open={modalOpen} onClose={() => setModalOpen(false)} title={`:: INIT_SYNC_NODE [${activeTab}]`}>
          <div className="p-16 flex flex-col items-center justify-center gap-8 bg-black/40 backdrop-blur-3xl relative overflow-hidden">
             <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(circle_at_center,var(--primary)_0%,transparent_70%)]" />
             <div className="text-6xl animate-bounce">⚡</div>
             <div className="space-y-4 text-center">
                <p className="text-[12px] text-primary/60 font-space font-black tracking-[0.6em] uppercase animate-pulse">:: PIPELINE_OFFLINE ::</p>
                <p className="text-[10px] text-white/10 font-space font-black uppercase tracking-[0.4em] max-w-xs leading-loose">
                   STAGED_CONTENT_FORM_WILL_REALIGN_UPON_API_V2_INTEGRATION_SYNC.
                </p>
             </div>
             <Button variant="elite" className="mt-8 !px-12 !py-4 font-space font-black tracking-widest text-[9px] uppercase" onClick={() => setModalOpen(false)}>[ TERMINATE_SESSION ]</Button>
          </div>
       </Modal>

    </motion.div>
  );
}
