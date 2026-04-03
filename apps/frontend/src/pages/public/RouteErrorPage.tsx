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

  return (
    <div className="min-h-screen bg-bg text-text px-6 py-16 flex items-center justify-center">
      <div className="w-full max-w-xl border border-border bg-card p-8 md:p-10 space-y-6">
        <p className="text-[10px] font-mono tracking-[0.3em] text-primary uppercase">
          System Error
        </p>
        <h1 className="text-3xl md:text-4xl font-['Oswald'] font-black uppercase leading-tight">
          {title}
        </h1>
        <p className="text-muted leading-relaxed">{message}</p>
        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-4 py-2 border border-primary text-primary hover:bg-primary hover:text-black transition-colors"
          >
            Muat Ulang
          </button>
          <Link
            to="/"
            className="px-4 py-2 border border-border text-text hover:border-primary hover:text-primary transition-colors"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    </div>
  );
}
