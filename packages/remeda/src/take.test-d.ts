import { describe, expectTypeOf, test } from "vitest";
import { $typed } from "../test/$typed";
import { drop } from "./drop";
import { pipe } from "./pipe";
import { prop } from "./prop";
import { sortBy } from "./sortBy";
import { take } from "./take";

describe("data-first", () => {
  test("empty array", () => {
    const result = take([] as [], 2);

    expectTypeOf(result).toEqualTypeOf<[]>();
  });

  test("regular array", () => {
    const result = take([] as number[], 2);

    expectTypeOf(result).toEqualTypeOf<number[]>();
  });

  test("regular array with union type", () => {
    const result = take([] as (number | string)[], 2);

    expectTypeOf(result).toEqualTypeOf<(number | string)[]>();
  });

  test("prefix array", () => {
    const result = take([1] as [number, ...boolean[]], 2);

    expectTypeOf(result).toEqualTypeOf<[number, ...boolean[]]>();
  });

  test("suffix array", () => {
    const result = take([1] as [...boolean[], number], 2);

    expectTypeOf(result).toEqualTypeOf<boolean[] | [...boolean[], number]>();
  });

  test("array with suffix and prefix", () => {
    const result = take([1, "a"] as [number, ...boolean[], string], 2);

    expectTypeOf(result).toEqualTypeOf<
      [number, ...boolean[]] | [number, ...boolean[], string]
    >();
  });

  test("tuple", () => {
    const result = take([1, "a", true] as const, 2);

    expectTypeOf(result).toEqualTypeOf<[1, "a"]>();
  });

  test("union of arrays", () => {
    const result = take([] as boolean[] | string[], 2);

    expectTypeOf(result).toEqualTypeOf<boolean[] | string[]>();
  });

  test("as the data of a function with a callback", () => {
    expectTypeOf(
      sortBy(take([] as { a: number }[], 2), prop("a")),
    ).toEqualTypeOf<{ a: number }[]>();
  });
});

describe("data-last", () => {
  test("empty array", () => {
    const result = pipe([] as [], take(2));

    expectTypeOf(result).toEqualTypeOf<[]>();
  });

  test("regular array", () => {
    const result = pipe([] as number[], take(2));

    expectTypeOf(result).toEqualTypeOf<number[]>();
  });

  test("regular array with union type", () => {
    const result = pipe([] as (number | string)[], take(2));

    expectTypeOf(result).toEqualTypeOf<(number | string)[]>();
  });

  test("prefix array", () => {
    const result = pipe([1] as [number, ...boolean[]], take(2));

    expectTypeOf(result).toEqualTypeOf<[number, ...boolean[]]>();
  });

  test("suffix array", () => {
    const result = pipe([1] as [...boolean[], number], take(2));

    expectTypeOf(result).toEqualTypeOf<boolean[] | [...boolean[], number]>();
  });

  test("array with suffix and prefix", () => {
    const result = pipe([1, "a"] as [number, ...boolean[], string], take(2));

    expectTypeOf(result).toEqualTypeOf<
      [number, ...boolean[]] | [number, ...boolean[], string]
    >();
  });

  test("tuple", () => {
    const result = pipe([1, "a", true] as const, take(2));

    expectTypeOf(result).toEqualTypeOf<[1, "a"]>();
  });

  test("union of arrays", () => {
    const result = pipe([] as boolean[] | string[], take(2));

    expectTypeOf(result).toEqualTypeOf<boolean[] | string[]>();
  });
});

test("inline array of differently-shaped objects", () => {
  expectTypeOf(take([{ a: 1 }, { a: 2, b: "x" }], 1)).toEqualTypeOf<
    [{ a: number }]
  >();
});

describe("count", () => {
  test("beyond the tuple's length", () => {
    expectTypeOf(take([1, 2] as const, 5)).toEqualTypeOf<[1, 2]>();
  });

  test("negative", () => {
    expectTypeOf(take([1, 2] as const, -1)).toEqualTypeOf<[]>();
  });

  test("not a literal", () => {
    expectTypeOf(take([1, 2] as const, 1 as number)).toEqualTypeOf<
      [] | [1] | [1, 2]
    >();
  });

  test("not an integer", () => {
    expectTypeOf(take([1, 2] as const, 1.5)).toEqualTypeOf<[] | [1] | [1, 2]>();
  });

  test("within the required items", () => {
    expectTypeOf(take($typed<[number, ...string[]]>(), 1)).toEqualTypeOf<
      [number]
    >();
  });

  test("reaching the optional items", () => {
    expectTypeOf(take($typed<[number, string?]>(), 2)).toEqualTypeOf<
      [number] | [number, string]
    >();
  });

  test("union", () => {
    expectTypeOf(take([1, 2, 3] as const, $typed<1 | 2>())).toEqualTypeOf<
      [1] | [1, 2]
    >();
  });
});

test("array literals are inferred as tuples", () => {
  expectTypeOf(take([1, "a", true], 2)).toEqualTypeOf<[number, string]>();
});

describe("compiles inside a generic wrapper", () => {
  test("array", () => {
    // eslint-disable-next-line unicorn/consistent-function-scoping -- Intentional! while the item is still a type parameter the result has to resolve to an array of it. The call inside each wrapper is what's under test.
    const firstTwo = <T>(data: readonly T[]): T[] => take(data, 2);

    expectTypeOf(firstTwo([1, 2, 3])).toEqualTypeOf<number[]>();
  });

  test("non-empty array", () => {
    // eslint-disable-next-line unicorn/consistent-function-scoping -- Intentional! while the item is still a type parameter the result has to resolve to an array of it. The call inside each wrapper is what's under test.
    const firstTwo = <T>(data: readonly [T, ...T[]]): [T, ...T[]] =>
      take(data, 2);

    expectTypeOf(firstTwo([1, 2, 3])).toEqualTypeOf<[number, ...number[]]>();
  });

  test("after drop", () => {
    // eslint-disable-next-line unicorn/consistent-function-scoping -- Intentional! while the item is still a type parameter the result has to resolve to an array of it. The call inside each wrapper is what's under test.
    const second = <T>(data: readonly T[]): T[] => pipe(data, drop(1), take(1));

    expectTypeOf(second([1, 2, 3])).toEqualTypeOf<number[]>();
  });
});
