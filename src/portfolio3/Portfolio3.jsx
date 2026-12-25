import { useEffect, useRef, useState } from "react";
import { Navigate, useLocation, useNavigate, useParams } from "react-router-dom";
import SEO from "../components/SEO";
import { caseSeo, home } from "../seo/site.mjs";
import { markup } from "./markup";
import { startLoader } from "./loader";
import "./portfolio3.css";

const loadEngine = () => import("./engine");
// On the home page and on project pages the engine starts downloading right away, next to the app itself.
if (/^\/(project\/[^/]+\/?)?$/.test(window.location.pathname) && window.history.state?.usr?.from !== "/v2") loadEngine().catch(() => {});

/** Can this visitor's device show v3.0, and should it? */
export function useFits() {
  const { state } = useLocation();
  const [fits] = useState(
    () => canRun() && (Boolean(state?.chosen) || !window.matchMedia("(prefers-reduced-motion: reduce)").matches)
  );
  return fits;
}

// v3.0 is all WebGL and motion. Without WebGL, or for visitors who asked their
// device for less motion, v2.0 is the better page (they can still switch here).
let webgl;
function canRun() {
  if (webgl === undefined) {
    try {
      const gl = document.createElement("canvas").getContext("webgl2");
      webgl = Boolean(gl);
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      webgl = false;
    }
  }
  return webgl;
}

export default function Portfolio3() {
  const box = useRef(null);
  const navigate = useNavigate();
  const go = useRef(navigate);
  go.current = navigate;
  const { slug } = useParams();
  const fits = useFits();
  // The case on screen, for the tab title and page details.
  const [at, setAt] = useState(slug);

  useEffect(() => {
    if (!fits) return undefined;
    const root = box.current;
    const visit = new AbortController();
    document.documentElement.classList.add("p3-root");
    root.style.setProperty("--vh", `${window.innerHeight / 100}px`);
    root.innerHTML = markup;
    const loader = startLoader(root);

    loadEngine()
      .then(({ start }) =>
        visit.signal.aborted
          ? undefined
          : start({ root, loader, signal: visit.signal, onCase: setAt, onSwitch: (to) => go.current(to, { state: { chosen: true } }) })
      )
      .catch((error) => {
        if (visit.signal.aborted) return;
        console.error("v3.0 could not start, showing v2.0 instead", error);
        go.current("/v2", { replace: true });
      });

    return () => {
      visit.abort();
      loader?.end();
      root.innerHTML = "";
      root.className = "p3";
      root.removeAttribute("style");
      document.documentElement.classList.remove("p3-root");
    };
  }, [fits]);

  if (!fits) return <Navigate to="/v2" replace />;
  return (
    <>
      <SEO {...(caseSeo(at) || home)} />
      <div className="p3" ref={box} />
    </>
  );
}
