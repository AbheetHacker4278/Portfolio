import type { Metadata } from "next";
import Link from "next/link";
import AboutGalleryClient from "@/components/AboutGalleryClient";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { MILESTONES } from "@/data/portfolio";

export const metadata: Metadata = {
  title: "About Me — Abheet Seth | Academic Archive & Honors",
  description:
    "Official VIT Bhopal 7th Annual Convocation gallery, B.Tech degree archive (8.94 CGPA), and engineering milestones of Abheet Seth.",
};

export default function AboutPage() {
  return (
    <>
      <Navbar />

      <header className="about-hero">
        <div className="cinema-rule" aria-hidden="true" />
        <p className="eyebrow">// About Me &amp; Official Academic Archive</p>
        <h1 className="about-h1">Abheet Seth.</h1>

        <div className="about-grid">
          <div>
            <p className="about-lead">
              Computer Science &amp; Engineering graduate combining Full-Stack
              MERN Development, Cyber Security, and Deep Learning.
            </p>
            <p className="about-body">
              Graduated on 3 October 2026 from Vellore Institute of Technology
              (VIT), Bhopal with a B.Tech. in Computer Science and Engineering
              (Cyber Security &amp; Digital Forensics) and an 8.94 CGPA.
              Alongside building production MERN and SaaS applications, I
              specialize in digital forensics, deep learning security models,
              and core computer science fundamentals—DSA, Operating Systems,
              Computer Networks, DBMS, and Theory of Computation.
            </p>
          </div>

          <div className="about-ledger">
            <div className="ledger-cell">
              <span>GRADUATED</span>
              <strong>03 Oct 2026</strong>
            </div>
            <div className="ledger-cell">
              <span>CGPA</span>
              <strong>8.94 / 10</strong>
            </div>
            <div className="ledger-cell">
              <span>REG NO</span>
              <strong>22BCY10162</strong>
            </div>
            <div className="ledger-cell">
              <span>DEGREE SL NO</span>
              <strong>111122</strong>
            </div>
          </div>
        </div>
      </header>

      <section
        className="archive-section"
        id="archive"
        aria-labelledby="archive-title"
      >
        <div className="section-head">
          <div>
            <p className="eyebrow" style={{ marginBottom: "10px" }}>
              // 7th Annual Convocation &amp; Degree
            </p>
            <h2 className="section-h2" id="archive-title">
              Convocation &amp; Degree Gallery
            </h2>
          </div>
          <Link href="/" className="nav-cta">
            ← Back to Portfolio Home
          </Link>
        </div>

        <AboutGalleryClient />
      </section>

      <section
        className="honors-section"
        id="honors"
        aria-labelledby="honors-title"
      >
        <div className="section-head">
          <div>
            <p className="eyebrow" style={{ marginBottom: "10px" }}>
              // Credentials &amp; Vision
            </p>
            <h2 className="section-h2" id="honors-title">
              Education &amp; Honors
            </h2>
          </div>
          <span className="eyebrow" style={{ marginBottom: 0 }}>
            04 MILESTONES
          </span>
        </div>

        <div className="honors-grid">
          {MILESTONES.map((m) => (
            <div className="honor-card" key={m.title}>
              <span className="honor-date">{m.date}</span>
              <h3 className="honor-title">{m.title}</h3>
              <div className="honor-sub">{m.sub}</div>
              <p className="honor-desc">{m.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <Footer />
    </>
  );
}
