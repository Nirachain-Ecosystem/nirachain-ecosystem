import { ArrowUpRight } from "lucide-react";
import Canvas from "@/components/Canvas";
import Bonds from "@/components/Bonds";
import Committee from "@/components/Committee";
import Earnings from "@/components/Earnings";
import Ecosystem from "@/components/Ecosystem";
import Header from "@/components/Header";
import Layers from "@/components/Layers";
import Networks from "@/components/Networks";
import { Mark, Wordmark } from "@/components/Mark";
import { COMMUNITY, LINKS, NAV, NETWORKS, PHASES, PILLARS, QUESTIONS } from "@/content";

export default function Home() {
  return (
    <>
      <a className="skip" href="#vision">Skip to content</a>
      <Canvas />
      <Header />
      <main id="top">
        <section className="hero">
          <div className="wrap hero-text">
            <h1><span>The general-purpose </span><span>blockchain for </span><span>the modern era.</span></h1>
            <div className="hero-foot">
              <p className="lead">Built to run payments, games, media, learning and trade side by side. Create on it with the Ethereum tools you already know.</p>
              <p className="actions"><a className="button" href="#ecosystem">Explore the ecosystem</a><a className="button ghost" href="#network">See how it works</a></p>
            </div>
            <dl className="facts">
              <div><dt>NIRA supply, fixed for good</dt><dd>510 million</dd></div>
              <div><dt>From one block to the next</dt><dd>2 seconds</dd></div>
              <div><dt>Products on one network</dt><dd>16 planned</dd></div>
            </dl>
          </div>
          <div className="hero-stage" data-slot="hero"><Mark size={320} /></div>
        </section>

        <section id="vision" className="vision wrap">
          <h2>From a blockchain network to a complete digital ecosystem.</h2>
          <div className="vision-body">
            <p className="lead">A blockchain’s future depends on more than its infrastructure. It depends on the products, businesses, developers and communities that use it. Nirachain is building the network and the services on top of it together.</p>
            <ul className="pillars">{PILLARS.map((p) => <li key={p.title}><h3>{p.title}</h3><p>{p.text}</p></li>)}</ul>
          </div>
        </section>

        <section id="ecosystem" className="wrap">
          <div className="head"><h2>One ecosystem, many ways in.</h2><p className="lead">People come to a blockchain for different reasons. Each product answers one of them, and NIRA links them all. Nira Wallet is live. The other fifteen are proposed.</p></div>
          <Ecosystem />
        </section>

        <section id="network">
          <Layers />
        </section>

        <section id="validators" data-under="network" className="wrap validators">
          <div className="val-text">
            <h2>Every validator counts the same.</h2>
            <p className="lead">A validator locks 100,000 NIRA. Not more, not less. One bond, one vote, no delegation, so no one can buy a bigger say.</p>
            <p>One hundred of them hold seats and make the blocks. Each hour the 25 who have sat longest step out, and a random draw fills their places.<span className="only-3d"> Each bead here is one validator: new ones join at the heart, and the oldest leave from the edge.</span></p>
          </div>
          <Committee />
          <div className="val-foot">
            <Bonds />
            <Earnings />
          </div>
        </section>

        <section id="nira" className="wrap nira">
          <div className="head"><h2>510 million NIRA. Never more.</h2><p className="lead">The whole supply exists from the first block. None is minted later and none is burned.</p></div>
          <div className="supply">
            <div className="slot" data-slot="supply" />
            <div><strong>153,000,000</strong><p>30% in the reserve, a contract that pays validators for keeping the network running.</p></div>
            <div><strong>357,000,000</strong><p>70% held by the project at launch, including the first validators’ bonds.</p></div>
          </div>
          <div className="loop">
            <h3>Where a fee goes</h3>
            <ol>
              <li><strong>You use a product</strong><span>A course, a game, a payment. The network fee is paid in NIRA.</span></li>
              <li><strong>The fee joins the reserve</strong><span>All of it, in the same block. Bonds lost by cheating validators go there too.</span></li>
              <li><strong>The reserve pays validators</strong><span>A fixed share each hour: 70% for making blocks, 30% for voting them final.</span></li>
            </ol>
          </div>
        </section>

        <section id="roadmap" className="roadmap">
          <div className="wrap head"><h2>From ideas to a growing ecosystem.</h2><p className="lead">The order we plan to build in. These are proposals, not dates or finished work.</p></div>
          <ol className="phases wrap">
            {PHASES.map((p, i) => <li key={p.name}><span className="num">{i + 1}</span><h3>{p.name}</h3><p>{p.focus}</p><ul>{p.items.map((x) => <li key={x}>{x}</li>)}</ul></li>)}
          </ol>
        </section>

        <section id="community" className="wrap community">
          <div className="com-text">
            <h2>The ecosystem grows when the community builds together.</h2>
            {LINKS.source && <p className="actions"><a className="button ghost" href={LINKS.source}>Node software on GitHub <ArrowUpRight size={18} /></a></p>}
          </div>
          <ul>{COMMUNITY.map((c) => <li key={c.title}><h3>{c.title}</h3><p>{c.text}</p></li>)}</ul>
        </section>

        <section className="wrap faq">
          <h2>Questions</h2>
          <div>{QUESTIONS.map(([q, a]) => <details key={q} name="faq"><summary>{q}</summary><p>{a}</p></details>)}</div>
        </section>

        <section id="networks" data-under="community" className="wrap">
          <div className="head"><h2>Try the network.</h2><p className="lead">The testnet is open to everyone. Mainnet is coming soon.</p></div>
          <Networks />
        </section>

        <section className="close">
          <Mark size={520} flat />
          <h2>The future is built through utility.</h2>
          <p className="lead">More products, more people, more reasons to use NIRA.</p>
          <p className="actions"><a className="button dark" href="#ecosystem">Explore the ecosystem</a><a className="button line" href={LINKS.wallet}>Open Nira Wallet <ArrowUpRight size={18} /></a></p>
        </section>
      </main>
      <footer className="wrap footer">
        <div><Wordmark /><p>A connected digital ecosystem, built around useful products.</p></div>
        <nav aria-label="Footer">{NAV.map(([id, n]) => <a key={id} href={`#${id}`}>{n}</a>)}</nav>
        <nav aria-label="Elsewhere"><a href={LINKS.wallet}>Nira Wallet</a><a href={NETWORKS.testnet.explorer}>Testnet explorer</a>{LINKS.source && <a href={LINKS.source}>Source code</a>}</nav>
        <p className="fine">© 2026 Nirachain. Products and phases marked as proposed are plans, not commitments. Nothing here is financial advice or a promise about the value of NIRA.</p>
      </footer>
    </>
  );
}
