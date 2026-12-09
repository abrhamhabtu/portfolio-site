import { useEffect, useId, useState } from "react";
import { useReducedMotion } from "../hooks/useMediaQuery";
import { cx } from "../lib/cx";

export type AgenticBrand = "claude-code" | "antigravity" | "chatgpt" | "grok";

interface BrandSpec {
  id: AgenticBrand;
  label: string;
  tagline: string;
  accent: string;
  path: string;
  viewBox?: string;
  fillRule?: "evenodd";
  colorful?: "antigravity";
}

export const AGENTIC_BRANDS: BrandSpec[] = [
  {
    id: "claude-code",
    label: "Claude Code",
    tagline: "Agentic terminal buddy",
    accent: "#c45d36",
    // opuscar-repo-remake/public/opuscar-repo-v1/logos/claude.svg
    path: "m4.7144 15.9555 4.7174-2.6471.079-.2307-.079-.1275h-.2307l-.7893-.0486-2.6956-.0729-2.3375-.0971-2.2646-.1214-.5707-.1215-.5343-.7042.0546-.3522.4797-.3218.686.0608 1.5179.1032 2.2767.1578 1.6514.0972 2.4468.255h.3886l.0546-.1579-.1336-.0971-.1032-.0972L6.973 9.8356l-2.55-1.6879-1.3356-.9714-.7225-.4918-.3643-.4614-.1578-1.0078.6557-.7225.8803.0607.2246.0607.8925.686 1.9064 1.4754 2.4893 1.8336.3643.3035.1457-.1032.0182-.0728-.164-.2733-1.3539-2.4467-1.445-2.4893-.6435-1.032-.17-.6194c-.0607-.255-.1032-.4674-.1032-.7285L6.287.1335 6.6997 0l.9957.1336.419.3642.6192 1.4147 1.0018 2.2282 1.5543 3.0296.4553.8985.2429.8318.091.255h.1579v-.1457l.1275-1.706.2368-2.0947.2307-2.6957.0789-.7589.3764-.9107.7468-.4918.5828.2793.4797.686-.0668.4433-.2853 1.8517-.5586 2.9021-.3643 1.9429h.2125l.2429-.2429.9835-1.3053 1.6514-2.0643.7286-.8196.85-.9046.5464-.4311h1.0321l.759 1.1293-.34 1.1657-1.0625 1.3478-.8804 1.1414-1.2628 1.7-.7893 1.36.0729.1093.1882-.0183 2.8535-.607 1.5421-.2794 1.8396-.3157.8318.3886.091.3946-.3278.8075-1.967.4857-2.3072.4614-3.4364.8136-.0425.0304.0486.0607 1.5482.1457.6618.0364h1.621l3.0175.2247.7892.522.4736.6376-.079.4857-1.2142.6193-1.6393-.3886-3.825-.9107-1.3113-.3279h-.1822v.1093l1.0929 1.0686 2.0035 1.8092 2.5075 2.3314.1275.5768-.3218.4554-.34-.0486-2.2039-1.6575-.85-.7468-1.9246-1.621h-.1275v.17l.4432.6496 2.3436 3.5214.1214 1.0807-.17.3521-.6071.2125-.6679-.1214-1.3721-1.9246L14.38 17.959l-1.1414-1.9428-.1397.079-.674 7.2552-.3156.3703-.7286.2793-.6071-.4614-.3218-.7468.3218-1.4753.3886-1.9246.3157-1.53.2853-1.9004.17-.6314-.0121-.0425-.1397.0182-1.4328 1.9672-2.1796 2.9446-1.7243 1.8456-.4128.164-.7164-.3704.0667-.6618.4008-.5889 2.386-3.0357 1.4389-1.882.929-1.0868-.0062-.1579h-.0546l-6.3385 4.1164-1.1293.1457-.4857-.4554.0608-.7467.2307-.2429 1.9064-1.3114Z",
  },
  {
    id: "antigravity",
    label: "Google Antigravity",
    tagline: "Multi-agent orchestration",
    accent: "#4285f4",
    colorful: "antigravity",
    // Antigravity desktop app official arch path + 4-color Google mesh gradient from icon.icns
    viewBox: "21 21 138 138",
    path: "M144.248 149.062C151.748 154.688 162.998 150.938 152.685 140.625C121.748 110.625 128.31 28.125 89.8727 28.125C51.4352 28.125 57.9977 110.625 27.0602 140.625C15.8102 151.875 27.9977 154.688 35.4977 149.062C64.5602 129.375 62.6852 94.6875 89.8727 94.6875C117.06 94.6875 115.185 129.375 144.248 149.062Z",
  },
  {
    id: "chatgpt",
    label: "ChatGPT / Codex",
    tagline: "Reasoning & code review",
    accent: "#10a37f",
    // deltalytix-opensource/components/ai-elements/open-in-chat.tsx
    path: "M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z",
  },
  {
    id: "grok",
    label: "Grok Bot",
    tagline: "Real-time xAI edge",
    accent: "var(--ink)",
    // Grok Bot desktop app Assets.car, image.svg body silhouette.
    viewBox: "132 132 760 760",
    fillRule: "evenodd",
    path: "M877.52 512C877.52 562.87 866.77 613.61 846.16 660.12C826.76 703.89 798.71 743.71 764.04 776.72C731.54 807.67 693.34 832.52 651.88 849.69C613.18 865.72 571.76 875.02 529.94 877.08C491.1 878.98 451.99 874.65 414.51 864.28C379.92 854.7 346.77 840.01 316.45 820.81C210.86 753.94 146.48 636.98 146.48 512C146.48 461.13 157.23 410.39 177.84 363.88C228.49 249.62 334.74 168.78 458.37 150.44C493.87 145.17 530.13 145.17 565.63 150.44C604.1 156.15 641.61 168.03 676.34 185.51C713.75 204.34 747.85 229.63 776.72 259.96C807.67 292.46 832.52 330.66 849.69 372.12C868.01 416.35 877.52 464.13 877.52 512ZM618.78 413.62C622.26 419.57 624.72 425.89 625.59 432.76C628.8 458.03 610.71 480.74 585.27 482.93C579.86 483.4 574.37 482.9 569.12 481.51C558.45 478.68 548.91 472.16 542.34 463.3C539.31 459.21 536.81 454.69 534.11 450.4C521.91 431.03 509.22 411.98 495.99 393.31C491.9 387.52 487.75 381.77 483.54 376.06C480.5 371.92 477.17 367.91 474.89 363.27C469.33 352 469.63 338.64 475.74 327.65C489.32 303.22 523.78 298.01 546.24 312.82C552.98 317.27 557.59 323.4 562.3 329.8C565.98 334.79 569.61 339.81 573.2 344.86C583.76 359.7 593.97 374.78 603.87 390.06C608.92 397.85 614.1 405.61 618.78 413.62ZM778.52 347.13C781.42 353.02 783.73 359.15 784.85 365.64C787.33 379.91 783.31 398.02 765.89 398.92C762.92 399.07 759.94 398.66 757.07 397.89C752.65 396.69 748.49 394.64 744.66 392.13C735.75 386.3 728.47 378 723.13 368.83C721.05 365.24 719.26 361.48 717.3 357.82C714.26 352.12 711.09 346.49 707.81 340.92C693.92 317.42 677.74 295.78 660 275.08C652.33 266.13 641.34 248.89 650.85 237.55C654.84 232.79 661.33 231.24 667.29 231.23C679.7 231.22 691.98 236.78 702.06 243.63C714.35 252 723.71 263.92 732.82 275.5C750.27 297.68 766.05 321.77 778.52 347.13Z",
  },
];

