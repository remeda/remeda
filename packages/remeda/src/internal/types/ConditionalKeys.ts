import type {
  IsAny,
  IsNever,
  OmitIndexSignature,
  PickIndexSignature,
} from "type-fest";

/**
 * The keys of `T` whose value type, as a whole, extends `Condition`. A key
 * with a union value type is included only if every member extends it.
 *
 * Based on type-fest's `ConditionalKeys` (in its default, strict, mode).
 */
export type ConditionalKeys<T, Condition> =
  // Without the `infer` indirection, generic code can't use a key constrained
  // by this type to index `T` (e.g., `groupByProp`'s implementation).
  [T] extends [infer Base]
    ? IsAny<Base> extends true
      ? keyof Base
      : IsNever<Base> extends true
        ? never
        : | MatchingKeys<Base, Condition, keyof Base>
          // An index signature widens `keyof` (e.g., `string` becomes
          // `string | number`), swallowing the declared literal keys it
          // covers, so those are matched again on their own.
          | ([keyof PickIndexSignature<Base>] extends [never]
              ? never
              : MatchingKeys<Base, Condition, keyof OmitIndexSignature<Base>>)
    : never;

type MatchingKeys<T, Condition, Keys> = keyof {
  [
    Key in Keys & keyof T as ValueExtends<T[Key], Condition> extends true
      ? Key
      : never
  ]: never;
};

// `never` is the empty union, so as a value type it would extend any
// condition; here it only extends `never` and the top types.
type ValueExtends<T, Condition> =
  IsNever<T> extends true
    ? unknown extends Condition
      ? true
      : IsNever<Condition>
    : [T] extends [Condition]
      ? true
      : false;
