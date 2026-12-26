import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import SEO from "../components/SEO";
import { startDust } from "./dust404";
import "./notfound.css";

const FONTS = ['900 40px Archivo', 'italic 40px "Instrument Serif"'];

// Any address the site doesn't have. The number is dust: the pointer blows it apart,
// and pointing at a link makes the same grains write where that link goes.
export default function NotFound() {
  const canvas = useRef(null);
  const dust = useRef(null);
  const [word, setWord] = useState("404");
  const [plain, setPlain] = useState(false);

  useEffect(() => {
    let gone = false;
    window.scrollTo(0, 0);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    Promise.race([Promise.all(FONTS.map((f) => document.fonts.load(f))), new Promise((done) => setTimeout(done, 1500))])
      .catch(() => {})
      .then(() => {
        if (gone) return;
        dust.current = startDust(canvas.current, { words: ["404", "HOME", "WORK"], still });
        if (!dust.current) setPlain(true);
      });
    return () => {
      gone = true;
      dust.current?.stop();
      dust.current = null;
    };
  }, []);

  useEffect(() => {
    dust.current?.write(word);
  }, [word]);

  const shows = (w) => ({
    onPointerEnter: (e) => e.pointerType === "mouse" && setWord(w),
    onPointerLeave: () => setWord("404"),
    onFocus: (e) => e.target.matches(":focus-visible") && setWord(w),
    onBlur: () => setWord("404"),
  });

  return (
    <div className="nf">
      <SEO title="Page not found · Vishesh Rajput" description="This page doesn't exist." noindex />
      <canvas ref={canvas} aria-hidden="true" />
      {plain && (
        <p className="nf-plain" aria-hidden="true">
          404<i>.</i>
        </p>
      )}
      <nav>
        <Link className="nf-logo" to="/" aria-label="Vishesh Rajput, home">
          VR®
        </Link>
      </nav>
      <p className={`nf-script${word === "404" ? "" : " off"}`} aria-hidden="true">
        gone to dust
      </p>
      <main>
        <div>
          <h1>Page not found</h1>
          <p>There's nothing at this address. Play with the dust, or head back.</p>
        </div>
        <div className="nf-go">
          <Link className="nf-btn" to="/" {...shows("HOME")}>
            Back home
          </Link>
          <Link className="nf-btn line" to="/#work" {...shows("WORK")}>
            See my work
          </Link>
        </div>
      </main>
    </div>
  );
}