function Glyph({ brand, size, uid }: { brand: BrandSpec; size: number; uid: string }) {
  if (brand.colorful === "antigravity") {
    const clipId = `${uid}-ag-clip`;
    const redId = `${uid}-ag-red`;
    const yellowId = `${uid}-ag-yellow`;
    const greenId = `${uid}-ag-green`;
    const blueId = `${uid}-ag-blue`;
    return (
      <svg width={size} height={size} viewBox={brand.viewBox ?? "21 21 138 138"} aria-hidden="true" focusable="false">
        <defs>
          <clipPath id={clipId}>
            <path d={brand.path} />
          </clipPath>
          <radialGradient id={redId} cx="64%" cy="22%" r="48%" fx="66%" fy="18%">
            <stop offset="0%" stopColor="#ff4f28" />
            <stop offset="48%" stopColor="#ea4335" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#ea4335" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={yellowId} cx="46%" cy="15%" r="36%" fx="45%" fy="14%">
            <stop offset="0%" stopColor="#fbbc05" />
            <stop offset="52%" stopColor="#f7a81b" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#fbbc05" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={greenId} cx="32%" cy="38%" r="36%" fx="30%" fy="36%">
            <stop offset="0%" stopColor="#34b864" />
            <stop offset="56%" stopColor="#46b974" stopOpacity="0.86" />
            <stop offset="100%" stopColor="#34a853" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={blueId} cx="50%" cy="66%" r="54%">
            <stop offset="0%" stopColor="#2f80ff" stopOpacity="0.95" />
            <stop offset="62%" stopColor="#4285f4" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#4285f4" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          <rect x="21" y="21" width="138" height="138" fill="#3585ff" />
          <rect x="21" y="21" width="138" height="138" fill={`url(#${greenId})`} />
          <rect x="21" y="21" width="138" height="138" fill={`url(#${redId})`} />
          <rect x="21" y="21" width="138" height="138" fill={`url(#${yellowId})`} />
          <rect x="21" y="21" width="138" height="138" fill={`url(#${blueId})`} />
        </g>
      </svg>
    );
  }

  return (
    <svg width={size} height={size} viewBox={brand.viewBox ?? "0 0 24 24"} fill="currentColor" aria-hidden="true" focusable="false">
      <path d={brand.path} fillRule={brand.fillRule} />
    </svg>
  );
}

