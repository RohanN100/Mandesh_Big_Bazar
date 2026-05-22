import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export default function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    // Force window to scroll to top (0, 0) instantly on route change
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}
