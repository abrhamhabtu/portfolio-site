/** Small decorative SVG thumbnails for artifact cards (theme-aware via currentColor + CSS vars). */
export function ArtifactThumb({ slug }: { slug: string }) {
  switch (slug) {
    case "vegas-fleet-dispatch":
      return (
        <svg viewBox="0 0 160 100" className="thumb">
          {[20, 44, 68, 92, 116, 140].map((x) => <line key={"v" + x} x1={x} y1="8" x2={x} y2="92" className="thumb__road" />)}
          {[14, 30, 46, 62, 78, 92].map((y) => <line key={"h" + y} x1="8" y1={y} x2="152" y2={y} className="thumb__road" />)}
          <line x1="68" y1="8" x2="68" y2="92" className="thumb__strip" />
          <path d="M20 46 H68 V78" className="thumb__route" />
          <path d="M116 30 V62 H92" className="thumb__route thumb__route--2" />
          {[[68, 62], [116, 30], [20, 46], [140, 78], [92, 92]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="4.2" className={i < 2 ? "thumb__car thumb__car--busy" : "thumb__car"} />)}
          <circle cx="68" cy="78" r="6" className="thumb__ping" />
        </svg>
      );
    case "tesla-vin-decoder":
      return (
        <svg viewBox="0 0 160 100" className="thumb">
          <rect x="14" y="16" width="132" height="22" rx="6" className="thumb__panel" />
          {"5YJ3E1EB?RF".split("").map((ch, i) => (
            <text key={i} x={22 + i * 11.4} y="31.5" className={ch === "?" ? "thumb__mono thumb__mono--hl" : "thumb__mono"}>{ch === "?" ? "7" : ch}</text>
          ))}
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(14 ${48 + i * 15})`}>
              <rect width="132" height="11" rx="3" className="thumb__panel thumb__panel--soft" />
              <rect width={[96, 70, 44][i]} height="11" rx="3" className="thumb__bar" />
              <rect x="108" y="2" width="20" height="7" rx="3.5" className={i === 2 ? "thumb__chip" : "thumb__chip thumb__chip--hw4"} />
            </g>
          ))}
        </svg>
      );
    case "pre-shift-inspection":
      return (
        <svg viewBox="0 0 160 100" className="thumb">
          <rect x="36" y="8" width="88" height="86" rx="6" className="thumb__paper" />
          <rect x="46" y="18" width="44" height="6" rx="3" className="thumb__ink" />
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i} transform={`translate(46 ${34 + i * 11})`}>
              <rect width="7" height="7" rx="2" className={i === 3 ? "thumb__box thumb__box--warn" : "thumb__box thumb__box--ok"} />
              <rect x="12" y="1.5" width={[52, 40, 46, 34, 48][i]} height="4" rx="2" className="thumb__line" />
            </g>
          ))}
          <circle cx="110" cy="78" r="10" className="thumb__stamp" />
        </svg>
      );
    case "tradepilot-journal":
      return (
        <svg viewBox="0 0 160 100" className="thumb">
          <path d="M12 74 L32 66 L48 70 L64 52 L80 56 L98 38 L114 44 L132 26 L148 22 L148 90 L12 90 Z" className="thumb__area" />
          <path d="M12 74 L32 66 L48 70 L64 52 L80 56 L98 38 L114 44 L132 26 L148 22" className="thumb__line-chart" />
          <rect x="12" y="10" width="40" height="14" rx="4" className="thumb__panel" />
          <rect x="58" y="10" width="40" height="14" rx="4" className="thumb__panel" />
        </svg>
      );
    case "agent-office-floor":
      return (
        <svg viewBox="0 0 160 100" className="thumb">
          <rect x="14" y="14" width="58" height="32" rx="6" className="thumb__panel" />
          <rect x="88" y="14" width="58" height="32" rx="6" className="thumb__panel" />
          <rect x="14" y="54" width="58" height="32" rx="6" className="thumb__panel" />
          <rect x="88" y="54" width="58" height="32" rx="6" className="thumb__panel thumb__panel--soft" />
          <circle cx="28" cy="30" r="6" className="thumb__ping" />
          <circle cx="102" cy="30" r="6" className="thumb__stamp" />
          <rect x="40" y="26" width="24" height="5" rx="2" className="thumb__bar" />
          <rect x="114" y="26" width="24" height="5" rx="2" className="thumb__bar" />
          <rect x="24" y="67" width="38" height="5" rx="2" className="thumb__line" />
        </svg>
      );
    case "relay-flow-builder":
      return (
        <svg viewBox="0 0 160 100" className="thumb">
          <rect x="44" y="10" width="72" height="18" rx="5" className="thumb__panel" />
          <line x1="80" y1="28" x2="80" y2="41" className="thumb__route" />
          <rect x="36" y="41" width="88" height="18" rx="5" className="thumb__panel" />
          <line x1="80" y1="59" x2="80" y2="72" className="thumb__route thumb__route--2" />
          <rect x="44" y="72" width="72" height="18" rx="5" className="thumb__panel" />
          <circle cx="56" cy="19" r="3" className="thumb__ping" />
          <circle cx="48" cy="50" r="3" className="thumb__stamp" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 160 100" className="thumb">
          <rect x="48" y="8" width="64" height="86" rx="4" className="thumb__paper" />
          <rect x="60" y="18" width="40" height="7" rx="2" className="thumb__ink" />
          {[32, 40, 48, 60, 68, 76].map((y, i) => <rect key={y} x="58" y={y} width={[44, 36, 40, 44, 30, 38][i]} height="3.5" rx="1.75" className="thumb__line" />)}
        </svg>
      );
  }
}
