import type { EmptyObject } from "type-fest";
import { describe, expectTypeOf, test } from "vitest";
import { $typed } from "../test/$typed";
import type { NTuple } from "./internal/types/NTuple";
import { mergeAll } from "./mergeAll";

describe("arrays", () => {
  test("one item type", () => {
    expectTypeOf(
      mergeAll($typed<readonly { a: string; b?: number }[]>()),
    ).toEqualTypeOf<EmptyObject | { a: string; b?: number }>();
  });

  // @see https://github.com/remeda/remeda/issues/918
  test("items with partially shared fields (issue #918)", () => {
    expectTypeOf(
      mergeAll(
        $typed<
          readonly (
            | { id: string; phone: number }
            | { id: string; phone: string }
            | { id: string; name: string; optionalTitle?: string }
          )[]
        >(),
      ),
    ).toEqualTypeOf<
      | EmptyObject
      | {
          id: string;
          phone?: string | number;
          name?: string;
          optionalTitle?: string;
        }
    >();
  });

  test("shared field with different types", () => {
    expectTypeOf(
      mergeAll($typed<({ a: number } | { a: string })[]>()),
    ).toEqualTypeOf<EmptyObject | { a: string | number }>();
  });

  test("shared field that is optional in some items", () => {
    expectTypeOf(
      mergeAll($typed<({ a?: number } | { a: number })[]>()),
    ).toEqualTypeOf<EmptyObject | { a?: number }>();
  });

  test("field that can be undefined missing from some items", () => {
    expectTypeOf(
      mergeAll($typed<({ a: 1 } | { a: 1; b: string | undefined })[]>()),
    ).toEqualTypeOf<EmptyObject | { a: 1; b?: string | undefined }>();
  });

  test("readonly field missing from some items", () => {
    expectTypeOf(
      mergeAll($typed<({ a: 1 } | { a: 1; readonly b: 2 })[]>()),
    ).toEqualTypeOf<EmptyObject | { a: 1; b?: 2 }>();
  });

  test("items without known fields", () => {
    expectTypeOf(mergeAll($typed<(object | { a: 1 })[]>())).toEqualTypeOf<
      EmptyObject | { a?: 1 }
    >();
  });

  test("optional item before the rest items", () => {
    expectTypeOf(
      mergeAll($typed<[{ a: 1; b: 1 }?, ...{ a: 2 }[]]>()),
    ).toEqualTypeOf<EmptyObject | { a: 1 | 2; b?: 1 }>();
  });
});

describe("nonempty arrays", () => {
  test("required item before the rest items", () => {
    expectTypeOf(
      mergeAll($typed<[{ a: number }, ...{ a: string }[]]>()),
    ).toEqualTypeOf<{ a: string | number }>();
  });

  test("required item after the rest items", () => {
    expectTypeOf(
      mergeAll($typed<[...{ a: number }[], { a: number }]>()),
    ).toEqualTypeOf<{ a: number }>();
  });
});

describe("tuples", () => {
  test("empty tuple", () => {
    expectTypeOf(mergeAll([])).toEqualTypeOf<EmptyObject>();
  });

  test("fixed tuple", () => {
    expectTypeOf(mergeAll([{ a: 1 }, { a: "x", b: true }])).toEqualTypeOf<{
      a: string;
      b: boolean;
    }>();
  });

  test("later items override earlier ones", () => {
    expectTypeOf(
      mergeAll(
        $typed<[{ a: 1; b: 1 }, { b: 2 }, { a: 3 }, { b: 4 }, { a: 5 }]>(),
      ),
    ).toEqualTypeOf<{ a: 5; b: 4 }>();
  });

  test("mixed tuple", () => {
    expectTypeOf(mergeAll($typed<[{ a: 1 }, { b: 2 }?]>())).toEqualTypeOf<
      { a: 1 } | { a: 1; b: 2 }
    >();
  });

  test("union item", () => {
    expectTypeOf(
      mergeAll($typed<[{ a: 1 }, { a: 2 } | { b: 2 }]>()),
    ).toEqualTypeOf<{ a: 2 } | { a: 1; b: 2 }>();
  });

  test("one item that is an intersection", () => {
    expectTypeOf(mergeAll($typed<[{ a: 1 } & { b: 2 }]>())).toEqualTypeOf<{
      a: 1;
      b: 2;
    }>();
  });

  test("rest items of never", () => {
    expectTypeOf(
      mergeAll($typed<[{ a: 1 }, ...never[], { b: 2 }]>()),
    ).toEqualTypeOf<{ a: 1; b: 2 }>();
  });

  test("long tuple", () => {
    expectTypeOf(
      // TypeScript 5.8 and earlier hit their depth limit at about 70 items.
      mergeAll($typed<[...NTuple<{ a: 1 }, 30>, ...NTuple<{ b: 2 }, 30>]>()),
    ).toEqualTypeOf<{ a: 1; b: 2 }>();
  });
});

