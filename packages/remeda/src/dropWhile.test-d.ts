import { describe, expectTypeOf, test } from "vitest";
import { $typed } from "../test/$typed";
import { constant } from "./constant";
import { dropWhile } from "./dropWhile";
import { pipe } from "./pipe";

describe("data-first", () => {
  test("empty array", () => {
    const result = dropWhile($typed<[]>(), constant(true));

    expectTypeOf(result).toEqualTypeOf<[]>();
  });

  test("regular array", () => {
    const result = dropWhile([] as number[], constant(true));

    expectTypeOf(result).toEqualTypeOf<number[]>();
  });

  test("regular array with union type", () => {
    const result = dropWhile([] as (number | string)[], constant(true));

    expectTypeOf(result).toEqualTypeOf<(number | string)[]>();
  });

  test("prefix array", () => {
    const result = dropWhile([1] as [number, ...boolean[]], constant(true));

    expectTypeOf(result).toEqualTypeOf<boolean[] | [number, ...boolean[]]>();
  });

  test("suffix array", () => {
    const result = dropWhile([1] as [...boolean[], number], constant(true));

    expectTypeOf(result).toEqualTypeOf<[] | [...boolean[], number]>();
  });

  test("array with suffix and prefix", () => {
    const result = dropWhile(
      [1, "a"] as [number, ...boolean[], string],
      constant(true),
    );

    expectTypeOf(result).toEqualTypeOf<
      [] | [number, ...boolean[], string] | [...boolean[], string]
    >();
  });

  test("tuple", () => {
    const result = dropWhile([1, "a", true] as const, constant(true));

    expectTypeOf(result).toEqualTypeOf<
      [] | ["a", true] | [true] | [1, "a", true]
    >();
  });

  test("union of arrays", () => {
    const result = dropWhile([] as boolean[] | string[], constant(true));

    expectTypeOf(result).toEqualTypeOf<boolean[] | string[]>();
  });
});

