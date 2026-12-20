import type { PartialArray } from "./internal/types/PartialArray";
import type { StrictFunction } from "./internal/types/StrictFunction";
import type { Suffixes } from "./internal/types/Suffixes";
import type { TupleParts } from "./internal/types/TupleParts";

type BindableSuffixes<T extends readonly unknown[]> = (T extends unknown
  ? {
      // Inside a generic function, `Suffixes` stays deferred on generic rest
      // params (`...args: [...Args, Tail]`), and TypeScript can't check an
      // argument against a deferred conditional type. Through an indexed
      // access it checks the argument against the type's constraint instead,
      // where `Args` is `unknown[]`.
      readonly suffixes: Suffixes<T>;
    }
  : never)["suffixes"];

type RemoveSuffix<
  T extends readonly unknown[],
  Suffix,
  // What remains of `T` when its rest param takes fewer of the items of
  // `Suffix`. It's only set while the rest param takes items, as an accumulator
  // so that the recursion stays in tail position.
  Output = never,
> = Suffix extends readonly []
  ? // Nothing left to remove.
    T
  : T extends readonly [...infer TRemaining, infer TTail]
    ? // `T` has a required parameter last.
      Suffix extends readonly [...infer SuffixRemaining, infer SuffixTail]
      ? // Both `T` and `Suffix` have a required item we can compare.
        [SuffixTail] extends [TTail]
        ? // `Suffix` matches `T` on the last required parameter, we "consume"
          // it and recurse further.
          RemoveSuffix<TRemaining, SuffixRemaining>
        : // `Suffix` and `T` don't agree on a required param so it isn't a
          // valid suffix of it.
          never
      : Suffix extends readonly TTail[]
        ? // `Suffix` is an array of `T`'s last required parameter. It matches,
          // but its length isn't known so we skip this item and treat the
          // output as if it didn't match, and we recurse with `Suffix` to the
          // rest of `T`.
          [...RemoveSuffix<TRemaining, Suffix>, TTail]
        : never
    : // `T` doesn't have a required suffix, it either ends with rest item or an
      // optional item.
      number extends T["length"]
      ? // `T` has a rest parameter.
        Suffix extends readonly TupleParts<T>["item"][]
        ? // `Suffix` matches `T`'s rest parameter, but because it can always
          // take more items, what we have remaining before it is all of `T`,
          // now with its optional params always passed.
          RequiredWithUndefined<T>
        : Suffix extends readonly [...infer SuffixRemaining, infer SuffixTail]
          ? [SuffixTail] extends [TupleParts<T>["item"]]
            ? // `Suffix` has a required element that matches `T`'s rest param
              // so we "consume" it and continue recursively. The rest param
              // only takes it when all optional params are passed.
              RemoveSuffix<
                RequiredWithUndefined<T>,
                SuffixRemaining,
                // The element could also belong to one of the params before the
                // rest param, effectively matching the rest item with 0 items.
                | Output
                | RemoveSuffix<
                    [
                      ...TupleParts<T>["required"],
                      ...PartialArray<TupleParts<T>["optional"]>,
                    ],
                    Suffix
                  >
              >
            : // On a mismatch on the rest param we try to see if the params
              // before it match `Suffix`, effectively matching the rest item
              // with 0 items.
              | Output
              | RemoveSuffix<
                  [
                    ...TupleParts<T>["required"],
                    ...PartialArray<TupleParts<T>["optional"]>,
                  ],
                  Suffix
                >
          : [TupleParts<Suffix>["item"]] extends [TupleParts<T>["item"]]
            ? // `Suffix` is a prefix array which matches `T` on the rest
              // element, so we recurse into the params before it which still
              // need to match.
              | Output
              | RemoveSuffix<
                  [
                    ...TupleParts<T>["required"],
                    ...PartialArray<TupleParts<T>["optional"]>,
                  ],
                  [
                    ...TupleParts<Suffix>["required"],
                    ...TupleParts<Suffix>["optional"],
                  ]
                >
            : // `Suffix`'s rest item doesn't match `T`'s rest item, so there's
              // nothing to add to the output.
              Output
      : T extends readonly []
        ? // `T` is empty while `Suffix` isn't, meaning that it isn't a valid
          // suffix of it.
          never
        : T extends readonly [...infer TRemaining, (infer TTail)?]
          ? // `T` has an optional parameter last.
            Suffix extends readonly [...infer SuffixRemaining, infer SuffixTail]
            ? // `Suffix` has required items which could be checked concretely
              // against the last optional item.
              [SuffixTail] extends [TTail]
              ? // On a match we "consume" the item and continue recursively on
                // the rest of `Suffix` and of `T`, which now always has its
                // optional params passed.
                RemoveSuffix<RequiredWithUndefined<TRemaining>, SuffixRemaining>
              : // On a mismatch the optional item is left out, and we try to
                // match `Suffix` with the params before it.
                RemoveSuffix<TRemaining, Suffix>
            : // `Suffix` ends with rest items, which a parameter list without
              // a rest param can't take all of.
              never
          : // Unreachable! Every parameter list has one of the shapes above.
            never;

// The params before a bound argument are always passed, so the optional ones
// become required, still accepting the `undefined` that reading them adds.
type RequiredWithUndefined<
  T,
  // Removing the optional modifier (`-?`) also strips `undefined` from an item,
  // so each item is wrapped in a tuple that the modifier leaves alone.
  Wrapped = { [Index in keyof T]-?: [T[Index]] },
> = {
  [Index in keyof Wrapped]: Wrapped[Index] extends readonly [infer Item]
    ? // Unwrapped.
      Item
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
export const partialLastBind =
  <F extends StrictFunction, Suffix extends BindableSuffixes<Parameters<F>>>(
    func: F,
    ...partial: Suffix
  ): ((
    // eslint-disable-next-line @typescript-eslint/prefer-readonly-parameter-types -- These are the rest of `func`'s params, which TypeScript types as a mutable tuple.
    ...rest: RemoveSuffix<Parameters<F>, Suffix>
  ) => ReturnType<F>) =>
  (...rest) =>
    // @ts-expect-error [ts2322] -- TypeScript infers the return type too
    // eagerly, making itself blind to the fact that the types match here.
    func(
      // @ts-expect-error [ts2345] -- TypeScript infers the parameters too
      // eagerly, making itself blind to the fact that the types match here.
      ...rest,
      ...partial,
    );
