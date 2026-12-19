import type { Tagged } from "type-fest";
import { describe, expectTypeOf, test } from "vitest";
import { $typed } from "../test/$typed";
import { chunk } from "./chunk";
import { first } from "./first";
import type { NonEmptyArray } from "./internal/types/NonEmptyArray";
import { pipe } from "./pipe";
import { sortBy } from "./sortBy";

describe("edge-cases", () => {
  test("0 chunk size", () => {
    const result = chunk([1, 2, 3], 0);

    expectTypeOf(result).toEqualTypeOf<never>();
  });

  test("negative chunk size", () => {
    const result = chunk([1, 2, 3], -10);

    expectTypeOf(result).toEqualTypeOf<never>();
  });

  test("0 chunk size on an empty tuple", () => {
    const result = chunk($typed<[]>(), 0);

    expectTypeOf(result).toEqualTypeOf<never>();
  });

  test("negative chunk size on an empty tuple", () => {
    const result = chunk($typed<[]>(), -10);

    expectTypeOf(result).toEqualTypeOf<never>();
  });
});

describe("regular (non-literal) size", () => {
  describe("mutable", () => {
    test("empty tuple", () => {
      const result = chunk($typed<[]>(), 2 as number);

      expectTypeOf(result).toEqualTypeOf<[]>();
    });

    test("array", () => {
      const result = chunk([] as number[], 2 as number);

      expectTypeOf(result).toEqualTypeOf<NonEmptyArray<number>[]>();
    });

    test("tuple", () => {
      const result = chunk(
        [123, 456, 789] as [number, number, number],
        2 as number,
      );

      expectTypeOf(result).toEqualTypeOf<
        NonEmptyArray<NonEmptyArray<number>>
      >();
    });

    test("tuple with rest tail", () => {
      const result = chunk([123, 456] as [number, ...number[]], 2 as number);

      expectTypeOf(result).toEqualTypeOf<
        NonEmptyArray<NonEmptyArray<number>>
      >();
    });

    test("tuple with rest middle", () => {
      const result = chunk(
        [123, 456] as [number, ...number[], number],
        2 as number,
      );

      expectTypeOf(result).toEqualTypeOf<
        NonEmptyArray<NonEmptyArray<number>>
      >();
    });

    test("tuple with rest head", () => {
      const result = chunk([123, 456] as [...number[], number], 2 as number);

      expectTypeOf(result).toEqualTypeOf<
        NonEmptyArray<NonEmptyArray<number>>
      >();
    });
  });

  describe("readonly", () => {
    test("empty tuple", () => {
      const result = chunk([] as const, 2 as number);

      expectTypeOf(result).toEqualTypeOf<[]>();
    });

    test("array", () => {
      const result = chunk([] as readonly number[], 2 as number);

      expectTypeOf(result).toEqualTypeOf<NonEmptyArray<number>[]>();
    });

    test("tuple", () => {
      const result = chunk(
        [123, 456, 789] as readonly [number, number, number],
        2 as number,
      );

      expectTypeOf(result).toEqualTypeOf<
        NonEmptyArray<NonEmptyArray<number>>
      >();
    });

    test("tuple with rest tail", () => {
      const result = chunk(
        [123, 456] as readonly [number, ...number[]],
        2 as number,
      );

      expectTypeOf(result).toEqualTypeOf<
        NonEmptyArray<NonEmptyArray<number>>
      >();
    });

    test("tuple with rest middle", () => {
      const result = chunk(
        [123, 456] as readonly [number, ...number[], number],
        2 as number,
      );

      expectTypeOf(result).toEqualTypeOf<
        NonEmptyArray<NonEmptyArray<number>>
      >();
    });

    test("tuple with rest head", () => {
      const result = chunk(
        [123, 456] as readonly [...number[], number],
        2 as number,
      );

      expectTypeOf(result).toEqualTypeOf<
        NonEmptyArray<NonEmptyArray<number>>
      >();
    });
  });
});