export interface AgenticMarkProps {
  size?: number;
  className?: string;
  showBadge?: boolean;
}

export function AgenticMark({ size = 44, className, showBadge = false }: AgenticMarkProps) {
  const uid = useId();
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [keyboardFocused, setKeyboardFocused] = useState(false);
  const current = AGENTIC_BRANDS[index]!;

  function advance() {
    setIndex((currentIndex) => (currentIndex + 1) % AGENTIC_BRANDS.length);
  }

  useEffect(() => {
    if (reduced || hovered || keyboardFocused) return;
    const timer = window.setTimeout(advance, 3600);
    return () => window.clearTimeout(timer);
  }, [index, reduced, hovered, keyboardFocused]);

  return (
    <div
      className={cx("agentic-mark-wrap", className)}
      onPointerEnter={(event) => {
        if (event.pointerType !== "touch") setHovered(true);
      }}
      onPointerLeave={() => setHovered(false)}
      onFocus={(event) => setKeyboardFocused(event.target.matches(":focus-visible"))}
      onBlur={() => setKeyboardFocused(false)}
    >
      <button
        type="button"
        className="agentic-mark"
        style={{ color: current.accent }}
        aria-label={`${current.label}. Cycle to the next logo`}
        title={current.label}
        onClick={advance}
      >
        {AGENTIC_BRANDS.map((brand) => (
          <span
            key={brand.id}
            className={cx("agentic-mark__glyph", brand.id === current.id && "is-active")}
            style={{ color: brand.accent }}
            aria-hidden="true"
          >
            <Glyph brand={brand} size={size} uid={uid} />
          </span>
        ))}
      </button>
      {showBadge && (
        <button
          type="button"
          className="agentic-pill"
          onClick={advance}
          title="Click to switch agentic companion"
        >
          <span className="agentic-pill__dot" style={{ background: current.accent }} aria-hidden="true" />
          <span className="agentic-pill__name">{current.label}</span>
          <span className="agentic-pill__sep" aria-hidden="true">·</span>
          <span className="agentic-pill__tag">{current.tagline}</span>
        </button>
      )}
    </div>
  );
}
