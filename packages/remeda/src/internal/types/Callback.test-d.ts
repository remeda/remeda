import { describe, expectTypeOf, test } from "vitest";
import { $typed } from "../../../test/$typed";
import type {
  ArrayCallback,
  ArrayTypePredicate,
  LazyCallback,
  LazyTypePredicate,
} from "./Callback";

declare function arrayCallback<T extends readonly unknown[]>(
  data: T,
  callback: ArrayCallback<T>,
): void;

declare function arrayTypePredicate<T extends readonly unknown[], S>(
  data: T,
  predicate: ArrayTypePredicate<T, S>,
): S;

declare function lazyCallback<T extends readonly unknown[]>(
  data: T,
  callback: LazyCallback<T>,
): void;

declare function lazyTypePredicate<T extends readonly unknown[], S>(
  data: T,
  predicate: LazyTypePredicate<T, S>,
): S;

declare function isOne(value: 1 | 2): value is 1;
declare function isNumber(value: unknown): value is number;
declare function isString(value: unknown): value is string;

describe("arrayCallback", () => {
  test("array", () => {
    arrayCallback($typed<number[]>(), (value) => {
      expectTypeOf(value).toEqualTypeOf<number>();
    });
  });

  test("array that can hold undefined", () => {
    arrayCallback($typed<(number | undefined)[]>(), (value) => {
      expectTypeOf(value).toEqualTypeOf<number | undefined>();
    });
  });

  test("fixed tuple", () => {
    arrayCallback($typed<[1, 2]>(), (value) => {
      expectTypeOf(value).toEqualTypeOf<1 | 2>();
    });
  });

  test("optional tuple", () => {
    arrayCallback($typed<[1?, 2?]>(), (value) => {
      expectTypeOf(value).toEqualTypeOf<1 | 2>();
    });
  });

  test("readonly optional tuple", () => {
    arrayCallback($typed<readonly [1?, 2?]>(), (value) => {
      expectTypeOf(value).toEqualTypeOf<1 | 2>();
    });
  });

  test("optional item that can be undefined", () => {
    arrayCallback($typed<[1, (2 | undefined)?]>(), (value) => {
      expectTypeOf(value).toEqualTypeOf<1 | 2 | undefined>();
    });
  });

  test("optional-prefix array", () => {
    arrayCallback($typed<[1?, ...2[]]>(), (value) => {
      expectTypeOf(value).toEqualTypeOf<1 | 2>();
    });
  });

  test("union of arrays", () => {
    arrayCallback($typed<1[] | 2[]>(), (value) => {
      expectTypeOf(value).toEqualTypeOf<1 | 2>();
    });
  });

  test("union with an optional tuple", () => {
    arrayCallback($typed<[1?] | 2[]>(), (value) => {
      expectTypeOf(value).toEqualTypeOf<1 | 2>();
    });
  });
});

describe("arrayTypePredicate", () => {
  test("guard typed on the items of an optional tuple", () => {
    expectTypeOf(
      arrayTypePredicate($typed<[1?, 2?]>(), isOne),
    ).toEqualTypeOf<1>();
  });

  test("guard on a supertype of the items", () => {
    expectTypeOf(
      arrayTypePredicate($typed<1[]>(), isNumber),
    ).toEqualTypeOf<number>();
  });

  test("guard disjoint from the items", () => {
    expectTypeOf(
      arrayTypePredicate($typed<number[]>(), isString),
    ).toEqualTypeOf<string>();
  });
});

describe("lazyCallback", () => {
  test("optional tuple", () => {
    lazyCallback($typed<[1?, 2?]>(), (value) => {
      expectTypeOf(value).toEqualTypeOf<1 | 2>();
    });
  });
});

describe("lazyTypePredicate", () => {
  test("guard typed on the items of an optional tuple", () => {
    expectTypeOf(
      lazyTypePredicate($typed<[1?, 2?]>(), isOne),
    ).toEqualTypeOf<1>();
  });

  test("guard on a supertype of the items", () => {
    expectTypeOf(
      lazyTypePredicate($typed<1[]>(), isNumber),
    ).toEqualTypeOf<number>();
  });

  test("guard disjoint from the items", () => {
    expectTypeOf(
      lazyTypePredicate($typed<number[]>(), isString),
    ).toEqualTypeOf<string>();
  });
});
