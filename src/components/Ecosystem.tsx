"use client";
import { useEffect, useState } from "react";
import { ArrowUpRight, AtSign, BookOpen, Briefcase, Cloud, CreditCard, Gamepad2, Gem, GraduationCap, LineChart, ListChecks, Megaphone, Newspaper, Play, Repeat, ShoppingBag, Users, Wallet } from "lucide-react";
import { CATEGORIES, PRODUCTS } from "@/content";
import { bus } from "@/three/bus";

const ICONS: Record<string, typeof BookOpen> = { "Nira Wallet": Wallet, "Nira Academy": GraduationCap, "Nira Games": Gamepad2, "Nira Stream": Play, "Nira Ads": Megaphone, "Nira News": Newspaper, "Nira Pay": CreditCard, "Nira DEX": Repeat, "Nira CEX": LineChart, "Nira Market": ShoppingBag, "Nira Freelance": Briefcase, "Nira NFT": Gem, "Nira Tasks": ListChecks, "Nira Membership": Users, "Nira Cloud": Cloud, "Nira Domains": AtSign };

export default function Ecosystem() {
  const [cat, setCat] = useState<string>("All");
  const [pick, setPick] = useState(0);
  const p = PRODUCTS[pick], Icon = ICONS[p.name];
  const inCat = (i: number) => cat === "All" || PRODUCTS[i].category === cat;
  const choose = (c: string) => { setCat(c); if (c !== "All" && PRODUCTS[pick].category !== c) setPick(PRODUCTS.findIndex((q) => q.category === c)); };
  useEffect(() => { bus.pick = pick; bus.area = cat === "All" ? null : PRODUCTS.map((q) => q.category === cat); }, [pick, cat]);

  return (
    <div className="eco">
      <div className="tabs" role="group" aria-label="Filter by area">
        {["All", ...CATEGORIES].map((c) => <button key={c} aria-pressed={cat === c} onClick={() => choose(c)}>{c}</button>)}
      </div>
      {/* The 3D scene draws the board and lays these buttons over its keys. Without it they are a plain grid. */}
      <div className="board" data-slot="board">
        {PRODUCTS.map((q, i) => {
          const I = ICONS[q.name];
          return (
            <button key={q.name} data-key={q.live ? "live" : ""} className={inCat(i) ? "key" : "key dim"} aria-pressed={i === pick} onClick={() => setPick(i)} onPointerEnter={(e) => { if (e.pointerType === "mouse") bus.hover = i; }} onPointerLeave={() => { bus.hover = -1; }}>
              <I /><span>{q.name.replace("Nira ", "")}</span>
            </button>
          );
        })}
      </div>
      <article className="panel product" aria-live="polite">
        <div key={p.name}>
          <header><span className="icon"><Icon /></span><span className={p.live ? "status live" : "status"}>{p.live ? "Live" : "Proposed"}</span></header>
          <h3>{p.name}</h3>
          <p>{p.text}</p>
          <h4>What it offers</h4>
          <ul>{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
          <h4>Where NIRA is used</h4>
          <ul className="uses">{p.uses.map((f) => <li key={f}>{f}</li>)}</ul>
          {p.href && <a className="button small" href={p.href}>Open {p.name} <ArrowUpRight size={18} /></a>}
        </div>
      </article>
    </div>
  );
}
