import { describe, expectTypeOf, test } from "vitest";
import { $typed } from "../test/$typed";
import {
  isCat,
  isLegged,
  isNamed,
  type Cat,
  type Kitten,
  type Legged,
  type Named,
} from "../test/interfaces";
import { constant } from "./constant";
import { isDefined } from "./isDefined";
import { isNot } from "./isNot";
import { isNullish } from "./isNullish";
import { isNumber } from "./isNumber";
import { isString } from "./isString";
import { partition } from "./partition";
import { pipe } from "./pipe";
import { prop } from "./prop";
import { shuffle } from "./shuffle";

test("partition with type guard", () => {
  expectTypeOf(partition([1, "a", 2, "b"], isNumber)).toEqualTypeOf<
    [[number, number], [string, string]]
  >();
});

test("narrows both sides when the predicate is wider than the item", () => {
  expectTypeOf(
    partition(["a", null] as (string | null)[], isNullish),
  ).toEqualTypeOf<[null[], string[]]>();
});

test("narrows tuples down to the matching items", () => {
  expectTypeOf(
    partition([1, "a", true] as [1, "a", true], isString),
  ).toEqualTypeOf<[["a"], [1, true]]>();
});

test("readonly tuple", () => {
  expectTypeOf(partition([1, "a", true] as const, isString)).toEqualTypeOf<
    [["a"], [1, true]]
  >();
});

test("tuple with a rest item", () => {
  expectTypeOf(
    partition($typed<[string, ...number[], boolean]>(), isString),
  ).toEqualTypeOf<[[string], [...number[], boolean]]>();
});

test("tuple with an optional item", () => {
  expectTypeOf(partition($typed<[string, number?]>(), isString)).toEqualTypeOf<
    [[string], [number?]]
  >();
});

test("union of arrays", () => {
  expectTypeOf(partition([] as string[] | number[], isString)).toEqualTypeOf<
    [string[], []] | [[], number[]]
  >();
});

test("union of arrays with a non-guard predicate", () => {
  expectTypeOf(
    partition([] as string[] | number[], constant($typed<boolean>())),
  ).toEqualTypeOf<[string[], string[]] | [number[], number[]]>();
});

test("narrows with a guard incomparable to the item", () => {
  expectTypeOf(partition([] as Cat[], isLegged)).toEqualTypeOf<
    [(Cat & Legged)[], Cat[]]
  >();
});

test("object guard sharing no keys with the item", () => {
  expectTypeOf(partition([] as Cat[], isNamed)).toEqualTypeOf<
    [(Cat & Named)[], Cat[]]
  >();
});

test("object guard sharing no keys with a tuple item", () => {
  expectTypeOf(partition($typed<[Cat]>(), isNamed)).toEqualTypeOf<
    [[] | [Cat & Named], [] | [Cat]]
  >();
});

test("guard for a supertype of the item can't reject", () => {
  expectTypeOf(partition([] as Kitten[], isCat)).toEqualTypeOf<
    [Kitten[], []]
  >();
});

test("narrows with a generic guard", () => {
  expectTypeOf(
    partition([1, undefined] as (number | undefined)[], isDefined),
  ).toEqualTypeOf<[number[], undefined[]]>();
});

test("narrows with a negated guard", () => {
  expectTypeOf(
    partition([1, "a"] as (number | string)[], isNot(isString)),
  ).toEqualTypeOf<[number[], string[]]>();
});

test("predicate is typed correctly", () => {
  partition([] as (number | string)[], (value, index, data) => {
    expectTypeOf(value).toEqualTypeOf<number | string>();
    expectTypeOf(index).toEqualTypeOf<number>();
    expectTypeOf(data).toEqualTypeOf<(number | string)[]>();

    return true;
  });
});

test("predicate disjoint from the item", () => {
  expectTypeOf(partition([] as string[], isNullish)).toEqualTypeOf<
    [[], string[]]
  >();
});

test("`unknown` data", () => {
  expectTypeOf(partition([] as unknown[], isString)).toEqualTypeOf<
    [string[], unknown[]]
  >();
});

test("predicate with a mismatched param is an error", () => {
  // @ts-expect-error [ts2769] -- The predicate must accept the item type.
  partition([] as number[], (x: string) => x.length > 0);
});

test("non-guard predicate keeps both sides unnarrowed", () => {
  expectTypeOf(partition([1, "a"], constant($typed<boolean>()))).toEqualTypeOf<
    [(number | string)[], (number | string)[]]
  >();
});

test("always-true predicate", () => {
  expectTypeOf(partition([1, "a"], constant(true))).toEqualTypeOf<
    [[number, string], []]
  >();
});

test("always-false predicate", () => {
  expectTypeOf(partition([1, "a"], constant(false))).toEqualTypeOf<
    [[], [number, string]]
  >();
});

test("all-optional tuple with a trivial rejector", () => {
  expectTypeOf(
    partition([] as readonly [string?, number?], constant(false)),
  ).toEqualTypeOf<[[], [string?, number?]]>();
});

test("readonly array with a non-guard predicate", () => {
  expectTypeOf(
    partition([] as readonly number[], constant($typed<boolean>())),
  ).toEqualTypeOf<[number[], number[]]>();
});

