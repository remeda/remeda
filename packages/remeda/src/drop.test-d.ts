import { describe, expectTypeOf, test } from "vitest";
import { drop } from "./drop";
import { pipe } from "./pipe";
import { sortBy } from "./sortBy";
import { take } from "./take";

describe("data-first", () => {
  test("tuple", () => {
    const result = drop([1, "a", true] as const, 2);

    expectTypeOf(result).toEqualTypeOf<[true]>();
  });

  test("union of arrays", () => {
    expectTypeOf(drop([] as boolean[] | string[], 2)).toEqualTypeOf<
      boolean[] | string[]
    >();
  });

  test("as the data of a function with a callback", () => {
    sortBy(drop([] as { a: number }[], 2), (item) => {
      expectTypeOf(item).toEqualTypeOf<{ a: number }>();

      return item.a;
    });
  });
});

describe("data-last", () => {
  test("tuple", () => {
    const result = pipe([1, "a", true] as const, drop(2));

    expectTypeOf(result).toEqualTypeOf<[true]>();
  });

  test("union of arrays", () => {
    expectTypeOf(pipe([] as boolean[] | string[], drop(2))).toEqualTypeOf<
      boolean[] | string[]
    >();
  });
});

test("array literals are inferred as tuples", () => {
  expectTypeOf(drop([1, "a", true], 1)).toEqualTypeOf<[string, boolean]>();
});

test("compiles inside a generic wrapper", () => {
  // eslint-disable-next-line unicorn/consistent-function-scoping -- Intentional! while the item is still a type parameter the result has to resolve to an array of it. The call inside the wrapper is what's under test, we pass its result on because an unresolved result can still be assignable to the wrapper's return type.
  const firstAfterDroppingNone = <T>(data: readonly T[]): T[] =>
    pipe(data, drop(0), take(1));

  expectTypeOf(firstAfterDroppingNone([1, 2, 3])).toEqualTypeOf<number[]>();
});

test("data-last with a type parameter as `n`", () => {
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- Intentional! while `n` is still a type parameter the step has to stay a function of the data.
  const allButFirstN = <T, N extends number>(
    data: readonly T[],
    n: N,
    // eslint-disable-next-line unicorn/consistent-function-scoping -- Intentional! the call inside the wrapper is what's under test.
  ): readonly T[] => pipe(data, drop(n));

  expectTypeOf(allButFirstN([1, 2, 3], 2)).toEqualTypeOf<readonly number[]>();
});
