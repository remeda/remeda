import { expectTypeOf, test } from "vitest";
import { $typed } from "../test/$typed";
import { constant } from "./constant";
import { identity } from "./identity";
import { pipe } from "./pipe";
import { pullObject } from "./pullObject";

declare const SYMBOL_A: unique symbol;
declare const SYMBOL_B: unique symbol;
declare const SYMBOL_C: unique symbol;

test("string keys", () => {
  const data = ["a", "b"];

  expectTypeOf(pullObject(data, identity(), constant("value"))).toEqualTypeOf<
    Record<string, "value">
  >();
  expectTypeOf(
    pipe(data, pullObject(identity(), constant("value"))),
  ).toEqualTypeOf<Record<string, "value">>();
});

test("number keys", () => {
  const data = [1, 2];

  expectTypeOf(pullObject(data, identity(), constant(3))).toEqualTypeOf<
    Record<number, 3>
  >();
  expectTypeOf(pipe(data, pullObject(identity(), constant(3)))).toEqualTypeOf<
    Record<number, 3>
  >();
});

test("symbol keys", () => {
  const data = [SYMBOL_A, SYMBOL_B] as const;

  const dataFirst = pullObject(data, identity(), constant(SYMBOL_C));

  expectTypeOf(dataFirst).toEqualTypeOf<
    Partial<Record<typeof SYMBOL_A | typeof SYMBOL_B, typeof SYMBOL_C>>
  >();

  const dataLast = pipe(data, pullObject(identity(), constant(SYMBOL_C)));

  expectTypeOf(dataLast).toEqualTypeOf<
    Partial<Record<typeof SYMBOL_A | typeof SYMBOL_B, typeof SYMBOL_C>>
  >();
});

test("number constants", () => {
  const data = [1, 2] as const;

  expectTypeOf(pullObject(data, identity(), constant("a"))).toEqualTypeOf<{
    1?: "a";
    2?: "a";
  }>();
  expectTypeOf(
    pipe(data, pullObject(identity(), constant("a"))),
  ).toEqualTypeOf<{ 1?: "a"; 2?: "a" }>();
});

test("string constants", () => {
  const data = ["a", "b"] as const;

  expectTypeOf(pullObject(data, identity(), constant("c"))).toEqualTypeOf<{
    a?: "c";
    b?: "c";
  }>();
  expectTypeOf(
    pipe(data, pullObject(identity(), constant("c"))),
  ).toEqualTypeOf<{ a?: "c"; b?: "c" }>();
});

test("literal unions keys", () => {
  const data = [1, 2];

  expectTypeOf(
    pullObject(
      data,
      (item) => (item % 2 === 0 ? "odd" : "even"),
      constant("c"),
    ),
  ).toEqualTypeOf<{ even?: "c"; odd?: "c" }>();
  expectTypeOf(
    pipe(
      data,
      pullObject((item) => (item % 2 === 0 ? "odd" : "even"), constant("c")),
    ),
  ).toEqualTypeOf<{ even?: "c"; odd?: "c" }>();
});

test("template string keys", () => {
  const data = [1, 2];

  expectTypeOf(
    pullObject(data, (item) => `prefix_${item}`, constant("value")),
  ).toEqualTypeOf<Record<`prefix_${number}`, "value">>();
  expectTypeOf(
    pipe(
      data,
      pullObject((item) => `prefix_${item}`, constant("value")),
    ),
  ).toEqualTypeOf<Record<`prefix_${number}`, "value">>();
});

test("inline array of differently-shaped objects", () => {
  pullObject(
    [{ a: 1 }, { a: 2, b: "x" }],
    ({ a, b }) => {
      expectTypeOf(b).toEqualTypeOf<string | undefined>();

      return a;
    },
    identity(),
  );
});

test("callback items of a tuple with optional items", () => {
  pullObject(
    $typed<[1?, 2?]>(),
    (item) => {
      expectTypeOf(item).toEqualTypeOf<1 | 2>();

      return "a";
    },
    (item) => item,
  );
});
