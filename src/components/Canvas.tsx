"use client";
import { useEffect, useRef } from "react";
import Lenis from "lenis";

export default function Canvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lenis = still ? null : new Lenis({ lerp: 0.13, anchors: true, autoRaf: true });
    let scene: { dispose(): void } | undefined, gone = false;
    const flat = () => (document.documentElement.dataset.flat = "");
    if ("WebGL2RenderingContext" in window) { // a cheap check; a test context would cost half a second
      import("@/three/Scene").then(({ Scene }) => {
        if (gone || !ref.current) return;
        try { scene = new Scene(ref.current, still); document.documentElement.dataset.ready = ""; } catch { flat(); } // no WebGL after all
      });
    } else flat();
    return () => { gone = true; scene?.dispose(); lenis?.destroy(); };
  }, []);
  return <canvas ref={ref} className="canvas" aria-hidden="true" />;
}
