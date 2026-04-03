import { useEffect } from "react";
import { useLocation } from "react-router-dom";
/**
 * ScrollToTop component automatically resets the window scroll position
 * to (0,0) whenever the route (pathname) changes.
 */
export function ScrollToTop() {
    const { pathname } = useLocation();
    useEffect(() => {
        // We use window.scrollTo(0, 0) for immediate reset.
        // Since we use Lenis smooth scroll in MainLayout, 
        // it usually handles the scroll position, but for hard resets 
        // on route changes, this standard React Router pattern is safest.
        window.scrollTo(0, 0);
        // For Lenis specifically (if accessible via global or instance):
        // If we want to ensure Lenis also resets its internal state:
        if (window.lenis) {
            window.lenis.scrollTo(0, { immediate: true });
        }
    }, [pathname]);
    return null;
}
