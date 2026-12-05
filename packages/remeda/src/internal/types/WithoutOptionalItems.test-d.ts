import { expectTypeOf, test } from "vitest";
import { $typed } from "../../../test/$typed";
import type { WithoutOptionalItems } from "./WithoutOptionalItems";

declare function withoutOptionalItems<T extends readonly unknown[]>(
  data: T,
): WithoutOptionalItems<T>;

test("empty tuple", () => {
  expectTypeOf(withoutOptionalItems($typed<[]>())).toEqualTypeOf<[]>();
});

test("array", () => {
  expectTypeOf(withoutOptionalItems($typed<number[]>())).toEqualTypeOf<
    number[]
  >();
});

test("fixed tuple", () => {
  expectTypeOf(withoutOptionalItems($typed<readonly [1, 2]>())).toEqualTypeOf<
    readonly [1, 2]
  >();
});

test("optional items", () => {
  expectTypeOf(withoutOptionalItems($typed<[1?, 2?]>())).toEqualTypeOf<
    [] | [1] | [1, 2]
  >();
});

test("required and optional items", () => {
  expectTypeOf(withoutOptionalItems($typed<[1, 2?, 3?]>())).toEqualTypeOf<
    [1] | [1, 2] | [1, 2, 3]
  >();
});

test("readonly optional items", () => {
  expectTypeOf(withoutOptionalItems($typed<readonly [1?]>())).toEqualTypeOf<
    [] | [1]
  >();
});

test("optional item that can be undefined", () => {
  expectTypeOf(
    withoutOptionalItems($typed<[(1 | undefined)?]>()),
  ).toEqualTypeOf<[] | [1 | undefined]>();
});

test("optional items followed by rest items", () => {
  expectTypeOf(
    withoutOptionalItems($typed<[1, 2?, ...string[]]>()),
  ).toEqualTypeOf<[1] | [1, 2, ...string[]]>();
});

test("rest items followed by a suffix", () => {
  expectTypeOf(
    withoutOptionalItems($typed<[1, ...string[], 2]>()),
  ).toEqualTypeOf<[1, ...string[], 2]>();
});

test("union of tuples", () => {
  expectTypeOf(
    withoutOptionalItems($typed<[1?] | ["a", "b"?]>()),
  ).toEqualTypeOf<[] | [1] | ["a"] | ["a", "b"]>();
});
