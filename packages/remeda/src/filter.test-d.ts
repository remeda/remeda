import { describe, expectTypeOf, test } from "vitest";
import { $missingPropertyType } from "../test/$missingPropertyType";
import { $typed } from "../test/$typed";
import {
  isCat,
  isNamed,
  type Cat,
  type Kitten,
  type Named,
} from "../test/interfaces";
import { constant } from "./constant";
import { filter } from "./filter";
import { isDefined } from "./isDefined";
import { isNonNull } from "./isNonNull";
import { isNonNullish } from "./isNonNullish";
import { isNullish } from "./isNullish";
import { isNumber } from "./isNumber";
import { isStrictEqual } from "./isStrictEqual";
import { isString } from "./isString";
import { last } from "./last";
import { pipe } from "./pipe";
import { prop } from "./prop";
import { shuffle } from "./shuffle";

describe("primitives arrays", () => {
  test("predicate", () => {
    expectTypeOf(
      filter([] as string[], constant($typed<boolean>())),
    ).toEqualTypeOf<string[]>();
  });

  test("trivial acceptor", () => {
    expectTypeOf(filter([] as string[], constant(true))).toEqualTypeOf<
      string[]
    >();
  });

  test("trivial rejector", () => {
    expectTypeOf(filter([] as string[], constant(false))).toEqualTypeOf<[]>();
  });

  test("type predicate", () => {
    expectTypeOf(
      filter([] as string[], isStrictEqual("hello" as const)),
    ).toEqualTypeOf<"hello"[]>();
  });

  test("type predicate of the same type as the array", () => {
    expectTypeOf(filter([] as string[], isString)).toEqualTypeOf<string[]>();
  });
});

describe("arrays with literal unions", () => {
  test("predicate", () => {
    expectTypeOf(
      filter([] as ("cat" | "dog")[], constant($typed<boolean>())),
    ).toEqualTypeOf<("cat" | "dog")[]>();
  });

  test("trivial acceptor", () => {
    expectTypeOf(filter([] as ("cat" | "dog")[], constant(true))).toEqualTypeOf<
      ("cat" | "dog")[]
    >();
  });

  test("trivial rejector", () => {
    expectTypeOf(
      filter([] as ("cat" | "dog")[], constant(false)),
    ).toEqualTypeOf<[]>();
  });

  test("type predicate", () => {
    expectTypeOf(
      filter([] as ("cat" | "dog")[], isStrictEqual("cat" as const)),
    ).toEqualTypeOf<"cat"[]>();
  });
});

describe("fixed tuple", () => {
  test("predicate", () => {
    expectTypeOf(
      filter(
        ["hello", "world", 1, 2, 3, true, "world", 3, "hello"] as const,
        constant($typed<boolean>()),
      ),
    ).toEqualTypeOf<(true | 1 | 2 | 3 | "hello" | "world")[]>();
  });

  test("trivial acceptor", () => {
    expectTypeOf(
      filter(
        ["hello", "world", 1, 2, 3, true, "world", 3, "hello"] as const,
        constant(true),
      ),
    ).toEqualTypeOf<["hello", "world", 1, 2, 3, true, "world", 3, "hello"]>();
  });

  test("trivial rejector", () => {
    expectTypeOf(
      filter(
        ["hello", "world", 1, 2, 3, true, "world", 3, "hello"] as const,
        constant(false),
      ),
    ).toEqualTypeOf<[]>();
  });

  test("type predicate", () => {
    expectTypeOf(
      filter(
        ["hello", "world", 1, 2, 3, true, "world", 3, "hello"] as const,
        isString,
      ),
    ).toEqualTypeOf<["hello", "world", "world", "hello"]>();
  });

  test("type predicate with union type", () => {
    const result = filter(
      ["hello", "world", 1, 2, 3, true, "world", 3, "hello"] as const,
      // TODO [>2]: We don't need the return type here once the minimum TypeScript version is 5.5 or higher.
      ($): $ is 1 | "world" => $ === 1 || $ === "world",
    );

    expectTypeOf(result).toEqualTypeOf<["world", 1, "world"]>();
  });
});

