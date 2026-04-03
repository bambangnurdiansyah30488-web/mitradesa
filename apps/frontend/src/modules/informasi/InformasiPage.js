import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { motion } from "framer-motion";
import { Button, Table, Modal } from "@/components/ui/index";
export function InformasiPage() {
    const [activeTab, setActiveTab] = useState("BERITA");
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
        { key: "judul", header: ":: CONTENT_TITLE", render: (r) => _jsx("span", { className: "font-oswald text-xl uppercase tracking-tighter text-white/90", children: r.judul }) },
        { key: "kategori", header: ":: CATEGORY", render: (r) => (_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("div", { className: "w-1 h-3 bg-primary" }), _jsx("span", { className: "text-primary font-space text-[10px] bg-primary/5 px-3 py-1 border border-primary/10 tracking-widest uppercase font-black", children: r.kategori })] })) },
        { key: "status", header: ":: NODE_STATUS", render: (r) => (_jsx("span", { className: "text-emerald-400 font-space text-[10px] font-black tracking-[0.2em] uppercase border border-emerald-500/20 px-3 py-1 bg-emerald-500/5", children: r.status })) },
        { key: "penulis", header: ":: AUTHOR_NODE", render: (r) => _jsx("span", { className: "text-white/40 font-space text-[10px] tracking-widest uppercase font-black", children: r.penulis }) },
        { key: "publishedAt", header: ":: SYNC_TIMESTAMP", render: (r) => _jsx("span", { className: "text-[10px] font-space text-white/20 tracking-widest uppercase", children: r.publishedAt }) },
    ];
    const galeriCols = [
        { key: "judul", header: ":: REPOSITORY_CAPTION", render: (r) => _jsx("span", { className: "font-oswald text-xl uppercase tracking-tighter text-white/90", children: r.judul || "TANPA_KAPSYUN" }) },
        { key: "tipe", header: ":: ASSET_TYPE", render: (r) => _jsx("span", { className: "font-space text-[10px] text-primary tracking-widest uppercase font-black", children: r.tipe }) },
        { key: "order", header: ":: INDEX_SEQUENCE", render: (r) => _jsx("span", { className: "font-space text-[10px] text-white/20 tracking-widest font-black", children: String(r.order).padStart(2, '0') }) },
    ];
    const eventCols = [
        { key: "judul", header: ":: EVENT_IDENTIFIER", render: (r) => _jsx("span", { className: "font-oswald text-xl uppercase tracking-tighter text-white/90", children: r.judul }) },
        { key: "tanggal", header: ":: SCHEDULED_SYNC", render: (r) => _jsx("span", { className: "font-space text-[10px] text-primary font-black tracking-widest uppercase", children: r.tanggal }) },
        { key: "lokasi", header: ":: ACCESS_POINT_LOC", render: (r) => _jsx("span", { className: "font-space text-[10px] text-white/40 tracking-widest uppercase font-black", children: r.lokasi }) },
    ];
    return (_jsxs(motion.div, { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.3 }, className: "space-y-10", children: [_jsxs("div", { className: "flex flex-col md:flex-row items-end justify-between gap-12 border-b-2 border-white/5 pb-16 overflow-hidden relative", children: [_jsx("div", { className: "absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-primary/20 to-transparent" }), _jsxs("div", { className: "space-y-4", children: [_jsxs("h2", { className: "text-8xl font-oswald tracking-tighter leading-none uppercase font-black italic text-white/90", children: ["INFORMASI ", _jsx("span", { className: "text-primary", children: "& MEDIA." })] }), _jsxs("div", { className: "flex items-center gap-6", children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsx("div", { className: "w-1.5 h-6 bg-primary" }), _jsx("span", { className: "text-[11px] font-space tracking-[0.6em] text-white/30 font-black uppercase", children: ":: CONTENT_MANAGEMENT_SYSTEM_v4.0.1" })] }), _jsx("div", { className: "h-[1px] w-64 bg-white/5" })] })] }), _jsxs("div", { className: "flex gap-6", children: [activeTab === "BERITA" && _jsx(Button, { variant: "elite", className: "!px-12 !py-8 !bg-primary !text-white shadow-[0_20px_50px_rgba(255,127,17,0.3)] font-space font-black tracking-widest text-[11px] uppercase", onClick: () => setModalOpen(true), children: "[ + SYNC_NEW_ARTICLE ]" }), activeTab === "GALERI" && _jsx(Button, { variant: "elite", className: "!px-12 !py-8 !bg-primary !text-white shadow-[0_20px_50px_rgba(255,127,17,0.3)] font-space font-black tracking-widest text-[11px] uppercase", onClick: () => setModalOpen(true), children: "[ + UPLOAD_BLOB_ASSET ]" }), activeTab === "EVENT" && _jsx(Button, { variant: "elite", className: "!px-12 !py-8 !bg-primary !text-white shadow-[0_20px_50px_rgba(255,127,17,0.3)] font-space font-black tracking-widest text-[11px] uppercase", onClick: () => setModalOpen(true), children: "[ + SCHEDULE_NEW_EVENT ]" })] })] }), _jsx("div", { className: "flex bg-black p-1 border border-white/5 w-fit", children: [
                    { id: "BERITA", label: "BERITA_DESA", icon: "📰" },
                    { id: "GALERI", label: "GALERI_KEGIATAN", icon: "🖼️" },
                    { id: "EVENT", label: "KALENDER_EVENT", icon: "📅" },
                ].map(t => (_jsxs("button", { onClick: () => setActiveTab(t.id), className: `px-10 py-5 font-space text-[11px] font-black tracking-[0.3em] transition-all flex items-center gap-4 relative overflow-hidden ${activeTab === t.id ? "bg-primary text-white shadow-[0_20px_50px_rgba(255,127,17,0.3)] z-10" : "text-white/20 hover:text-white/60 hover:bg-white/[0.02]"}`, children: [activeTab === t.id && _jsx("div", { className: "absolute top-0 left-0 w-full h-[2px] bg-white/40 animate-pulse" }), _jsx("span", { className: "opacity-50", children: t.icon }), " ", t.label] }, t.id))) }), _jsxs("div", { className: "space-y-8", children: [activeTab === "BERITA" && _jsx(Table, { variant: "elite", columns: beritaCols, data: beritas }), activeTab === "GALERI" && _jsx(Table, { variant: "elite", columns: galeriCols, data: galeris }), activeTab === "EVENT" && _jsx(Table, { variant: "elite", columns: eventCols, data: events })] }), _jsx(Modal, { variant: "elite", open: modalOpen, onClose: () => setModalOpen(false), title: `:: INIT_SYNC_NODE [${activeTab}]`, children: _jsxs("div", { className: "p-16 flex flex-col items-center justify-center gap-8 bg-black/40 backdrop-blur-3xl relative overflow-hidden", children: [_jsx("div", { className: "absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(circle_at_center,var(--primary)_0%,transparent_70%)]" }), _jsx("div", { className: "text-6xl animate-bounce", children: "\u26A1" }), _jsxs("div", { className: "space-y-4 text-center", children: [_jsx("p", { className: "text-[12px] text-primary/60 font-space font-black tracking-[0.6em] uppercase animate-pulse", children: ":: PIPELINE_OFFLINE ::" }), _jsx("p", { className: "text-[10px] text-white/10 font-space font-black uppercase tracking-[0.4em] max-w-xs leading-loose", children: "STAGED_CONTENT_FORM_WILL_REALIGN_UPON_API_V2_INTEGRATION_SYNC." })] }), _jsx(Button, { variant: "elite", className: "mt-8 !px-12 !py-4 font-space font-black tracking-widest text-[9px] uppercase", onClick: () => setModalOpen(false), children: "[ TERMINATE_SESSION ]" })] }) })] }));
}
