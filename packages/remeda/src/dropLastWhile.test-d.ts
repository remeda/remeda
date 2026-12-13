import { describe, expectTypeOf, test } from "vitest";
import { $typed } from "../test/$typed";
import { constant } from "./constant";
import { dropLastWhile } from "./dropLastWhile";
import { pipe } from "./pipe";

describe("data-first", () => {
  test("empty array", () => {
    expectTypeOf(dropLastWhile($typed<[]>(), constant(true))).toEqualTypeOf<
      []
    >();
  });

  test("regular array", () => {
    expectTypeOf(
      dropLastWhile($typed<number[]>(), constant(true)),
    ).toEqualTypeOf<number[]>();
  });

  test("regular array with union type", () => {
    expectTypeOf(
      dropLastWhile($typed<(number | string)[]>(), constant(true)),
    ).toEqualTypeOf<(number | string)[]>();
  });

  test("prefix array", () => {
    expectTypeOf(
      dropLastWhile($typed<[number, ...boolean[]]>(), constant(true)),
    ).toEqualTypeOf<[] | [number, ...boolean[]]>();
  });

  test("suffix array", () => {
    expectTypeOf(
      dropLastWhile($typed<[...boolean[], number]>(), constant(true)),
    ).toEqualTypeOf<boolean[] | [...boolean[], number]>();
  });

  test("array with suffix and prefix", () => {
    expectTypeOf(
      dropLastWhile($typed<[number, ...boolean[], string]>(), constant(true)),
    ).toEqualTypeOf<
      [] | [number, ...boolean[]] | [number, ...boolean[], string]
    >();
  });

  test("tuple", () => {
    expectTypeOf(
      dropLastWhile([1, "a", true] as const, constant(true)),
    ).toEqualTypeOf<[1?, "a"?, true?]>();
  });

  test("union of arrays", () => {
    expectTypeOf(
      dropLastWhile($typed<boolean[] | string[]>(), constant(true)),
    ).toEqualTypeOf<boolean[] | string[]>();
  });
});

describe("data-last", () => {
  test("empty array", () => {
    expectTypeOf(
      pipe($typed<[]>(), dropLastWhile(constant(true))),
    ).toEqualTypeOf<[]>();
  });

  test("regular array", () => {
    expectTypeOf(
      pipe($typed<number[]>(), dropLastWhile(constant(true))),
    ).toEqualTypeOf<number[]>();
  });

  test("regular array with union type", () => {
    expectTypeOf(
      pipe($typed<(number | string)[]>(), dropLastWhile(constant(true))),
    ).toEqualTypeOf<(number | string)[]>();
  });

  test("prefix array", () => {
    expectTypeOf(
      pipe($typed<[number, ...boolean[]]>(), dropLastWhile(constant(true))),
    ).toEqualTypeOf<[] | [number, ...boolean[]]>();
  });

  test("suffix array", () => {
    expectTypeOf(
      pipe($typed<[...boolean[], number]>(), dropLastWhile(constant(true))),
    ).toEqualTypeOf<boolean[] | [...boolean[], number]>();
  });

  test("array with suffix and prefix", () => {
    expectTypeOf(
      pipe(
        $typed<[number, ...boolean[], string]>(),
        dropLastWhile(constant(true)),
      ),
    ).toEqualTypeOf<
      [] | [number, ...boolean[]] | [number, ...boolean[], string]
    >();
  });

  test("tuple", () => {
    expectTypeOf(
      pipe([1, "a", true] as const, dropLastWhile(constant(true))),
    ).toEqualTypeOf<[1?, "a"?, true?]>();
  });

  test("union of arrays", () => {
    expectTypeOf(
      pipe($typed<boolean[] | string[]>(), dropLastWhile(constant(true))),
    ).toEqualTypeOf<boolean[] | string[]>();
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
        $typed<number[]>(),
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
        $typed<(number | string)[]>(),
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
        $typed<[number, ...boolean[]]>(),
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
        $typed<[...boolean[], number]>(),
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
        $typed<[number, ...boolean[], string]>(),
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
        $typed<boolean[] | string[]>(),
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
    dropLastWhile([{ a: 1 }, { a: 2, b: "x" }], (item) => {
      expectTypeOf(item).not.toEqualTypeOf<{ a: number; b?: string }>();

      // Actual
      expectTypeOf(item).toEqualTypeOf<
        { a: number } | { a: number; b: string }
      >();

      return true;
    });
  });
});
