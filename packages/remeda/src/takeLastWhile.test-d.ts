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
import { takeLastWhile } from "./takeLastWhile";

describe("data-first", () => {
  test("empty array", () => {
    expectTypeOf(
      takeLastWhile($typed<[]>(), constant($typed<boolean>())),
    ).toEqualTypeOf<[]>();
  });

  test("regular array", () => {
    expectTypeOf(
      takeLastWhile([] as number[], constant($typed<boolean>())),
    ).toEqualTypeOf<number[]>();
  });

  test("regular array with union type", () => {
    expectTypeOf(
      takeLastWhile([] as (number | string)[], constant($typed<boolean>())),
    ).toEqualTypeOf<(number | string)[]>();
  });

  test("prefix array", () => {
    expectTypeOf(
      takeLastWhile([1] as [number, ...boolean[]], constant($typed<boolean>())),
    ).toEqualTypeOf<boolean[] | [number, ...boolean[]]>();
  });

  test("suffix array", () => {
    expectTypeOf(
      takeLastWhile([1] as [...boolean[], number], constant($typed<boolean>())),
    ).toEqualTypeOf<[] | [...boolean[], number]>();
  });

  test("array with suffix and prefix", () => {
    expectTypeOf(
      takeLastWhile(
        [1, "a"] as [number, ...boolean[], string],
        constant($typed<boolean>()),
      ),
    ).toEqualTypeOf<
      [] | [number, ...boolean[], string] | [...boolean[], string]
    >();
  });

  test("tuple", () => {
    expectTypeOf(
      takeLastWhile([1, "a", true] as const, constant($typed<boolean>())),
    ).toEqualTypeOf<[] | ["a", true] | [true] | [1, "a", true]>();
  });

  test("union of arrays", () => {
    expectTypeOf(
      takeLastWhile([] as boolean[] | string[], constant($typed<boolean>())),
    ).toEqualTypeOf<boolean[] | string[]>();
  });

  test("trivial acceptor", () => {
    expectTypeOf(
      takeLastWhile([1, "a"] as readonly [number, string], constant(true)),
    ).toEqualTypeOf<[number, string]>();
  });

  test("trivial rejector", () => {
    expectTypeOf(takeLastWhile([] as number[], constant(false))).toEqualTypeOf<
      []
    >();
  });

  test("assert type using predicate", () => {
    expectTypeOf(takeLastWhile(["a", 1], isNumber)).toEqualTypeOf<[number]>();
  });

  test("guard on a tuple", () => {
    expectTypeOf(
      takeLastWhile([true, "a", 1] as const, isNumber),
    ).toEqualTypeOf<[1]>();
  });

  test("guard on a union of arrays", () => {
    expectTypeOf(
      takeLastWhile([] as string[] | number[], isString),
    ).toEqualTypeOf<[] | string[]>();
  });

  test("guard on a union of tuples", () => {
    expectTypeOf(takeLastWhile([1] as [1] | ["a"], isNumber)).toEqualTypeOf<
      [] | [1]
    >();
  });

  test("guard on an empty tuple", () => {
    expectTypeOf(takeLastWhile($typed<[]>(), isString)).toEqualTypeOf<[]>();
  });

  test("guard matching every item of a tuple", () => {
    expectTypeOf(takeLastWhile([1, 2] as const, isNumber)).toEqualTypeOf<
      [1, 2]
    >();
  });

  test("guard matching every item of an array with suffix and prefix", () => {
    expectTypeOf(
      takeLastWhile([1, 2] as readonly [1, ...number[], 2], isNumber),
    ).toEqualTypeOf<[1, ...number[], 2]>();
  });

  test("predicate is typed correctly", () => {
    takeLastWhile([] as (number | string)[], (item, index, array) => {
      expectTypeOf(item).toEqualTypeOf<number | string>();
      expectTypeOf(index).toEqualTypeOf<number>();
      expectTypeOf(array).toEqualTypeOf<(number | string)[]>();

      return true;
    });
  });

  test("predicate wider than the item", () => {
    expectTypeOf(
      takeLastWhile([] as (string | null)[], isNullish),
    ).toEqualTypeOf<null[]>();
  });

  test("predicate disjoint from the item", () => {
    expectTypeOf(takeLastWhile([] as string[], isNullish)).toEqualTypeOf<[]>();
  });

  test("generic guard", () => {
    expectTypeOf(
      takeLastWhile(["a", 0] as (string | 0)[], isTruthy),
    ).toEqualTypeOf<string[]>();
  });

  test("negated guard", () => {
    expectTypeOf(
      takeLastWhile([1, "a"] as (number | string)[], isNot(isString)),
    ).toEqualTypeOf<number[]>();
  });

  test("guard incomparable to the item", () => {
    expectTypeOf(takeLastWhile([] as Cat[], isLegged)).toEqualTypeOf<
      (Cat & Legged)[]
    >();
  });

  test("object guard sharing no keys with the item", () => {
    expectTypeOf(takeLastWhile([] as Cat[], isNamed)).toEqualTypeOf<
      (Cat & Named)[]
    >();
  });

  test("`unknown` data", () => {
    expectTypeOf(takeLastWhile([] as unknown[], isString)).toEqualTypeOf<
      string[]
    >();
  });

  test("predicate with a mismatched param is an error", () => {
    // @ts-expect-error [ts2769] -- The predicate must accept the item type.
    takeLastWhile([] as number[], (x: string) => x.length > 0);
  });
});

