import React, { Suspense, lazy } from "react";
import { BrowserRouter as Router, Routes, Route, useLocation, useParams } from "react-router-dom";
import Portfolio3, { useFits } from "./portfolio3/Portfolio3";
import { caseSeo } from "./seo/site.mjs";

// Two portfolios live side by side: v3.0 (src/portfolio3) is the home page and
// v2.0 (src/v3) stays at /v2. Each has a switch to the other in its nav.
// Everything except the home loads on demand, so the home page doesn't
// ship v2.0, the admin or Firebase.
const HomeV3 = lazy(() => import("./v3/HomeV3"));
const Admin = lazy(() => import("./components/admin/Admin"));
const CaseStudy = lazy(() => import("./v3/pages/CaseStudy"));
const About = lazy(() => import("./portfolio3/About"));
const Concept = lazy(() => import("./concept/Concept"));
const NotFound = lazy(() => import("./portfolio3/NotFound"));

// The home page and every /project/<slug> are one v3.0 page, so moving between them never reloads it.
// Projects opened from v2.0, or on a device that can't show v3.0, keep v2.0's own page.
function Main() {
  const { slug } = useParams();
  const { state } = useLocation();
  const fits = useFits();
  // 1 to 6 are the old numbered links, which CaseStudy moves to their names.
  if (slug && !caseSeo(slug) && !/^[1-6]$/.test(slug)) return <NotFound />;
  if (slug && (!fits || state?.from === "/v2" || !caseSeo(slug))) return <CaseStudy />;
  return <Portfolio3 />;
}

function App() {
  return (
    <Router>
      <div className="App relative">
        <Suspense fallback={null}>
          <Routes>
            <Route path="/admin" element={<Admin />} />
            <Route path="/project/:slug" element={<Main />} />
            <Route path="/" element={<Main />} />
            <Route path="/about" element={<About />} />
            <Route path="/v2" element={<HomeV3 />} />
            <Route path="/concept" element={<Concept />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </div>
    </Router>
  );
}

export default App;
