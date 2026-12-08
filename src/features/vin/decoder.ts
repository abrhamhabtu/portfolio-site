/**
 * Tesla VIN decoder — pure, dependency-free.
 *
 * Implements the North American (49 CFR 565 / ISO 3779-compatible) check digit
 * and decodes the Tesla-specific positions that matter to a used-car shopper.
 * Hardware generation (HW3 vs HW4) is NOT encoded in the VIN; the badge here is
 * an explicitly labeled heuristic.
 */

const TRANSLITERATION: Record<string, number> = {
  A: 1, B: 2, C: 3, D: 4, E: 5, F: 6, G: 7, H: 8,
  J: 1, K: 2, L: 3, M: 4, N: 5, P: 7, R: 9,
  S: 2, T: 3, U: 4, V: 5, W: 6, X: 7, Y: 8, Z: 9,
};

export const WEIGHTS = [8, 7, 6, 5, 4, 3, 2, 10, 0, 9, 8, 7, 6, 5, 4, 3, 2] as const;

const VIN_CHARS = /^[A-HJ-NPR-Z0-9]{17}$/;

export function normalizeVin(input: string): string {
  return input.toUpperCase().replace(/[\s-]/g, "");
}

export function transliterate(ch: string): number {
  if (/^[0-9]$/.test(ch)) return Number(ch);
  const value = TRANSLITERATION[ch];
  if (value === undefined) throw new Error(`Invalid VIN character: ${ch}`);
  return value;
}

/** Computes the check digit ("0"–"9" or "X") for a 17-char VIN. Position 9 is ignored. */
export function computeCheckDigit(vin: string): string {
  const v = normalizeVin(vin);
  if (v.length !== 17) throw new Error("VIN must be 17 characters");
  let sum = 0;
  for (let i = 0; i < 17; i++) {
    sum += transliterate(v[i]!) * WEIGHTS[i]!;
  }
  const remainder = sum % 11;
  return remainder === 10 ? "X" : String(remainder);
}

/** Returns a copy of `vin` with position 9 set to the correct check digit. */
export function withCheckDigit(vin: string): string {
  const v = normalizeVin(vin);
  const digit = computeCheckDigit(v.slice(0, 8) + "0" + v.slice(9));
  return v.slice(0, 8) + digit + v.slice(9);
}

export type VinIssue =
  | "length"
  | "characters"
  | "check-digit";

export interface VinValidation {
  vin: string;
  valid: boolean;
  issues: VinIssue[];
  expectedCheckDigit: string | null;
  actualCheckDigit: string | null;
}

export function validateVin(input: string): VinValidation {
  const vin = normalizeVin(input);
  const issues: VinIssue[] = [];
  if (vin.length !== 17) issues.push("length");
  if (vin.length === 17 && !VIN_CHARS.test(vin)) issues.push("characters");
  let expected: string | null = null;
  if (issues.length === 0) {
    expected = computeCheckDigit(vin);
    if (vin[8] !== expected) issues.push("check-digit");
  }
  return {
    vin,
    valid: issues.length === 0,
    issues,
    expectedCheckDigit: expected,
    actualCheckDigit: vin.length >= 9 ? vin[8]! : null,
  };
}

/* ---------------- Decoding ---------------- */

/** Model-year codes (position 10) for the 2010–2039 cycle. */
const YEAR_CODES: Record<string, number> = {
  A: 2010, B: 2011, C: 2012, D: 2013, E: 2014, F: 2015, G: 2016, H: 2017,
  J: 2018, K: 2019, L: 2020, M: 2021, N: 2022, P: 2023, R: 2024, S: 2025,
  T: 2026, V: 2027, W: 2028, X: 2029, Y: 2030,
  "1": 2031, "2": 2032, "3": 2033, "4": 2034, "5": 2035, "6": 2036, "7": 2037, "8": 2038, "9": 2039,
};

const WMI: Record<string, string> = {
  "5YJ": "Tesla, Inc. (United States)",
  "7SA": "Tesla, Inc. (United States)",
  "7G2": "Tesla, Inc. (United States — Cybertruck / Semi)",
  LRW: "Tesla (China)",
  XP7: "Tesla (Germany)",
  SFZ: "Tesla (United Kingdom — Roadster)",
};

const MODELS: Record<string, string> = {
  S: "Model S",
  "3": "Model 3",
  X: "Model X",
  Y: "Model Y",
  C: "Cybertruck",
  R: "Roadster",
};

const PLANTS: Record<string, string> = {
  F: "Fremont, CA",
  A: "Austin, TX (Giga Texas)",
  C: "Shanghai, China (Giga Shanghai)",
  B: "Berlin, Germany (Giga Berlin)",
  N: "Reno, NV (Giga Nevada)",
  P: "Palo Alto, CA",
};

const DRIVE_UNITS: Record<string, string> = {
  "1": "Single motor",
  "2": "Dual motor",
  "3": "Single motor (performance)",
  "4": "Dual motor (performance)",
  "5": "Dual motor (performance)",
  "6": "Tri motor",
  A: "Single motor",
  B: "Dual motor",
  C: "Dual motor (performance)",
  D: "Single motor (RWD)",
  E: "Dual motor",
  F: "Dual motor (performance)",
  J: "Single motor",
  K: "Dual motor",
  L: "Dual motor (performance)",
  M: "Tri motor",
};

