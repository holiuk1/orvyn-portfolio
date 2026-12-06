"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import s from "./ShowcaseVideo.module.css";

/** Static files in public/videos, produced from the masters in media/masters. */
const files = (slug: string) => ({
  poster: `/videos/${slug}-poster.webp`,
  hd: `/videos/${slug}-showcase.mp4`,
  sd: `/videos/${slug}-showcase-720.mp4`,
});

// Inline autoplay only where it is cheap and wanted: wide screens with a mouse, motion allowed.
const AUTOPLAY_QUERY = "(min-width: 768px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

function saveData() {
  return (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
}

interface Props {
  slug: string;
  name: string;
  /** Large placements (product pages) get the 1080p file on wide screens; cards always use 720p. */
  large?: boolean;
}

/**
 * Muted, looping inline preview (poster first, nothing downloaded until it plays)
 * plus a full-screen lightbox player with native controls.
 */
export function ShowcaseVideo({ slug, name, large = false }: Props) {
  const f = files(slug);
  const video = useRef<HTMLVideoElement>(null);
  const userPaused = useRef(false);
  const resumeAfterLightbox = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const auto = window.matchMedia(AUTOPLAY_QUERY);
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (entry.intersectionRatio >= 0.5) {
          if (auto.matches && !saveData() && !userPaused.current) v.play().catch(() => {});
        } else if (entry.intersectionRatio < 0.25) {
          v.pause();
        }
      },
      { threshold: [0, 0.25, 0.5] },
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);

  // The inline preview pauses behind the lightbox and picks up again afterwards if it was playing.
  const openLightbox = () => {
    const v = video.current;
    resumeAfterLightbox.current = !!v && !v.paused;
    v?.pause();
    setOpen(true);
  };
  const closeLightbox = () => {
    setOpen(false);
    if (resumeAfterLightbox.current) video.current?.play().catch(() => {});
  };

  const toggle = () => {
    const v = video.current;
    if (!v) return;
    if (v.paused) {
      userPaused.current = false;
      v.play().catch(() => {});
    } else {
      userPaused.current = true;
      v.pause();
    }
  };

  return (
    <>
      <div className={s.frame} data-large={large || undefined}>
        <video
          ref={video}
          className={s.video}
          muted
          playsInline
          loop
          preload="none"
          poster={f.poster}
          width={1920}
          height={1080}
          aria-label={`${name} showcase preview, muted, no sound`}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        >
          {large ? <source src={f.hd} type="video/mp4" media="(min-width: 1024px)" /> : null}
          <source src={f.sd} type="video/mp4" />
        </video>
        <button type="button" className={s.open} onClick={openLightbox} aria-haspopup="dialog" aria-label={`Watch the ${name} video full screen`}>
          <span className={s.watch}>
            <Icon name="play" size={14} /> Watch video
          </span>
        </button>
        <button
          type="button"
          className={s.toggle}
          onClick={toggle}
          aria-label={playing ? `Pause ${name} preview` : `Play ${name} preview`}
        >
          <Icon name={playing ? "pause" : "play"} size={16} />
        </button>
      </div>
      {open ? <Lightbox name={name} poster={f.poster} src={f.hd} onClose={closeLightbox} /> : null}
    </>
  );
}

function Lightbox({ name, poster, src, onClose }: { name: string; poster: string; src: string; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    const returnFocus = document.activeElement as HTMLElement | null;
    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    if (!d.open) d.showModal();
    return () => {
      root.style.overflow = prevOverflow;
      if (d.open) d.close();
      returnFocus?.focus();
    };
  }, []);

  return (
    // Escape fires the dialog's native cancel → close; a click on the dialog itself (not its content) is a click outside.
    <dialog
      ref={dialog}
      className={s.dialog}
      aria-label={`${name} showcase video`}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={s.panel}>
        <button type="button" className={s.close} onClick={onClose} aria-label="Close video">
          <Icon name="close" size={20} />
        </button>
        <video className={s.video} src={src} poster={poster} controls autoPlay playsInline preload="auto" width={1920} height={1080} aria-label={`${name} showcase video`} />
        <p className={s.caption}>
          {name} · product concept by ORVYN · sample data · no soundtrack
        </p>
      </div>
    </dialog>
  );
}
