import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { lazy, Suspense } from "react";
import { createBrowserRouter, RouterProvider, Navigate, Outlet, } from "react-router-dom";
import { MainLayout } from "@/components/layout/MainLayout";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { RouteErrorPage } from "@/pages/public/RouteErrorPage";
// Portal Documents & Landing
const LandingPage = lazy(() => import("@/pages/landing/LandingPage").then((m) => ({
    default: m.LandingPage,
})));
const GalleryPage = lazy(() => import("@/pages/info/GalleryPage"));
const FinancePage = lazy(() => import("@/pages/reports/FinancePage"));
// Category Portals
const ServicePortal = lazy(() => import("@/pages/services/ServicePortal").then((m) => ({
    default: m.ServicePortal,
})));
const ProfilePortal = lazy(() => import("@/pages/profile/ProfilePortal").then((m) => ({
    default: m.ProfilePortal,
})));
const InfoPortal = lazy(() => import("@/pages/info/InfoPortal").then((m) => ({ default: m.InfoPortal })));
const ReportPortal = lazy(() => import("@/pages/reports/ReportPortal").then((m) => ({
    default: m.ReportPortal,
})));
const TrackingPage = lazy(() => import("@/pages/services/TrackingPage"));
// Dashboard Pages
const DashboardPage = lazy(() => import("@/pages/dashboard/DashboardPage").then((m) => ({
    default: m.DashboardPage,
})));
const PendudukPage = lazy(() => import("@/modules/penduduk/PendudukPage").then((m) => ({
    default: m.PendudukPage,
})));
const SuratPage = lazy(() => import("@/modules/surat/SuratPage").then((m) => ({ default: m.SuratPage })));
const AdminPage = lazy(() => import("@/modules/admin/AdminPage").then((m) => ({ default: m.AdminPage })));
const AuditPage = lazy(() => import("@/modules/audit/AuditPage").then((m) => ({ default: m.AuditPage })));
const ProfilPage = lazy(() => import("@/modules/profil/ProfilPage").then((m) => ({
    default: m.ProfilPage,
})));
const StatsPage = lazy(() => import("@/pages/dashboard/StatsPage").then((m) => ({ default: m.StatsPage })));
const InformasiPage = lazy(() => import("@/modules/informasi/InformasiPage").then((m) => ({
    default: m.InformasiPage,
})));
function RequireAuth({ children }) {
    // 🔓 TOTAL DEV BYPASS: No authentication checks for development session
    return _jsx(_Fragment, { children: children });
}
const VerificationPage = lazy(() => import("@/pages/public/VerificationPage").then((m) => ({
    default: m.VerificationPage,
})));
const router = createBrowserRouter([
    {
        path: "/",
        element: (_jsx(MainLayout, { children: _jsx(Outlet, {}) })),
        errorElement: _jsx(RouteErrorPage, {}),
        children: [
            {
                index: true,
                element: (_jsx(Suspense, { fallback: _jsx(PageLoader, {}), children: _jsx(LandingPage, {}) })),
            },
            {
                path: "v/:id",
                element: (_jsx(Suspense, { fallback: _jsx(PageLoader, {}), children: _jsx(VerificationPage, {}) })),
            },
            {
                path: "informasi/galeri",
                element: (_jsx(Suspense, { fallback: _jsx(PageLoader, {}), children: _jsx(GalleryPage, {}) })),
            },
            {
                path: "laporan/apbdes",
                element: (_jsx(Suspense, { fallback: _jsx(PageLoader, {}), children: _jsx(FinancePage, {}) })),
            },
            {
                path: "layanan/lacak-surat",
                element: (_jsx(Suspense, { fallback: _jsx(PageLoader, {}), children: _jsx(TrackingPage, {}) })),
            },
            {
                path: "layanan/:slug",
                element: (_jsx(Suspense, { fallback: _jsx(PageLoader, {}), children: _jsx(ServicePortal, {}) })),
            },
            {
                path: "profil/:slug",
                element: (_jsx(Suspense, { fallback: _jsx(PageLoader, {}), children: _jsx(ProfilePortal, {}) })),
            },
            {
                path: "informasi/:slug",
                element: (_jsx(Suspense, { fallback: _jsx(PageLoader, {}), children: _jsx(InfoPortal, {}) })),
            },
            {
                path: "laporan/:slug",
                element: (_jsx(Suspense, { fallback: _jsx(PageLoader, {}), children: _jsx(ReportPortal, {}) })),
            },
        ],
    },
    {
        path: "/login",
        element: _jsx(Navigate, { to: "/dashboard", replace: true }),
    },
    {
        path: "/register",
        element: _jsx(Navigate, { to: "/dashboard", replace: true }),
    },
    {
        path: "/dashboard",
        element: (_jsx(RequireAuth, { children: _jsx(DashboardLayout, {}) })),
        errorElement: _jsx(RouteErrorPage, {}),
        children: [
            {
                index: true,
                element: (_jsx(Suspense, { fallback: _jsx(PageLoader, {}), children: _jsx(DashboardPage, {}) })),
            },
            {
                path: "penduduk",
                element: (_jsx(Suspense, { fallback: _jsx(PageLoader, {}), children: _jsx(PendudukPage, {}) })),
            },
            {
                path: "surat",
                element: (_jsx(Suspense, { fallback: _jsx(PageLoader, {}), children: _jsx(SuratPage, {}) })),
            },
            {
                path: "admin",
                element: (_jsx(Suspense, { fallback: _jsx(PageLoader, {}), children: _jsx(AdminPage, {}) })),
            },
            {
                path: "profil",
                element: (_jsx(Suspense, { fallback: _jsx(PageLoader, {}), children: _jsx(ProfilPage, {}) })),
            },
            {
                path: "stats",
                element: (_jsx(Suspense, { fallback: _jsx(PageLoader, {}), children: _jsx(StatsPage, {}) })),
            },
            {
                path: "informasi",
                element: (_jsx(Suspense, { fallback: _jsx(PageLoader, {}), children: _jsx(InformasiPage, {}) })),
            },
            {
                path: "audit",
                element: (_jsx(Suspense, { fallback: _jsx(PageLoader, {}), children: _jsx(AuditPage, {}) })),
            },
        ],
    },
]);
function PageLoader() {
    return (_jsx("div", { className: "flex items-center justify-center h-[100vh] bg-[#f4f4f4]", children: _jsxs("div", { className: "flex flex-col items-center gap-6", children: [_jsx("div", { className: "w-16 h-16 border-4 border-[#FF7F11] border-t-transparent rounded-full animate-spin" }), _jsx("span", { className: "font-['Space_Mono'] text-[#444] text-[10px] tracking-[0.4em] uppercase animate-pulse", children: "Wait A Second..." })] }) }));
}
export default function App() {
    return _jsx(RouterProvider, { router: router });
}
