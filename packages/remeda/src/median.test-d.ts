import { describe, expectTypeOf, test } from "vitest";
import { $typed } from "../test/$typed";
import { median } from "./median";
import { pipe } from "./pipe";

test("empty arrays", () => {
  const result = median([] as const);

  expectTypeOf(result).toEqualTypeOf<undefined>();
});

describe("dataFirst", () => {
  test("arbitrary arrays", () => {
    const result = median([] as number[]);

    expectTypeOf(result).toEqualTypeOf<number | undefined>();
  });

  test("arbitrary readonly arrays", () => {
    const result = median([] as readonly number[]);

    expectTypeOf(result).toEqualTypeOf<number | undefined>();
  });

  test("arbitrary non-empty arrays", () => {
    const result = median([1, 2] as [number, ...number[]]);

    expectTypeOf(result).toEqualTypeOf<number>();
  });

  test("consts", () => {
    const result = median([1, 2, 3] as const);

    expectTypeOf(result).toEqualTypeOf<number>();
  });

  test("fixed-size tuples", () => {
    const result = median([1, 2] as [number, number]);

    expectTypeOf(result).toEqualTypeOf<number>();
  });
});

describe("dataLast", () => {
  test("numbers", () => {
    const result = pipe([1, 2, 3] as const, median());

    expectTypeOf(result).toEqualTypeOf<number>();
  });

  test("arbitrary number arrays", () => {
    const result = pipe([] as number[], median());

    expectTypeOf(result).toEqualTypeOf<number | undefined>();
  });

  test("arbitrary readonly number arrays", () => {
    const result = pipe([] as readonly number[], median());

    expectTypeOf(result).toEqualTypeOf<number | undefined>();
  });
});

test("array literals are inferred as tuples", () => {
  expectTypeOf(median([1, 2])).toEqualTypeOf<number>();
});

test("tuple with optional items", () => {
  expectTypeOf(median($typed<[1?, 2?]>())).toEqualTypeOf<number | undefined>();
});
