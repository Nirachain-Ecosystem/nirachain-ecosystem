import { PENALTIES } from "@/content";

/** What each broken rule costs, smallest first, each shown on a validator's bond as a bar of glass (Bar.ts). */
export default function Bonds() {
  return (
    <div className="panel bonds">
      <h3>What breaking the rules costs</h3>
      <ul className="fates">
        {PENALTIES.map(([act, cost], i) => (
          <li key={act}><p><strong>{act}</strong><span>{cost}</span></p><div className="slot" data-slot={"bond" + i} /></li>
        ))}
      </ul>
    </div>
  );
}