describe("literal size", () => {
  describe("mutable", () => {
    test("empty tuple", () => {
      const result = chunk($typed<[]>(), 2);

      expectTypeOf(result).toEqualTypeOf<[]>();
    });

    test("array", () => {
      const result = chunk([] as number[], 2);

      expectTypeOf(result).toEqualTypeOf<
        [...[number, number][], [number, number] | [number]] | []
      >();
    });

    test("tuple", () => {
      const result = chunk([123, 456, 789] as [number, number, number], 2);

      expectTypeOf(result).toEqualTypeOf<[[number, number], [number]]>();
    });

    describe("infinite tuples (rest/spread item)", () => {
      describe("prefix arrays", () => {
        test("prefix is shorter than chunk size", () => {
          const result = chunk([1] as [number, ...boolean[]], 2);

          expectTypeOf(result).toEqualTypeOf<
            | [
                [number, boolean],
                ...[boolean, boolean][],
                [boolean, boolean] | [boolean],
              ]
            // TODO: Ideally the following two lines should be folded into a single line: `[[number] | [number, boolean]]`
            | [[number, boolean]]
            | [[number]]
          >();
        });

        test("prefix is same size as chunk size", () => {
          const result = chunk([1, 2] as [number, number, ...boolean[]], 2);

          expectTypeOf(result).toEqualTypeOf<
            | [
                [number, number],
                ...[boolean, boolean][],
                [boolean, boolean] | [boolean],
              ]
            | [[number, number]]
          >();
        });

        test("prefix is longer than chunk size", () => {
          const result = chunk(
            [1, 2, 3] as [number, number, number, ...boolean[]],
            2,
          );

          expectTypeOf(result).toEqualTypeOf<
            | [
                [number, number],
                [number, boolean],
                ...[boolean, boolean][],
                [boolean, boolean] | [boolean],
              ]
            // TODO: Ideally the following two lines should be folded into a single line: `[[number, number], [number] | [number, boolean]]`
            | [[number, number], [number, boolean]]
            | [[number, number], [number]]
          >();
        });
      });

      describe("suffix arrays", () => {
        test("suffix is shorter than chunk size", () => {
          const result = chunk([1] as [...boolean[], number], 2);

          expectTypeOf(result).toEqualTypeOf<
            | [...[boolean, boolean][], [boolean, number]]
            | [...[boolean, boolean][], [number]]
          >();
        });

        test("suffix is same size as chunk size", () => {
          const result = chunk([1, 2] as [...boolean[], number, number], 2);

          expectTypeOf(result).toEqualTypeOf<
            | [...[boolean, boolean][], [boolean, number], [number]]
            | [...[boolean, boolean][], [number, number]]
          >();
        });

        test("suffix is larger than chunk size", () => {
          const result = chunk(
            [1, 2, 3] as [...boolean[], number, number, number],
            2,
          );

          expectTypeOf(result).toEqualTypeOf<
            | [...[boolean, boolean][], [boolean, number], [number, number]]
            | [...[boolean, boolean][], [number, number], [number]]
          >();
        });
      });

      test("both prefix and suffix", () => {
        const result = chunk([123, "abc"] as [number, ...boolean[], string], 2);

        expectTypeOf(result).toEqualTypeOf<
          | [[number, boolean], ...[boolean, boolean][], [boolean, string]]
          | [[number, boolean], ...[boolean, boolean][], [string]]
          // TODO: This is the same type as the previous line (for an empty array), but it's hard to build the types to be aware of it because they come from different branches of the type.
          | [[number, boolean], [string]]
          | [[number, string]]
        >();
      });
    });
  });

  describe("readonly", () => {
    test("empty tuple", () => {
      const result = chunk([] as const, 2);

      expectTypeOf(result).toEqualTypeOf<[]>();
    });

    test("array", () => {
      const result = chunk([] as readonly number[], 2);

      expectTypeOf(result).toEqualTypeOf<
        [...[number, number][], [number, number] | [number]] | []
      >();
    });

    test("tuple", () => {
      const result = chunk(
        [123, 456, 789] as readonly [number, number, number],
        2,
      );

      expectTypeOf(result).toEqualTypeOf<[[number, number], [number]]>();
    });

    test("const", () => {
      const result = chunk([123, 456, 789] as const, 2);

      expectTypeOf(result).toEqualTypeOf<[[123, 456], [789]]>();
    });

    describe("infinite tuples (rest/spread item)", () => {
      describe("prefix arrays", () => {
        test("prefix is shorter than chunk size", () => {
          const result = chunk([1] as readonly [number, ...boolean[]], 2);

          expectTypeOf(result).toEqualTypeOf<
            | [
                [number, boolean],
                ...[boolean, boolean][],
                [boolean, boolean] | [boolean],
              ]
            // TODO: Ideally the following two lines should be folded into a single line: `[[number] | [number, boolean]]`
            | [[number, boolean]]
            | [[number]]
          >();
        });

        test("prefix is same size as chunk size", () => {
          const result = chunk(
            [1, 2] as readonly [number, number, ...boolean[]],
            2,
          );

          expectTypeOf(result).toEqualTypeOf<
            | [
                [number, number],
                ...[boolean, boolean][],
                [boolean, boolean] | [boolean],
              ]
            | [[number, number]]
          >();
        });

        test("prefix is longer than chunk size", () => {
          const result = chunk(
            [1, 2, 3] as readonly [number, number, number, ...boolean[]],
            2,
          );

          expectTypeOf(result).toEqualTypeOf<
            | [
                [number, number],
                [number, boolean],
                ...[boolean, boolean][],
                [boolean, boolean] | [boolean],
              ]
            // TODO: Ideally the following two lines should be folded into a single line: `[[number, number], [number] | [number, boolean]]`
            | [[number, number], [number, boolean]]
            | [[number, number], [number]]
          >();
        });
      });

      describe("suffix arrays", () => {
        test("suffix is shorter than chunk size", () => {
          const result = chunk([1] as readonly [...boolean[], number], 2);

          expectTypeOf(result).toEqualTypeOf<
            | [...[boolean, boolean][], [boolean, number]]
            | [...[boolean, boolean][], [number]]
          >();
        });

        test("suffix is same size as chunk size", () => {
          const result = chunk(
            [1, 2] as readonly [...boolean[], number, number],
            2,
          );

          expectTypeOf(result).toEqualTypeOf<
            | [...[boolean, boolean][], [boolean, number], [number]]
            | [...[boolean, boolean][], [number, number]]
          >();
        });

        test("suffix is larger than chunk size", () => {
          const result = chunk(
            [1, 2, 3] as readonly [...boolean[], number, number, number],
            2,
          );

          expectTypeOf(result).toEqualTypeOf<
            | [...[boolean, boolean][], [boolean, number], [number, number]]
            | [...[boolean, boolean][], [number, number], [number]]
          >();
        });
      });

      test("both prefix and suffix", () => {
        const result = chunk(
          [123, "abc"] as readonly [number, ...boolean[], string],
          2,
        );

        expectTypeOf(result).toEqualTypeOf<
          | [[number, boolean], ...[boolean, boolean][], [boolean, string]]
          | [[number, boolean], ...[boolean, boolean][], [string]]
          // TODO: This is the same type as the previous line (for an empty array), but it's hard to build the types to be aware of it because they come from different branches of the type.
          | [[number, boolean], [string]]
          | [[number, string]]
        >();
      });
    });
  });

  describe("max literal chunk size", () => {
    test("below max", () => {
      const [[firstItem, secondItem, ...otherItems]] = chunk(
        ["abc", true] as [string, ...number[], boolean],
        200,
      );

      expectTypeOf(firstItem).toEqualTypeOf<string>();
      expectTypeOf(secondItem).toEqualTypeOf<boolean | number>();
      expectTypeOf(otherItems[197]).toEqualTypeOf<
        boolean | number | undefined
      >();
      // @ts-expect-error [ts2339] - This item doesn't exist!
      expectTypeOf(otherItems[198]).toEqualTypeOf<undefined>();
    });
  });

  test("union", () => {
    expectTypeOf(chunk([1, 2, 3, 4], $typed<1 | 2>())).toEqualTypeOf<
      | [[number], [number], [number], [number]]
      | [[number, number], [number, number]]
    >();
  });

  test("above max", () => {
    const result = chunk(["abc", true] as [string, ...number[], boolean], 1000);

    expectTypeOf(result).toEqualTypeOf<
      // These are simple non-empty arrays
      [
        [boolean | number | string, ...(boolean | number | string)[]],
        ...[boolean | number | string, ...(boolean | number | string)[]][],
      ]
    >();
  });
});

