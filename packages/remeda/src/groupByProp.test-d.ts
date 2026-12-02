/* eslint-disable @typescript-eslint/consistent-indexed-object-style --
 * The autofixer for this rule is breaking our tests!
 */

import type { EmptyObject } from "type-fest";
import { describe, expectTypeOf, test } from "vitest";
import { groupByProp } from "./groupByProp";

declare const SYMBOL: unique symbol;

describe("grouping prop types", () => {
  test("primitive strings", () => {
    expectTypeOf(groupByProp([] as { a: string }[], "a")).branded.toEqualTypeOf<
      Record<string, [{ a: string }, ...{ a: string }[]]>
    >();
  });

  test("literal strings", () => {
    expectTypeOf(
      groupByProp(
        [
          { a: "cat", b: 123 },
          { a: "dog", b: 456 },
          { a: "dog", b: 789 },
          { a: "cat", b: 101 },
        ] as const,
        "a",
      ),
    ).toEqualTypeOf<{
      cat: [
        { readonly a: "cat"; readonly b: 123 },
        { readonly a: "cat"; readonly b: 101 },
      ];
      dog: [
        { readonly a: "dog"; readonly b: 456 },
        { readonly a: "dog"; readonly b: 789 },
      ];
    }>();
  });

  test("literal numbers", () => {
    expectTypeOf(
      groupByProp(
        [
          { a: "cat", b: 123 },
          { a: "dog", b: 456 },
        ] as const,
        "b",
      ),
    ).toEqualTypeOf<{
      123: [{ readonly a: "cat"; readonly b: 123 }];
      456: [{ readonly a: "dog"; readonly b: 456 }];
    }>();
  });

  test("symbol", () => {
    expectTypeOf(
      groupByProp(
        [
          { [SYMBOL]: "cat", b: 123 },
          { [SYMBOL]: "dog", b: 456 },
        ] as const,
        SYMBOL,
      ),
    ).toEqualTypeOf<{
      cat: [{ readonly [SYMBOL]: "cat"; readonly b: 123 }];
      dog: [{ readonly [SYMBOL]: "dog"; readonly b: 456 }];
    }>();
  });
});

test("values which might not exist in the input are optional in the output", () => {
  expectTypeOf(
    groupByProp(
      [{ a: "cat" }] as [{ a: "cat" }, { a: "mouse" }?, ...{ a: "dog" }[]],
      "a",
    ),
  ).branded.toEqualTypeOf<{
    cat: [{ a: "cat" }];
    dog?: [{ a: "dog" }, ...{ a: "dog" }[]];
    mouse?: [{ a: "mouse" }];
  }>();
});

describe("enforces strong typing on the grouping prop", () => {
  test("typo in prop name", () => {
    groupByProp(
      [{ a: "hello" }] as const,
      // @ts-expect-error [ts2345] -- "typo" isn't a valid prop name
      "typo",
    );
  });

  test("prop is not groupable", () => {
    groupByProp(
      [{ a: new Date() }] as const,
      // @ts-expect-error [ts2345] -- "a" can't be used to group the array
      "a",
    );
  });

  test("prop is only groupable for some of the elements", () => {
    groupByProp(
      [{ a: "hello" }, { a: new Date() }] as const,
      // @ts-expect-error [ts2345] -- "a" cannot be used to group the array
      // because it can sometimes be a Date
      "a",
    );
  });

  test("allows grouping on a prop that isn't in all elements", () => {
    groupByProp([{ a: "hello" }, { b: 123 }] as const, "a");
  });

  test("allows grouping on possibly undefined props", () => {
    groupByProp([] as { a: string | undefined }[], "a");
  });

  test("index signature props are not groupable when their values aren't", () => {
    groupByProp(
      [] as { [key: string]: Date | string; a: "cat" }[],
      // @ts-expect-error [ts2345] -- The index signature's values can be dates
      "b",
    );
  });
});

test("group by prop that doesn't exist on all items", () => {
  expectTypeOf(
    groupByProp([{ a: "cat" }, { b: "dog" }] as const, "a"),
  ).toEqualTypeOf<{
    cat:
      | [{ readonly a: "cat" }]
      | [{ readonly a: "cat" }, { readonly b: "dog" } & { a: "cat" }];
  }>();
});

describe("union of array types", () => {
  test("when they share the grouping prop", () => {
    expectTypeOf(
      groupByProp(
        [] as { a: "cat"; cat: number }[] | { a: "dog"; dog: boolean }[],
        "a",
      ),
    ).branded.toEqualTypeOf<
      | {
          cat?: [{ a: "cat"; cat: number }, ...{ a: "cat"; cat: number }[]];
        }
      | {
          dog?: [{ a: "dog"; dog: boolean }, ...{ a: "dog"; dog: boolean }[]];
        }
    >();
  });

  test("when they don't share the grouping prop", () => {
    expectTypeOf(
      groupByProp([] as { a: string }[] | { b: number }[], "a"),
    ).branded.toEqualTypeOf<
      EmptyObject | Record<string, [{ a: string }, ...{ a: string }[]]>
    >();
  });

  test("empty tuple", () => {
    expectTypeOf(groupByProp([] as [{ a: string }] | [], "a")).toEqualTypeOf<
      EmptyObject | { [x: string]: [{ a: string }] }
    >();
  });
});

test("all values are undefined", () => {
  expectTypeOf(
    groupByProp([] as { a: undefined }[], "a"),
  ).toEqualTypeOf<EmptyObject>();
});

test("tuple, grouping on a prop with literal union values", () => {
  expectTypeOf(
    groupByProp(
      [
        { a: "cat", b: 1 },
        { a: "cat", c: 2 },
      ] as [{ a: "cat" | "dog"; b: 1 }, { a: "cat"; c: 2 }],
      "a",
    ),
  ).toEqualTypeOf<{
    cat:
      | [{ a: "cat"; c: 2 }]
      | [{ a: "cat" | "dog"; b: 1 } & Record<"a", "cat">, { a: "cat"; c: 2 }];
    dog?: [{ a: "cat" | "dog"; b: 1 } & Record<"a", "dog">];
  }>();
});

// @see https://github.com/remeda/remeda/issues/1231
test("grouping on a prop with literal union values (issue #1231)", () => {
  expectTypeOf(
    groupByProp([] as { a: "cat" | "dog"; b: string }[], "a" as const),
  ).branded.toEqualTypeOf<{
    cat?: [{ a: "cat"; b: string }, ...{ a: "cat"; b: string }[]];
    dog?: [{ a: "dog"; b: string }, ...{ a: "dog"; b: string }[]];
  }>();
});