test("array literals are inferred as tuples", () => {
  filter([1, "hello", true], (_value, _index, data) => {
    expectTypeOf(data).toEqualTypeOf<[number, string, boolean]>();

    return true;
  });
});

describe("special tuple shapes", () => {
  test("optional elements", () => {
    const data = ["hello"] as [string, number?];

    expectTypeOf(filter(data, isStrictEqual("world" as const))).toEqualTypeOf<
      [] | ["world"]
    >();
    expectTypeOf(filter(data, isStrictEqual(123 as const))).toEqualTypeOf<
      [] | [123?]
    >();
  });

  test("all-optional tuple with a trivial acceptor", () => {
    expectTypeOf(
      filter([] as readonly [string?, number?], constant(true)),
    ).toEqualTypeOf<[string?, number?]>();
  });

  test("non-empty array", () => {
    const data = ["hello"] as [string, ...string[]];

    expectTypeOf(filter(data, isStrictEqual("world" as const))).toEqualTypeOf<
      "world"[] | ["world", ..."world"[]]
    >();
    expectTypeOf(filter(data, isString)).toEqualTypeOf<[string, ...string[]]>();
    expectTypeOf(filter(data, constant($typed<boolean>()))).toEqualTypeOf<
      string[]
    >();
  });

  test("rest element is filtered out", () => {
    const data = ["hello", "world"] as [string, ...number[], string];

    expectTypeOf(filter(data, isString)).toEqualTypeOf<[string, string]>();
  });

  test("rest element is kept", () => {
    const data = ["hello", "world"] as [string, ...number[], string];

    expectTypeOf(filter(data, isNumber)).toEqualTypeOf<number[]>();
  });

  test("non-empty array filtered with regular predicate", () => {
    const data = ["hello", "world"] as [string, ...number[], string];

    expectTypeOf(filter(data, constant($typed<boolean>()))).toEqualTypeOf<
      (string | number)[]
    >();
  });

  test("non-empty array with union of types and type-predicate on those types", () => {
    expectTypeOf(
      filter(
        ["hello", true] as [string, ...number[], boolean],
        isStrictEqual("hello" as "hello" | 123 | true),
      ),
    ).toEqualTypeOf<
      123[] | [...123[], true] | ["hello", ...123[]] | ["hello", ...123[], true]
    >();
  });
});

test("discriminated union filtering", () => {
  const data = [] as (
    { type: "cat"; hates: string } | { type: "dog"; numFriends: number }
  )[];

  expectTypeOf(
    filter(
      data,
      // TODO [>2]: We don't need the return type here once the minimum TypeScript version is 5.5 or higher.
      ($): $ is { type: "cat" } & (typeof data)[number] => $.type === "cat",
    ),
  ).toEqualTypeOf<{ type: "cat"; hates: string }[]>();
  expectTypeOf(
    filter(
      data,
      // TODO [>2]: We don't need the return type here once the minimum TypeScript version is 5.5 or higher.
      ($): $ is { type: "dog" } & (typeof data)[number] => $.type === "dog",
    ),
  ).toEqualTypeOf<{ type: "dog"; numFriends: number }[]>();
});

describe("accepts readonly arrays, returns mutable ones", () => {
  // We trust FilteredArray to return a mutable array, but we need to make sure
  // that we also remove any readonly modifiers when handling trivial predicates
  // too

  test("predicate", () => {
    expectTypeOf(
      filter([] as readonly string[], constant($typed<boolean>())),
    ).toEqualTypeOf<string[]>();
  });

  test("trivial acceptor", () => {
    expectTypeOf(filter([] as readonly string[], constant(true))).toEqualTypeOf<
      string[]
    >();
  });

  test("trivial acceptor on a tuple with a rest item", () => {
    expectTypeOf(
      filter($typed<readonly [number, ...string[], boolean]>(), constant(true)),
    ).toEqualTypeOf<[number, ...string[], boolean]>();
  });

  test("trivial acceptor on a union of arrays", () => {
    expectTypeOf(
      filter($typed<readonly string[] | readonly [number]>(), constant(true)),
    ).toEqualTypeOf<string[] | [number]>();
  });

  test("trivial rejector", () => {
    expectTypeOf(
      filter([] as readonly string[], constant(false)),
    ).toEqualTypeOf<[]>();
  });

  test("type predicate", () => {
    expectTypeOf(
      filter([] as readonly string[], isStrictEqual("hello" as const)),
    ).toEqualTypeOf<"hello"[]>();
  });
});

