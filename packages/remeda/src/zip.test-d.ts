import { describe, expectTypeOf, test } from "vitest";
import { $typed } from "../test/$typed";
import { pipe } from "./pipe";
import { sortBy } from "./sortBy";
import { zip } from "./zip";

describe("dataFirst", () => {
  test("arrays", () => {
    const actual = zip([1, 2, 3], ["a", "b", "c"]);

    expectTypeOf(actual).toEqualTypeOf<
      [[number, string], [number, string], [number, string]]
    >();
  });

  test("tuples", () => {
    const actual = zip(
      [1, 2, 3] as [1, 2, 3],
      ["a", "b", "c"] as ["a", "b", "c"],
    );

    expectTypeOf(actual).toEqualTypeOf<[[1, "a"], [2, "b"], [3, "c"]]>();
  });

  test("variadic tuples", () => {
    const firstVariadic: [number, ...string[]] = [1, "b", "c"];
    const secondVariadic: [string, ...number[]] = ["a", 2, 3];
    const actual = zip(firstVariadic, secondVariadic);

    expectTypeOf(actual).toEqualTypeOf<
      [[number, string], ...[string, number][]]
    >();
  });

  test("on empty tuples", () => {
    const array: [] = [];
    const result = zip(array, array);

    expectTypeOf(result).toEqualTypeOf<[]>();
  });

  test("on empty readonly tuples", () => {
    const array: readonly [] = [];
    const result = zip(array, array);

    expectTypeOf(result).toEqualTypeOf<[]>();
  });

  test("on arrays", () => {
    const array: number[] = [];
    const result = zip(array, array);

    expectTypeOf(result).toEqualTypeOf<[number, number][]>();
  });

  test("on mixed typeds array", () => {
    const array1: number[] = [];
    const array2: string[] = [];
    const result = zip(array1, array2);

    expectTypeOf(result).toEqualTypeOf<[number, string][]>();
  });

  test("on readonly arrays", () => {
    const array: readonly number[] = [];
    const result = zip(array, array);

    expectTypeOf(result).toEqualTypeOf<[number, number][]>();
  });

  test("on tuples", () => {
    const array1: [1, 2, 3] = [1, 2, 3];
    const array2: [4, 5, 6] = [4, 5, 6];
    const result = zip(array1, array2);

    expectTypeOf(result).toEqualTypeOf<[[1, 4], [2, 5], [3, 6]]>();
  });

  test("on readonly tuples", () => {
    const array1: readonly [1, 2, 3] = [1, 2, 3];
    const array2: readonly [4, 5, 6] = [4, 5, 6];
    const result = zip(array1, array2);

    expectTypeOf(result).toEqualTypeOf<[[1, 4], [2, 5], [3, 6]]>();
  });

  test("on tuples of different lengths", () => {
    const array1: [1, 2, 3] = [1, 2, 3];
    const array2: [4, 5] = [4, 5];
    const result1 = zip(array1, array2);

    expectTypeOf(result1).toEqualTypeOf<[[1, 4], [2, 5]]>();

    const result2 = zip(array2, array1);

    expectTypeOf(result2).toEqualTypeOf<[[4, 1], [5, 2]]>();
  });

  test("on variadic tuples", () => {
    const firstVariadic: [number, ...string[]] = [1, "b", "c"];
    const secondVariadic: [string, ...number[]] = ["a", 2, 3];
    const result = zip(firstVariadic, secondVariadic);

    expectTypeOf(result).toEqualTypeOf<
      [[number, string], ...[string, number][]]
    >();
  });

  test("as the data of a function with a callback", () => {
    sortBy(zip([] as { a: number }[], [] as { b: string }[]), (item) => {
      expectTypeOf(item).toEqualTypeOf<[{ a: number }, { b: string }]>();

      return item[0].a;
    });
  });
});