test("array literals are inferred as tuples", () => {
  expectTypeOf(chunk([1, "a", true], 2)).toEqualTypeOf<
    [[number, string], [boolean]]
  >();
});

test("compiles inside a generic wrapper", () => {
  // eslint-disable-next-line unicorn/consistent-function-scoping -- Intentional! while the item is still a type parameter the chunks have to resolve to arrays of it. The call inside the wrapper is what's under test, we pass its result on because an unresolved result can still be assignable to the wrapper's return type.
  const firstChunk = <T>(data: readonly T[]): T[] | undefined =>
    first(chunk(data, 2));

  expectTypeOf(firstChunk([1, 2, 3])).toEqualTypeOf<number[] | undefined>();
});

test("data-last with a type parameter as `size`", () => {
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- Intentional! we are testing that the type-param works through the generic call.
  const chunksOf = <T, N extends number>(
    data: readonly T[],
    size: N,
    // eslint-disable-next-line unicorn/consistent-function-scoping -- Intentional! we are testing the generic function itself.
  ): readonly (readonly T[])[] => pipe(data, chunk(size));

  expectTypeOf(chunksOf([1, 2, 3], 2)).toEqualTypeOf<
    readonly (readonly number[])[]
  >();
});

test("as the data of a function with a callback", () => {
  sortBy(chunk([] as number[], 2), (item) => {
    expectTypeOf(item).toEqualTypeOf<[number, number] | [number]>();

    return item.length;
  });
});