test("null filtering", () => {
  expectTypeOf(
    filter([] as (string | undefined)[], isNonNullish),
  ).toEqualTypeOf<string[]>();

  expectTypeOf(filter([] as (string | null)[], isNonNullish)).toEqualTypeOf<
    string[]
  >();

  expectTypeOf(
    filter([] as (string | null | undefined)[], isDefined),
  ).toEqualTypeOf<(string | null)[]>();

  expectTypeOf(
    filter([] as (string | null | undefined)[], isNonNull),
  ).toEqualTypeOf<(string | undefined)[]>();

  expectTypeOf(
    filter([] as (string | null | undefined)[], isNonNullish),
  ).toEqualTypeOf<string[]>();
});

describe("items typed with TypeScript's internal `missing` type", () => {
  test("data-first", () => {
    expectTypeOf(filter($missingPropertyType(), isDefined)).toEqualTypeOf<
      string[]
    >();
  });

  test("data-last", () => {
    expectTypeOf(pipe($missingPropertyType(), filter(isDefined))).toEqualTypeOf<
      string[]
    >();
  });
});

describe("data last", () => {
  test("regular predicate", () => {
    const result = pipe(
      [1, 2, 3] as const,
      filter((x) => x % 2 === 1),
    );

    expectTypeOf(result).toEqualTypeOf<(1 | 2 | 3)[]>();
  });

  test("type-guard", () => {
    const result = pipe([1, 2, 3, false, "text"] as const, filter(isNumber));

    expectTypeOf(result).toEqualTypeOf<[1, 2, 3]>();
  });

  test("partially overlapping", () => {
    expectTypeOf(
      pipe([] as (string | null)[], filter(isNullish)),
    ).toEqualTypeOf<null[]>();
  });
});

describe("union of array types", () => {
  test("arrays", () => {
    expectTypeOf(
      filter([] as (string | undefined)[] | (number | undefined)[], isDefined),
    ).toEqualTypeOf<string[] | number[]>();
  });

  test("disjoint conditions", () => {
    expectTypeOf(filter([] as string[] | number[], isString)).toEqualTypeOf<
      [] | string[]
    >();
  });

  test("non-guard predicate", () => {
    expectTypeOf(
      filter([] as string[] | number[], constant($typed<boolean>())),
    ).toEqualTypeOf<string[] | number[]>();
  });

  test("fixed tuples", () => {
    expectTypeOf(
      filter(
        ["hello", 0] as ["hello", 0] | [1, 2, "world", true, 3, "hello", 4],
        isNumber,
      ),
    ).toEqualTypeOf<[0] | [1, 2, 3, 4]>();
  });
});