describe("dataLast", () => {
  test("arrays", () => {
    const actual = pipe([1, 2, 3], zip(["a", "b", "c"]));

    expectTypeOf(actual).toEqualTypeOf<
      [[number, string]?, [number, string]?, [number, string]?]
    >();
  });

  test("tuples", () => {
    const actual = pipe(
      [1, 2, 3] as [1, 2, 3],
      zip(["a", "b", "c"] as ["a", "b", "c"]),
    );

    expectTypeOf(actual).toEqualTypeOf<[[1, "a"], [2, "b"], [3, "c"]]>();
  });

  test("variadic tuples", () => {
    const firstVariadic: [number, ...string[]] = [1, "b", "c"];
    const secondVariadic: [string, ...number[]] = ["a", 2, 3];
    const actual = pipe(firstVariadic, zip(secondVariadic));

    expectTypeOf(actual).toEqualTypeOf<
      [[number, string], ...[string, number][]]
    >();
  });

  test("on empty tuples", () => {
    const array: [] = [];
    const result = pipe(array, zip(array));

    expectTypeOf(result).toEqualTypeOf<[]>();
  });

  test("on empty readonly tuples", () => {
    const array: readonly [] = [];
    const result = pipe(array, zip(array));

    expectTypeOf(result).toEqualTypeOf<[]>();
  });

  test("on arrays", () => {
    const array: number[] = [];
    const result = pipe(array, zip(array));

    expectTypeOf(result).toEqualTypeOf<[number, number][]>();
  });

  test("on mixed typeds array", () => {
    const array1: number[] = [];
    const array2: string[] = [];
    const result = pipe(array1, zip(array2));

    expectTypeOf(result).toEqualTypeOf<[number, string][]>();
  });

  test("on readonly arrays", () => {
    const array: readonly number[] = [];
    const result = pipe(array, zip(array));

    expectTypeOf(result).toEqualTypeOf<[number, number][]>();
  });

  test("on tuples", () => {
    const array1: [1, 2, 3] = [1, 2, 3];
    const array2: [4, 5, 6] = [4, 5, 6];
    const result = pipe(array1, zip(array2));

    expectTypeOf(result).toEqualTypeOf<[[1, 4], [2, 5], [3, 6]]>();
  });

  test("on readonly tuples", () => {
    const array1: readonly [1, 2, 3] = [1, 2, 3];
    const array2: readonly [4, 5, 6] = [4, 5, 6];
    const result = pipe(array1, zip(array2));

    expectTypeOf(result).toEqualTypeOf<[[1, 4], [2, 5], [3, 6]]>();
  });

  test("on tuples of different lengths", () => {
    const array1: [1, 2, 3] = [1, 2, 3];
    const array2: [4, 5] = [4, 5];
    const result1 = pipe(array1, zip(array2));

    expectTypeOf(result1).toEqualTypeOf<[[1, 4], [2, 5]]>();

    const result2 = pipe(array2, zip(array1));

    expectTypeOf(result2).toEqualTypeOf<[[4, 1], [5, 2]]>();
  });

  test("on variadic tuples", () => {
    const firstVariadic: [number, ...string[]] = [1, "b", "c"];
    const secondVariadic: [string, ...number[]] = ["a", 2, 3];
    const result = pipe(firstVariadic, zip(secondVariadic));

    expectTypeOf(result).toEqualTypeOf<
      [[number, string], ...[string, number][]]
    >();
  });
});

test("tuple with optional items", () => {
  expectTypeOf(zip($typed<[1?, 2?]>(), $typed<["a"?, "b"?]>())).toEqualTypeOf<
    [[1, "a"]?, [2, "b"]?]
  >();
});

test("tuple with required and optional items", () => {
  expectTypeOf(zip($typed<[1, 2?]>(), $typed<["a", "b"]>())).toEqualTypeOf<
    [[1, "a"], [2, "b"]?]
  >();
});

test("tuple and array", () => {
  expectTypeOf(zip($typed<[1, 2]>(), $typed<string[]>())).toEqualTypeOf<
    [[1, string]?, [2, string]?]
  >();
});

test("data-last with a type parameter as `other`", () => {
  // eslint-disable-next-line unicorn/consistent-function-scoping -- Intentional! the call inside the wrapper is what's under test: while `other` is still a type parameter the step has to stay a function of the data.
  function withOther<T extends readonly unknown[]>(
    data: readonly number[],
    other: T,
  ): readonly (readonly [number, T[number]])[] {
    return pipe(data, zip(other));
  }

  expectTypeOf(withOther([1], ["a"])).toEqualTypeOf<
    readonly (readonly [number, string])[]
  >();
});
