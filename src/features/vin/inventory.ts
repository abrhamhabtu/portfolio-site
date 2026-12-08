import { withCheckDigit, type InventoryCar } from "./decoder";

/**
 * ILLUSTRATIVE sample inventory. VINs are synthetic (structurally valid, with
 * correct check digits) and prices/mileage are made up for the demo.
 */
const RAW: Array<[string, string, number, number]> = [
  ["7SAYGDEE0RA100423", "Model Y Long Range AWD", 38900, 14200],
  ["5YJYGDEE0PF218840", "Model Y Long Range AWD", 33500, 22800],
  ["5YJ3E1EA0MF907316", "Model 3 Standard Range+ RWD", 24800, 41000],
  ["5YJ3E1EB0RF145502", "Model 3 Long Range AWD", 36400, 9800],
  ["5YJSA1E20NF462071", "Model S Long Range AWD", 51900, 30500],
  ["7SAXCBE50RF433915", "Model X Long Range AWD", 74900, 12100],
  ["5YJ3E1EA0KF390164", "Model 3 Standard Range+ RWD", 21500, 61000],
  ["7G2CEHED0SA021187", "Cybertruck AWD", 79900, 5400],
];

export const SAMPLE_INVENTORY: InventoryCar[] = RAW.map(([vin, trim, price, mileage]) => ({
  vin: withCheckDigit(vin),
  trim,
  price,
  mileage,
}));

export const SAMPLE_VIN = SAMPLE_INVENTORY[0]!.vin;
