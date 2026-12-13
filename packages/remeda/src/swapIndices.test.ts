import { describe, expect, test } from "vitest";
import { swapIndices } from "./swapIndices";

describe("data_first", () => {
  test("swap array", () => {
    expect(swapIndices([1, 2, 3, 4, 5], 0, -1)).toStrictEqual([5, 2, 3, 4, 1]);
  });

  test("swap string", () => {
    expect(swapIndices("apple", 0, 1)).toBe("paple");
  });

  test("fails gracefully on NaN indices", () => {
    expect(swapIndices("apple", NaN, 1)).toBe("apple");
    expect(swapIndices("apple", 1, NaN)).toBe("apple");
    expect(swapIndices("apple", NaN, NaN)).toBe("apple");
  });

  test("fails gracefully on overflow indices", () => {
    expect(swapIndices("apple", 100, 1)).toBe("apple");
    expect(swapIndices("apple", 1, 100)).toBe("apple");
    expect(swapIndices("apple", 200, 300)).toBe("apple");
  });

  test("fails gracefully on indices at the exact length boundary", () => {
    expect(swapIndices([1, 2, 3], 3, 0)).toStrictEqual([1, 2, 3]);
    expect(swapIndices([1, 2, 3], 0, 3)).toStrictEqual([1, 2, 3]);
    expect(swapIndices("apple", 5, 0)).toBe("apple");
  });

  describe("non-integer indices are truncated", () => {
    test("positive", () => {
      expect(swapIndices([1, 2, 3], 0.5, 2.9)).toStrictEqual([3, 2, 1]);
    });

    test("negative, before counting from the end", () => {
      expect(swapIndices([1, 2, 3], -1.5, 0)).toStrictEqual([3, 2, 1]);
    });

    test("negative above -1, to the first index", () => {
      expect(swapIndices([1, 2, 3], -0.5, 2)).toStrictEqual([3, 2, 1]);
    });

    test("to the length, out of bounds", () => {
      expect(swapIndices([1, 2, 3], 3.5, 0)).toStrictEqual([1, 2, 3]);
    });

    test("on a string", () => {
      expect(swapIndices("apple", 0.5, 1)).toBe("paple");
    });
  });
});

describe("data_last", () => {
  test("swap array", () => {
    expect(swapIndices(-1, 4)([1, 2, 3, 4, 5])).toStrictEqual([1, 2, 3, 4, 5]);
  });

  test("swap string", () => {
    expect(swapIndices(0, -1)("apple")).toBe("eppla");
  });
});
