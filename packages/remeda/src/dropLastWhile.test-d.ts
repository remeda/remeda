import { describe, expectTypeOf, test } from "vitest";
import { $typed } from "../test/$typed";
import { constant } from "./constant";
import { dropLastWhile } from "./dropLastWhile";
import { pipe } from "./pipe";

describe("data-first", () => {
  test("empty array", () => {
    const result = dropLastWhile($typed<[]>(), constant(true));

    expectTypeOf(result).toEqualTypeOf<[]>();
  });

  test("regular array", () => {
    const result = dropLastWhile([] as number[], constant(true));

    expectTypeOf(result).toEqualTypeOf<number[]>();
  });

  test("regular array with union type", () => {
    const result = dropLastWhile([] as (number | string)[], constant(true));

    expectTypeOf(result).toEqualTypeOf<(number | string)[]>();
  });

  test("prefix array", () => {
    const result = dropLastWhile([1] as [number, ...boolean[]], constant(true));

    expectTypeOf(result).toEqualTypeOf<[] | [number, ...boolean[]]>();
  });

  test("suffix array", () => {
    const result = dropLastWhile([1] as [...boolean[], number], constant(true));

    expectTypeOf(result).toEqualTypeOf<boolean[] | [...boolean[], number]>();
  });

  test("array with suffix and prefix", () => {
    const result = dropLastWhile(
      [1, "a"] as [number, ...boolean[], string],
      constant(true),
    );

    expectTypeOf(result).toEqualTypeOf<
      [] | [number, ...boolean[]] | [number, ...boolean[], string]
    >();
  });

  test("tuple", () => {
    const result = dropLastWhile([1, "a", true] as const, constant(true));

    expectTypeOf(result).toEqualTypeOf<[1?, "a"?, true?]>();
  });

  test("union of arrays", () => {
    const result = dropLastWhile([] as boolean[] | string[], constant(true));

    expectTypeOf(result).toEqualTypeOf<boolean[] | string[]>();
  });
});

