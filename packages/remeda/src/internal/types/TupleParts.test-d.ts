import type { Tagged } from "type-fest";
import { describe, expectTypeOf, test } from "vitest";
import { $missingPropertyType } from "../../../test/$missingPropertyType";
import { $typed } from "../../../test/$typed";
import type { TupleParts } from "./TupleParts";

type TenItems = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];

type HundredItems = [
  ...TenItems,
  ...TenItems,
  ...TenItems,
  ...TenItems,
  ...TenItems,
  ...TenItems,
  ...TenItems,
  ...TenItems,
  ...TenItems,
  ...TenItems,
];

// More items than TypeScript lets a recursive type walk one at a time.
type LongTuple = [
  ...HundredItems,
  ...HundredItems,
  ...HundredItems,
  ...HundredItems,
  ...HundredItems,
  ...HundredItems,
  ...HundredItems,
  ...HundredItems,
  ...HundredItems,
  ...HundredItems,
  1,
];

type Entry = [key: string, value: number];

interface NamedEntry extends Entry {
  readonly name: string;
}

interface ReadonlyNamedEntry extends Readonly<Entry> {
  readonly name: string;
}

type OptionalEntry = [key: string, value?: number];

interface NamedOptionalEntry extends OptionalEntry {
  readonly name: string;
}

declare function tupleParts<T extends readonly unknown[]>(x: T): TupleParts<T>;

describe("arrays (shapes 5-10)", () => {
  test("arrays", () => {
    expectTypeOf(tupleParts([] as number[])).toEqualTypeOf<{
      required: [];
      optional: [];
      item: number;
      suffix: [];
    }>();

    expectTypeOf(tupleParts([] as readonly number[])).toEqualTypeOf<{
      required: [];
      optional: [];
      item: number;
      suffix: [];
    }>();
  });

  test("fixed-prefix arrays", () => {
    expectTypeOf(
      tupleParts([1, "hello", true] as [number, string, boolean, ...Date[]]),
    ).toEqualTypeOf<{
      required: [number, string, boolean];
      optional: [];
      item: Date;
      suffix: [];
    }>();

    expectTypeOf(
      tupleParts([1, "hello", true] as readonly [
        number,
        string,
        boolean,
        ...Date[],
      ]),
    ).toEqualTypeOf<{
      required: [number, string, boolean];
      optional: [];
      item: Date;
      suffix: [];
    }>();
  });

  test("optional-prefix arrays", () => {
    expectTypeOf(
      tupleParts([] as [number?, string?, boolean?, ...Date[]]),
    ).toEqualTypeOf<{
      required: [];
      optional: [number, string, boolean];
      item: Date;
      suffix: [];
    }>();

    expectTypeOf(
      tupleParts([] as readonly [number?, string?, boolean?, ...Date[]]),
    ).toEqualTypeOf<{
      required: [];
      optional: [number, string, boolean];
      item: Date;
      suffix: [];
    }>();
  });

  test("mixed-prefix arrays", () => {
    expectTypeOf(
      tupleParts([1, "a"] as [number, string, boolean?, ...Date[]]),
    ).toEqualTypeOf<{
      required: [number, string];
      optional: [boolean];
      item: Date;
      suffix: [];
    }>();

    expectTypeOf(
      tupleParts([1, "a"] as readonly [number, string, boolean?, ...Date[]]),
    ).toEqualTypeOf<{
      required: [number, string];
      optional: [boolean];
      item: Date;
      suffix: [];
    }>();
  });

  test("fixed-suffix arrays", () => {
    expectTypeOf(
      tupleParts(["a", true, new Date()] as [
        ...number[],
        string,
        boolean,
        Date,
      ]),
    ).toEqualTypeOf<{
      required: [];
      optional: [];
      item: number;
      suffix: [string, boolean, Date];
    }>();

    expectTypeOf(
      tupleParts(["a", true, new Date()] as readonly [
        ...number[],
        string,
        boolean,
        Date,
      ]),
    ).toEqualTypeOf<{
      required: [];
      optional: [];
      item: number;
      suffix: [string, boolean, Date];
    }>();
  });

  test("fixed-elements arrays", () => {
    expectTypeOf(
      tupleParts([1, "a", new Date()] as [number, string, ...boolean[], Date]),
    ).toEqualTypeOf<{
      required: [number, string];
      optional: [];
      item: boolean;
      suffix: [Date];
    }>();

    expectTypeOf(
      tupleParts([1, "a", new Date()] as readonly [
        number,
        string,
        ...boolean[],
        Date,
      ]),
    ).toEqualTypeOf<{
      required: [number, string];
      optional: [];
      item: boolean;
      suffix: [Date];
    }>();
  });

  test("undefined rest item", () => {
    expectTypeOf(tupleParts([] as (number | undefined)[])).toEqualTypeOf<{
      required: [];
      optional: [];
      item: number | undefined;
      suffix: [];
    }>();
  });

  test("rest item typed with TypeScript's internal `missing` type", () => {
    // `missing` is indistinguishable from `undefined` in the expected type.
    expectTypeOf(tupleParts($missingPropertyType())).toEqualTypeOf<{
      required: [];
      optional: [];
      item: string | undefined;
      suffix: [];
    }>();
  });

  test("undefined prefix items", () => {
    expectTypeOf(
      tupleParts([undefined] as [
        number | undefined,
        (string | undefined)?,
        ...(boolean | undefined)[],
      ]),
    ).toEqualTypeOf<{
      required: [number | undefined];
      optional: [string | undefined];
      item: boolean | undefined;
      suffix: [];
    }>();
  });

  test("undefined suffix and rest items", () => {
    expectTypeOf(
      tupleParts([undefined] as [
        ...(number | undefined)[],
        string | undefined,
      ]),
    ).toEqualTypeOf<{
      required: [];
      optional: [];
      item: number | undefined;
      suffix: [string | undefined];
    }>();
  });

  test("undefined fixed and rest elements", () => {
    expectTypeOf(
      tupleParts([undefined, undefined] as [
        number | undefined,
        ...(boolean | undefined)[],
        string | undefined,
      ]),
    ).toEqualTypeOf<{
      required: [number | undefined];
      optional: [];
      item: boolean | undefined;
      suffix: [string | undefined];
    }>();
  });
});