describe("known issues!", () => {
  test("a tuple with optional items results in any number of chunks of any size", () => {
    // Optional items fall back to the output for a non-literal size.
    const result = chunk($typed<[1?, 2?]>(), 2);

    expectTypeOf(result).not.toEqualTypeOf<[] | [[1]] | [[1, 2]]>();

    // Actual
    expectTypeOf(result).toEqualTypeOf<NonEmptyArray<1 | 2>[]>();
  });

  test("a non-integer size below 1 isn't never", () => {
    // The runtime throws for any size below 1, but only an integer literal
    // size is computed exactly; any other size gets the output of a
    // non-literal one.
    const result = chunk([1, 2, 3], 0.5);

    expectTypeOf(result).not.toEqualTypeOf<never>();

    // Actual
    expectTypeOf(result).toEqualTypeOf<NonEmptyArray<NonEmptyArray<number>>>();
  });

  test("a non-integer size isn't computed exactly", () => {
    // The runtime truncates each chunk's bounds, like `Array.prototype.slice`
    // does, but only an integer literal size is computed exactly; any other
    // size gets the output of a non-literal one.
    const result = chunk([1, 2, 3, 4, 5, 6], 2.5);

    expectTypeOf(result).not.toEqualTypeOf<
      [[number, number], [number, number, number], [number]]
    >();

    // Actual
    expectTypeOf(result).toEqualTypeOf<NonEmptyArray<NonEmptyArray<number>>>();
  });

  test("a branded literal size isn't computed exactly", () => {
    // A branded literal doesn't stringify to its digits, so it can't be told
    // apart from a branded `number` and gets the output of a non-literal size.
    const result = chunk([1, 2, 3, 4], $typed<Tagged<2, "brand">>());

    expectTypeOf(result).not.toEqualTypeOf<
      [[number, number], [number, number]]
    >();

    // Actual
    expectTypeOf(result).toEqualTypeOf<NonEmptyArray<NonEmptyArray<number>>>();
  });
});
