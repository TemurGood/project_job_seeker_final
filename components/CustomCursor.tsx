"use client";

import { useEffect, useRef, useState } from "react";

type CursorVariant = "default" | "pointer" | "text" | "pressed";

export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [variant, setVariant] = useState<CursorVariant>("default");

  useEffect(() => {
    if (typeof window === "undefined") return;

    const isFinePointer = window.matchMedia("(pointer: fine)").matches;
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (!isFinePointer || prefersReducedMotion) return;

    setEnabled(true);

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let rafId = 0;
    let isPressed = false;

    const resolveTargetVariant = (el: EventTarget | null): CursorVariant => {
      if (!(el instanceof Element)) return "default";
      if (
        el.closest(
          'input[type="text"], input[type="email"], input[type="password"], input[type="url"], textarea'
        )
      ) {
        return "text";
      }
      if (
        el.closest(
          'a, button:not(:disabled), select, [role="button"], [data-cursor="pointer"], .cursor-pointer'
        )
      ) {
        return "pointer";
      }
      return "default";
    };

    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      setVisible(true);

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
      }

      if (!isPressed) {
        setVariant(resolveTargetVariant(e.target));
      }
    };

    const onMouseDown = () => {
      isPressed = true;
      setVariant("pressed");
    };

    const onMouseUp = (e: MouseEvent) => {
      isPressed = false;
      setVariant(resolveTargetVariant(e.target));
    };

    const onMouseLeave = () => {
      setVisible(false);
    };

    const animate = () => {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      }

      rafId = requestAnimationFrame(animate);
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("mousedown", onMouseDown, { passive: true });
    window.addEventListener("mouseup", onMouseUp, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave);
    rafId = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mouseup", onMouseUp);
      document.removeEventListener("mouseleave", onMouseLeave);
      cancelAnimationFrame(rafId);
    };
  }, []);

  if (!enabled) return null;

  const ringClass =
    variant === "pointer"
      ? "h-11 w-11 -ml-[22px] -mt-[22px] border-zinc-950/90 bg-zinc-950/10 shadow-[0_0_22px_rgba(0,0,0,0.18)] dark:border-white/95 dark:bg-white/12 dark:shadow-[0_0_24px_rgba(255,255,255,0.28)]"
      : variant === "pressed"
        ? "h-8 w-8 -ml-4 -mt-4 border-zinc-950 bg-zinc-950/20 shadow-[0_0_16px_rgba(0,0,0,0.25)] dark:border-white dark:bg-white/25 dark:shadow-[0_0_22px_rgba(255,255,255,0.45)]"
        : variant === "text"
          ? "h-7 w-1.5 -ml-[3px] -mt-3.5 rounded-full border-zinc-900/70 bg-zinc-900/15 dark:border-white/80 dark:bg-white/20"
          : "h-7 w-7 -ml-3.5 -mt-3.5 border-zinc-900/40 bg-transparent dark:border-white/45";

  const dotClass =
    variant === "pointer"
      ? "h-2 w-2 -ml-1 -mt-1 bg-zinc-950 scale-125 dark:bg-white"
      : variant === "pressed"
        ? "h-2.5 w-2.5 -ml-[5px] -mt-[5px] bg-zinc-950 scale-90 dark:bg-white"
        : variant === "text"
          ? "h-0 w-0 opacity-0"
          : "h-1.5 w-1.5 -ml-[3px] -mt-[3px] bg-zinc-950 dark:bg-white";

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-[9999] transition-opacity duration-200 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      <div
        ref={ringRef}
        className={`fixed left-0 top-0 rounded-full border transition-[width,height,margin,background-color,border-color,box-shadow] duration-200 ease-out will-change-transform ${ringClass}`}
      />
      <div
        ref={dotRef}
        className={`fixed left-0 top-0 rounded-full transition-[width,height,margin,background-color,transform,opacity] duration-150 ease-out will-change-transform ${dotClass}`}
      />
    </div>
  );
}
