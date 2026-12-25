import { useEffect } from "react";
import { Link } from "react-router-dom";
import SEO from "../components/SEO";
import { ABOUT, CASES, EMAIL, SOCIALS, about } from "../seo/site.mjs";
import "./about.css";

const NAMES = ["GitHub", "LinkedIn", "X", "Instagram"];

// Who I am in plain words, for people and for search engines. The text lives in src/seo/site.mjs.
export default function About() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  return (
    <div className="ab">
      <SEO {...about} />
      <nav className="ab-nav">
        <Link className="ab-logo" to="/">
          VR®
        </Link>
        <Link className="ab-m" to="/">
          ← Portfolio
        </Link>
      </nav>
      <main>
        <header className="ab-top">
          <div>
            <h1>
              Vishesh <span>Rajput</span>
            </h1>
            <p className="ab-lead">{ABOUT.lead}</p>
            <p>{ABOUT.intro}</p>
          </div>
          <img src="/vishesh-rajput.jpg" width="800" height="800" alt="Vishesh Rajput, Founding Engineer at PointsFly" />
        </header>

        <dl className="ab-facts">
          {ABOUT.facts.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>

        {ABOUT.sections.map(([title, text]) => (
          <section className="ab-row" key={title}>
            <h2>{title}</h2>
            <div>
              {text.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </section>
        ))}

        <section className="ab-row">
          <h2>Things I have built</h2>
          <ul>
            {CASES.map((c) => (
              <li key={c.slug}>
                <Link to={`/project/${c.slug}`}>
                  <b>{c.title}</b>
                  <span>{c.tagline}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="ab-row">
          <h2>Get in touch</h2>
          <div>
            <p>
              <a className="ab-mail" href={`mailto:${EMAIL}`}>
                {EMAIL}
              </a>
            </p>
            <p className="ab-links">
              {SOCIALS.map((href, i) => (
                <a key={href} href={href} target="_blank" rel="me noopener noreferrer">
                  {NAMES[i]}
                </a>
              ))}
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
