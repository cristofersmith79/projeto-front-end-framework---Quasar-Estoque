import { describe, expect, it } from "vitest";
import { stockStatus, toCsv } from "@/lib/inventory";

describe("stockStatus", () => {
  it("zero is Sem Estoque", () => expect(stockStatus(0, 10)).toBe("Sem Estoque"));
  it("below limit is Crítico", () => expect(stockStatus(9, 10)).toBe("Crítico"));
  it("at limit is Normal", () => expect(stockStatus(10, 10)).toBe("Normal"));
});

describe("toCsv", () => {
  it("uses ; and escapes quotes", () =>
    expect(toCsv([{ A: 'x"y', B: 2 }])).toBe('A;B\n"x""y";"2"'));
});