describe("intersections with an array and interfaces that extend one", () => {
  test("tagged array", () => {
    expectTypeOf(
      tupleParts($typed<Tagged<string[], "brand">>()),
    ).toEqualTypeOf<{
      required: [];
      optional: [];
      item: string;
      suffix: [];
    }>();
  });

  test("readonly tagged array", () => {
    expectTypeOf(
      tupleParts($typed<Tagged<readonly string[], "brand">>()),
    ).toEqualTypeOf<{
      required: [];
      optional: [];
      item: string;
      suffix: [];
    }>();
  });

  test("interface", () => {
    expectTypeOf(tupleParts($typed<RegExpMatchArray>())).toEqualTypeOf<{
      required: [];
      optional: [];
      item: string;
      suffix: [];
    }>();
  });

  test("readonly interface", () => {
    expectTypeOf(tupleParts($typed<TemplateStringsArray>())).toEqualTypeOf<{
      required: [];
      optional: [];
      item: string;
      suffix: [];
    }>();
  });
});

describe("intersections with a fixed tuple and interfaces that extend one", () => {
  test("tagged tuple", () => {
    expectTypeOf(
      tupleParts($typed<Tagged<[number, string], "brand">>()),
    ).toEqualTypeOf<{
      required: [number, string];
      optional: [];
      item: never;
      suffix: [];
    }>();
  });

  test("readonly tagged tuple", () => {
    expectTypeOf(
      tupleParts($typed<Tagged<readonly [number, string], "brand">>()),
    ).toEqualTypeOf<{
      required: [number, string];
      optional: [];
      item: never;
      suffix: [];
    }>();
  });

  test("array with a literal length", () => {
    expectTypeOf(tupleParts($typed<number[] & { length: 3 }>())).toEqualTypeOf<{
      required: [number, number, number];
      optional: [];
      item: never;
      suffix: [];
    }>();
  });

  test("tagged tuple with an optional item", () => {
    expectTypeOf(
      tupleParts($typed<Tagged<[number, string?], "brand">>()),
    ).toEqualTypeOf<{
      required: [number];
      optional: [string];
      item: never;
      suffix: [];
    }>();
  });

  test("tagged tuple with an optional item that can be undefined", () => {
    expectTypeOf(
      tupleParts($typed<Tagged<[number, (string | undefined)?], "brand">>()),
    ).toEqualTypeOf<{
      required: [number];
      optional: [string | undefined];
      item: never;
      suffix: [];
    }>();
  });

  test("array with a union of lengths", () => {
    expectTypeOf(
      tupleParts($typed<number[] & { length: 2 | 3 }>()),
    ).toEqualTypeOf<{
      required: [number, number];
      optional: [number];
      item: never;
      suffix: [];
    }>();
  });

  test("interface", () => {
    expectTypeOf(tupleParts($typed<NamedEntry>())).toEqualTypeOf<{
      required: [string, number];
      optional: [];
      item: never;
      suffix: [];
    }>();
  });

  test("readonly interface", () => {
    expectTypeOf(tupleParts($typed<ReadonlyNamedEntry>())).toEqualTypeOf<{
      required: [string, number];
      optional: [];
      item: never;
      suffix: [];
    }>();
  });

  test("interface with an optional item", () => {
    expectTypeOf(tupleParts($typed<NamedOptionalEntry>())).toEqualTypeOf<{
      required: [string];
      optional: [number];
      item: never;
      suffix: [];
    }>();
  });

  test("tagged tuple longer than the recursion limit", () => {
    expectTypeOf(
      tupleParts($typed<Tagged<LongTuple, "brand">>()),
    ).toEqualTypeOf<{
      required: LongTuple;
      optional: [];
      item: never;
      suffix: [];
    }>();
  });
});

