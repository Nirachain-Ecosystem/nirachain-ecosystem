"use client";
import { useState } from "react";
import { bus } from "@/three/bus";

// The reserve pays 12,027 parts per billion of its balance every hour, starting from 153 million NIRA.
const POOL = 153e6 * (1 - Math.pow(1 - 12027e-9, 8766));
const fmt = (n: number) => n.toLocaleString("en-US");

/** The year's rewards as a ring, cut into one equal slice for each validator: glass in 3D (Share.ts), this SVG without it. */
export default function Earnings() {
  const [n, setN] = useState(300);
  const gap = 0.34 * Math.min(1, Math.max(0, (700 - n) / 350)); // gaps close before they get thinner than a pixel
  return (
    <div className="panel earn">
      <div className="cut">
        <div className="slot" data-slot="share" />
        <svg viewBox="0 0 200 200" aria-hidden="true">
          <defs><linearGradient id="cut" x1="0" y1="1" x2="1" y2="0"><stop stopColor="#1bec8a" /><stop offset=".5" stopColor="#12a5a3" /><stop offset="1" stopColor="#1763c4" /></linearGradient></defs>
          <g transform="rotate(-90 100 100)" fill="none">
            <circle cx="100" cy="100" r="82" pathLength={n} stroke="url(#cut)" strokeWidth="20" strokeDasharray={`${1 - gap} ${gap}`} />
            <circle className="mine" cx="100" cy="100" r="85" pathLength={360} strokeWidth="30" strokeDasharray={`${Math.max(0.9, (360 / n) * 0.66)} 360`} />
          </g>
        </svg>
        <p className="sum"><strong>{fmt(Math.round(POOL / n / 100) * 100)}</strong>NIRA each,<br />on average</p>
      </div>
      <div className="earn-side">
        <h3>The year’s rewards, cut into equal slices</h3>
        <label htmlFor="sharing"><output htmlFor="sharing">{fmt(n)}</output> validators sharing</label>
        <input id="sharing" type="range" min={100} max={2000} step={50} value={n} onChange={(e) => { setN(+e.target.value); bus.share = +e.target.value; }} style={{ "--v": (n - 100) / 1900 } as React.CSSProperties} />
        <p className="fine">An estimate, not a promise. The reserve pays out about 10% of what it holds each year: {(POOL / 1e6).toFixed(1)}M NIRA in the first. Time offline lowers a validator’s share.</p>
      </div>
    </div>
  );
}
