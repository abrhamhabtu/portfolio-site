import { lazyPage, type LazyPage } from "../lib/lazyPage";

export interface ArtifactEntry {
  component: LazyPage<object>;
  file: string;
  /** The pure core module shown in the "Code" tab (loaded on demand). */
  source?: { name: string; load: () => Promise<string> };
}

export const ARTIFACT_COMPONENTS: Record<string, ArtifactEntry> = {
  "vegas-fleet-dispatch": {
    component: lazyPage(() => import("./dispatch/DispatchSimulator")),
    file: "src/features/dispatch/DispatchSimulator.tsx",
    source: { name: "sim.ts", load: () => import("./dispatch/sim.ts?raw").then((m) => m.default) },
  },
  "agent-office-floor": {
    component: lazyPage(() => import("./agent-office/AgentOfficeFloor")),
    file: "src/features/agent-office/AgentOfficeFloor.tsx",
  },
  "relay-flow-builder": {
    component: lazyPage(() => import("./relay/RelayFlowBuilder")),
    file: "src/features/relay/RelayFlowBuilder.tsx",
  },
  "tesla-vin-decoder": {
    component: lazyPage(() => import("./vin/VinDecoder")),
    file: "src/features/vin/VinDecoder.tsx",
    source: { name: "decoder.ts", load: () => import("./vin/decoder.ts?raw").then((m) => m.default) },
  },
  "pre-shift-inspection": {
    component: lazyPage(() => import("./inspection/InspectionReport")),
    file: "src/features/inspection/InspectionReport.tsx",
    source: { name: "report.ts", load: () => import("./inspection/report.ts?raw").then((m) => m.default) },
  },
  "tradepilot-journal": {
    component: lazyPage(() => import("./tradepilot/TradeJournal")),
    file: "src/features/tradepilot/TradeJournal.tsx",
    source: { name: "metrics.ts", load: () => import("./tradepilot/metrics.ts?raw").then((m) => m.default) },
  },
  resume: {
    component: lazyPage(() => import("./resume/ResumeArtifact")),
    file: "src/features/resume/ResumeArtifact.tsx",
  },
};

export function getArtifactEntry(slug: string | undefined): ArtifactEntry | undefined {
  if (!slug || !Object.hasOwn(ARTIFACT_COMPONENTS, slug)) return undefined;
  return ARTIFACT_COMPONENTS[slug];
}
