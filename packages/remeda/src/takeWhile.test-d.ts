import { describe, expectTypeOf, test } from "vitest";
import { $typed } from "../test/$typed";
import {
  isLegged,
  isNamed,
  type Cat,
  type Legged,
  type Named,
} from "../test/interfaces";
import { constant } from "./constant";
import { isNot } from "./isNot";
import { isNullish } from "./isNullish";
import { isNumber } from "./isNumber";
import { isString } from "./isString";
import { isTruthy } from "./isTruthy";
import { pipe } from "./pipe";
import { prop } from "./prop";
import { takeWhile } from "./takeWhile";

describe("data-first", () => {
  test("empty array", () => {
    expectTypeOf(
      takeWhile($typed<[]>(), constant($typed<boolean>())),
    ).toEqualTypeOf<[]>();
  });

  test("regular array", () => {
    expectTypeOf(
      takeWhile([] as number[], constant($typed<boolean>())),
    ).toEqualTypeOf<number[]>();
  });

  test("regular array with union type", () => {
    expectTypeOf(
      takeWhile([] as (number | string)[], constant($typed<boolean>())),
    ).toEqualTypeOf<(number | string)[]>();
  });

  test("prefix array", () => {
    expectTypeOf(
      takeWhile([1] as [number, ...boolean[]], constant($typed<boolean>())),
    ).toEqualTypeOf<[] | [number, ...boolean[]]>();
  });

  test("suffix array", () => {
    expectTypeOf(
      takeWhile([1] as [...boolean[], number], constant($typed<boolean>())),
    ).toEqualTypeOf<boolean[] | [...boolean[], number]>();
  });

  test("array with suffix and prefix", () => {
    expectTypeOf(
      takeWhile(
        [1, "a"] as [number, ...boolean[], string],
        constant($typed<boolean>()),
      ),
    ).toEqualTypeOf<
      [] | [number, ...boolean[]] | [number, ...boolean[], string]
    >();
  });

  test("tuple", () => {
    expectTypeOf(
      takeWhile([1, "a", true] as const, constant($typed<boolean>())),
    ).toEqualTypeOf<[1?, "a"?, true?]>();
  });

  test("union of arrays", () => {
    expectTypeOf(
      takeWhile([] as boolean[] | string[], constant($typed<boolean>())),
    ).toEqualTypeOf<boolean[] | string[]>();
  });

  test("trivial acceptor", () => {
    expectTypeOf(
      takeWhile([1, "a"] as readonly [number, string], constant(true)),
    ).toEqualTypeOf<[number, string]>();
  });

  test("trivial rejector", () => {
    expectTypeOf(takeWhile([] as number[], constant(false))).toEqualTypeOf<
      []
    >();
  });

  test("assert type using predicate", () => {
    expectTypeOf(takeWhile([1, "a"], isNumber)).toEqualTypeOf<[number]>();
  });

  test("guard on a tuple", () => {
    expectTypeOf(takeWhile([1, "a", true] as const, isNumber)).toEqualTypeOf<
      [1]
    >();
  });

  test("guard on a union of arrays", () => {
    expectTypeOf(takeWhile([] as string[] | number[], isString)).toEqualTypeOf<
      [] | string[]
    >();
  });

  test("guard on a union of tuples", () => {
    expectTypeOf(takeWhile([1] as [1] | ["a"], isNumber)).toEqualTypeOf<
      [] | [1]
    >();
  });

  test("guard on an empty tuple", () => {
    expectTypeOf(takeWhile($typed<[]>(), isString)).toEqualTypeOf<[]>();
  });

  test("guard matching every item of a tuple", () => {
    expectTypeOf(takeWhile([1, 2] as const, isNumber)).toEqualTypeOf<[1, 2]>();
  });

  test("guard matching every item of an array with suffix and prefix", () => {
    expectTypeOf(
      takeWhile([1, 2] as readonly [1, ...number[], 2], isNumber),
    ).toEqualTypeOf<[1, ...number[], 2]>();
  });

  test("predicate is typed correctly", () => {
    takeWhile([] as (number | string)[], (item, index, array) => {
      expectTypeOf(item).toEqualTypeOf<number | string>();
      expectTypeOf(index).toEqualTypeOf<number>();
      expectTypeOf(array).toEqualTypeOf<(number | string)[]>();

      return true;
    });
  });

  test("predicate wider than the item", () => {
    expectTypeOf(takeWhile([] as (string | null)[], isNullish)).toEqualTypeOf<
      null[]
    >();
  });

  test("predicate disjoint from the item", () => {
    expectTypeOf(takeWhile([] as string[], isNullish)).toEqualTypeOf<[]>();
  });

  test("generic guard", () => {
    expectTypeOf(takeWhile(["a", 0] as (string | 0)[], isTruthy)).toEqualTypeOf<
      string[]
    >();
  });

  test("negated guard", () => {
    expectTypeOf(
      takeWhile([1, "a"] as (number | string)[], isNot(isString)),
    ).toEqualTypeOf<number[]>();
  });

  test("guard incomparable to the item", () => {
    expectTypeOf(takeWhile([] as Cat[], isLegged)).toEqualTypeOf<
      (Cat & Legged)[]
    >();
  });

  test("object guard sharing no keys with the item", () => {
    expectTypeOf(takeWhile([] as Cat[], isNamed)).toEqualTypeOf<
      (Cat & Named)[]
    >();
  });

  test("`unknown` data", () => {
    expectTypeOf(takeWhile([] as unknown[], isString)).toEqualTypeOf<
      string[]
    >();
  });

  test("predicate with a mismatched param is an error", () => {
    // @ts-expect-error [ts2769] -- The predicate must accept the item type.
    takeWhile([] as number[], (x: string) => x.length > 0);
  });
});

