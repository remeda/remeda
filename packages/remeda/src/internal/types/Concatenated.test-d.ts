import { expectTypeOf, test } from "vitest";
import { $typed } from "../../../test/$typed";
import type { Concatenated } from "./Concatenated";

declare function concatenated<
  Left extends readonly unknown[],
  Right extends readonly unknown[],
>(left: Left, right: Right): Concatenated<Left, Right>;

test("tuples", () => {
  expectTypeOf(
    concatenated($typed<[1, 2]>(), $typed<["a", "b"]>()),
  ).toEqualTypeOf<[1, 2, "a", "b"]>();
});

test("arrays", () => {
  expectTypeOf(
    concatenated($typed<number[]>(), $typed<string[]>()),
  ).toEqualTypeOf<(number | string)[]>();
});

test("empty right tuple", () => {
  expectTypeOf(
    concatenated($typed<readonly [1?]>(), $typed<[]>()),
  ).toEqualTypeOf<[1?]>();
});

test("optional items on the left", () => {
  expectTypeOf(concatenated($typed<[1?, 2?]>(), $typed<["a"]>())).toEqualTypeOf<
    ["a"] | [1, "a"] | [1, 2, "a"]
  >();
});

test("optional items on the right", () => {
  expectTypeOf(
    concatenated($typed<[1, 2]>(), $typed<["a"?, "b"?]>()),
  ).toEqualTypeOf<[1, 2, "a"?, "b"?]>();
});

test("optional items on both sides", () => {
  expectTypeOf(concatenated($typed<[1?]>(), $typed<["a"?]>())).toEqualTypeOf<
    ["a"?] | [1, "a"?]
  >();
});

test("array on the left, optional items on the right", () => {
  expectTypeOf(
    concatenated($typed<string[]>(), $typed<[1?, 2?]>()),
  ).toEqualTypeOf<string[] | [...string[], 1] | [...string[], 1, 2]>();
});

test("union on the left", () => {
  expectTypeOf(
    concatenated($typed<[1] | string[]>(), $typed<[2?]>()),
  ).toEqualTypeOf<[1, 2?] | string[] | [...string[], 2]>();
});
