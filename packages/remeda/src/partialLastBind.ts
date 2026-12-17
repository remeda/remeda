import type { PartialArray } from "./internal/types/PartialArray";
import type { RemedaTypeError } from "./internal/types/RemedaTypeError";
import type { StrictFunction } from "./internal/types/StrictFunction";
import type { Suffixes } from "./internal/types/Suffixes";
import type { TupleParts } from "./internal/types/TupleParts";

type PartialLastBindError<
  Message extends string,
  Metadata = never,
> = RemedaTypeError<"partialLastBind", Message, { metadata: Metadata }>;

// Inside a generic function, `Suffixes` stays deferred on generic rest params
// (`...args: [...Args, Last]`), and TypeScript can't check an argument against
// a deferred conditional type. Through an indexed access it checks the
// argument against the type's constraint instead, where `Args` is `unknown[]`.
type BindableSuffixes<T extends readonly unknown[]> = (T extends unknown
  ? { suffixes: Suffixes<T> }
  : never)["suffixes"];

type RemoveSuffix<
  T extends readonly unknown[],
  Suffix extends readonly unknown[],
> = Suffix extends readonly []
  ? T
  : T extends readonly [...infer TRest, infer TLast]
    ? Suffix extends readonly [...infer SuffixRest, infer SuffixLast]
      ? // A parameter list in a union that the bound argument doesn't fit
        // isn't the one that is called.
        [SuffixLast] extends [TLast]
        ? RemoveSuffix<TRest, SuffixRest>
        : never
      : Suffix extends readonly TLast[]
        ? // Any of Suffix's items can land on TLast, but Suffix can also be
          // empty, which leaves TLast to the bound function.
          [...RemoveSuffix<TRest, Suffix>, TLast]
        : never
    : number extends T["length"]
      ? // T has a rest param last. Inferring its parts keeps this type cheap
        // for TypeScript to relate to an array while T is generic, as it is in
        // this function's body.
        TupleParts<T> extends {
          required: infer Required extends readonly unknown[];
          optional: infer Optional extends readonly unknown[];
          item: infer RestItem;
        }
        ? Suffix extends readonly RestItem[]
          ? // The rest param takes all the bound arguments.
            PassedParams<T>
          : Suffix extends readonly [...infer SuffixRest, infer SuffixLast]
            ? [SuffixLast] extends [RestItem]
              ? RemoveSuffix<PassedParams<T>, SuffixRest>
              : // The rest param can't take the bound argument, so it's left
                // empty.
                RemoveSuffix<[...Required, ...PartialArray<Optional>], Suffix>
            : // Suffix's own rest items line up with T's.
              [TupleParts<Suffix>["item"]] extends [RestItem]
              ? // Its other items bind to the params before T's rest param.
                RemoveSuffix<
                  [...Required, ...PartialArray<Optional>],
                  [
                    ...TupleParts<Suffix>["required"],
                    ...TupleParts<Suffix>["optional"],
                  ]
                >
              : never
        : // `TupleParts` always has these parts.
          never
      : T extends readonly []
        ? // There are bound arguments left but no params to take them: in a
          // union, this parameter list isn't the one that is called.
          never
        : // T has an optional parameter last.
          T extends readonly [...infer TRest, (infer TLast)?]
          ? Suffix extends readonly [...infer SuffixRest, infer SuffixLast]
            ? [SuffixLast] extends [TLast]
              ? RemoveSuffix<PassedParams<TRest>, SuffixRest>
              : // The bound argument can't take TLast's place, so the call
                // ends before it.
                RemoveSuffix<TRest, Suffix>
            : // Suffix ends with rest items, which a parameter list without a
              // rest param can't take all of.
              never
          : // We got passed a parameter list that isn't what we expected; this
            // is an internal error.
            PartialLastBindError<
              "Function parameter list has unexpected shape",
              T
            >;

// The params before a bound argument are always passed, so the optional ones
// become required, still accepting the `undefined` that reading them adds.
type PassedParams<
  T extends readonly unknown[],
  // Removing the optional modifier (`-?`) also strips `undefined` from an item,
  // so each item is wrapped in a tuple that the modifier leaves alone.
  Wrapped = { [Index in keyof T]-?: [T[Index]] },
> = {
  [Index in keyof Wrapped]: Wrapped[Index] extends readonly [infer Item]
    ? Item
    : never;
};

/**
 * Creates a function that calls `func` with `partial` put after the arguments
 * it receives.
 *
 * Can be thought of as "freezing" some portion of a function's arguments,
 * resulting in a new function with a simplified signature.
 *
 * Useful for converting a data-first function to a data-last one.
 *
 * Optional parameters before the bound ones become required (still accepting
 * `undefined`): the bound arguments only reach their parameters when every
 * parameter before them is passed.
 *
 * @param func - The function to wrap.
 * @param partial - The arguments to put after.
 * @returns A partially bound function.
 * @signature
 *    partialLastBind(func, ...partial);
 * @example
 *    const fn = (x: number, y: number, z: number) => x * 100 + y * 10 + z;
 *    const partialFn = partialLastBind(fn, 2, 3);
 *    partialFn(1); //=> 123
 *
 *    const parseBinary = partialLastBind(parseInt, 2);
 *    parseBinary("101"); //=> 5
 *
 *    pipe(
 *      { a: 1 },
 *      // instead of (arg) => JSON.stringify(arg, null, 2)
 *      partialLastBind(JSON.stringify, null, 2),
 *    ); //=> '{\n  "a": 1\n}'
 * @dataFirst
 * @category Function
 * @see partialBind
 */
export function partialLastBind<
  F extends StrictFunction,
  SuffixArgs extends BindableSuffixes<Parameters<F>>,
  RemovedSuffix extends RemoveSuffix<Parameters<F>, SuffixArgs>,
>(
  func: F,
  ...partial: SuffixArgs
): (
  ...rest: RemovedSuffix extends readonly unknown[] ? RemovedSuffix : never
) => ReturnType<F> {
  // @ts-expect-error [ts2345, ts2322] -- TypeScript infers the generic sub-
  // types too eagerly, making itself blind to the fact that the types match
  // here.
  return (...rest) => func(...rest, ...partial);
}