describe("data-last", () => {
  test("empty array", () => {
    const result = pipe($typed<[]>(), dropLastWhile(constant(true)));

    expectTypeOf(result).toEqualTypeOf<[]>();
  });

  test("regular array", () => {
    const result = pipe([] as number[], dropLastWhile(constant(true)));

    expectTypeOf(result).toEqualTypeOf<number[]>();
  });

  test("regular array with union type", () => {
    const result = pipe(
      [] as (number | string)[],
      dropLastWhile(constant(true)),
    );

    expectTypeOf(result).toEqualTypeOf<(number | string)[]>();
  });

  test("prefix array", () => {
    const result = pipe(
      [1] as [number, ...boolean[]],
      dropLastWhile(constant(true)),
    );

    expectTypeOf(result).toEqualTypeOf<[] | [number, ...boolean[]]>();
  });

  test("suffix array", () => {
    const result = pipe(
      [1] as [...boolean[], number],
      dropLastWhile(constant(true)),
    );

    expectTypeOf(result).toEqualTypeOf<boolean[] | [...boolean[], number]>();
  });

  test("array with suffix and prefix", () => {
    const result = pipe(
      [1, "a"] as [number, ...boolean[], string],
      dropLastWhile(constant(true)),
    );

    expectTypeOf(result).toEqualTypeOf<
      [] | [number, ...boolean[]] | [number, ...boolean[], string]
    >();
  });

  test("tuple", () => {
    const result = pipe([1, "a", true] as const, dropLastWhile(constant(true)));

    expectTypeOf(result).toEqualTypeOf<[1?, "a"?, true?]>();
  });

  test("union of arrays", () => {
    const result = pipe(
      [] as boolean[] | string[],
      dropLastWhile(constant(true)),
    );

    expectTypeOf(result).toEqualTypeOf<boolean[] | string[]>();
  });

  describe("predicate is typed correctly", () => {
    test("empty array", () => {
      pipe(
        $typed<[]>(),
        dropLastWhile((item, index, array) => {
          expectTypeOf(item).toEqualTypeOf<never>();
          expectTypeOf(index).toEqualTypeOf<number>();
          expectTypeOf(array).toEqualTypeOf<[]>();

          return true;
        }),
      );
    });

    test("regular array", () => {
      pipe(
        [] as number[],
        dropLastWhile((item, index, array) => {
          expectTypeOf(item).toEqualTypeOf<number>();
          expectTypeOf(index).toEqualTypeOf<number>();
          expectTypeOf(array).toEqualTypeOf<number[]>();

          return true;
        }),
      );
    });

    test("regular array with union type", () => {
      pipe(
        [] as (number | string)[],
        dropLastWhile((item, index, array) => {
          expectTypeOf(item).toEqualTypeOf<number | string>();
          expectTypeOf(index).toEqualTypeOf<number>();
          expectTypeOf(array).toEqualTypeOf<(number | string)[]>();

          return true;
        }),
      );
    });

    test("prefix array", () => {
      pipe(
        [1] as [number, ...boolean[]],
        dropLastWhile((item, index, array) => {
          expectTypeOf(item).toEqualTypeOf<boolean | number>();
          expectTypeOf(index).toEqualTypeOf<number>();
          expectTypeOf(array).toEqualTypeOf<[number, ...boolean[]]>();

          return true;
        }),
      );
    });

    test("suffix array", () => {
      pipe(
        [1] as [...boolean[], number],
        dropLastWhile((item, index, array) => {
          expectTypeOf(item).toEqualTypeOf<boolean | number>();
          expectTypeOf(index).toEqualTypeOf<number>();
          expectTypeOf(array).toEqualTypeOf<[...boolean[], number]>();

          return true;
        }),
      );
    });

    test("array with suffix and prefix", () => {
      pipe(
        [1, "a"] as [number, ...boolean[], string],
        dropLastWhile((item, index, array) => {
          expectTypeOf(item).toEqualTypeOf<boolean | number | string>();
          expectTypeOf(index).toEqualTypeOf<number>();
          expectTypeOf(array).toEqualTypeOf<[number, ...boolean[], string]>();

          return true;
        }),
      );
    });

    test("tuple", () => {
      pipe(
        [1, "a", true] as const,
        dropLastWhile((item, index, array) => {
          expectTypeOf(item).toEqualTypeOf<"a" | 1 | true>();
          expectTypeOf(index).toEqualTypeOf<number>();
          expectTypeOf(array).toEqualTypeOf<readonly [1, "a", true]>();

          return true;
        }),
      );
    });

    test("union of arrays", () => {
      pipe(
        [] as boolean[] | string[],
        dropLastWhile((item, index, array) => {
          expectTypeOf(item).toEqualTypeOf<boolean | string>();
          expectTypeOf(index).toEqualTypeOf<number>();
          expectTypeOf(array).toEqualTypeOf<boolean[] | string[]>();

          return true;
        }),
      );
    });
  });
});

test("array literals are inferred as tuples", () => {
  expectTypeOf(
    dropLastWhile([1, "a"], constant($typed<boolean>())),
  ).toEqualTypeOf<[number?, string?]>();
});

test("compiles inside a generic wrapper", () => {
  const trimEnd = <T>(
    data: readonly [T, ...T[]],
    predicate: (item: T) => boolean,
    // eslint-disable-next-line unicorn/consistent-function-scoping -- Intentional! while the item is still a type parameter the result has to resolve to an array of it. The call inside the wrapper is what's under test.
  ): T[] => dropLastWhile(data, predicate);

  expectTypeOf(trimEnd([1, 2, 3], (item) => item > 2)).toEqualTypeOf<
    number[]
  >();
});

test("callback items of a tuple with optional items", () => {
  dropLastWhile($typed<[1?, 2?]>(), (item) => {
    expectTypeOf(item).toEqualTypeOf<1 | 2>();

    return true;
  });
});

describe("known issues!", () => {
  test("the callback can't read a property only some inline objects have", () => {
    // An inline array is inferred as a tuple, which skips the normalization
    // TypeScript applies to array literals, so the items keep the shapes they
    // were written with. Declaring the array first, or calling the function
    // in a `pipe`, normalizes it.
    // @ts-expect-error [ts2339] -- The call is valid, `b` is `undefined` on the items that don't have it.
    dropLastWhile([{ a: 1 }, { a: 2, b: "x" }], ({ b }) => b === undefined);
  });
});
