import { describe, expectTypeOf, test } from "vitest";
import { dropLast } from "./dropLast";
import { pipe } from "./pipe";
import { sortBy } from "./sortBy";
import { takeLast } from "./takeLast";

describe("data-first", () => {
  test("tuple", () => {
    const result = dropLast([1, "a", true] as const, 2);

    expectTypeOf(result).toEqualTypeOf<[1]>();
  });

  test("union of arrays", () => {
    const result = dropLast([] as boolean[] | string[], 2);

    expectTypeOf(result).toEqualTypeOf<boolean[] | string[]>();
  });

  test("as the data of a function with a callback", () => {
    sortBy(dropLast([] as { a: number }[], 2), (item) => {
      expectTypeOf(item).toEqualTypeOf<{ a: number }>();

      return item.a;
    });
  });
});

describe("data-last", () => {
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

  test("data-last with a type parameter as `n`", () => {
    // eslint-disable-next-line unicorn/consistent-function-scoping, @typescript-eslint/no-unnecessary-type-parameters -- Intentional! the call inside the wrapper is what's under test: while `n` is still a type parameter the step has to stay a function of the data.
    function allButLastN<T, N extends number>(
      data: readonly T[],
      n: N,
    ): readonly T[] {
      return pipe(data, dropLast(n));
    }

    expectTypeOf(allButLastN([1, 2, 3], 2)).toEqualTypeOf<readonly number[]>();
  });
});
