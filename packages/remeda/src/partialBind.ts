import type { Prefixes } from "./internal/types/Prefixes";
import type { StrictFunction } from "./internal/types/StrictFunction";
import type { TupleParts } from "./internal/types/TupleParts";

type BindablePrefixes<T extends readonly unknown[]> = (T extends unknown
  ? {
      // Inside a generic function, `Prefixes` stays deferred on generic rest
      // params (`...args: Args`), and TypeScript can't check an argument
      // against a deferred conditional type. Through an indexed access it
      // checks the argument against the type's constraint instead, where
      // `Args` is `unknown[]`.
      readonly prefixes:
        | Prefixes<T>
        // A generic rest item (`...items: Item[]`) also keeps parts of
        // `Prefixes` deferred, so the prefixes of the required params are
        // listed on their own.
        | Prefixes<TupleParts<T>["required"]>;
    }
  : never)["prefixes"];

type RemovePrefix<
  T,
  Prefix,
  // What remains of `T` when its rest param takes fewer of the items of
  // `Prefix`. It's only set while the rest param takes items, as an accumulator
  // so that the recursion stays in tail position.
  Output = never,
> = Prefix extends readonly []
  ? // Nothing left to remove.
    T
  : T extends readonly []
    ? // `T` is empty while `Prefix` isn't, meaning that it isn't a valid
      // prefix of it.
      never
    : T extends readonly [infer THead, ...infer TRemaining]
      ? // `T` has required parameters.
        Prefix extends readonly [infer PrefixHead, ...infer PrefixRemaining]
        ? // Both `T` and `Prefix` have a required item we can compare.
          [PrefixHead] extends [THead]
          ? // `Prefix` matches `T` on the first required parameter, we
            // "consume" it and recurse further.
            RemovePrefix<TRemaining, PrefixRemaining>
          : // `Prefix` and `T` don't agree on a required param so it isn't a
            // valid prefix of it.
            never
        : Prefix extends readonly THead[]
          ? // `Prefix` is an array of `T`'s first required parameter. It
            // matches, but its length isn't known so we skip this item
            // and treat the output as if it didn't match, and we recurse with
            // `Prefix` to the rest of `T`.
            [THead, ...RemovePrefix<TRemaining, Prefix>]
          : never
      : // `T` doesn't have required parameters, it either has optional
        // parameters and/or a rest parameter, or a rest parameter followed by
        // required parameters.
        T extends readonly [...unknown[], unknown]
        ? // `T` has a rest parameter and a non-empty required suffix.
          Prefix extends readonly TupleParts<T>["item"][]
          ? // `Prefix` matches `T`'s rest param, but because it can always take
            // more items, what we have remaining after it is exactly `T`.
            T
          : Prefix extends readonly [infer PrefixHead, ...infer PrefixRemaining]
            ? [PrefixHead] extends [TupleParts<T>["item"]]
              ? // `Prefix` has a required element that matches `T`'s rest param
                // so we "consume" it and continue recursively.
                RemovePrefix<
                  T,
                  PrefixRemaining,
                  // The element could also belong to one of the params after
                  // the rest param, effectively matching the rest item with 0
                  // items.
                  Output | RemovePrefix<TupleParts<T>["suffix"], Prefix>
                >
              : // On a mismatch on the rest param we try to see if the suffix
                // matches `Prefix`, effectively matching the rest item with 0
                // items.
                Output | RemovePrefix<TupleParts<T>["suffix"], Prefix>
            : [TupleParts<Prefix>["item"]] extends [TupleParts<T>["item"]]
              ? // `Prefix` is a suffix array which matches `T` on the rest
                // element, so we recurse into the suffix which still needs to
                // match.
                | Output
                | RemovePrefix<
                    TupleParts<T>["suffix"],
                    TupleParts<Prefix>["suffix"]
                  >
              : // `Prefix`'s rest item doesn't match `T`'s rest item, so there's
                // nothing to add to the output.
                Output
        : // `T` doesn't have a suffix so it either is an optional tuple, a
          // simple array, or has both parts.
          //
          // NOTE: We access the item directly via `T[0]` instead of using
          // `infer THead` to allow the internal-only "missing" type to match
          // directly instead of being stripped by `infer`.
          T extends readonly [unknown?, ...infer TRemaining]
          ? // `T` has optional parameters and/or a rest parameter.
            Prefix extends readonly [infer PrefixHead, ...infer PrefixRemaining]
            ? // `Prefix` has required items which could be checked concretely
              // against the next optional item.
              [PrefixHead] extends [T[0]]
              ? // On a match we "consume" the item and continue recursively on
                // the rest of `T` and the `Prefix`.
                RemovePrefix<TRemaining, PrefixRemaining>
              : // On a mismatch the `Prefix` isn't valid for `T`.
                never
            : Prefix extends readonly T[0][]
              ? // `Prefix` is an array that matches `T`'s next item.
                TupleParts<T>["optional"] extends readonly []
                ? // At this point we know `T` doesn't have a required part, an
                  // optional part, or a suffix part, and that `T` isn't empty,
                  // so `T` is a simple array that matches `Prefix`.
                  T
                : // We've matched the current optional item in `T`, which can
                  // be left out, and can continue to the next item recursively.
                  RemovePrefix<TRemaining, Prefix>
              : // `Prefix` doesn't match the current optional or rest item of
                // `T`.
                never
          : // Unreachable! Every parameter list has one of the shapes above.
            never;

/**
 * Creates a function that calls `func` with `partial` put before the arguments
 * it receives.
 *
 * Can be thought of as "freezing" some portion of a function's arguments,
 * resulting in a new function with a simplified signature.
 *
 * @param func - The function to wrap.
 * @param partial - The arguments to put before.
 * @returns A partially bound function.
 * @signature
 *    partialBind(func, ...partial);
 * @example
 *    const fn = (x: number, y: number, z: number) => x * 100 + y * 10 + z;
 *    const partialFn = partialBind(fn, 1, 2);
 *    partialFn(3); //=> 123
 *
 *    const logWithPrefix = partialBind(console.log, "[prefix]");
 *    logWithPrefix("hello"); //=> "[prefix] hello"
 * @dataFirst
 * @category Function
 * @see partialLastBind
 */
export const partialBind =
  <F extends StrictFunction, Prefix extends BindablePrefixes<Parameters<F>>>(
    func: F,
    ...partial: Prefix
  ): ((
    // eslint-disable-next-line @typescript-eslint/prefer-readonly-parameter-types -- These are the rest of `func`'s params, which TypeScript types as a mutable tuple.
    ...rest: RemovePrefix<Parameters<F>, Prefix>
  ) => ReturnType<F>) =>
  (...rest) =>
    // @ts-expect-error [ts2322] -- TypeScript infers the return type too
    // eagerly, making itself blind to the fact that the types match here.
    func(
      // @ts-expect-error [ts2345] -- TypeScript infers the parameters too
      // eagerly, making itself blind to the fact that the types match here.
      ...partial,
      ...rest,
    );
