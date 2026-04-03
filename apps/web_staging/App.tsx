import React, { Suspense, lazy } from "react";
import { createBrowserRouter, RouterProvider, Outlet } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Loader2 } from "lucide-react";

// ─── Landing Page (Public Portal) ─────────────────────────
const LandingPage = lazy(() => import("@/pages/landing/LandingPage"));

// ─── Dashboard Pages ──────────────────────────────────────
const DashboardPage = lazy(() => import("@/pages/dashboard/DashboardPage"));
const PendudukPage  = lazy(() => import("@/pages/dashboard/PendudukPage"));

// CMS & Settings Pages
const ProfilePage   = lazy(() => import("@/pages/dashboard/settings/ProfilePage"));
const VisualPage    = lazy(() => import("@/pages/dashboard/settings/VisualSettingsPage"));
const NewsPage      = lazy(() => import("@/pages/dashboard/settings/NewsPage"));
const GalleryPage   = lazy(() => import("@/pages/dashboard/settings/GalleryPage"));
const EventsPage    = lazy(() => import("@/pages/dashboard/settings/EventsPage"));

// Placeholder for missing pages
const PlaceholderPage = ({ title }: { title: string }) => (
  <div className="flex flex-col items-center justify-center min-h-[400px] text-muted border-2 border-dashed border-border rounded-xl">
    <p className="text-lg font-medium">{title} Page</p>
    <p className="text-sm">Implementasi segera hadir...</p>
  </div>
);

const PageLoader = () => (
  <div className="flex items-center justify-center h-full w-full min-h-screen">
    <Loader2 className="h-8 w-8 animate-spin text-primary" />
  </div>
);

const router = createBrowserRouter([
  {
    path: "/",
    element: (
      <Suspense fallback={<PageLoader />}>
        <LandingPage />
      </Suspense>
    ),
  },
  {
    path: "/dashboard",
    element: <DashboardLayout />,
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
        element: <PlaceholderPage title="Surat" />,
      },
      {
        path: "template",
        element: <PlaceholderPage title="Template" />,
      },
      {
        path: "admin",
        element: <PlaceholderPage title="Admin User" />,
      },
      {
        path: "audit-log",
        element: <PlaceholderPage title="Audit Log" />,
      },
      // CMS Routes
      {
        path: "news",
        element: (
          <Suspense fallback={<PageLoader />}>
            <NewsPage />
          </Suspense>
        ),
      },
      {
        path: "gallery",
        element: (
          <Suspense fallback={<PageLoader />}>
            <GalleryPage />
          </Suspense>
        ),
      },
      {
        path: "events",
        element: (
          <Suspense fallback={<PageLoader />}>
            <EventsPage />
          </Suspense>
        ),
      },
      {
        path: "profile",
        element: (
          <Suspense fallback={<PageLoader />}>
            <ProfilePage />
          </Suspense>
        ),
      },
      {
        path: "visual",
        element: (
          <Suspense fallback={<PageLoader />}>
            <VisualPage />
          </Suspense>
        ),
      },
    ],
  },
]);

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
}

export default App;