describe("condition isn't a subtype of the item", () => {
  test("partially overlapping", () => {
    expectTypeOf(filter([] as (string | null)[], isNullish)).toEqualTypeOf<
      null[]
    >();
  });

  test("disjoint", () => {
    expectTypeOf(filter([] as string[], isNullish)).toEqualTypeOf<[]>();
  });

  test("object guard sharing no keys with the item", () => {
    expectTypeOf(filter([] as Cat[], isNamed)).toEqualTypeOf<(Cat & Named)[]>();
  });

  test("object guard sharing no keys with a tuple item", () => {
    expectTypeOf(filter($typed<[Cat]>(), isNamed)).toEqualTypeOf<
      [] | [Cat & Named]
    >();
  });

  describe("supertype", () => {
    test("empty tuple", () => {
      expectTypeOf(filter($typed<[]>(), isCat)).toEqualTypeOf<[]>();
    });

    test("fixed tuple", () => {
      expectTypeOf(filter($typed<[Kitten, Kitten]>(), isCat)).toEqualTypeOf<
        [Kitten, Kitten]
      >();
    });

    test("readonly fixed tuple", () => {
      expectTypeOf(
        filter($typed<readonly [Kitten, Kitten]>(), isCat),
      ).toEqualTypeOf<[Kitten, Kitten]>();
    });

    test("optional tuple", () => {
      expectTypeOf(filter($typed<[Kitten?]>(), isCat)).toEqualTypeOf<
        [Kitten?]
      >();
    });

    test("mixed tuple", () => {
      expectTypeOf(filter($typed<[Kitten, Kitten?]>(), isCat)).toEqualTypeOf<
        [Kitten, Kitten?]
      >();
    });

    test("array", () => {
      expectTypeOf(filter([] as Kitten[], isCat)).toEqualTypeOf<Kitten[]>();
    });

    test("fixed-prefix array", () => {
      expectTypeOf(
        filter($typed<[Kitten, ...Kitten[]]>(), isCat),
      ).toEqualTypeOf<[Kitten, ...Kitten[]]>();
    });

    test("optional-prefix array", () => {
      expectTypeOf(
        filter($typed<[Kitten?, ...Kitten[]]>(), isCat),
      ).toEqualTypeOf<[Kitten?, ...Kitten[]]>();
    });

    test("mixed-prefix array", () => {
      expectTypeOf(
        filter($typed<[Kitten, Kitten?, ...Kitten[]]>(), isCat),
      ).toEqualTypeOf<[Kitten, Kitten?, ...Kitten[]]>();
    });

    test("fixed-suffix array", () => {
      expectTypeOf(
        filter($typed<[...Kitten[], Kitten]>(), isCat),
      ).toEqualTypeOf<[...Kitten[], Kitten]>();
    });

    test("fixed-elements array", () => {
      expectTypeOf(
        filter($typed<[Kitten, ...Kitten[], Kitten]>(), isCat),
      ).toEqualTypeOf<[Kitten, ...Kitten[], Kitten]>();
    });

    test("union of arrays", () => {
      expectTypeOf(filter($typed<Kitten[] | string[]>(), isCat)).toEqualTypeOf<
        [] | Kitten[]
      >();
    });
  });
});

test("`unknown` data", () => {
  expectTypeOf(filter([] as unknown[], isString)).toEqualTypeOf<string[]>();
});

describe("compiles inside a generic wrapper", () => {
  // While the items are still a type parameter the result has to resolve to an
  // array of them. The call inside each wrapper is what's under test, we pass
  // its result on because an unresolved result can still be assignable to the
  // wrapper's return type.

  test("data-first", () => {
    const shuffledMatches = <T>(
      data: readonly T[],
      predicate: (item: T) => boolean,
      // eslint-disable-next-line unicorn/consistent-function-scoping -- Intentional! we can only test generic inference via a function.
    ): T[] => shuffle(filter(data, predicate));

    expectTypeOf(shuffledMatches([1, 2, 3], (item) => item > 1)).toEqualTypeOf<
      number[]
    >();
  });

  test("data-last", () => {
    const shuffledMatches = <T>(
      data: readonly T[],
      predicate: (item: T) => boolean,
      // eslint-disable-next-line unicorn/consistent-function-scoping -- Intentional! we can only test generic inference via a function.
    ): T[] => pipe(data, filter(predicate), shuffle());

    expectTypeOf(shuffledMatches([1, 2, 3], (item) => item > 1)).toEqualTypeOf<
      number[]
    >();
  });

  test("data-last inline callback", () => {
    const shuffledActive = <T extends { active: boolean }>(
      data: readonly T[],
      // eslint-disable-next-line unicorn/consistent-function-scoping -- Intentional! we can only test generic inference via a function.
    ): T[] =>
      pipe(
        data,
        filter(({ active }) => active),
        shuffle(),
      );

    expectTypeOf(shuffledActive([{ active: true }])).toEqualTypeOf<
      { active: true }[]
    >();
  });

  test("data-last inline type predicate", () => {
    const shuffledDefined = <T>(data: readonly (T | undefined)[]): T[] =>
      pipe(
        data,
        filter((item): item is T => item !== undefined),
        shuffle(),
      );

    expectTypeOf(shuffledDefined([1, undefined])).toEqualTypeOf<number[]>();
  });

  test("before last", () => {
    const lastMatch = <T>(
      data: readonly T[],
      predicate: (item: T) => boolean,
      // eslint-disable-next-line unicorn/consistent-function-scoping -- Intentional! we can only test generic inference via a function.
    ): T | undefined => last(filter(data, predicate));

    expectTypeOf(lastMatch([1, 2, 3], (item) => item > 1)).toEqualTypeOf<
      number | undefined
    >();
  });

  test("generic container", () => {
    const hasMatch = <T extends readonly unknown[]>(
      data: T,
      item: T[number],
      predicate: (item: T[number]) => boolean,
      // eslint-disable-next-line unicorn/consistent-function-scoping -- Intentional! we can only test generic inference via a function.
    ): boolean => filter(data, predicate).includes(item);

    expectTypeOf(
      hasMatch([1, 2, 3], 2, (item) => item > 1),
    ).toEqualTypeOf<boolean>();
  });

  test("inline callback on a generic container in data-last", () => {
    // eslint-disable-next-line @typescript-eslint/explicit-function-return-type, unicorn/consistent-function-scoping -- only how `T` reaches `filter` matters here, not how the wrapper is written.
    const activeOnly = <T extends readonly { active: boolean }[]>(data: T) =>
      pipe(
        data,
        filter(({ active }) => active),
      );

    expectTypeOf(activeOnly([{ active: true }])).toEqualTypeOf<
      { active: true }[]
    >();
  });

  test("`prop` callback on a generic container in data-last", () => {
    // eslint-disable-next-line @typescript-eslint/explicit-function-return-type, unicorn/consistent-function-scoping -- only how `T` reaches `filter` matters here, not how the wrapper is written.
    const activeOnly = <T extends readonly { active: boolean }[]>(data: T) =>
      pipe(data, filter(prop("active")));

    expectTypeOf(activeOnly([{ active: true }])).toEqualTypeOf<
      { active: true }[]
    >();
  });
});

