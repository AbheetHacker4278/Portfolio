"use client";

import { useEffect, useState } from "react";
import { ARCHIVE_PHOTOS, type ArchivePhoto } from "@/data/portfolio";

export default function AboutGalleryClient() {
  const [activePhoto, setActivePhoto] = useState<ArchivePhoto | null>(null);

  useEffect(() => {
    if (!activePhoto) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActivePhoto(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activePhoto]);

  const stagePhoto = ARCHIVE_PHOTOS[0];
  const secondaryPhotos = ARCHIVE_PHOTOS.slice(1);

  return (
    <>
      <div className="photo-showcase">
        <article className="photo-card">
          <div className="photo-bar">
            <span>{stagePhoto.code}</span>
            <span>{stagePhoto.badge}</span>
          </div>
          <div className="photo-frame">
            <img
              className="photo-stage-img"
              src={stagePhoto.src}
              decoding="async"
              alt={stagePhoto.alt}
            />
          </div>
          <div className="photo-body">
            <div>
              <h3 className="photo-title">{stagePhoto.title}</h3>
              <p className="photo-desc">{stagePhoto.desc}</p>
            </div>
            {stagePhoto.meta && (
              <div className="meta-grid">
                {stagePhoto.meta.map((m) => (
                  <div className="meta-cell" key={m.label}>
                    <span>{m.label}</span>
                    <strong>{m.value}</strong>
                  </div>
                ))}
              </div>
            )}
            <button
              type="button"
              className="inspect-btn"
              onClick={() => setActivePhoto(stagePhoto)}
            >
              Enlarge Photo →
            </button>
          </div>
        </article>

        <div className="photo-column">
          {secondaryPhotos.map((photo) => (
            <article className="photo-card" key={photo.id}>
              <div className="photo-bar">
                <span>{photo.code}</span>
                <span>{photo.badge}</span>
              </div>
              <div className="photo-frame">
                <img
                  className="photo-doc-img"
                  src={photo.src}
                  decoding="async"
                  alt={photo.alt}
                />
              </div>
              <div className="photo-body">
                <div>
                  <h3 className="photo-title">{photo.title}</h3>
                  <p className="photo-desc">{photo.desc}</p>
                </div>
                <button
                  type="button"
                  className="inspect-btn"
                  onClick={() => setActivePhoto(photo)}
                >
                  Enlarge Photo →
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>

      {activePhoto && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
          onClick={(e) => {
            if (e.target === e.currentTarget) setActivePhoto(null);
          }}
        >
          <div className="lightbox-bar">
            <span>{activePhoto.code}</span>
            <button
              type="button"
              className="lightbox-close"
              onClick={() => setActivePhoto(null)}
            >
              Close [ESC]
            </button>
          </div>
          <div className="lightbox-frame">
            <img
              src={activePhoto.src}
              decoding="async"
              alt={activePhoto.alt}
            />
          </div>
          <div className="lightbox-bar">
            <span>{activePhoto.title}</span>
            <span>REG NO: 22BCY10162 · CGPA: 8.94</span>
          </div>
        </div>
      )}
    </>
  );
}
