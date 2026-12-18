"use client";
import { useEffect, useRef, useState } from "react";
import { LAYERS } from "@/content";
import { bus } from "@/three/bus";

export default function Layers() {
  const ref = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  useEffect(() => {
    const read = () => {
      const e = ref.current!, r = e.getBoundingClientRect();
      const p = Math.min(0.999, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
      bus.layers = p; setStep(Math.floor(p * 3)); e.style.setProperty("--p", String(p));
    };
    read(); addEventListener("scroll", read, { passive: true }); addEventListener("resize", read);
    return () => { removeEventListener("scroll", read); removeEventListener("resize", read); };
  }, []);
  const go = (i: number) => { const e = ref.current!; scrollTo({ top: e.offsetTop + ((i + 0.5) / 3) * (e.offsetHeight - innerHeight), behavior: "smooth" }); };
  return (
    <div className="layers" ref={ref}>
      <div className="layers-stage wrap">
        <div className="slot" data-slot="layers" />
        <div className="layers-text">
          <h2>One network, three layers.</h2>
          <p className="lead">Follow one payment down through Nirachain.</p>
          <ol>
            {LAYERS.map((l, i) => (
              <li key={l.title} className={i === step ? "on" : ""}>
                <button onClick={() => go(i)} aria-current={i === step ? "step" : undefined}>{l.title}</button>
                <p>{l.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
