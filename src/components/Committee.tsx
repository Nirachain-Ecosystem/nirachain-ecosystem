"use client";
import { useRef, useState } from "react";
import { draw, hex } from "@/draw";
import { bus, PER_HOUR, SEATS, WAITING } from "@/three/bus";

const ids = (from: number, n: number) => Array.from({ length: n }, (_, i) => from + i);

export default function Committee() {
  const seated = useRef(ids(0, SEATS)); // newest first
  const waiting = useRef(ids(SEATS, WAITING));
  const [last, setLast] = useState<{ hour: number; seed: string } | null>(null);
  const run = () => {
    const hour = (last?.hour ?? 0) + 1, seed = crypto.getRandomValues(new Uint8Array(32));
    const joined = draw([...waiting.current].sort((a, b) => a - b), seed, hour, PER_HOUR);
    const places = joined.map((id) => waiting.current.indexOf(id));
    const left = seated.current.splice(SEATS - PER_HOUR); // the 25 who have sat longest go back to waiting
    places.forEach((p, i) => (waiting.current[p] = left[i]));
    seated.current.unshift(...joined);
    bus.draws.push(places);
    setLast({ hour, seed: hex(seed) });
  };
  return (
    <div className="ring">
      <div className="ring-stage">
        <div className="slot" data-slot="ring" />
        <button className="ring-core" onClick={run} aria-label="100 seats. Draw the next hour"><strong>100</strong> seats</button>
      </div>
      <p className="ring-key"><span>Just joined</span><i aria-hidden="true" /><span>Leaves next</span></p>
      <p className="ring-note" aria-live="polite">
        {last ? <>Hour {last.hour}: 25 left, 25 joined. Random seed <code>{last.seed.slice(0, 10)}…{last.seed.slice(-6)}</code></> : "Tap the centre to run the chain’s own draw for the next hour, here in your browser, with 240 sample validators."}
      </p>
    </div>
  );
}
