import { expectTypeOf, test } from "vitest";
import { $typed } from "../../../test/$typed";
import type { NormalizedUnion } from "./NormalizedUnion";

declare function normalizedUnion<Base, Added>(
  base: Base,
  added: Added,
): NormalizedUnion<Base, Added>;

test("added member assignable to the base", () => {
  expectTypeOf(
    normalizedUnion($typed<number[]>(), $typed<[number, ...number[]]>()),
  ).toEqualTypeOf<number[]>();
});

test("added member not assignable to the base", () => {
  expectTypeOf(
    normalizedUnion($typed<number[]>(), $typed<[string]>()),
  ).toEqualTypeOf<number[] | [string]>();
});

test("added union with both kinds of members", () => {
  expectTypeOf(
    normalizedUnion(
      $typed<number[]>(),
      $typed<[number, ...number[]] | [string]>(),
    ),
  ).toEqualTypeOf<number[] | [string]>();
});

test("base assignable to the added member", () => {
  expectTypeOf(
    normalizedUnion($typed<[number]>(), $typed<number[]>()),
  ).toEqualTypeOf<[number] | number[]>();
});

test("nothing added", () => {
  expectTypeOf(
    normalizedUnion($typed<number[]>(), $typed<never>()),
  ).toEqualTypeOf<number[]>();
});