describe("data-last", () => {
  test("inline callback inside a generic wrapper", () => {
    const trailingActive = <T extends { active: boolean }>(
      data: readonly T[],
      // eslint-disable-next-line unicorn/consistent-function-scoping -- Intentional! we can only test generic inference via a function.
    ): T[] =>
      pipe(
        data,
        takeLastWhile(({ active }) => active),
      );

    expectTypeOf(trailingActive([{ active: true }])).toEqualTypeOf<
      { active: true }[]
    >();
  });

  test("`prop` callback inside a generic wrapper", () => {
    const trailingActive = <T extends { active: boolean }>(
      data: readonly T[],
      // eslint-disable-next-line unicorn/consistent-function-scoping -- Intentional! we can only test generic inference via a function.
    ): T[] => pipe(data, takeLastWhile(prop("active")));

    expectTypeOf(trailingActive([{ active: true }])).toEqualTypeOf<
      { active: true }[]
    >();
  });

  test("inline callback inside a generic wrapper of the container", () => {
    // eslint-disable-next-line @typescript-eslint/explicit-function-return-type, unicorn/consistent-function-scoping -- only how `T` reaches `takeLastWhile` matters here, not how the wrapper is written.
    const activeSuffix = <T extends readonly { active: boolean }[]>(data: T) =>
      pipe(
        data,
        takeLastWhile(({ active }) => active),
      );

    expectTypeOf(activeSuffix([{ active: true }])).toEqualTypeOf<
      { active: true }[]
    >();
  });

  test("`prop` callback inside a generic wrapper of the container", () => {
    // eslint-disable-next-line @typescript-eslint/explicit-function-return-type, unicorn/consistent-function-scoping -- only how `T` reaches `takeLastWhile` matters here, not how the wrapper is written.
    const activeSuffix = <T extends readonly { active: boolean }[]>(data: T) =>
      pipe(data, takeLastWhile(prop("active")));

    expectTypeOf(activeSuffix([{ active: true }])).toEqualTypeOf<
      { active: true }[]
    >();
  });

  test("empty array", () => {
    expectTypeOf(
      pipe($typed<[]>(), takeLastWhile(constant($typed<boolean>()))),
    ).toEqualTypeOf<[]>();
  });

  test("regular array", () => {
    expectTypeOf(
      pipe([] as number[], takeLastWhile(constant($typed<boolean>()))),
    ).toEqualTypeOf<number[]>();
  });

  test("regular array with union type", () => {
    expectTypeOf(
      pipe(
        [] as (number | string)[],
        takeLastWhile(constant($typed<boolean>())),
      ),
    ).toEqualTypeOf<(number | string)[]>();
  });

  test("prefix array", () => {
    expectTypeOf(
      pipe(
        [1] as [number, ...boolean[]],
        takeLastWhile(constant($typed<boolean>())),
      ),
    ).toEqualTypeOf<boolean[] | [number, ...boolean[]]>();
  });

  test("suffix array", () => {
    expectTypeOf(
      pipe(
        [1] as [...boolean[], number],
        takeLastWhile(constant($typed<boolean>())),
      ),
    ).toEqualTypeOf<[] | [...boolean[], number]>();
  });

  test("array with suffix and prefix", () => {
    expectTypeOf(
      pipe(
        [1, "a"] as [number, ...boolean[], string],
        takeLastWhile(constant($typed<boolean>())),
      ),
    ).toEqualTypeOf<
      [] | [number, ...boolean[], string] | [...boolean[], string]
    >();
  });

  test("tuple", () => {
    expectTypeOf(
      pipe([1, "a", true] as const, takeLastWhile(constant($typed<boolean>()))),
    ).toEqualTypeOf<[] | ["a", true] | [true] | [1, "a", true]>();
  });

  test("union of arrays", () => {
    expectTypeOf(
      pipe(
        [] as boolean[] | string[],
        takeLastWhile(constant($typed<boolean>())),
      ),
    ).toEqualTypeOf<boolean[] | string[]>();
  });

  test("trivial acceptor", () => {
    expectTypeOf(
      pipe(
        [1, "a"] as readonly [number, string],
        takeLastWhile(constant(true)),
      ),
    ).toEqualTypeOf<[number, string]>();
  });

  test("trivial rejector", () => {
    expectTypeOf(
      pipe([] as number[], takeLastWhile(constant(false))),
    ).toEqualTypeOf<[]>();
  });

  test("assert type using predicate", () => {
    expectTypeOf(pipe([1, "a"], takeLastWhile(isNumber))).toEqualTypeOf<
      number[]
    >();
  });

  test("guard on a tuple", () => {
    expectTypeOf(
      pipe([true, "a", 1] as const, takeLastWhile(isNumber)),
    ).toEqualTypeOf<[1]>();
  });

  test("guard on a union of arrays", () => {
    expectTypeOf(
      pipe([] as string[] | number[], takeLastWhile(isString)),
    ).toEqualTypeOf<[] | string[]>();
  });

  test("guard on a union of tuples", () => {
    expectTypeOf(
      pipe([1] as [1] | ["a"], takeLastWhile(isNumber)),
    ).toEqualTypeOf<[] | [1]>();
  });

  test("guard on an empty tuple", () => {
    expectTypeOf(pipe($typed<[]>(), takeLastWhile(isString))).toEqualTypeOf<
      []
    >();
  });

  test("guard matching every item of a tuple", () => {
    expectTypeOf(pipe([1, 2] as const, takeLastWhile(isNumber))).toEqualTypeOf<
      [1, 2]
    >();
  });

  test("guard matching every item of an array with suffix and prefix", () => {
    expectTypeOf(
      pipe([1, 2] as readonly [1, ...number[], 2], takeLastWhile(isNumber)),
    ).toEqualTypeOf<[1, ...number[], 2]>();
  });

  describe("predicate is typed correctly", () => {
    test("empty array", () => {
      pipe(
        $typed<[]>(),
        takeLastWhile((item, index, array) => {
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
        takeLastWhile((item, index, array) => {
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
        takeLastWhile((item, index, array) => {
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
        takeLastWhile((item, index, array) => {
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
        takeLastWhile((item, index, array) => {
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
        takeLastWhile((item, index, array) => {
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
        takeLastWhile((item, index, array) => {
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
        takeLastWhile((item, index, array) => {
          expectTypeOf(item).toEqualTypeOf<boolean | string>();
          expectTypeOf(index).toEqualTypeOf<number>();
          expectTypeOf(array).toEqualTypeOf<boolean[] | string[]>();

          return true;
        }),
      );
    });
  });

  test("predicate wider than the item", () => {
    expectTypeOf(
      pipe([] as (string | null)[], takeLastWhile(isNullish)),
    ).toEqualTypeOf<null[]>();
  });

  test("predicate disjoint from the item", () => {
    expectTypeOf(pipe([] as string[], takeLastWhile(isNullish))).toEqualTypeOf<
      []
    >();
  });

  test("generic guard", () => {
    expectTypeOf(
      pipe(["a", 0] as (string | 0)[], takeLastWhile(isTruthy)),
    ).toEqualTypeOf<string[]>();
  });

  test("negated guard", () => {
    expectTypeOf(
      pipe([1, "a"] as (number | string)[], takeLastWhile(isNot(isString))),
    ).toEqualTypeOf<number[]>();
  });

  test("guard incomparable to the item", () => {
    expectTypeOf(pipe([] as Cat[], takeLastWhile(isLegged))).toEqualTypeOf<
      (Cat & Legged)[]
    >();
  });

  test("object guard sharing no keys with the item", () => {
    expectTypeOf(pipe([] as Cat[], takeLastWhile(isNamed))).toEqualTypeOf<
      (Cat & Named)[]
    >();
  });
});

test("array literals are inferred as tuples", () => {
  takeLastWhile([1, 2], (_value, _index, data) => {
    expectTypeOf(data).toEqualTypeOf<[number, number]>();

    return true;
  });
});

test("guard on a tuple item that might match", () => {
  expectTypeOf(
    takeLastWhile($typed<[string, number | string, number]>(), isNumber),
  ).toEqualTypeOf<[number] | [number, number]>();
});

test("guard on an optional item", () => {
  expectTypeOf(
    takeLastWhile($typed<[number | string, number?]>(), isNumber),
  ).toEqualTypeOf<[] | [number] | [number, number]>();
});

test("guard that might stop inside the rest items or go past them", () => {
  expectTypeOf(
    takeLastWhile(
      $typed<[boolean, ...(number | string)[], number | string]>(),
      isNot(isString),
    ),
  ).toEqualTypeOf<number[] | [boolean, ...number[], number]>();
});

test("guard that always goes past the rest items once it reaches them", () => {
  expectTypeOf(
    takeLastWhile($typed<[string, ...string[], number | string]>(), isString),
  ).toEqualTypeOf<[] | [string, ...string[], string]>();
});

test("guard that always matches the fixed item before the rest items", () => {
  expectTypeOf(
    takeLastWhile($typed<[number | string, string, ...string[]]>(), isString),
  ).toEqualTypeOf<[string, ...string[]] | [string, string, ...string[]]>();
});

test("callback items of a tuple with optional items", () => {
  takeLastWhile($typed<[1?, 2?]>(), (item) => {
    expectTypeOf(item).toEqualTypeOf<1 | 2>();

    return true;
  });
});

test("callback items of a tuple with optional and rest items", () => {
  takeLastWhile($typed<[1?, ...2[]]>(), (item) => {
    expectTypeOf(item).toEqualTypeOf<1 | 2>();

    return true;
  });
});

test("guard typed on the items of a tuple with optional and rest items", () => {
  expectTypeOf(
    takeLastWhile($typed<[1?, ...2[]]>(), (item): item is 1 => item === 1),
  ).toEqualTypeOf<[] | [1]>();
});
