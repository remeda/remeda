import type { Tagged } from "type-fest";
import { describe, expectTypeOf, test } from "vitest";
import { $typed } from "../../../test/$typed";
import type { PackedPrefixes } from "./PackedPrefixes";

declare function packedPrefixes<T extends readonly unknown[]>(
  data: T,
): PackedPrefixes<T>;

test("empty tuple", () => {
  expectTypeOf(packedPrefixes($typed<[]>())).toEqualTypeOf<[]>();
});

test("fixed tuple", () => {
  expectTypeOf(packedPrefixes($typed<[1, 2, 3]>())).toEqualTypeOf<
    [1?, 2?, 3?]
  >();
});

test("optional tuple", () => {
  expectTypeOf(packedPrefixes($typed<[string?, number?]>())).toEqualTypeOf<
    [string?, number?]
  >();
});

test("mixed tuple", () => {
  expectTypeOf(packedPrefixes($typed<[string, number?]>())).toEqualTypeOf<
    [string?, number?]
  >();
});

test("readonly tuple", () => {
  expectTypeOf(packedPrefixes($typed<readonly [1, 2]>())).toEqualTypeOf<
    [1?, 2?]
  >();
});

test("undefined item", () => {
  expectTypeOf(
    packedPrefixes($typed<[number | undefined, string]>()),
  ).toEqualTypeOf<[(number | undefined)?, string?]>();
});

test("union of tuples", () => {
  expectTypeOf(packedPrefixes($typed<[1, 2] | [3]>())).toEqualTypeOf<
    [1?, 2?] | [3?]
  >();
});

test("tagged tuple", () => {
  expectTypeOf(
    packedPrefixes($typed<Tagged<[number, string], "brand">>()),
  ).toEqualTypeOf<[number?, string?]>();
});

test("tagged tuple with an optional item", () => {
  expectTypeOf(
    packedPrefixes($typed<Tagged<[number, string?], "brand">>()),
  ).toEqualTypeOf<[number?, string?]>();
});

test("arrays aren't packed", () => {
  expectTypeOf(packedPrefixes($typed<[string, ...number[]]>())).toEqualTypeOf<
    [] | [string, ...number[]]
  >();
});

test("optional tuple longer than the recursion limit", () => {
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
  type LongTuple = Partial<
    [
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
    ]
  >;

  expectTypeOf(packedPrefixes($typed<LongTuple>())).toEqualTypeOf<LongTuple>();
});

describe("known issues!", () => {
  test("native array methods get `undefined` as a possible item", () => {
    // The native methods are typed with the tuple's item type (`T[number]`),
    // where TypeScript adds `undefined` for optional items, although the
    // methods only visit the items that are present.
    // eslint-disable-next-line unicorn/no-unused-builtin-method-return -- Intentional! we are testing types inside the callback.
    packedPrefixes($typed<[1, 2, 3]>()).map((item) => {
      expectTypeOf(item).not.toEqualTypeOf<1 | 2 | 3>();

      // Actual
      expectTypeOf(item).toEqualTypeOf<1 | 2 | 3 | undefined>();

      return item;
    });
  });
});