test("union of a fixed tuple and an array", () => {
  expectTypeOf(mergeAll($typed<[{ a: 1 }] | { b: 2 }[]>())).toEqualTypeOf<
    EmptyObject | { a: 1 } | { b: 2 }
  >();
});

describe("interfaces become plain object types", () => {
  interface Item {
    a: 1;
  }

  test("array", () => {
    expectTypeOf(mergeAll($typed<Item[]>())).toExtend<
      Record<string, unknown>
    >();
  });

  test("tuple with one item", () => {
    expectTypeOf(mergeAll($typed<[Item]>())).toExtend<
      Record<string, unknown>
    >();
  });
});

describe("compiles inside a generic wrapper", () => {
  test("generic item", () => {
    // eslint-disable-next-line @typescript-eslint/explicit-function-return-type, unicorn/consistent-function-scoping -- Intentional! while the item is still a type parameter the result has to be an object. The call inside the wrapper is what's under test.
    const merged = <T extends object>(data: readonly T[]) => mergeAll(data);

    expectTypeOf(merged([{ a: 1 }])).toEqualTypeOf<
      EmptyObject | { a: number }
    >();
  });

  test("generic array", () => {
    // eslint-disable-next-line @typescript-eslint/explicit-function-return-type, unicorn/consistent-function-scoping -- Intentional! while the array is still a type parameter the result has to be an object. The call inside the wrapper is what's under test.
    const merged = <T extends readonly object[]>(data: T) => mergeAll(data);

    expectTypeOf(merged([{ a: 1 }])).toEqualTypeOf<
      EmptyObject | { a: number }
    >();
  });
});

describe("known issues!", () => {
  test("optional field in a later item hides the earlier field", () => {
    // When the later item doesn't have the field the earlier value is kept, but
    // type-fest's `Merge` types the field by the later item alone.
    const result = mergeAll($typed<[{ a: 1 }, { a?: 2 }]>());

    expectTypeOf(result).not.toEqualTypeOf<{ a: 1 | 2 }>();

    // Actual
    expectTypeOf(result).toEqualTypeOf<{ a?: 2 }>();
  });

  test("required item before the rest items doesn't make its fields required", () => {
    // With rest items, all the items are merged as a union regardless of their
    // position.
    const result = mergeAll($typed<[{ a: 1 }, ...{ b: 2 }[]]>());

    expectTypeOf(result).not.toEqualTypeOf<{ a: 1; b?: 2 }>();

    // Actual
    expectTypeOf(result).toEqualTypeOf<{ a?: 1; b?: 2 }>();
  });

  test("required item after the rest items doesn't override their fields", () => {
    // With rest items, all the items are merged as a union regardless of their
    // position.
    const result = mergeAll($typed<[...{ a: number }[], { a: string }]>());

    expectTypeOf(result).not.toEqualTypeOf<{ a: string }>();

    // Actual
    expectTypeOf(result).toEqualTypeOf<{ a: string | number }>();
  });
});
