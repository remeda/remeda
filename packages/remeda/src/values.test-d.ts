import { expectTypeOf, test } from "vitest";
import { $typed } from "../test/$typed";
import { doNothing } from "./doNothing";
import { values } from "./values";

declare const SYMBOL_A: unique symbol;
declare const SYMBOL_B: unique symbol;

test("should correctly types indexed types", () => {
  const result = values<Record<string, string>>({ a: "b" });

  expectTypeOf(result).toEqualTypeOf<string[]>();
});

test("should correctly type functions", () => {
  const result = values(doNothing());

  expectTypeOf(result).toEqualTypeOf<never[]>();
});

test("should correctly type arrays", () => {
  const results = values([1, 2, 3]);

  expectTypeOf(results).toEqualTypeOf<number[]>();
});

test("should correctly type const arrays", () => {
  const results = values([1, 2, 3] as const);

  expectTypeOf(results).toEqualTypeOf<(1 | 2 | 3)[]>();
});

test("should correctly type objects", () => {
  const result = values({ a: true });

  expectTypeOf(result).toEqualTypeOf<boolean[]>();
});

test("should correctly type Records", () => {
  const result = values<Record<string, boolean>>({ a: true });

  expectTypeOf(result).toEqualTypeOf<boolean[]>();
});

test("should correctly type union of Records", () => {
  const result = values({
    a: "cat",
  } as Record<PropertyKey, "cat"> | Record<PropertyKey, "dog">);

  expectTypeOf(result).toEqualTypeOf<"cat"[] | "dog"[]>();
});

test("should correctly type typed objects", () => {
  const result = values<{ type: "cat" | "dog"; age: number }>({
    type: "cat",
    age: 7,
  });

  expectTypeOf(result).toEqualTypeOf<(number | "cat" | "dog")[]>();
});

test("should skip symbol keys", () => {
  const result = values({ [SYMBOL_A]: true, a: "b", 123: 456 });

  expectTypeOf(result).toEqualTypeOf<(number | string)[]>();
});

test("should return a useful type when all keys are symbols", () => {
  const result = values({ [SYMBOL_A]: true, [SYMBOL_B]: "c" });

  expectTypeOf(result).toEqualTypeOf<never[]>();
});

test("tuple with optional items", () => {
  expectTypeOf(values($typed<[1?, 2?]>())).toEqualTypeOf<(1 | 2)[]>();
});
