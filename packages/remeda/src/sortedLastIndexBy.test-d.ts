import { describe, expectTypeOf, test } from "vitest";
import { $typed } from "../test/$typed";
import { defaultTo } from "./defaultTo";
import { identity } from "./identity";
import { map } from "./map";
import { pipe } from "./pipe";
import { prop } from "./prop";
import { sortedLastIndexBy } from "./sortedLastIndexBy";

type Status = "active" | "inactive" | "pending";

describe("dataFirst", () => {
  test("a literal item among literal union items", () => {
    expectTypeOf(
      sortedLastIndexBy([] as Status[], "active", identity()),
    ).toEqualTypeOf<number>();
  });

  test("an item wider than the items", () => {
    expectTypeOf(
      sortedLastIndexBy([] as ("a" | "b")[], "c", identity()),
    ).toEqualTypeOf<number>();
  });

  test("rejects an item unrelated to the items", () => {
    // @ts-expect-error [ts2769] -- The items aren't numbers like the item.
    sortedLastIndexBy(["a"], 2, identity());
  });
});

describe("dataLast", () => {
  test("a literal item among wider items", () => {
    expectTypeOf(
      pipe([1, 3, 5], sortedLastIndexBy(2, identity())),
    ).toEqualTypeOf<number>();
  });

  test("an item wider than the items", () => {
    expectTypeOf(
      pipe([] as ("a" | "b")[], sortedLastIndexBy("c", identity())),
    ).toEqualTypeOf<number>();
  });

  test("as a callback", () => {
    expectTypeOf(
      map([] as (readonly number[])[], sortedLastIndexBy(2, identity())),
    ).toEqualTypeOf<number[]>();
  });

  test("value functions receive the item's type", () => {
    pipe(
      [{ a: 5 }, { a: 1 }],
      sortedLastIndexBy({ a: 2 }, (item, _index, data) => {
        expectTypeOf(item).toEqualTypeOf<{ a: number }>();
        expectTypeOf(data).toEqualTypeOf<{ a: number }[]>();

        return item.a;
      }),
    );
  });

  test("a literal item outside a tuple's literal items", () => {
    expectTypeOf(
      pipe([1, 3, 5] as const, sortedLastIndexBy(2, identity())),
    ).toEqualTypeOf<number>();
  });

  test("a literal item inside a tuple's literal items", () => {
    expectTypeOf(
      pipe([1, 3, 5] as const, sortedLastIndexBy(3, identity())),
    ).toEqualTypeOf<number>();
  });

  test("a literal item among literal union items", () => {
    expectTypeOf(
      pipe([] as Status[], sortedLastIndexBy("active", identity())),
    ).toEqualTypeOf<number>();
  });

  test("a literal item with an inline value function", () => {
    expectTypeOf(
      pipe(
        [] as Status[],
        sortedLastIndexBy("active", (status) => status.length),
      ),
    ).toEqualTypeOf<number>();
  });

  test("a literal item with a value function typed on literal union items", () => {
    expectTypeOf(
      pipe(
        [] as Status[],
        sortedLastIndexBy("active", (status: Status) => status.length),
      ),
    ).toEqualTypeOf<number>();
  });

  test("an object item with a literal union prop", () => {
    type Task = {
      readonly priority: "high" | "low" | "medium";
      readonly score: number;
    };

    expectTypeOf(
      pipe(
        [] as Task[],
        sortedLastIndexBy({ priority: "high", score: 2 }, (task) => task.score),
      ),
    ).toEqualTypeOf<number>();
  });

  test("an undefined item among possibly undefined items", () => {
    expectTypeOf(
      pipe(
        [] as (number | undefined)[],
        sortedLastIndexBy(undefined, defaultTo(0)),
      ),
    ).toEqualTypeOf<number>();
  });

  test("a subtype item among supertype items", () => {
    type Animal = { readonly name: string };
    type Dog = Animal & { readonly breed: string };

    expectTypeOf(
      pipe([] as Animal[], sortedLastIndexBy($typed<Dog>(), prop("name"))),
    ).toEqualTypeOf<number>();
  });

  test("rejects an item unrelated to the items", () => {
    // @ts-expect-error [ts2322] -- The items aren't numbers like the item.
    pipe(["a"], sortedLastIndexBy(2, identity()));
  });

  test("rejects a value function reading a prop the item lacks", () => {
    // @ts-expect-error [ts2769] -- The item has no `a` for the value function to read.
    pipe([{ a: 5, b: 1 }], sortedLastIndexBy({ b: 2 }, prop("a")));
  });
});

describe("union of arrays", () => {
  test("data-first", () => {
    sortedLastIndexBy([] as number[] | string[], 2, (item, _index, data) => {
      expectTypeOf(item).toEqualTypeOf<number | string>();
      expectTypeOf(data).toEqualTypeOf<number[] | string[]>();

      return item;
    });
  });

  test("data-last", () => {
    pipe(
      [] as number[] | string[],
      sortedLastIndexBy(2, (item, _index, data) => {
        expectTypeOf(item).toEqualTypeOf<number | string>();
        expectTypeOf(data).toEqualTypeOf<number[] | string[]>();

        return item;
      }),
    );
  });

  describe("rejects an item unrelated to the items", () => {
    test("data-first", () => {
      // @ts-expect-error [ts2769] -- The items aren't booleans like the item.
      sortedLastIndexBy([] as number[] | string[], true, identity());
    });

    test("data-last", () => {
      // @ts-expect-error [ts2345] -- The items aren't booleans like the item.
      pipe([] as number[] | string[], sortedLastIndexBy(true, identity()));
    });
  });
});

test("inline array of differently-shaped objects", () => {
  sortedLastIndexBy([{ a: 1 }, { a: 2, b: "x" }], { a: 1 }, ({ a, b }) => {
    expectTypeOf(b).toEqualTypeOf<string | undefined>();

    return a;
  });
});

test("callback items of a tuple with optional items", () => {
  sortedLastIndexBy($typed<[1?, 2?]>(), 1, (item) => {
    expectTypeOf(item).toEqualTypeOf<1 | 2>();

    return item;
  });
});

describe("known issues!", () => {
  test("a value function typed on an item wider than the items", () => {
    // The item isn't one of the items, so `T` is inferred from the item alone,
    // widening the literal to its primitive (`string`), which the value
    // function's parameter doesn't accept. Typing the item
    // (`"c" as "a" | "b" | "c"`) avoids the widening, and an unannotated value
    // function takes the widened type.
    pipe(
      [] as ("a" | "b")[],
      // @ts-expect-error [ts2769] -- The call is valid, the value function accepts the item and every one of the items.
      sortedLastIndexBy("c", (letter: "a" | "b" | "c") => letter.length),
    );
  });
});
