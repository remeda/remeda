import { describe, expectTypeOf, test } from "vitest";
import { $typed } from "../test/$typed";
import { dropLast } from "./dropLast";
import { pipe } from "./pipe";
import { prop } from "./prop";
import { sortBy } from "./sortBy";
import { takeLast } from "./takeLast";

describe("data-first", () => {
  test("empty array", () => {
    const result = dropLast([] as [], 2);

    expectTypeOf(result).toEqualTypeOf<[]>();
  });

  test("regular array", () => {
    const result = dropLast([] as number[], 2);

    expectTypeOf(result).toEqualTypeOf<number[]>();
  });

  test("regular array with union type", () => {
    const result = dropLast([] as (number | string)[], 2);

    expectTypeOf(result).toEqualTypeOf<(number | string)[]>();
  });

  test("prefix array", () => {
    const result = dropLast([1] as [number, ...boolean[]], 2);

    expectTypeOf(result).toEqualTypeOf<[] | [number, ...boolean[]]>();
  });

  test("suffix array", () => {
    const result = dropLast([1] as [...boolean[], number], 2);

    expectTypeOf(result).toEqualTypeOf<boolean[]>();
  });

  test("array with suffix and prefix", () => {
    const result = dropLast([1, "a"] as [number, ...boolean[], string], 2);

    expectTypeOf(result).toEqualTypeOf<[] | [number, ...boolean[]]>();
  });

  test("tuple", () => {
    const result = dropLast([1, "a", true] as const, 2);

    expectTypeOf(result).toEqualTypeOf<[1]>();
  });

  test("union of arrays", () => {
    const result = dropLast([] as boolean[] | string[], 2);

    expectTypeOf(result).toEqualTypeOf<boolean[] | string[]>();
  });

  test("as the data of a function with a callback", () => {
    expectTypeOf(
      sortBy(dropLast([] as { a: number }[], 2), prop("a")),
    ).toEqualTypeOf<{ a: number }[]>();
  });
});

describe("data-last", () => {
  test("empty array", () => {
    const result = pipe([] as [], dropLast(2));

    expectTypeOf(result).toEqualTypeOf<[]>();
  });

  test("regular array", () => {
    const result = pipe([] as number[], dropLast(2));

    expectTypeOf(result).toEqualTypeOf<number[]>();
  });

  test("regular array with union type", () => {
    const result = pipe([] as (number | string)[], dropLast(2));

    expectTypeOf(result).toEqualTypeOf<(number | string)[]>();
  });

  test("prefix array", () => {
    const result = pipe([1] as [number, ...boolean[]], dropLast(2));

    expectTypeOf(result).toEqualTypeOf<[] | [number, ...boolean[]]>();
  });

  test("suffix array", () => {
    const result = pipe([1] as [...boolean[], number], dropLast(2));

    expectTypeOf(result).toEqualTypeOf<boolean[]>();
  });

  test("array with suffix and prefix", () => {
    const result = pipe(
      [1, "a"] as [number, ...boolean[], string],
      dropLast(2),
    );

    expectTypeOf(result).toEqualTypeOf<[] | [number, ...boolean[]]>();
  });

  test("tuple", () => {
    const result = pipe([1, "a", true] as const, dropLast(2));

    expectTypeOf(result).toEqualTypeOf<[1]>();
  });

  test("union of arrays", () => {
    const result = pipe([] as boolean[] | string[], dropLast(2));

    expectTypeOf(result).toEqualTypeOf<boolean[] | string[]>();
  });
});

test("inline array of differently-shaped objects", () => {
  expectTypeOf(dropLast([{ a: 1 }, { a: 2, b: "x" }], 1)).toEqualTypeOf<
    [{ a: number }]
  >();
});

describe("count", () => {
  test("beyond the tuple's length", () => {
    expectTypeOf(dropLast([1, 2] as const, 5)).toEqualTypeOf<[]>();
  });

  test("zero", () => {
    expectTypeOf(dropLast([1, 2] as const, 0)).toEqualTypeOf<[1, 2]>();
  });

  test("negative", () => {
    expectTypeOf(dropLast([1, 2] as const, -1)).toEqualTypeOf<[1, 2]>();
  });

  test("not a literal", () => {
    expectTypeOf(dropLast([1, 2] as const, 1 as number)).toEqualTypeOf<
      [] | [1] | [1, 2]
    >();
  });

  test("negative and not an integer", () => {
    expectTypeOf(dropLast([1, 2] as const, -1.5)).toEqualTypeOf<[1, 2]>();
  });

  test("within the suffix items", () => {
    expectTypeOf(
      dropLast($typed<[...number[], string, boolean]>(), 1),
    ).toEqualTypeOf<[...number[], string]>();
  });

  test("reaching the optional items", () => {
    expectTypeOf(dropLast($typed<[number, string?]>(), 1)).toEqualTypeOf<
      [] | [number]
    >();
  });

  test("reaching the rest items", () => {
    expectTypeOf(
      dropLast($typed<[number, boolean, ...string[]]>(), 1),
    ).toEqualTypeOf<[number] | [number, boolean, ...string[]]>();
  });

  test("union", () => {
    expectTypeOf(dropLast([1, 2, 3] as const, $typed<1 | 2>())).toEqualTypeOf<
      [1, 2] | [1]
    >();
  });
});

test("array literals are inferred as tuples", () => {
  expectTypeOf(dropLast([1, "a", true], 1)).toEqualTypeOf<[number, string]>();
});

describe("compiles inside a generic wrapper", () => {
  test("non-empty array", () => {
    // eslint-disable-next-line unicorn/consistent-function-scoping -- Intentional! While the item is still a type parameter the result has to resolve to an array of it. The call inside each wrapper is what's under test.
    const allButLast = <T>(data: readonly [T, ...T[]]): T[] =>
      dropLast(data, 1);

    expectTypeOf(allButLast([1, 2, 3])).toEqualTypeOf<number[]>();
  });

  test("after takeLast", () => {
    // eslint-disable-next-line unicorn/consistent-function-scoping -- Intentional! we can only test generic inference via a function.
    const secondToLast = <T>(data: readonly T[]): T[] =>
      pipe(data, takeLast(2), dropLast(1));

    expectTypeOf(secondToLast([1, 2, 3])).toEqualTypeOf<number[]>();
  });
});
