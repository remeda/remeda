import { describe, expectTypeOf, test } from "vitest";
import { $typed } from "../test/$typed";
import { difference } from "./difference";
import { map } from "./map";
import { pipe } from "./pipe";

describe("dataFirst", () => {
  test("an undefined value among possibly undefined items", () => {
    expectTypeOf(
      difference([] as (number | undefined)[], [undefined]),
    ).toEqualTypeOf<(number | undefined)[]>();
  });

  test("values wider than the items", () => {
    expectTypeOf(difference([] as ("a" | "b")[], ["c"])).toEqualTypeOf<
      ("a" | "b")[]
    >();
  });

  test("a literal value outside a tuple's literal items", () => {
    expectTypeOf(difference([1, 3, 5] as const, [2])).toEqualTypeOf<
      (1 | 3 | 5)[]
    >();
  });

  test("values sharing only some of their types with the items", () => {
    expectTypeOf(difference([] as (1 | 2)[], [] as (2 | 3)[])).toEqualTypeOf<
      (1 | 2)[]
    >();
  });

  test("data without items", () => {
    expectTypeOf(difference([], [1, 2, 3])).toEqualTypeOf<never[]>();
  });

  test("an empty tuple", () => {
    expectTypeOf(difference([] as [], [1, 2, 3])).toEqualTypeOf<[]>();
  });

  test("rejects values unrelated to the items", () => {
    // @ts-expect-error [ts2769] -- The values aren't strings like the items.
    difference(["a"], [2]);
  });
});

describe("dataLast", () => {
  type Status = "active" | "inactive" | "pending";

  test("a literal value among wider items", () => {
    expectTypeOf(pipe([1, 2, 3], difference([2]))).toEqualTypeOf<number[]>();
  });

  test("values wider than the items", () => {
    expectTypeOf(pipe([] as ("a" | "b")[], difference(["c"]))).toEqualTypeOf<
      ("a" | "b")[]
    >();
  });

  test("as a callback", () => {
    expectTypeOf(
      map([] as (readonly number[])[], difference([2])),
    ).toEqualTypeOf<number[][]>();
  });

  test("as a callback with values wider than the items", () => {
    expectTypeOf(
      map([] as (readonly ("a" | "b")[])[], difference(["c"])),
    ).toEqualTypeOf<("a" | "b")[][]>();
  });

  test("a literal value outside a tuple's literal items", () => {
    expectTypeOf(pipe([1, 3, 5] as const, difference([2]))).toEqualTypeOf<
      (1 | 3 | 5)[]
    >();
  });

  test("a literal value inside a tuple's literal items", () => {
    expectTypeOf(pipe([1, 3, 5] as const, difference([3]))).toEqualTypeOf<
      (1 | 3 | 5)[]
    >();
  });

  test("a literal value among literal union items", () => {
    expectTypeOf(pipe([] as Status[], difference(["active"]))).toEqualTypeOf<
      Status[]
    >();
  });

  test("literal union values narrower than the items", () => {
    expectTypeOf(
      pipe([] as Status[], difference([] as ("active" | "pending")[])),
    ).toEqualTypeOf<Status[]>();
  });

  test("no values", () => {
    expectTypeOf(pipe([] as Status[], difference([]))).toEqualTypeOf<
      Status[]
    >();
  });

  test("an object value with a literal union prop", () => {
    type Task = {
      readonly priority: "high" | "low" | "medium";
      readonly score: number;
    };

    expectTypeOf(
      pipe([] as Task[], difference([{ priority: "high", score: 2 }])),
    ).toEqualTypeOf<Task[]>();
  });

  test("an undefined value among possibly undefined items", () => {
    expectTypeOf(
      pipe([] as (number | undefined)[], difference([undefined])),
    ).toEqualTypeOf<(number | undefined)[]>();
  });

  test("a subtype value among supertype items", () => {
    type Animal = { readonly name: string };
    type Dog = Animal & { readonly breed: string };

    expectTypeOf(
      pipe([] as Animal[], difference([$typed<Dog>()])),
    ).toEqualTypeOf<Animal[]>();
  });

  test("values sharing only some of their types with the items", () => {
    expectTypeOf(
      pipe([] as (1 | 2)[], difference([] as (2 | 3)[])),
    ).toEqualTypeOf<(1 | 2)[]>();
  });

  test("data without items", () => {
    expectTypeOf(pipe([], difference([1, 2, 3]))).toEqualTypeOf<never[]>();
  });

  test("an empty tuple", () => {
    expectTypeOf(pipe([] as [], difference([1, 2, 3]))).toEqualTypeOf<[]>();
  });

  test("rejects values unrelated to the items", () => {
    pipe(
      ["a"],
      // @ts-expect-error [ts2345] -- The items aren't numbers like the values.
      difference([2]),
    );
  });
});

describe("union of arrays", () => {
  describe("data-first", () => {
    test("each data array keeps its own items", () => {
      expectTypeOf(difference([] as number[] | string[], [1])).toEqualTypeOf<
        number[] | string[]
      >();
    });

    test("values to exclude come from every array", () => {
      expectTypeOf(
        difference([] as (number | string)[], [] as number[] | string[]),
      ).toEqualTypeOf<(number | string)[]>();
    });

    test("rejects values unrelated to the items beside an empty tuple", () => {
      // @ts-expect-error [ts2769] -- The values aren't strings like the items.
      difference($typed<[] | string[]>(), [2]);
    });
  });

  describe("data-last", () => {
    test("each data array keeps its own items", () => {
      expectTypeOf(
        pipe([] as number[] | string[], difference([1])),
      ).toEqualTypeOf<number[] | string[]>();
    });

    test("values to exclude come from every array", () => {
      expectTypeOf(
        pipe([] as (number | string)[], difference([] as number[] | string[])),
      ).toEqualTypeOf<(number | string)[]>();
    });

    test("rejects values unrelated to the items beside an empty tuple", () => {
      pipe(
        $typed<[] | string[]>(),
        // @ts-expect-error [ts2345] -- The items aren't numbers like the values.
        difference([2]),
      );
    });
  });
});

test("tuple with optional items", () => {
  expectTypeOf(difference($typed<[1?, 2?]>(), [1])).toEqualTypeOf<(1 | 2)[]>();
});
