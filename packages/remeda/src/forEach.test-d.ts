import { expectTypeOf, test } from "vitest";
import { $typed } from "../test/$typed";
import { doNothing } from "./doNothing";
import { forEach } from "./forEach";
import { pipe } from "./pipe";

test("doesn't return anything on dataFirst invocations", () => {
  const result = forEach([1, 2, 3], doNothing());

  // eslint-disable-next-line @typescript-eslint/no-invalid-void-type -- Intentionally
  expectTypeOf(result).toEqualTypeOf<void>();
});

test("passes the item type to the callback", () => {
  pipe(
    [1, 2, 3] as const,
    forEach((x) => {
      expectTypeOf(x).toEqualTypeOf<1 | 2 | 3>();
    }),
  );
});

test("maintains the array shape", () => {
  const data = [1, "a"] as [1 | 2, "a" | "b", ...boolean[]];

  pipe(data, forEach(doNothing()), (x) => {
    expectTypeOf(x).toEqualTypeOf<[1 | 2, "a" | "b", ...boolean[]]>();
  });
});

test("keeps the input readonly, as the result can be the input itself", () => {
  const data = [] as readonly number[];

  pipe(data, forEach(doNothing()), (x) => {
    expectTypeOf(x).toEqualTypeOf<readonly number[]>();
  });
});

test("data param is complete in data-first", () => {
  forEach([1, 2, 3] as const, (_value, _index, data) => {
    expectTypeOf(data).toEqualTypeOf<readonly [1, 2, 3]>();
  });
});

test("data param is lazily reconstructed in data-last", () => {
  pipe(
    [1, 2, 3] as const,
    forEach((_value, _index, data) => {
      expectTypeOf(data).toEqualTypeOf<readonly [1, 2?, 3?]>();
    }),
  );
});

test("inline array of differently-shaped objects", () => {
  forEach([{ a: 1 }, { a: 2, b: "x" }], ({ b }) => {
    expectTypeOf(b).toEqualTypeOf<string | undefined>();
  });
});

test("callback items of a tuple with optional items", () => {
  forEach($typed<[1?, 2?]>(), (item) => {
    expectTypeOf(item).toEqualTypeOf<1 | 2>();
  });
});
