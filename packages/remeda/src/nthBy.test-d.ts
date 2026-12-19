import { expectTypeOf, test } from "vitest";
import { $typed } from "../test/$typed";
import { identity } from "./identity";
import { nthBy } from "./nthBy";

test("works with regular arrays", () => {
  const result = nthBy([1, 2, 3], 0, identity());

  expectTypeOf(result).toEqualTypeOf<number | undefined>();
});

test("works with negative indices", () => {
  const result = nthBy([1, 2, 3], -1, identity());

  expectTypeOf(result).toEqualTypeOf<number | undefined>();
});

test("works with tuples", () => {
  const data: [string, boolean, number] = ["a", true, 1];
  const result = nthBy(data, 1, identity());

  expectTypeOf(result).toEqualTypeOf<boolean | number | string | undefined>();
});

test("inline array of differently-shaped objects", () => {
  nthBy([{ a: 1 }, { a: 2, b: "x" }], 0, ({ a, b }) => {
    expectTypeOf(b).toEqualTypeOf<string | undefined>();

    return a;
  });
});

test("callback items of a tuple with optional items", () => {
  nthBy($typed<[1?, 2?]>(), 0, (item) => {
    expectTypeOf(item).toEqualTypeOf<1 | 2>();

    return item;
  });
});

test("tuple with optional items", () => {
  expectTypeOf(nthBy($typed<[1?, 2?]>(), 0, identity())).toEqualTypeOf<
    1 | 2 | undefined
  >();
});