describe("callback data param", () => {
  test("complete in data-first", () => {
    filter([1, 2, 3] as const, (_value, _index, data) => {
      expectTypeOf(data).toEqualTypeOf<readonly [1, 2, 3]>();

      return true;
    });
  });

  test("lazily reconstructed in data-last", () => {
    pipe(
      [1, 2, 3] as const,
      filter((_value, _index, data) => {
        expectTypeOf(data).toEqualTypeOf<readonly [1, 2?, 3?]>();

        return true;
      }),
    );
  });

  test("lazily reconstructed in data-last with a type predicate", () => {
    pipe(
      [1, 2, 3] as const,
      filter((value, _index, data): value is 2 => {
        expectTypeOf(data).toEqualTypeOf<readonly [1, 2?, 3?]>();

        return value === 2;
      }),
    );
  });
});

test("callback items of a tuple with optional items", () => {
  filter($typed<[1?, 2?]>(), (item) => {
    expectTypeOf(item).toEqualTypeOf<1 | 2>();

    return true;
  });
});

test("callback items of a tuple with optional and rest items", () => {
  filter($typed<[1?, ...2[]]>(), (item) => {
    expectTypeOf(item).toEqualTypeOf<1 | 2>();

    return true;
  });
});

test("guard typed on the items of a tuple with optional and rest items", () => {
  expectTypeOf(
    filter($typed<[1?, ...2[]]>(), (item): item is 1 => item === 1),
  ).toEqualTypeOf<[1?]>();
});

describe("known issues!", () => {
  test("last doesn't compile on the result for a generic container", () => {
    // While the container is a type parameter its length is unknown, so
    // `ArrayOfItems` stays unresolved, and computing the return type of `last`
    // from it exceeds the depth that TypeScript allows.

    // @ts-expect-error [ts2589] -- The call is valid, the result is an array of the container's items.
    const lastMatch = <T extends readonly unknown[]>(
      data: T,
      predicate: (item: T[number]) => boolean,
      // eslint-disable-next-line unicorn/consistent-function-scoping -- Intentional! we can only test generic inference via a function.
    ): T[number] | undefined => last(filter(data, predicate));

    expectTypeOf(
      lastMatch($typed<number[]>(), (item) => item > 1),
    ).toEqualTypeOf<number | undefined>();
  });
});