test("compiles inside a generic wrapper", () => {
  const shuffledMatches = <T>(
    data: readonly T[],
    predicate: (item: T) => boolean,
    // eslint-disable-next-line unicorn/consistent-function-scoping -- Intentional! while the items are still a type parameter the result has to resolve to arrays of them. The call inside the wrapper is what's under test, we pass its result on because an unresolved result can still be assignable to the wrapper's return type.
  ): T[] => shuffle(partition(data, predicate)[0]);

  expectTypeOf(shuffledMatches([1, 2, 3], (item) => item > 1)).toEqualTypeOf<
    number[]
  >();
});

describe("data-last", () => {
  test("inline callback inside a generic wrapper", () => {
    const activeItems = <T extends { active: boolean }>(
      data: readonly T[],
      // eslint-disable-next-line unicorn/consistent-function-scoping -- Intentional! we can only test generic inference via a function.
    ): T[] =>
      pipe(
        data,
        partition(({ active }) => active),
      )[0];

    expectTypeOf(activeItems([{ active: true }])).toEqualTypeOf<
      { active: true }[]
    >();
  });

  test("`prop` callback inside a generic wrapper", () => {
    const activeItems = <T extends { active: boolean }>(
      data: readonly T[],
      // eslint-disable-next-line unicorn/consistent-function-scoping -- Intentional! we can only test generic inference via a function.
    ): T[] => pipe(data, partition(prop("active")))[0];

    expectTypeOf(activeItems([{ active: true }])).toEqualTypeOf<
      { active: true }[]
    >();
  });

  test("inline callback inside a generic wrapper of the container", () => {
    // eslint-disable-next-line @typescript-eslint/explicit-function-return-type, unicorn/consistent-function-scoping -- only how `T` reaches `partition` matters here, not how the wrapper is written.
    const byActive = <T extends readonly { active: boolean }[]>(data: T) =>
      pipe(
        data,
        partition(({ active }) => active),
      );

    expectTypeOf(byActive([{ active: true }])).branded.toEqualTypeOf<
      [{ active: true }[], { active: true }[]]
    >();
  });

  test("non-guard predicate", () => {
    expectTypeOf(
      pipe([1, "a"], partition(constant($typed<boolean>()))),
    ).toEqualTypeOf<[(string | number)[], (string | number)[]]>();
  });

  test("always-true predicate", () => {
    expectTypeOf(pipe([1, "a"], partition(constant(true)))).toEqualTypeOf<
      [(string | number)[], []]
    >();
  });

  test("always-false predicate", () => {
    expectTypeOf(pipe([1, "a"], partition(constant(false)))).toEqualTypeOf<
      [[], (string | number)[]]
    >();
  });

  test("partition with type guard", () => {
    expectTypeOf(pipe([1, "a", 2, "b"], partition(isNumber))).toEqualTypeOf<
      [number[], string[]]
    >();
  });

  test("narrows both sides when the predicate is wider than the item", () => {
    expectTypeOf(
      pipe(["a", null] as (string | null)[], partition(isNullish)),
    ).toEqualTypeOf<[null[], string[]]>();
  });

  test("predicate disjoint from the item", () => {
    expectTypeOf(pipe([] as string[], partition(isNullish))).toEqualTypeOf<
      [[], string[]]
    >();
  });

  test("guard for a supertype of the item can't reject", () => {
    expectTypeOf(pipe([] as Kitten[], partition(isCat))).toEqualTypeOf<
      [Kitten[], []]
    >();
  });

  test("generic guard", () => {
    expectTypeOf(
      pipe([1, undefined] as (number | undefined)[], partition(isDefined)),
    ).toEqualTypeOf<[number[], undefined[]]>();
  });

  test("negated guard", () => {
    expectTypeOf(
      pipe([1, "a"] as (number | string)[], partition(isNot(isString))),
    ).toEqualTypeOf<[number[], string[]]>();
  });

  test("narrows tuples down to the matching items", () => {
    expectTypeOf(
      pipe([1, "a", true] as const, partition(isString)),
    ).toEqualTypeOf<[["a"], [1, true]]>();
  });

  test("narrows with a guard incomparable to the item", () => {
    expectTypeOf(pipe([] as Cat[], partition(isLegged))).toEqualTypeOf<
      [(Cat & Legged)[], Cat[]]
    >();
  });

  test("object guard sharing no keys with the item", () => {
    expectTypeOf(pipe([] as Cat[], partition(isNamed))).toEqualTypeOf<
      [(Cat & Named)[], Cat[]]
    >();
  });

  test("predicate is typed correctly", () => {
    pipe(
      [] as (number | string)[],
      partition((value, index, data) => {
        expectTypeOf(value).toEqualTypeOf<number | string>();
        expectTypeOf(index).toEqualTypeOf<number>();
        expectTypeOf(data).toEqualTypeOf<(number | string)[]>();

        return true;
      }),
    );
  });
});

test("callback items of a tuple with optional items", () => {
  partition($typed<[1?, 2?]>(), (item) => {
    expectTypeOf(item).toEqualTypeOf<1 | 2>();

    return true;
  });
});

test("callback items of a tuple with optional and rest items", () => {
  partition($typed<[1?, ...2[]]>(), (item) => {
    expectTypeOf(item).toEqualTypeOf<1 | 2>();

    return true;
  });
});

test("guard typed on the items of a tuple with optional and rest items", () => {
  expectTypeOf(
    partition($typed<[1?, ...2[]]>(), (item): item is 1 => item === 1),
  ).toEqualTypeOf<[[1?], 2[]]>();
});
