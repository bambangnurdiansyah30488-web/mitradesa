import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link, isRouteErrorResponse, useRouteError } from "react-router-dom";
export function RouteErrorPage() {
    const error = useRouteError();
    const title = isRouteErrorResponse(error)
        ? `${error.status} ${error.statusText}`
        : "Terjadi kesalahan";
    const message = isRouteErrorResponse(error)
        ? error.data?.message || "Halaman yang Anda cari tidak tersedia."
        : error instanceof Error
            ? error.message
            : "Aplikasi mengalami kendala. Silakan muat ulang halaman.";
    return (_jsx("div", { className: "min-h-screen bg-bg text-text px-6 py-16 flex items-center justify-center", children: _jsxs("div", { className: "w-full max-w-xl border border-border bg-card p-8 md:p-10 space-y-6", children: [_jsx("p", { className: "text-[10px] font-mono tracking-[0.3em] text-primary uppercase", children: "System Error" }), _jsx("h1", { className: "text-3xl md:text-4xl font-['Oswald'] font-black uppercase leading-tight", children: title }), _jsx("p", { className: "text-muted leading-relaxed", children: message }), _jsxs("div", { className: "flex gap-3 pt-2", children: [_jsx("button", { type: "button", onClick: () => window.location.reload(), className: "px-4 py-2 border border-primary text-primary hover:bg-primary hover:text-black transition-colors", children: "Muat Ulang" }), _jsx(Link, { to: "/", className: "px-4 py-2 border border-border text-text hover:border-primary hover:text-primary transition-colors", children: "Kembali ke Beranda" })] })] }) }));
}
