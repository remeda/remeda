import { describe, expect, test } from "vitest";
import { identity } from "./identity";
import { nthBy } from "./nthBy";
import { pipe } from "./pipe";

describe("runtime (dataFirst)", () => {
  test("works", () => {
    const data = [2, 1, 3];

    expect(nthBy(data, 0, identity())).toBe(1);
    expect(nthBy(data, 1, identity())).toBe(2);
    expect(nthBy(data, 2, identity())).toBe(3);
  });

  test("handles negative indexes", () => {
    const data = [2, 1, 3];

    expect(nthBy(data, -1, identity())).toBe(3);
    expect(nthBy(data, -2, identity())).toBe(2);
    expect(nthBy(data, -3, identity())).toBe(1);
  });

  test.each([3, 100, -4, -100])(
    "returns undefined for out-of-range index %i",
    (index) => {
      expect(nthBy([1, 2, 3], index, identity())).toBeUndefined();
    },
  );

  describe("non-integer indices are truncated", () => {
    test("positive", () => {
      expect(nthBy([3, 1, 2], 1.5, identity())).toBe(2);
    });

    test("negative, before counting from the end", () => {
      expect(nthBy([3, 1, 2], -2.5, identity())).toBe(2);
    });

    test("negative above -1, to the first index", () => {
      expect(nthBy([3, 1, 2], -0.5, identity())).toBe(1);
    });

    test("to the length, out of bounds", () => {
      expect(nthBy([3, 1, 2], 3.5, identity())).toBeUndefined();
    });

    test("on a sorted input", () => {
      expect(nthBy([1, 2, 3], 1.5, identity())).toBe(2);
    });
  });

  test("reads a NaN index as 0", () => {
    expect(nthBy([3, 1, 2], NaN, identity())).toBe(1);
  });

  test("leaves the input unchanged", () => {
    const data = [3, 1, 2];
    nthBy(data, 0, identity());

    expect(data).toStrictEqual([3, 1, 2]);
  });

  test("works with complex order rules", () => {
    const data = ["aaaa", "b", "bb", "a", "aaa", "bbbb", "aa", "bbb"] as const;

    expect(nthBy(data, 0, (a) => a.length, identity())).toBe("a");
    expect(nthBy(data, 1, (a) => a.length, identity())).toBe("b");
    expect(nthBy(data, 2, (a) => a.length, identity())).toBe("aa");
    expect(nthBy(data, 3, (a) => a.length, identity())).toBe("bb");
    expect(nthBy(data, 4, (a) => a.length, identity())).toBe("aaa");
    expect(nthBy(data, 5, (a) => a.length, identity())).toBe("bbb");
    expect(nthBy(data, 6, (a) => a.length, identity())).toBe("aaaa");
    expect(nthBy(data, 7, (a) => a.length, identity())).toBe("bbbb");
  });
});

describe("runtime (dataLast)", () => {
  test("works", () => {
    const data = [2, 1, 3];

    expect(pipe(data, nthBy(0, identity()))).toBe(1);
    expect(pipe(data, nthBy(1, identity()))).toBe(2);
    expect(pipe(data, nthBy(2, identity()))).toBe(3);
  });

  test("handles negative indexes", () => {
    const data = [2, 1, 3];

    expect(pipe(data, nthBy(-1, identity()))).toBe(3);
    expect(pipe(data, nthBy(-2, identity()))).toBe(2);
    expect(pipe(data, nthBy(-3, identity()))).toBe(1);
  });

  test.each([3, 100, -4, -100])(
    "returns undefined for out-of-range index %i",
    (index) => {
      expect(pipe([1, 2, 3], nthBy(index, identity()))).toBeUndefined();
    },
  );

  test("leaves the input unchanged", () => {
    const data = [3, 1, 2];
    pipe(data, nthBy(0, identity()));

    expect(data).toStrictEqual([3, 1, 2]);
  });

  test("works with complex order rules", () => {
    const data = ["aaaa", "b", "bb", "a", "aaa", "bbbb", "aa", "bbb"] as const;

    expect(
      pipe(
        data,
        nthBy(0, (a) => a.length, identity()),
      ),
    ).toBe("a");
    expect(
      pipe(
        data,
        nthBy(1, (a) => a.length, identity()),
      ),
    ).toBe("b");
    expect(
      pipe(
        data,
        nthBy(2, (a) => a.length, identity()),
      ),
    ).toBe("aa");
    expect(
      pipe(
        data,
        nthBy(3, (a) => a.length, identity()),
      ),
    ).toBe("bb");
    expect(
      pipe(
        data,
        nthBy(4, (a) => a.length, identity()),
      ),
    ).toBe("aaa");
    expect(
      pipe(
        data,
        nthBy(5, (a) => a.length, identity()),
      ),
    ).toBe("bbb");
    expect(
      pipe(
        data,
        nthBy(6, (a) => a.length, identity()),
      ),
    ).toBe("aaaa");
    expect(
      pipe(
        data,
        nthBy(7, (a) => a.length, identity()),
      ),
    ).toBe("bbbb");
  });

  test("a desc order rule", () => {
    expect(pipe([2, 1, 3], nthBy(0, [identity(), "desc"]))).toBe(3);
  });
});
