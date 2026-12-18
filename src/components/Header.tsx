"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { LINKS, NAV } from "@/content";
import { Wordmark } from "./Mark";

export default function Header() {
  const [here, setHere] = useState("");
  const [open, setOpen] = useState(false);
  const nav = useRef<HTMLElement>(null);
  const bar = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setHere((e.target as HTMLElement).dataset.under ?? e.target.id); }), { rootMargin: "-45% 0px -54% 0px" });
    document.querySelectorAll("main > section").forEach((s) => seen.observe(s));
    return () => seen.disconnect();
  }, []);

  useEffect(() => { // one marker slides between the links
    const a = nav.current?.querySelector<HTMLElement>(`[href="#${here}"]`), b = bar.current;
    if (!b) return;
    b.style.opacity = a ? "1" : "0";
    if (a) { b.style.transform = `translateX(${a.offsetLeft}px)`; b.style.width = `${a.offsetWidth}px`; }
  }, [here]);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.body.style.overflow = "hidden"; addEventListener("keydown", key);
    return () => { document.body.style.overflow = ""; removeEventListener("keydown", key); };
  }, [open]);

  return (
    <header className={open ? "header open" : "header"}>
      <div className="wrap">
        <a href="#top" aria-label="Nirachain, top of page" onClick={() => setOpen(false)}><Wordmark /></a>
        <nav ref={nav} id="nav" aria-label="Main">
          <span ref={bar} className="marker" aria-hidden="true" />
          {NAV.map(([id, name]) => <a key={id} href={`#${id}`} aria-current={here === id ? "true" : undefined} onClick={() => setOpen(false)}>{name}</a>)}
          <a className="button small in-menu" href={LINKS.wallet}>Open Nira Wallet <ArrowUpRight size={18} /></a>
        </nav>
        <a className="button small ghost in-bar" href={LINKS.wallet}>Open Nira Wallet <ArrowUpRight size={18} /></a>
        <button className="menu" aria-expanded={open} aria-controls="nav" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
      </div>
    </header>
  );
}