export type HardwareGuess = "HW4" | "HW3" | "HW2.x" | "Mixed";

export interface HardwareHeuristic {
  guess: HardwareGuess;
  confidence: "likely" | "possible" | "unknown";
  reason: string;
}

export interface DecodedVin extends VinValidation {
  isTesla: boolean;
  manufacturer: string | null;
  model: string | null;
  modelYear: number | null;
  plant: string | null;
  driveUnit: string | null;
  serial: string | null;
  hardware: HardwareHeuristic;
}

/**
 * HW3/HW4 heuristic — NOT official. Tesla does not encode the FSD computer in
 * the VIN. Based on public model-year transition timing.
 */
export function hardwareHeuristic(model: string | null, year: number | null): HardwareHeuristic {
  if (!model || !year) return { guess: "Mixed", confidence: "unknown", reason: "Not enough information in the VIN to guess." };
  if (model === "Cybertruck") return { guess: "HW4", confidence: "likely", reason: "Cybertruck shipped with HW4 from launch." };
  if (model === "Roadster") return { guess: "Mixed", confidence: "unknown", reason: "Original Roadster predates the FSD computer." };
  if (year >= 2024) return { guess: "HW4", confidence: "likely", reason: `${year} ${model} — built after the HW4 transition.` };
  if (year === 2023) {
    if (model === "Model 3") return { guess: "HW3", confidence: "possible", reason: "2023 Model 3 generally predates the HW4 refresh — verify." };
    return { guess: "Mixed", confidence: "possible", reason: `2023 ${model} sits in the HW3 → HW4 transition year — verify on the car.` };
  }
  if (year >= 2019) return { guess: "HW3", confidence: "likely", reason: `${year} ${model} — HW3 era.` };
  return { guess: "HW2.x", confidence: "possible", reason: `${year} ${model} — pre-HW3 (some were upgraded).` };
}

export function decodeVin(input: string): DecodedVin {
  const validation = validateVin(input);
  const vin = validation.vin;
  const wmi = vin.slice(0, 3);
  const manufacturer = WMI[wmi] ?? null;
  const isTesla = manufacturer !== null;
  const model = isTesla ? (MODELS[vin[3] ?? ""] ?? null) : null;
  const modelYear = vin.length >= 10 ? (YEAR_CODES[vin[9]!] ?? null) : null;
  const plant = isTesla && vin.length >= 11 ? (PLANTS[vin[10]!] ?? null) : null;
  const driveUnit = isTesla && vin.length >= 8 ? (DRIVE_UNITS[vin[7]!] ?? null) : null;
  const serial = vin.length === 17 ? vin.slice(11) : null;
  return {
    ...validation,
    isTesla,
    manufacturer,
    model,
    modelYear,
    plant,
    driveUnit,
    serial,
    hardware: isTesla ? hardwareHeuristic(model, modelYear) : { guess: "Mixed", confidence: "unknown", reason: "Not a Tesla VIN." },
  };
}

/* ---------------- Ranking ---------------- */

export interface InventoryCar {
  vin: string;
  price: number;
  mileage: number;
  trim: string;
}

export interface RankWeights {
  price: number;
  mileage: number;
  hardware: number;
}

export interface RankedCar extends InventoryCar {
  decoded: DecodedVin;
  score: number;
  rank: number;
}

const HW_SCORE: Record<HardwareGuess, number> = { HW4: 1, Mixed: 0.5, HW3: 0.25, "HW2.x": 0 };

/**
 * Scores 0–100: normalized (lower is better) price and mileage plus hardware
 * generation, combined with user weights. Deterministic; ties break by VIN.
 */
export function rankInventory(cars: InventoryCar[], weights: RankWeights): RankedCar[] {
  if (cars.length === 0) return [];
  const prices = cars.map((c) => c.price);
  const miles = cars.map((c) => c.mileage);
  const [pMin, pMax] = [Math.min(...prices), Math.max(...prices)];
  const [mMin, mMax] = [Math.min(...miles), Math.max(...miles)];
  const norm = (v: number, lo: number, hi: number) => (hi === lo ? 1 : 1 - (v - lo) / (hi - lo));
  const total = weights.price + weights.mileage + weights.hardware || 1;
  const scored = cars.map((car) => {
    const decoded = decodeVin(car.vin);
    const s =
      (weights.price * norm(car.price, pMin, pMax) +
        weights.mileage * norm(car.mileage, mMin, mMax) +
        weights.hardware * HW_SCORE[decoded.hardware.guess]) /
      total;
    return { ...car, decoded, score: Math.round(s * 1000) / 10, rank: 0 };
  });
  scored.sort((a, b) => b.score - a.score || a.vin.localeCompare(b.vin));
  return scored.map((car, i) => ({ ...car, rank: i + 1 }));
}
