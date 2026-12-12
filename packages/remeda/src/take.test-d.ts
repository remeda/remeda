import { describe, expectTypeOf, test } from "vitest";
import { drop } from "./drop";
import { pipe } from "./pipe";
import { sortBy } from "./sortBy";
import { take } from "./take";

describe("data-first", () => {
  test("tuple", () => {
    const result = take([1, "a", true] as const, 2);

    expectTypeOf(result).toEqualTypeOf<[1, "a"]>();
  });

  test("union of arrays", () => {
    const result = take([] as boolean[] | string[], 2);

    expectTypeOf(result).toEqualTypeOf<boolean[] | string[]>();
  });

  test("as the data of a function with a callback", () => {
    sortBy(take([] as { a: number }[], 2), (item) => {
      expectTypeOf(item).toEqualTypeOf<{ a: number }>();

      return item.a;
    });
  });
});

describe("data-last", () => {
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

  test("data-last with a type parameter as `n`", () => {
    // eslint-disable-next-line unicorn/consistent-function-scoping, @typescript-eslint/no-unnecessary-type-parameters -- Intentional! the call inside the wrapper is what's under test: while `n` is still a type parameter the step has to stay a function of the data.
    function firstN<T, N extends number>(
      data: readonly T[],
      n: N,
    ): readonly T[] {
      return pipe(data, take(n));
    }

    expectTypeOf(firstN([1, 2, 3], 2)).toEqualTypeOf<readonly number[]>();
  });
});
