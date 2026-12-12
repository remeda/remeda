import { describe, expectTypeOf, test } from "vitest";
import { pipe } from "./pipe";
import { sortBy } from "./sortBy";
import { takeLast } from "./takeLast";

describe("data-first", () => {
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

  test("data-last with a type parameter as `n`", () => {
    // eslint-disable-next-line unicorn/consistent-function-scoping, @typescript-eslint/no-unnecessary-type-parameters -- Intentional! the call inside the wrapper is what's under test: while `n` is still a type parameter the step has to stay a function of the data.
    function lastN<T, N extends number>(
      data: readonly T[],
      n: N,
    ): readonly T[] {
      return pipe(data, takeLast(n));
    }

    expectTypeOf(lastN([1, 2, 3], 2)).toEqualTypeOf<readonly number[]>();
  });
});
