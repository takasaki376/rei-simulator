import { describe, test, expect } from "bun:test";
import {
  priceAtYield,
  rentAtYield,
  yieldBounds,
  linkedYieldPrice,
  yieldPriceRows,
  originalYieldReference,
} from "./grossYield";
test('reference sale price fixes the original yield while rent rises or falls',()=>{
 const reference=originalYieldReference(20000000,100000,110000);
 expect(reference.initialGrossYield).toBe(6);expect(reference.price).toBe(22000000);expect(reference.ratio!).toBeCloseTo(110);
 expect(originalYieldReference(20000000,100000,90000).price).toBe(18000000);
 expect(originalYieldReference(20000000,100000,0).price).toBe(0);
 expect(originalYieldReference(20000000,0,100000).price).toBe(null);
 expect(originalYieldReference(0,100000,100000).price).toBe(null);
});
import { defaultProjection, normalizeProjection } from "./calculator";

describe("linked gross yield calculator", () => {
  test('price list stays inside half to double at one-million-yen increments with a fixed target',()=>{
    const rows=yieldPriceRows(36500000,5.3);
    expect(rows[0].price).toBe(73000000);expect(rows.at(-1)!.price).toBe(19000000);
    expect(rows.length).toBe(55);
    for(let i=0;i<rows.length;i++){
      expect(rows[i].price%1000000).toBe(0);
      expect(rows[i].rent*1200/rows[i].price).toBeCloseTo(5.3);
      if(i)expect(rows[i-1].price-rows[i].price).toBe(1000000);
    }
    const changed=yieldPriceRows(36500000,6);
    expect(changed.map(r=>r.price)).toEqual(rows.map(r=>r.price));
    expect(changed[0].rent).toBe(365000);
  });
  test('price-list boundaries include exact endpoints and handle small or invalid input safely',()=>{
    const rows=yieldPriceRows(20000000,6);
    expect(rows.length).toBe(31);expect(rows[0].price).toBe(40000000);expect(rows.at(-1)!.price).toBe(10000000);
    expect(yieldPriceRows(300000,6)).toEqual([]);
    expect(yieldPriceRows(0,6)).toEqual([]);expect(yieldPriceRows(20000000,0)).toEqual([]);
  });
  test("target yield initially changes rent while price stays fixed", () => {
    const price = 20000000;
    expect(rentAtYield(price, 6)).toBe(100000);
    expect(rentAtYield(price, 9)).toBe(150000);
    expect(price).toBe(20000000);
  });
  test("rent and price are reciprocal at a fixed target yield", () => {
    expect(priceAtYield(150000, 6)).toBe(30000000);
    expect(rentAtYield(30000000, 6)).toBe(150000);
    expect(priceAtYield(rentAtYield(36500000, 5.3), 5.3)).toBeCloseTo(
      36500000,
      6,
    );
  });
  test("slider limits remain anchored to listed amounts", () => {
    const b = yieldBounds(20000000, 100000, 6);
    expect(b.priceMin).toBe(10000000);
    expect(b.priceMax).toBe(40000000);
    expect(b.rentMin).toBe(50000);
    expect(b.rentMax).toBe(200000);
    expect(linkedYieldPrice(40000000, 20000000, 100000, 6)).toBe(40000000);
    expect(linkedYieldPrice(10000000, 20000000, 100000, 6)).toBe(10000000);
  });
  test("linked movement clamps both amounts to their allowed intersection", () => {
    const price = linkedYieldPrice(40000000, 20000000, 100000, 10)!;
    expect(price).toBe(24000000);
    expect(rentAtYield(price, 10)).toBe(200000);
    const low = linkedYieldPrice(10000000, 20000000, 100000, 3)!;
    expect(low).toBe(20000000);
    expect(rentAtYield(low, 3)).toBe(50000);
  });
  test("resetting either listed amount recalculates its partner at the same yield", () => {
    expect(rentAtYield(20000000, 9)).toBe(150000);
    const resetRentPrice = priceAtYield(100000, 9);
    expect(rentAtYield(resetRentPrice, 9)).toBeCloseTo(100000, 6);
  });
  test("impossible combinations and zero listed rent disable linked movement", () => {
    expect(yieldBounds(20000000, 100000, 30).feasible).toBe(false);
    expect(linkedYieldPrice(20000000, 20000000, 100000, 30)).toBe(null);
    expect(yieldBounds(20000000, 0, 5).feasible).toBe(false);
  });
  test("shared target survives normalization and old settings do not invent a target", () => {
    expect(
      normalizeProjection({ ...defaultProjection, targetGrossYield: 6.5 })
        .targetGrossYield,
    ).toBe(6.5);
    expect(normalizeProjection(defaultProjection).targetGrossYield).toBe(
      undefined,
    );
  });
});
