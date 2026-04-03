import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { motion, AnimatePresence } from "framer-motion";
export function Button({ variant = "primary", loading, children, className = "", ...props }) {
    const base = "px-8 py-3 rounded-none font-bold transition-all duration-500 ease-out focus:outline-none disabled:opacity-50 flex items-center justify-center gap-3";
    const variants = {
        primary: "bg-[#2563EB] text-white hover:bg-blue-700",
        secondary: "bg-white text-[#0F172A] border border-gray-200 hover:bg-gray-50",
        elite: "bg-primary text-white font-oswald text-xs uppercase tracking-[0.2em] hover:bg-white hover:text-black transform active:scale-[0.98] border border-transparent hover:border-black/5 shadow-xl hover:shadow-primary/20",
        danger: "bg-red-500/10 text-red-500 border border-red-500/20 hover:bg-red-500 hover:text-white font-oswald text-xs uppercase tracking-widest",
    };
    return (_jsxs("button", { className: `${base} ${variants[variant]} ${className}`, disabled: loading || props.disabled, ...props, children: [loading && (_jsxs("svg", { className: "animate-spin h-4 w-4", viewBox: "0 0 24 24", fill: "none", children: [_jsx("circle", { className: "opacity-25", cx: "12", cy: "12", r: "10", stroke: "currentColor", strokeWidth: "4" }), _jsx("path", { className: "opacity-75", fill: "currentColor", d: "M4 12a8 8 0 018-8v8H4z" })] })), _jsx("span", { className: "translate-y-[1px]", children: children })] }));
}
export function Card({ children, className = "", variant = "default" }) {
    const styles = {
        default: "bg-white border-gray-100 shadow-sm",
        elite: "bg-card border-border shadow-2xl text-white relative overflow-hidden",
        glass: "bg-white/5 backdrop-blur-3xl border-white/10 shadow-2xl text-white",
    };
    return (_jsxs("div", { className: `rounded-none border p-6 ${styles[variant]} ${className}`, children: [variant === "elite" && _jsx("div", { className: "absolute top-0 right-0 w-24 h-24 bg-primary/5 blur-3xl pointer-events-none" }), children] }));
}
export function Table({ columns, data, onRowClick, loading, variant = "default" }) {
    const isElite = variant === "elite";
    return (_jsx("div", { className: `overflow-x-auto rounded-none border ${isElite ? "border-border bg-card" : "border-gray-100"}`, children: _jsxs("table", { className: "w-full text-sm text-left", children: [_jsx("thead", { className: `${isElite ? "bg-white/[0.02] text-white/40 font-oswald border-b border-white/5" : "bg-gray-50 text-gray-600 border-b border-gray-100"} text-xs uppercase tracking-[0.2em] sticky top-0 background-blur-md`, children: _jsx("tr", { children: columns.map((col) => (_jsx("th", { className: "px-8 py-6 font-bold border-b border-white/5", children: col.header }, String(col.key)))) }) }), _jsx("tbody", { className: `${isElite ? "text-white/80 font-space" : "text-gray-700"}`, children: loading ? (_jsx("tr", { children: _jsx("td", { colSpan: columns.length, className: "text-center py-24 opacity-40 font-space uppercase tracking-[0.3em] text-[10px]", children: _jsxs("div", { className: "flex flex-col items-center gap-4", children: [_jsx("div", { className: "w-8 h-8 border-2 border-primary/20 border-t-primary animate-spin rounded-full" }), _jsx("span", { children: "Syncing Data Gateway..." })] }) }) })) : data.length === 0 ? (_jsx("tr", { children: _jsx("td", { colSpan: columns.length, className: "text-center py-24 opacity-40 font-oswald uppercase tracking-widest text-lg", children: "No Record Found" }) })) : (data.map((row, rowIndex) => (_jsx("tr", { onClick: () => onRowClick?.(row), className: `border-b ${isElite ? "border-white/5 hover:bg-white/[0.04] group" : "border-gray-50 hover:bg-blue-50"} transition-all duration-300 ${onRowClick ? "cursor-pointer" : ""}`, children: columns.map((col) => (_jsx("td", { className: "px-8 py-5 group-hover:pl-10 transition-all duration-500", children: col.render
                                ? col.render(row, rowIndex)
                                : String(row[col.key] ?? "-") }, String(col.key)))) }, row.id)))) })] }) }));
}
export function Drawer({ open, onClose, title, children, width = "w-full md:w-[680px]", variant = "default" }) {
    const isElite = variant === "elite";
    return (_jsx(AnimatePresence, { children: open && (_jsxs(_Fragment, { children: [_jsx(motion.div, { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, className: `fixed inset-0 ${isElite ? "bg-black/80 backdrop-blur-md" : "bg-black/30"}/80 z-40`, onClick: onClose }), _jsxs(motion.div, { initial: { x: "100%" }, animate: { x: 0 }, exit: { x: "100%" }, transition: { type: "spring", damping: 30, stiffness: 300 }, className: `fixed right-0 top-0 h-full ${width} ${isElite ? "bg-card text-white border-l border-border" : "bg-white"} shadow-2xl z-50 flex flex-col`, children: [_jsxs("div", { className: `flex items-center justify-between p-10 border-b ${isElite ? "border-white/5" : "border-gray-100"}`, children: [_jsx("h2", { className: `text-3xl font-oswald font-bold tracking-tighter uppercase ${isElite ? "text-white" : "text-[#0F172A]"}`, children: title }), _jsx("button", { onClick: onClose, className: `p-3 rounded-none hover:bg-white/5 transition-all group ${isElite ? "text-white/40" : "text-gray-400"}`, children: _jsx("svg", { className: "w-8 h-8 group-hover:rotate-90 transition-transform duration-500", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.5", children: _jsx("path", { d: "M18 6L6 18M6 6l12 12" }) }) })] }), _jsx("div", { className: "flex-1 overflow-y-auto p-12 custom-scrollbar", children: children })] })] })) }));
}
export function Modal({ open, onClose, title, children, variant = "default" }) {
    const isElite = variant === "elite";
    return (_jsx(AnimatePresence, { children: open && (_jsxs(_Fragment, { children: [_jsx(motion.div, { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, className: `fixed inset-0 ${isElite ? "bg-black/90 backdrop-blur-xl" : "bg-black/30"} z-[60]`, onClick: onClose }), _jsx("div", { className: "fixed inset-0 z-[70] flex items-center justify-center p-4", children: _jsxs(motion.div, { initial: { opacity: 0, scale: 0.95, y: 40 }, animate: { opacity: 1, scale: 1, y: 0 }, exit: { opacity: 0, scale: 0.95, y: 40 }, transition: { duration: 0.6, ease: [0.23, 1, 0.32, 1] }, className: `${isElite ? "bg-card text-white border border-border" : "bg-white"} rounded-none shadow-2xl w-full max-w-5xl overflow-hidden flex flex-col max-h-[90vh]`, onClick: (e) => e.stopPropagation(), children: [_jsxs("div", { className: `flex items-center justify-between p-10 border-b ${isElite ? "border-white/5" : "border-gray-100"} shrink-0`, children: [_jsx("h2", { className: `text-4xl font-oswald font-bold tracking-tighter uppercase ${isElite ? "text-white" : "text-[#0F172A]"}`, children: title }), _jsx("button", { onClick: onClose, className: `p-3 p-3 hover:bg-white/5 rounded-none transition-all group ${isElite ? "text-white/40" : "text-gray-400"}`, children: _jsx("svg", { className: "w-8 h-8 group-hover:rotate-90 transition-transform duration-500", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.5", children: _jsx("path", { d: "M18 6L6 18M6 6l12 12" }) }) })] }), _jsx("div", { className: "p-12 overflow-y-auto custom-scrollbar", children: children })] }) })] })) }));
}
// ─── BADGE ────────────────────────────────────────────────────────────────────
const badgeColors = {
    DRAFT: "bg-white/5 text-white/40 border-white/10",
    VERIFIKASI: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
    SELESAI: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
    DITOLAK: "bg-red-500/10 text-red-500 border-red-500/20",
};
export function Badge({ label, variant = "default", className = "" }) {
    const isElite = variant === "elite";
    const eliteStyle = badgeColors[label] || "bg-white/5 text-primary border-primary/20";
    return (_jsx("span", { className: `px-4 py-1 rounded-none text-[9px] font-space font-bold tracking-[0.2em] border uppercase ${isElite ? eliteStyle : (badgeColors[label] || "bg-gray-100 text-gray-600 border-transparent")} ${className}`, children: label }));
}
// ─── SECTION TITLE ───────────────────────────────────────────────────────────
export { default as SectionTitle } from "./SectionTitle";
// ─── SCROLL REVEAL ────────────────────────────────────────────────────────────
export { default as ScrollReveal } from "./ScrollReveal";
// ─── FORM WIZARD ──────────────────────────────────────────────────────────────
export { default as FormWizard } from "./FormWizard";
