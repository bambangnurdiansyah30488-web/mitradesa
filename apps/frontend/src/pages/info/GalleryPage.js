import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MultiDirScrollTitle } from "../../components/ui/MultiDirScrollTitle";
import { Highlight } from "../../components/ui/Highlight";
import { profilApi, informasiApi, getTenantDomain } from "../../lib/mcp-client";
export default function GalleryPage() {
    const [gallery, setGallery] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedImg, setSelectedImg] = useState(null);
    const [villageName, setVillageName] = useState("DESA DIGITAL");
    useEffect(() => {
        profilApi.getTenantByDomain(getTenantDomain()).then((res) => {
            if (res.success && res.data) {
                const tid = res.data.id;
                setVillageName(res.data.name?.toUpperCase() || "DESA DIGITAL");
                informasiApi.galleryList(tid, "GALLERY").then((gRes) => {
                    if (gRes.success)
                        setGallery(gRes.data);
                    setLoading(false);
                });
            }
        });
    }, []);
    return (_jsxs("div", { className: "min-h-screen", children: [_jsx("div", { className: "bg-[#111111] pt-40 pb-20 ring-1 ring-white/5", children: _jsx("div", { className: "max-w-7xl mx-auto px-16", children: _jsx(MultiDirScrollTitle, { lines: ["GALERI VISUAL", `${villageName}.`], variant: "dark" }) }) }), _jsx("div", { className: "max-w-7xl mx-auto px-16 pb-60", children: _jsxs("div", { className: "mt-20 grid grid-cols-1 md:grid-cols-12 gap-10 items-start", children: [_jsxs("div", { className: "md:col-span-4 sticky top-40 space-y-8", children: [_jsxs("div", { className: "p-10 bg-[#1A1A1A] text-white border-l-[12px] border-[#FF7F11] shadow-2xl", children: [_jsx("h4", { className: "text-[10px] font-black uppercase tracking-[0.5em] text-[#FF7F11] mb-6", children: "Archive V1.0" }), _jsxs("p", { className: "text-3xl font-['Bebas_Neue'] uppercase leading-none", children: ["MEREKAM ", _jsx("br", {}), " JEJAK DIGITAL."] })] }), _jsxs("p", { className: "text-lg font-['Raleway'] text-[#262626]/60 leading-relaxed text-justify", children: ["Kumpulan dokumentasi kegiatan, pembangunan, dan keindahan alam ", villageName, " yang diabadikan untuk ", _jsx(Highlight, { children: "generasi mendatang" }), "."] }), _jsx("div", { className: "pt-10 border-t border-[#262626]/10", children: _jsxs("span", { className: "text-[10px] font-['Space_Mono'] uppercase tracking-widest text-[#262626]/40", children: ["Total Koleksi: ", gallery.length, " Foto"] }) })] }), _jsxs("div", { className: "md:col-span-8", children: [loading ? (_jsx("div", { className: "grid grid-cols-2 gap-4 animate-pulse", children: [1, 2, 3, 4].map(i => _jsx("div", { className: "aspect-square bg-gray-100 rounded-[2px]" }, i)) })) : (_jsx("div", { className: "columns-1 md:columns-2 gap-8 space-y-8", children: gallery.map((item, i) => (_jsxs(motion.div, { initial: { opacity: 0, y: 30 }, whileInView: { opacity: 1, y: 0 }, transition: { delay: (i % 2) * 0.1 }, viewport: { once: true }, className: "relative group cursor-pointer overflow-hidden rounded-[2px] shadow-lg border border-[#262626]/5", onClick: () => setSelectedImg(item.gambar), children: [_jsx("img", { src: item.gambar, alt: item.keterangan, className: "w-full h-auto object-cover transition-all duration-700 group-hover:scale-110 grayscale group-hover:grayscale-0" }), _jsxs("div", { className: "absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-all flex flex-col justify-end p-8", children: [_jsx("span", { className: "text-[10px] font-['Space_Mono'] text-[#FF7F11] uppercase tracking-widest mb-2", children: new Date(item.createdAt).toLocaleDateString('id-ID') }), _jsx("h5", { className: "text-2xl font-['Bebas_Neue'] text-white uppercase leading-none", children: item.keterangan || "Kegiatan Desa" })] })] }, item.id))) })), !loading && gallery.length === 0 && (_jsx("div", { className: "py-40 text-center border-4 border-dashed border-[#262626]/5 rounded-xl", children: _jsx("p", { className: "font-['Space_Mono'] text-[10px] uppercase tracking-widest text-[#262626]/20", children: "Belum ada foto di galeri." }) }))] })] }) }), _jsx(AnimatePresence, { children: selectedImg && (_jsxs(motion.div, { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, className: "fixed inset-0 z-[100] bg-black/95 flex items-center justify-center p-20 cursor-zoom-out", onClick: () => setSelectedImg(null), children: [_jsx(motion.img, { initial: { scale: 0.9, opacity: 0 }, animate: { scale: 1, opacity: 1 }, src: selectedImg, className: "max-w-full max-h-full object-contain shadow-2xl" }), _jsx("button", { className: "absolute top-10 right-10 text-white text-5xl font-['Bebas_Neue']", children: "\u00D7" })] })) })] }));
}
