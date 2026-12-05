import { expectTypeOf, test } from "vitest";
import { $typed } from "../test/$typed";
import { concat } from "./concat";
import { pipe } from "./pipe";

test("array literals are inferred as tuples", () => {
  expectTypeOf(concat([1], ["a"])).toEqualTypeOf<[number, string]>();
});

test("array literal `other` is inferred as a tuple in data-last", () => {
  expectTypeOf(pipe([] as number[], concat(["a"]))).toEqualTypeOf<
    [...number[], string]
  >();
});

test("tuple with optional items", () => {
  expectTypeOf(
    concat($typed<[1?, 2?]>(), $typed<["a"?, "b"?]>()),
  ).toEqualTypeOf<["a"?, "b"?] | [1, "a"?, "b"?] | [1, 2, "a"?, "b"?]>();
});

test("tuple with optional items followed by a tuple", () => {
  expectTypeOf(concat($typed<[1?, 2?]>(), $typed<["a", "b"]>())).toEqualTypeOf<
    ["a", "b"] | [1, "a", "b"] | [1, 2, "a", "b"]
  >();
});

test("tuple followed by a tuple with optional items", () => {
  expectTypeOf(concat($typed<["a", "b"]>(), $typed<[1?, 2?]>())).toEqualTypeOf<
    ["a", "b", 1?, 2?]
  >();
});

test("array followed by a tuple with optional items", () => {
  expectTypeOf(concat($typed<string[]>(), $typed<[1?, 2?]>())).toEqualTypeOf<
    string[] | [...string[], 1] | [...string[], 1, 2]
  >();
});
