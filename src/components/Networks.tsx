"use client";
import { useState } from "react";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { NETWORKS } from "@/content";
import { Mark } from "./Mark";

type Network = NonNullable<(typeof NETWORKS)["mainnet"]>;
type Wallet = { request(a: { method: string; params?: unknown[] }): Promise<unknown> };

function Open({ net }: { net: Network }) {
  const [copied, setCopied] = useState("");
  const [note, setNote] = useState("");
  const rows = [["RPC", net.rpc], ["Chain ID", String(net.id)], ["Currency", "NIRA"], ["Explorer", net.explorer]];
  const copy = async (v: string) => {
    try { await navigator.clipboard.writeText(v); setCopied(v); setTimeout(() => setCopied(""), 1600); }
    catch { setNote("Your browser blocked copying. Select the text instead."); }
  };
  const add = async () => {
    const wallet = (window as unknown as { ethereum?: Wallet }).ethereum;
    if (!wallet) return setNote("No browser wallet found. Copy these details into your wallet’s “add network” screen.");
    try {
      await wallet.request({ method: "wallet_addEthereumChain", params: [{ chainId: "0x" + net.id.toString(16), chainName: net.name, nativeCurrency: { name: "Nira", symbol: "NIRA", decimals: 18 }, rpcUrls: [net.rpc], blockExplorerUrls: [net.explorer] }] });
      setNote(`${net.name} is in your wallet.`);
    } catch (e) {
      setNote((e as { code?: number }).code === 4001 ? "You declined in the wallet. Nothing was added." : "The wallet could not add the network. Copy the details instead.");
    }
  };
  return (
    <article className="panel net">
      <header><h3>{net.name}</h3><span className="status live">Open now</span></header>
      <p>{net.text}</p>
      <dl>
        {rows.map(([k, v]) => (
          <div key={k}><dt>{k}</dt><dd><span>{v.replace("https://", "")}</span>
            <button onClick={() => copy(v)} aria-label={`Copy ${k}`}>{copied === v ? <Check size={18} /> : <Copy size={18} />}</button></dd></div>
        ))}
      </dl>
      <p className="actions"><button className="button" onClick={add}>Add to wallet</button><a className="button ghost" href={net.explorer}>Open explorer <ArrowUpRight size={18} /></a></p>
      <p className="fine" role="status">{note}</p>
    </article>
  );
}

export default function Networks() {
  return (
    <div className="nets">
      {NETWORKS.mainnet && <Open net={NETWORKS.mainnet} />}
      <Open net={NETWORKS.testnet} />
      {!NETWORKS.mainnet && (
        <article className="panel net soon">
          <header><h3>Nira Mainnet</h3><span className="status">Coming soon</span></header>
          <Mark size={180} flat />
          <p>Mainnet has not launched yet. Its connection details and explorer will appear here when it does.</p>
        </article>
      )}
    </div>
  );
}
