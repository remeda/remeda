import type { ItemOf } from "./ItemOf";

export type ReorderedArray<T extends readonly unknown[]> = {
  -readonly [P in keyof T]: ItemOf<T>;
};
