import React, { lazy, Suspense } from "react";
import {
  createBrowserRouter,
  RouterProvider,
  Navigate,
  Outlet,
} from "react-router-dom";
import { MainLayout } from "@/components/layout/MainLayout";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { RouteErrorPage } from "@/pages/public/RouteErrorPage";

// Portal Documents & Landing
const LandingPage = lazy(() =>
  import("@/pages/landing/LandingPage").then((m) => ({
    default: m.LandingPage,
  })),
);
const GalleryPage = lazy(() => import("@/pages/info/GalleryPage"));
const FinancePage = lazy(() => import("@/pages/reports/FinancePage"));

// Category Portals
const ServicePortal = lazy(() =>
  import("@/pages/services/ServicePortal").then((m) => ({
    default: m.ServicePortal,
  })),
);
const ProfilePortal = lazy(() =>
  import("@/pages/profile/ProfilePortal").then((m) => ({
    default: m.ProfilePortal,
  })),
);
const InfoPortal = lazy(() =>
  import("@/pages/info/InfoPortal").then((m) => ({ default: m.InfoPortal })),
);
const ReportPortal = lazy(() =>
  import("@/pages/reports/ReportPortal").then((m) => ({
    default: m.ReportPortal,
  })),
);
const TrackingPage = lazy(() => import("@/pages/services/TrackingPage"));

// Dashboard Pages
const DashboardPage = lazy(() =>
  import("@/pages/dashboard/DashboardPage").then((m) => ({
    default: m.DashboardPage,
  })),
);
const PendudukPage = lazy(() =>
  import("@/modules/penduduk/PendudukPage").then((m) => ({
    default: m.PendudukPage,
  })),
);
const SuratPage = lazy(() =>
  import("@/modules/surat/SuratPage").then((m) => ({ default: m.SuratPage })),
);
const AdminPage = lazy(() =>
  import("@/modules/admin/AdminPage").then((m) => ({ default: m.AdminPage })),
);
const AuditPage = lazy(() =>
  import("@/modules/audit/AuditPage").then((m) => ({ default: m.AuditPage })),
);
const ProfilPage = lazy(() =>
  import("@/modules/profil/ProfilPage").then((m) => ({
    default: m.ProfilPage,
  })),
);
const StatsPage = lazy(() =>
  import("@/pages/dashboard/StatsPage").then((m) => ({ default: m.StatsPage })),
);
const InformasiPage = lazy(() =>
  import("@/modules/informasi/InformasiPage").then((m) => ({
    default: m.InformasiPage,
  })),
);

function RequireAuth({ children }: { children: React.ReactNode }) {
  // 🔓 TOTAL DEV BYPASS: No authentication checks for development session
  return <>{children}</>;
}

const VerificationPage = lazy(() =>
  import("@/pages/public/VerificationPage").then((m) => ({
    default: m.VerificationPage,
  })),
);

const router = createBrowserRouter([
  {
    path: "/",
    element: (
      <MainLayout>
        <Outlet />
      </MainLayout>
    ),
    errorElement: <RouteErrorPage />,
    children: [
      {
        index: true,
        element: (
          <Suspense fallback={<PageLoader />}>
            <LandingPage />
          </Suspense>
        ),
      },
      {
        path: "v/:id",
        element: (
          <Suspense fallback={<PageLoader />}>
            <VerificationPage />
          </Suspense>
        ),
      },
      {
        path: "informasi/galeri",
        element: (
          <Suspense fallback={<PageLoader />}>
            <GalleryPage />
          </Suspense>
        ),
      },
      {
        path: "laporan/apbdes",
        element: (
          <Suspense fallback={<PageLoader />}>
            <FinancePage />
          </Suspense>
        ),
      },
      {
        path: "layanan/lacak-surat",
        element: (
          <Suspense fallback={<PageLoader />}>
            <TrackingPage />
          </Suspense>
        ),
      },
      {
        path: "layanan/:slug",
        element: (
          <Suspense fallback={<PageLoader />}>
            <ServicePortal />
          </Suspense>
        ),
      },
      {
        path: "profil/:slug",
        element: (
          <Suspense fallback={<PageLoader />}>
            <ProfilePortal />
          </Suspense>
        ),
      },
      {
        path: "informasi/:slug",
        element: (
          <Suspense fallback={<PageLoader />}>
            <InfoPortal />
          </Suspense>
        ),
      },
      {
        path: "laporan/:slug",
        element: (
          <Suspense fallback={<PageLoader />}>
            <ReportPortal />
          </Suspense>
        ),
      },
    ],
  },
  {
    path: "/login",
    element: <Navigate to="/dashboard" replace />,
  },
  {
    path: "/register",
    element: <Navigate to="/dashboard" replace />,
  },
  {
    path: "/dashboard",
    element: (
      <RequireAuth>
        <DashboardLayout />
      </RequireAuth>
    ),
    errorElement: <RouteErrorPage />,
    children: [
      {
        index: true,
        element: (
          <Suspense fallback={<PageLoader />}>
            <DashboardPage />
          </Suspense>
        ),
      },
      {
        path: "penduduk",
        element: (
          <Suspense fallback={<PageLoader />}>
            <PendudukPage />
          </Suspense>
        ),
      },
      {
        path: "surat",
        element: (
          <Suspense fallback={<PageLoader />}>
            <SuratPage />
          </Suspense>
        ),
      },
      {
        path: "admin",
        element: (
          <Suspense fallback={<PageLoader />}>
            <AdminPage />
          </Suspense>
        ),
      },
      {
        path: "profil",
        element: (
          <Suspense fallback={<PageLoader />}>
            <ProfilPage />
          </Suspense>
        ),
      },
      {
        path: "stats",
        element: (
          <Suspense fallback={<PageLoader />}>
            <StatsPage />
          </Suspense>
        ),
      },
      {
        path: "informasi",
        element: (
          <Suspense fallback={<PageLoader />}>
            <InformasiPage />
          </Suspense>
        ),
      },
      {
        path: "audit",
        element: (
          <Suspense fallback={<PageLoader />}>
            <AuditPage />
          </Suspense>
        ),
      },
    ],
  },
]);

function PageLoader() {
  return (
    <div className="flex items-center justify-center h-[100vh] bg-[#f4f4f4]">
      <div className="flex flex-col items-center gap-6">
        <div className="w-16 h-16 border-4 border-[#FF7F11] border-t-transparent rounded-full animate-spin" />
        <span className="font-['Space_Mono'] text-[#444] text-[10px] tracking-[0.4em] uppercase animate-pulse">
          Wait A Second...
        </span>
      </div>
    </div>
  );
}

export default function App() {
  return <RouterProvider router={router} />;
}