describe("data-last", () => {
  test("empty array", () => {
    const result = pipe($typed<[]>(), dropWhile(constant(true)));

    expectTypeOf(result).toEqualTypeOf<[]>();
  });

  test("regular array", () => {
    const result = pipe([] as number[], dropWhile(constant(true)));

    expectTypeOf(result).toEqualTypeOf<number[]>();
  });

  test("regular array with union type", () => {
    const result = pipe([] as (number | string)[], dropWhile(constant(true)));

    expectTypeOf(result).toEqualTypeOf<(number | string)[]>();
  });

  test("prefix array", () => {
    const result = pipe(
      [1] as [number, ...boolean[]],
      dropWhile(constant(true)),
    );

    expectTypeOf(result).toEqualTypeOf<boolean[] | [number, ...boolean[]]>();
  });

  test("suffix array", () => {
    const result = pipe(
      [1] as [...boolean[], number],
      dropWhile(constant(true)),
    );

    expectTypeOf(result).toEqualTypeOf<[] | [...boolean[], number]>();
  });

  test("array with suffix and prefix", () => {
    const result = pipe(
      [1, "a"] as [number, ...boolean[], string],
      dropWhile(constant(true)),
    );

    expectTypeOf(result).toEqualTypeOf<
      [] | [number, ...boolean[], string] | [...boolean[], string]
    >();
  });

  test("tuple", () => {
    const result = pipe([1, "a", true] as const, dropWhile(constant(true)));

    expectTypeOf(result).toEqualTypeOf<
      [] | ["a", true] | [true] | [1, "a", true]
    >();
  });

  test("union of arrays", () => {
    const result = pipe([] as boolean[] | string[], dropWhile(constant(true)));

    expectTypeOf(result).toEqualTypeOf<boolean[] | string[]>();
  });

  describe("predicate is typed correctly", () => {
    test("empty array", () => {
      pipe(
        $typed<[]>(),
        dropWhile((item, index, array) => {
          expectTypeOf(item).toEqualTypeOf<never>();
          expectTypeOf(index).toEqualTypeOf<number>();
          expectTypeOf(array).toEqualTypeOf<never>();

          return true;
        }),
      );
    });

    test("regular array", () => {
      pipe(
        [] as number[],
        dropWhile((item, index, array) => {
          expectTypeOf(item).toEqualTypeOf<number>();
          expectTypeOf(index).toEqualTypeOf<number>();
          expectTypeOf(array).toEqualTypeOf<readonly [number, ...number[]]>();

          return true;
        }),
      );
    });

    test("regular array with union type", () => {
      pipe(
        [] as (number | string)[],
        dropWhile((item, index, array) => {
          expectTypeOf(item).toEqualTypeOf<number | string>();
          expectTypeOf(index).toEqualTypeOf<number>();
          expectTypeOf(array).toEqualTypeOf<
            readonly [number | string, ...(number | string)[]]
          >();

          return true;
        }),
      );
    });

    test("prefix array", () => {
      pipe(
        [1] as [number, ...boolean[]],
        dropWhile((item, index, array) => {
          expectTypeOf(item).toEqualTypeOf<boolean | number>();
          expectTypeOf(index).toEqualTypeOf<number>();
          expectTypeOf(array).toEqualTypeOf<readonly [number, ...boolean[]]>();

          return true;
        }),
      );
    });

    test("suffix array", () => {
      pipe(
        [1] as [...boolean[], number],
        dropWhile((item, index, array) => {
          expectTypeOf(item).toEqualTypeOf<boolean | number>();
          expectTypeOf(index).toEqualTypeOf<number>();
          expectTypeOf(array).toEqualTypeOf<
            | readonly [boolean, ...boolean[]]
            | readonly [boolean, ...boolean[], number]
            | readonly [number]
          >();

          return true;
        }),
      );
    });

    test("array with suffix and prefix", () => {
      pipe(
        [1, "a"] as [number, ...boolean[], string],
        dropWhile((item, index, array) => {
          expectTypeOf(item).toEqualTypeOf<boolean | number | string>();
          expectTypeOf(index).toEqualTypeOf<number>();
          expectTypeOf(array).toEqualTypeOf<
            | readonly [number, ...boolean[]]
            | readonly [number, ...boolean[], string]
          >();

          return true;
        }),
      );
    });

    test("tuple", () => {
      pipe(
        [1, "a", true] as const,
        dropWhile((item, index, array) => {
          expectTypeOf(item).toEqualTypeOf<"a" | 1 | true>();
          expectTypeOf(index).toEqualTypeOf<number>();
          expectTypeOf(array).toEqualTypeOf<readonly [1, "a"?, true?]>();

          return true;
        }),
      );
    });

    test("union of arrays", () => {
      pipe(
        [] as boolean[] | string[],
        dropWhile((item, index, array) => {
          expectTypeOf(item).toEqualTypeOf<boolean | string>();
          expectTypeOf(index).toEqualTypeOf<number>();
          expectTypeOf(array).toEqualTypeOf<
            readonly [boolean, ...boolean[]] | readonly [string, ...string[]]
          >();

          return true;
        }),
      );
    });
  });
});

describe("callback data param", () => {
  test("complete in data-first", () => {
    dropWhile([1, 2, 3] as const, (_item, _index, data) => {
      expectTypeOf(data).toEqualTypeOf<readonly [1, 2, 3]>();

      return true;
    });
  });
});

test("array literals are inferred as tuples", () => {
  expectTypeOf(dropWhile([1, "a"], constant($typed<boolean>()))).toEqualTypeOf<
    [number, string] | [string] | []
  >();
});

test("callback items of a tuple with optional items", () => {
  dropWhile($typed<[1?, 2?]>(), (item) => {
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
    dropWhile([{ a: 1 }, { a: 2, b: "x" }], ({ b }) => b === undefined);
  });
});
