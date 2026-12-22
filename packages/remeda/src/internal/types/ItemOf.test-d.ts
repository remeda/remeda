import type { Tagged } from "type-fest";
import { expectTypeOf, test } from "vitest";
import { $typed } from "../../../test/$typed";
import type { ItemOf } from "./ItemOf";

declare function itemOf<T extends readonly unknown[]>(data: T): ItemOf<T>;

test("empty tuple", () => {
  expectTypeOf(itemOf($typed<[]>())).toEqualTypeOf<never>();
});

test("array", () => {
  expectTypeOf(itemOf($typed<number[]>())).toEqualTypeOf<number>();
});

test("array that can hold undefined", () => {
  expectTypeOf(itemOf($typed<(number | undefined)[]>())).toEqualTypeOf<
    number | undefined
  >();
});

test("fixed tuple", () => {
  expectTypeOf(itemOf($typed<[1, "a"]>())).toEqualTypeOf<1 | "a">();
});

test("optional tuple", () => {
  expectTypeOf(itemOf($typed<[1?, "a"?]>())).toEqualTypeOf<1 | "a">();
});

test("readonly optional tuple", () => {
  expectTypeOf(itemOf($typed<readonly [1?, "a"?]>())).toEqualTypeOf<1 | "a">();
});

test("optional item that can be undefined", () => {
  expectTypeOf(itemOf($typed<[1, ("a" | undefined)?]>())).toEqualTypeOf<
    1 | "a" | undefined
  >();
});

test("optional undefined item", () => {
  expectTypeOf(itemOf($typed<[1, undefined?]>())).toEqualTypeOf<
    1 | undefined
  >();
});

test("optional-prefix array", () => {
  expectTypeOf(itemOf($typed<[1?, ...true[]]>())).toEqualTypeOf<1 | true>();
});

test("mixed-prefix array", () => {
  expectTypeOf(itemOf($typed<[1, "a"?, ...true[]]>())).toEqualTypeOf<
    1 | "a" | true
  >();
});

test("fixed-elements array", () => {
  expectTypeOf(itemOf($typed<[1, ...true[], "a"]>())).toEqualTypeOf<
    1 | true | "a"
  >();
});

test("tagged tuple with an optional item", () => {
  expectTypeOf(itemOf($typed<Tagged<[1, "a"?], "brand">>())).toEqualTypeOf<
    1 | "a"
  >();
});

test("union of arrays", () => {
  expectTypeOf(itemOf($typed<[1?] | "a"[]>())).toEqualTypeOf<1 | "a">();
});
