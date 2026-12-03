import { expectTypeOf, test } from "vitest";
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

test("arrays aren't packed", () => {
  expectTypeOf(packedPrefixes($typed<[string, ...number[]]>())).toEqualTypeOf<
    [] | [string, ...number[]]
  >();
});
