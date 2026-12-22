import { describe, expectTypeOf, test } from "vitest";
import { $typed } from "../test/$typed";
import { constant } from "./constant";
import { dropWhile } from "./dropWhile";
import { pipe } from "./pipe";

describe("data-first", () => {
  test("empty array", () => {
    expectTypeOf(dropWhile($typed<[]>(), constant(true))).toEqualTypeOf<[]>();
  });

  test("regular array", () => {
    expectTypeOf(dropWhile($typed<number[]>(), constant(true))).toEqualTypeOf<
      number[]
    >();
  });

  test("regular array with union type", () => {
    expectTypeOf(
      dropWhile($typed<(number | string)[]>(), constant(true)),
    ).toEqualTypeOf<(number | string)[]>();
  });

  test("prefix array", () => {
    expectTypeOf(
      dropWhile($typed<[number, ...boolean[]]>(), constant(true)),
    ).toEqualTypeOf<boolean[] | [number, ...boolean[]]>();
  });

  test("suffix array", () => {
    expectTypeOf(
      dropWhile($typed<[...boolean[], number]>(), constant(true)),
    ).toEqualTypeOf<[] | [...boolean[], number]>();
  });

  test("array with suffix and prefix", () => {
    expectTypeOf(
      dropWhile($typed<[number, ...boolean[], string]>(), constant(true)),
    ).toEqualTypeOf<
      [] | [number, ...boolean[], string] | [...boolean[], string]
    >();
  });

  test("tuple", () => {
    expectTypeOf(
      dropWhile([1, "a", true] as const, constant(true)),
    ).toEqualTypeOf<[] | ["a", true] | [true] | [1, "a", true]>();
  });

  test("union of arrays", () => {
    expectTypeOf(
      dropWhile($typed<boolean[] | string[]>(), constant(true)),
    ).toEqualTypeOf<boolean[] | string[]>();
  });
});

describe("data-last", () => {
  test("empty array", () => {
    expectTypeOf(pipe($typed<[]>(), dropWhile(constant(true)))).toEqualTypeOf<
      []
    >();
  });

  test("regular array", () => {
    expectTypeOf(
      pipe($typed<number[]>(), dropWhile(constant(true))),
    ).toEqualTypeOf<number[]>();
  });

  test("regular array with union type", () => {
    expectTypeOf(
      pipe($typed<(number | string)[]>(), dropWhile(constant(true))),
    ).toEqualTypeOf<(number | string)[]>();
  });

  test("prefix array", () => {
    expectTypeOf(
      pipe($typed<[number, ...boolean[]]>(), dropWhile(constant(true))),
    ).toEqualTypeOf<boolean[] | [number, ...boolean[]]>();
  });

  test("suffix array", () => {
    expectTypeOf(
      pipe($typed<[...boolean[], number]>(), dropWhile(constant(true))),
    ).toEqualTypeOf<[] | [...boolean[], number]>();
  });

  test("array with suffix and prefix", () => {
    expectTypeOf(
      pipe($typed<[number, ...boolean[], string]>(), dropWhile(constant(true))),
    ).toEqualTypeOf<
      [] | [number, ...boolean[], string] | [...boolean[], string]
    >();
  });

  test("tuple", () => {
    expectTypeOf(
      pipe([1, "a", true] as const, dropWhile(constant(true))),
    ).toEqualTypeOf<[] | ["a", true] | [true] | [1, "a", true]>();
  });

  test("union of arrays", () => {
    expectTypeOf(
      pipe($typed<boolean[] | string[]>(), dropWhile(constant(true))),
    ).toEqualTypeOf<boolean[] | string[]>();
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
        $typed<number[]>(),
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
        $typed<(number | string)[]>(),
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
        $typed<[number, ...boolean[]]>(),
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
        $typed<[...boolean[], number]>(),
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
        $typed<[number, ...boolean[], string]>(),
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

    test("fixed tuple", () => {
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
        $typed<boolean[] | string[]>(),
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
  expectTypeOf(dropWhile([1, "a"], constant(true))).toEqualTypeOf<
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
    dropWhile([{ a: 1 }, { a: 2, b: "x" }], (item) => {
      expectTypeOf(item).not.toEqualTypeOf<{ a: number; b?: string }>();

      // Actual
      expectTypeOf(item).toEqualTypeOf<
        { a: number } | { a: number; b: string }
      >();

      return true;
    });
  });
});