describe("fixed tuples without optional items (shapes 1-2)", () => {
  test("empty tuples", () => {
    expectTypeOf(tupleParts($typed<[]>())).toEqualTypeOf<{
      required: [];
      optional: [];
      item: never;
      suffix: [];
    }>();

    expectTypeOf(tupleParts([] as const)).toEqualTypeOf<{
      required: [];
      optional: [];
      item: never;
      suffix: [];
    }>();
  });

  test("fixed tuples", () => {
    expectTypeOf(
      tupleParts([1, "hello", true, new Date()] as [
        number,
        string,
        boolean,
        Date,
      ]),
    ).toEqualTypeOf<{
      required: [number, string, boolean, Date];
      optional: [];
      item: never;
      suffix: [];
    }>();

    expectTypeOf(
      tupleParts([1, "hello", true, new Date()] as readonly [
        number,
        string,
        boolean,
        Date,
      ]),
    ).toEqualTypeOf<{
      required: [number, string, boolean, Date];
      optional: [];
      item: never;
      suffix: [];
    }>();
  });

  test("undefined required item", () => {
    expectTypeOf(
      tupleParts([undefined] as [number | undefined]),
    ).toEqualTypeOf<{
      required: [number | undefined];
      optional: [];
      item: never;
      suffix: [];
    }>();
  });

  test("longer than the recursion limit", () => {
    expectTypeOf(tupleParts($typed<LongTuple>())).toEqualTypeOf<{
      required: LongTuple;
      optional: [];
      item: never;
      suffix: [];
    }>();
  });

  test("readonly, longer than the recursion limit", () => {
    expectTypeOf(tupleParts($typed<Readonly<LongTuple>>())).toEqualTypeOf<{
      required: LongTuple;
      optional: [];
      item: never;
      suffix: [];
    }>();
  });
});

