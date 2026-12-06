import Link from "next/link";
import AnimatedTreeMeadow from "@/components/AnimatedTreeMeadow";
import FoxMascot from "@/components/FoxMascot";
import { CONTACT_LINKS, PROJECTS } from "@/data/portfolio";

const WORDMARK_TEXT = "Abheet Seth";

export default function Footer() {
  return (
    <footer id="contact" aria-label="Site footer">
      {/* Monumental Architectural Signature Row */}
      <div className="footer-hero-signature">
        <div className="footer-signature-row">
          <div className="footer-wordmark" aria-label="Abheet Seth">
            {WORDMARK_TEXT.split("").map((ch, idx) =>
              ch === " " ? (
                <span key={idx} className="wordmark-space" aria-hidden="true">
                  &nbsp;
                </span>
              ) : (
                <span key={idx} className="wordmark-char" aria-hidden="true">
                  {ch}
                </span>
              )
            )}
          </div>
          <FoxMascot size={78} className="footer-fox-mascot" />
        </div>
        <div className="footer-signature-rule">
          <span>23.2599° N · 77.4126° E</span>
          <span>CYBER SECURITY · FULL-STACK · AI</span>
        </div>
      </div>

      <div className="footer-columns">
        <div className="footer-brand is-in">
          <p className="footer-tagline">
            Engineering resilient software at the intersection of security and
            AI.
          </p>
          <p className="footer-copyright">
            © 2026 Abheet Seth · B.Tech CSE &apos;26 (VIT Bhopal) · Reg No:
            22BCY10162
          </p>
        </div>

        <div className="footer-col-wrap is-in">
          <p className="footer-col-label">Works</p>
          <ul className="footer-links">
            {PROJECTS.map((proj) => (
              <li key={proj.id}>
                <a href={proj.link} target="_blank" rel="noopener noreferrer">
                  {proj.title}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="footer-col-wrap is-in">
          <p className="footer-col-label">Portfolio</p>
          <ul className="footer-links">
            <li>
              <Link href="/about">About Me &amp; Photos</Link>
            </li>
            <li>
              <Link href="/#proof">Credentials</Link>
            </li>
            <li>
              <Link href="/#stack">Core Stack</Link>
            </li>
            <li>
              <a
                href={CONTACT_LINKS.github}
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub
              </a>
            </li>
            <li>
              <a
                href={CONTACT_LINKS.linkedin}
                target="_blank"
                rel="noopener noreferrer"
              >
                LinkedIn
              </a>
            </li>
          </ul>
        </div>

        <div className="footer-cta-box is-in">
          <p className="footer-cta-headline">
            Let&apos;s engineer something solid.
          </p>
          <p className="footer-cta-body">
            Open to Software Engineering, Cyber Security, and AI roles as well
            as M.Tech research collaborations.
          </p>
          <a href={`mailto:${CONTACT_LINKS.email}`} className="footer-cta-btn">
            {CONTACT_LINKS.email} →
          </a>
        </div>
      </div>

      <AnimatedTreeMeadow />
    </footer>
  );
}
