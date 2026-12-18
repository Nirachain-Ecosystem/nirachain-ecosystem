import { useId } from "react";

const PATH = "M125 178l54-34h15l192 124v50l-25 15-177-116v148h-59zM207 254h4l128 87v5l-41 22h-13l-78-50zM324 145h63v100l-63-39z";

export function Mark({ size = 36, flat = false }: { size?: number; flat?: boolean }) {
  const id = useId();
  return (
    <svg width={size} height={size} viewBox="80 80 352 352" aria-hidden="true">
      {!flat && <><defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#1359a8" /><stop offset=".5" stopColor="#15a8a0" /><stop offset="1" stopColor="#1bec8a" /></linearGradient></defs><rect x="80" y="80" width="352" height="352" rx="64" fill={`url(#${id})`} /></>}
      <path d={PATH} fill={flat ? "currentColor" : "#fff"} />
    </svg>
  );
}

export const Wordmark = () => <span className="wordmark"><Mark /><span>Nirachain</span></span>;