describe("data-last", () => {
  test("inline callback inside a generic wrapper", () => {
    const leadingActive = <T extends { active: boolean }>(
      data: readonly T[],
      // eslint-disable-next-line unicorn/consistent-function-scoping -- Intentional! we can only test generic inference via a function.
    ): T[] =>
      pipe(
        data,
        takeWhile(({ active }) => active),
      );

    expectTypeOf(leadingActive([{ active: true }])).toEqualTypeOf<
      { active: true }[]
    >();
  });

  test("`prop` callback inside a generic wrapper", () => {
    const leadingActive = <T extends { active: boolean }>(
      data: readonly T[],
      // eslint-disable-next-line unicorn/consistent-function-scoping -- Intentional! we can only test generic inference via a function.
    ): T[] => pipe(data, takeWhile(prop("active")));

    expectTypeOf(leadingActive([{ active: true }])).toEqualTypeOf<
      { active: true }[]
    >();
  });

  test("inline callback inside a generic wrapper of the container", () => {
    // eslint-disable-next-line @typescript-eslint/explicit-function-return-type, unicorn/consistent-function-scoping -- only how `T` reaches `takeWhile` matters here, not how the wrapper is written.
    const activePrefix = <T extends readonly { active: boolean }[]>(data: T) =>
      pipe(
        data,
        takeWhile(({ active }) => active),
      );

    expectTypeOf(activePrefix([{ active: true }])).toEqualTypeOf<
      { active: true }[]
    >();
  });

  test("`prop` callback inside a generic wrapper of the container", () => {
    // eslint-disable-next-line @typescript-eslint/explicit-function-return-type, unicorn/consistent-function-scoping -- only how `T` reaches `takeWhile` matters here, not how the wrapper is written.
    const activePrefix = <T extends readonly { active: boolean }[]>(data: T) =>
      pipe(data, takeWhile(prop("active")));

    expectTypeOf(activePrefix([{ active: true }])).toEqualTypeOf<
      { active: true }[]
    >();
  });

  test("empty array", () => {
    expectTypeOf(
      pipe($typed<[]>(), takeWhile(constant($typed<boolean>()))),
    ).toEqualTypeOf<[]>();
  });

  test("regular array", () => {
    expectTypeOf(
      pipe([] as number[], takeWhile(constant($typed<boolean>()))),
    ).toEqualTypeOf<number[]>();
  });

  test("regular array with union type", () => {
    expectTypeOf(
      pipe([] as (number | string)[], takeWhile(constant($typed<boolean>()))),
    ).toEqualTypeOf<(number | string)[]>();
  });

  test("prefix array", () => {
    expectTypeOf(
      pipe(
        [1] as [number, ...boolean[]],
        takeWhile(constant($typed<boolean>())),
      ),
    ).toEqualTypeOf<[] | [number, ...boolean[]]>();
  });

  test("suffix array", () => {
    expectTypeOf(
      pipe(
        [1] as [...boolean[], number],
        takeWhile(constant($typed<boolean>())),
      ),
    ).toEqualTypeOf<boolean[] | [...boolean[], number]>();
  });

  test("array with suffix and prefix", () => {
    expectTypeOf(
      pipe(
        [1, "a"] as [number, ...boolean[], string],
        takeWhile(constant($typed<boolean>())),
      ),
    ).toEqualTypeOf<
      [] | [number, ...boolean[]] | [number, ...boolean[], string]
    >();
  });

  test("tuple", () => {
    expectTypeOf(
      pipe([1, "a", true] as const, takeWhile(constant($typed<boolean>()))),
    ).toEqualTypeOf<[1?, "a"?, true?]>();
  });

  test("union of arrays", () => {
    expectTypeOf(
      pipe([] as boolean[] | string[], takeWhile(constant($typed<boolean>()))),
    ).toEqualTypeOf<boolean[] | string[]>();
  });

  test("trivial acceptor", () => {
    expectTypeOf(
      pipe([1, "a"] as readonly [number, string], takeWhile(constant(true))),
    ).toEqualTypeOf<[number, string]>();
  });

  test("trivial rejector", () => {
    expectTypeOf(
      pipe([] as number[], takeWhile(constant(false))),
    ).toEqualTypeOf<[]>();
  });

  test("assert type using predicate", () => {
    expectTypeOf(pipe([1, "a"], takeWhile(isNumber))).toEqualTypeOf<number[]>();
  });

  test("guard on a tuple", () => {
    expectTypeOf(
      pipe([1, "a", true] as const, takeWhile(isNumber)),
    ).toEqualTypeOf<[1]>();
  });

  test("guard on a union of arrays", () => {
    expectTypeOf(
      pipe([] as string[] | number[], takeWhile(isString)),
    ).toEqualTypeOf<[] | string[]>();
  });

  test("guard on a union of tuples", () => {
    expectTypeOf(pipe([1] as [1] | ["a"], takeWhile(isNumber))).toEqualTypeOf<
      [] | [1]
    >();
  });

  test("guard on an empty tuple", () => {
    expectTypeOf(pipe($typed<[]>(), takeWhile(isString))).toEqualTypeOf<[]>();
  });

  test("guard matching every item of a tuple", () => {
    expectTypeOf(pipe([1, 2] as const, takeWhile(isNumber))).toEqualTypeOf<
      [1, 2]
    >();
  });

  test("guard matching every item of an array with suffix and prefix", () => {
    expectTypeOf(
      pipe([1, 2] as readonly [1, ...number[], 2], takeWhile(isNumber)),
    ).toEqualTypeOf<[1, ...number[], 2]>();
  });

  describe("predicate is typed correctly", () => {
    test("empty array", () => {
      pipe(
        $typed<[]>(),
        takeWhile((item, index, array) => {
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
        takeWhile((item, index, array) => {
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
        takeWhile((item, index, array) => {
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
        takeWhile((item, index, array) => {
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
        takeWhile((item, index, array) => {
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
        takeWhile((item, index, array) => {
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
        takeWhile((item, index, array) => {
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
        takeWhile((item, index, array) => {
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

  test("predicate wider than the item", () => {
    expectTypeOf(
      pipe([] as (string | null)[], takeWhile(isNullish)),
    ).toEqualTypeOf<null[]>();
  });

  test("predicate disjoint from the item", () => {
    expectTypeOf(pipe([] as string[], takeWhile(isNullish))).toEqualTypeOf<
      []
    >();
  });

  test("generic guard", () => {
    expectTypeOf(
      pipe(["a", 0] as (string | 0)[], takeWhile(isTruthy)),
    ).toEqualTypeOf<string[]>();
  });

  test("negated guard", () => {
    expectTypeOf(
      pipe([1, "a"] as (number | string)[], takeWhile(isNot(isString))),
    ).toEqualTypeOf<number[]>();
  });

  test("guard incomparable to the item", () => {
    expectTypeOf(pipe([] as Cat[], takeWhile(isLegged))).toEqualTypeOf<
      (Cat & Legged)[]
    >();
  });

  test("object guard sharing no keys with the item", () => {
    expectTypeOf(pipe([] as Cat[], takeWhile(isNamed))).toEqualTypeOf<
      (Cat & Named)[]
    >();
  });
});

describe("callback data param", () => {
  test("complete in data-first", () => {
    takeWhile([1, 2, 3] as const, (_item, _index, data) => {
      expectTypeOf(data).toEqualTypeOf<readonly [1, 2, 3]>();

      return true;
    });
  });

  test("lazily reconstructed in data-last with a type predicate", () => {
    expectTypeOf(
      pipe(
        [1, 2, 3] as const,
        takeWhile((item, _index, data): item is 1 => {
          expectTypeOf(data).toEqualTypeOf<readonly [1, 2?, 3?]>();

          return item === 1;
        }),
      ),
    ).toEqualTypeOf<[1]>();
  });
});

test("compiles inside a generic wrapper", () => {
  const leading = <T>(
    data: readonly [T, ...T[]],
    predicate: (item: T) => boolean,
    // eslint-disable-next-line unicorn/consistent-function-scoping -- Intentional! while the item is still a type parameter the result has to resolve to an array of it. The call inside the wrapper is what's under test.
  ): T[] => takeWhile(data, predicate);

  expectTypeOf(leading([1, 2, 3], (item) => item < 2)).toEqualTypeOf<
    number[]
  >();
});

test("array literals are inferred as tuples", () => {
  expectTypeOf(takeWhile([1, 2], isNumber)).toEqualTypeOf<[number, number]>();
});

test("guard on a tuple item that might match", () => {
  expectTypeOf(
    takeWhile($typed<[number, number | string, string]>(), isNumber),
  ).toEqualTypeOf<[number, number?]>();
});

test("guard on an optional item", () => {
  expectTypeOf(
    takeWhile($typed<[number, (number | string)?]>(), isNumber),
  ).toEqualTypeOf<[number, number?]>();
});

test("guard that might stop inside the rest items or go past them", () => {
  expectTypeOf(
    takeWhile(
      $typed<[number | string, ...(number | string)[], boolean]>(),
      isNot(isString),
    ),
  ).toEqualTypeOf<number[] | [number, ...number[], boolean]>();
});

test("guard that always goes past the rest items once it reaches them", () => {
  expectTypeOf(
    takeWhile($typed<[number | string, ...string[], string]>(), isString),
  ).toEqualTypeOf<[] | [string, ...string[], string]>();
});

test("guard that always matches the fixed item after the rest items", () => {
  expectTypeOf(
    takeWhile($typed<[...string[], string, number | string]>(), isString),
  ).toEqualTypeOf<[...string[], string] | [...string[], string, string]>();
});

test("guard on an optional item followed by rest items", () => {
  expectTypeOf(
    takeWhile($typed<[number?, ...(number | string)[]]>(), isNumber),
  ).toEqualTypeOf<number[]>();
});

test("guard on required and optional items followed by rest items", () => {
  expectTypeOf(
    takeWhile($typed<[number, number?, ...(number | string)[]]>(), isNumber),
  ).toEqualTypeOf<[number, ...number[]]>();
});

test("guard that always matches the optional and rest items", () => {
  expectTypeOf(
    takeWhile($typed<[number | string, number?, ...number[]]>(), isNumber),
  ).toEqualTypeOf<number[]>();
});

test("callback items of a tuple with optional items", () => {
  takeWhile($typed<[1?, 2?]>(), (item) => {
    expectTypeOf(item).toEqualTypeOf<1 | 2>();

    return true;
  });
});

test("callback items of a tuple with optional and rest items", () => {
  takeWhile($typed<[1?, ...2[]]>(), (item) => {
    expectTypeOf(item).toEqualTypeOf<1 | 2>();

    return true;
  });
});

test("guard typed on the items of a tuple with optional and rest items", () => {
  expectTypeOf(
    takeWhile($typed<[1?, ...2[]]>(), (item): item is 1 => item === 1),
  ).toEqualTypeOf<[1?]>();
});