describe("fixed tuples with optional items (shapes 3-4)", () => {
  test("optional tuples", () => {
    expectTypeOf(
      tupleParts([] as [number?, string?, boolean?, Date?]),
    ).toEqualTypeOf<{
      required: [];
      optional: [number, string, boolean, Date];
      item: never;
      suffix: [];
    }>();

    expectTypeOf(
      tupleParts([] as readonly [number?, string?, boolean?, Date?]),
    ).toEqualTypeOf<{
      required: [];
      optional: [number, string, boolean, Date];
      item: never;
      suffix: [];
    }>();
  });

  test("mixed tuples", () => {
    expectTypeOf(
      tupleParts([1, "a"] as [number, string, boolean?, Date?]),
    ).toEqualTypeOf<{
      required: [number, string];
      optional: [boolean, Date];
      item: never;
      suffix: [];
    }>();

    expectTypeOf(
      tupleParts([1, "a"] as readonly [number, string, boolean?, Date?]),
    ).toEqualTypeOf<{
      required: [number, string];
      optional: [boolean, Date];
      item: never;
      suffix: [];
    }>();
  });

  test("undefined optional item", () => {
    expectTypeOf(tupleParts([] as [(number | undefined)?])).toEqualTypeOf<{
      required: [];
      optional: [number | undefined];
      item: never;
      suffix: [];
    }>();
  });

  test("undefined creates a different item type", () => {
    expectTypeOf(
      tupleParts(
        [] as [number?, (number | undefined)?, number?, (number | undefined)?],
      ),
    ).toEqualTypeOf<{
      required: [];
      optional: [number, number | undefined, number, number | undefined];
      item: never;
      suffix: [];
    }>();
  });

  test("undefined tuple with options", () => {
    expectTypeOf(
      tupleParts([undefined] as [number | undefined, (string | undefined)?]),
    ).toEqualTypeOf<{
      required: [number | undefined];
      optional: [string | undefined];
      item: never;
      suffix: [];
    }>();
  });

  test("optional items longer than the recursion limit", () => {
    expectTypeOf(tupleParts($typed<Partial<LongTuple>>())).toEqualTypeOf<{
      required: [];
      optional: LongTuple;
      item: never;
      suffix: [];
    }>();
  });

  test("required and optional items longer than the recursion limit", () => {
    expectTypeOf(
      tupleParts($typed<[...HundredItems, ...Partial<LongTuple>]>()),
    ).toEqualTypeOf<{
      required: HundredItems;
      optional: LongTuple;
      item: never;
      suffix: [];
    }>();
  });
});

describe("unions", () => {
  test("union of arrays", () => {
    expectTypeOf(tupleParts([] as boolean[] | number[])).toEqualTypeOf<
      | { required: []; optional: []; item: boolean; suffix: [] }
      | { required: []; optional: []; item: number; suffix: [] }
    >();
  });

  test("mixed unions", () => {
    expectTypeOf(tupleParts([] as boolean[] | [number, string])).toEqualTypeOf<
      | { required: []; optional: []; item: boolean; suffix: [] }
      | {
          required: [number, string];
          optional: [];
          item: never;
          suffix: [];
        }
    >();
  });

  test("looks like an optional tuple", () => {
    expectTypeOf(tupleParts([] as [] | [string | undefined])).toEqualTypeOf<
      | { required: []; optional: []; item: never; suffix: [] }
      | {
          required: [string | undefined];
          optional: [];
          item: never;
          suffix: [];
        }
    >();
  });
});

describe("known issues!", () => {
  // TypeScript infers `unknown` for the items of an intersection with an
  // array, except for its first item when it's required, so the other items
  // can only be typed as any of the array's items.
  describe("intersections with an array only read their first item", () => {
    test("prefix", () => {
      const result =
        tupleParts($typed<Tagged<[number, ...string[]], "brand">>());

      expectTypeOf(result).not.toEqualTypeOf<{
        required: [number];
        optional: [];
        item: string;
        suffix: [];
      }>();

      // Actual
      expectTypeOf(result).toEqualTypeOf<{
        required: [number];
        optional: [];
        item: number | string;
        suffix: [];
      }>();
    });

    test("optional prefix", () => {
      const result =
        tupleParts($typed<Tagged<[number, string?, ...boolean[]], "brand">>());

      expectTypeOf(result).not.toEqualTypeOf<{
        required: [number];
        optional: [string];
        item: boolean;
        suffix: [];
      }>();

      // Actual
      expectTypeOf(result).toEqualTypeOf<{
        required: [number];
        optional: [];
        item: number | string | boolean | undefined;
        suffix: [];
      }>();
    });

    test("suffix", () => {
      const result =
        tupleParts($typed<Tagged<[...string[], number], "brand">>());

      expectTypeOf(result).not.toEqualTypeOf<{
        required: [];
        optional: [];
        item: string;
        suffix: [number];
      }>();

      // Actual
      expectTypeOf(result).toEqualTypeOf<{
        required: [];
        optional: [];
        item: string | number;
        suffix: [string | number];
      }>();
    });
  });
});
