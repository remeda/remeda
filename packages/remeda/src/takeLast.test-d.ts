import { describe, expectTypeOf, test } from "vitest";
import { $typed } from "../test/$typed";
import { pipe } from "./pipe";
import { sortBy } from "./sortBy";
import { takeLast } from "./takeLast";

describe("data-first", () => {
  test("empty array", () => {
    const result = takeLast([] as [], 2);

    expectTypeOf(result).toEqualTypeOf<[]>();
  });

  test("regular array", () => {
    const result = takeLast([] as number[], 2);

    expectTypeOf(result).toEqualTypeOf<number[]>();
  });

  test("regular array with union type", () => {
    const result = takeLast([] as (number | string)[], 2);

    expectTypeOf(result).toEqualTypeOf<(number | string)[]>();
  });

  test("prefix array", () => {
    const result = takeLast([1] as [number, ...boolean[]], 2);

    expectTypeOf(result).toEqualTypeOf<boolean[] | [number, ...boolean[]]>();
  });

  test("suffix array", () => {
    const result = takeLast([1] as [...boolean[], number], 2);

    expectTypeOf(result).toEqualTypeOf<(boolean | number)[]>();
  });

  test("array with suffix and prefix", () => {
    const result = takeLast([1, "a"] as [number, ...boolean[], string], 2);

    expectTypeOf(result).toEqualTypeOf<
      [number, ...boolean[], string] | [...boolean[], string]
    >();
  });

  test("tuple", () => {
    const result = takeLast([1, "a", true] as const, 2);

    expectTypeOf(result).toEqualTypeOf<["a", true]>();
  });

  test("union of arrays", () => {
    const result = takeLast([] as boolean[] | string[], 2);

    expectTypeOf(result).toEqualTypeOf<boolean[] | string[]>();
  });

  test("as the data of a function with a callback", () => {
    sortBy(takeLast([] as { a: number }[], 2), (item) => {
      expectTypeOf(item).toEqualTypeOf<{ a: number }>();

      return item.a;
    });
  });
});

describe("data-last", () => {
  test("empty array", () => {
    const result = pipe([] as [], takeLast(2));

    expectTypeOf(result).toEqualTypeOf<[]>();
  });

  test("regular array", () => {
    const result = pipe([] as number[], takeLast(2));

    expectTypeOf(result).toEqualTypeOf<number[]>();
  });

  test("regular array with union type", () => {
    const result = pipe([] as (number | string)[], takeLast(2));

    expectTypeOf(result).toEqualTypeOf<(number | string)[]>();
  });

  test("prefix array", () => {
    const result = pipe([1] as [number, ...boolean[]], takeLast(2));

    expectTypeOf(result).toEqualTypeOf<boolean[] | [number, ...boolean[]]>();
  });

  test("suffix array", () => {
    const result = pipe([1] as [...boolean[], number], takeLast(2));

    expectTypeOf(result).toEqualTypeOf<(boolean | number)[]>();
  });

  test("array with suffix and prefix", () => {
    const result = pipe(
      [1, "a"] as [number, ...boolean[], string],
      takeLast(2),
    );

    expectTypeOf(result).toEqualTypeOf<
      [number, ...boolean[], string] | [...boolean[], string]
    >();
  });

  test("tuple", () => {
    const result = pipe([1, "a", true] as const, takeLast(2));

    expectTypeOf(result).toEqualTypeOf<["a", true]>();
  });

  test("union of arrays", () => {
    const result = pipe([] as boolean[] | string[], takeLast(2));

    expectTypeOf(result).toEqualTypeOf<boolean[] | string[]>();
  });
});

test("inline array of differently-shaped objects", () => {
  expectTypeOf(takeLast([{ a: 1 }, { a: 2, b: "x" }], 1)).toEqualTypeOf<
    [{ a: number; b: string }]
  >();
});

describe("count", () => {
  test("beyond the tuple's length", () => {
    expectTypeOf(takeLast([1, 2] as const, 5)).toEqualTypeOf<[1, 2]>();
  });

  test("negative", () => {
    expectTypeOf(takeLast([1, 2] as const, -1)).toEqualTypeOf<[]>();
  });

  test("not a literal", () => {
    expectTypeOf(takeLast([1, 2] as const, 1 as number)).toEqualTypeOf<
      [1, 2] | [2] | []
    >();
  });

  test("not an integer", () => {
    expectTypeOf(takeLast([1, 2] as const, 1.5)).toEqualTypeOf<
      [1, 2] | [2] | []
    >();
  });

  test("negative and not an integer", () => {
    expectTypeOf(takeLast([1, 2] as const, -1.5)).toEqualTypeOf<[]>();
  });

  test("within the suffix items", () => {
    expectTypeOf(
      takeLast($typed<[...number[], string, boolean]>(), 1),
    ).toEqualTypeOf<[boolean]>();
  });

  test("reaching the optional items", () => {
    expectTypeOf(takeLast($typed<[number, string?]>(), 1)).toEqualTypeOf<
      [number] | [string]
    >();
  });

  test("union", () => {
    expectTypeOf(takeLast([1, 2, 3] as const, $typed<1 | 2>())).toEqualTypeOf<
      [3] | [2, 3]
    >();
  });
});

test("array literals are inferred as tuples", () => {
  expectTypeOf(takeLast([1, "a", true], 2)).toEqualTypeOf<[string, boolean]>();
});

// TODO [>2]: Once the minimum supported TypeScript version is 5.4 or higher, pass the results on through `shuffle` (`shuffle(takeLast(data, 2))` and `pipe(data, takeLast(2), shuffle())`). An unresolved result can be assignable to the wrapper's return type without resolving to an array of its items, and only from TypeScript 5.4 does a mapped type over it (like `shuffle`'s) check that it does.
describe("compiles inside a generic wrapper", () => {
  test("data-first", () => {
    // eslint-disable-next-line unicorn/consistent-function-scoping -- Intentional! while the container is still a type parameter the result has to resolve to an array of its items. The call inside the wrapper is what's under test.
    const lastTwo = <T extends readonly unknown[]>(data: T): T[number][] =>
      takeLast(data, 2);

    expectTypeOf(lastTwo([1, 2, 3])).toEqualTypeOf<number[]>();
  });

  test("data-last", () => {
    // eslint-disable-next-line unicorn/consistent-function-scoping -- Intentional! while the container is still a type parameter the result has to resolve to an array of its items. The call inside the wrapper is what's under test.
    const lastTwo = <T extends readonly unknown[]>(data: T): T[number][] =>
      pipe(data, takeLast(2));

    expectTypeOf(lastTwo([1, 2, 3])).toEqualTypeOf<number[]>();
  });
});
