import type { Prefixes } from "./internal/types/Prefixes";
import type { RemedaTypeError } from "./internal/types/RemedaTypeError";
import type { StrictFunction } from "./internal/types/StrictFunction";
import type { TupleParts } from "./internal/types/TupleParts";

type PartialBindError<
  Message extends string,
  Metadata = never,
> = RemedaTypeError<"partialBind", Message, { metadata: Metadata }>;

// Inside a generic function, `Prefixes` stays deferred on generic rest params
// (`...args: Args`), and TypeScript can't check an argument against a deferred
// conditional type. Through an indexed access it checks the argument against
// the type's constraint instead, where `Args` is `unknown[]`.
type BindablePrefixes<T extends readonly unknown[]> = (T extends unknown
  ? {
      prefixes:
        | Prefixes<T>
        // A generic rest item (`...items: Item[]`) also keeps parts of
        // `Prefixes` deferred, so the prefixes of the required params are
        // listed on their own.
        | Prefixes<TupleParts<T>["required"]>;
    }
  : never)["prefixes"];

type RemovePrefix<
  T extends readonly unknown[],
  Prefix extends readonly unknown[],
> = Prefix extends readonly []
  ? T
  : T extends readonly [infer THead, ...infer TRest]
    ? Prefix extends readonly [infer PrefixHead, ...infer PrefixRest]
      ? // A parameter list in a union that the bound argument doesn't fit
        // isn't the one that is called.
        [PrefixHead] extends [THead]
        ? RemovePrefix<TRest, PrefixRest>
        : never
      : Prefix extends readonly THead[]
        ? // Any of Prefix's items can land on THead, but Prefix can also be
          // empty, which leaves THead to the bound function.
          [THead, ...RemovePrefix<TRest, Prefix>]
        : never
    : T extends readonly [...unknown[], unknown]
      ? // T has a rest param first, followed by required params. Inferring
        // its parts keeps this type cheap for TypeScript to relate to an array
        // while T is generic, as it is in this function's body.
        TupleParts<T> extends {
          item: infer RestItem;
          suffix: infer AfterRest extends readonly unknown[];
        }
        ? Prefix extends readonly RestItem[]
          ? // The rest param takes all the bound arguments.
            T
          : Prefix extends readonly [infer PrefixHead, ...infer PrefixRest]
            ? [PrefixHead] extends [RestItem]
              ? RemovePrefix<T, PrefixRest>
              : // The rest param can't take the bound argument, so it's left
                // empty.
                RemovePrefix<AfterRest, Prefix>
            : // Prefix's own rest items line up with T's.
              [TupleParts<Prefix>["item"]] extends [RestItem]
              ? // Its other items bind to the params after T's rest param.
                RemovePrefix<AfterRest, TupleParts<Prefix>["suffix"]>
              : never
        : // `TupleParts` always has these parts.
          never
      : T extends readonly []
        ? // There are bound arguments left but no params to take them: in a
          // union, this parameter list isn't the one that is called.
          never
        : // T has an optional parameter first, or only a rest param; both
          // cases are similar.
          // The first item is read through its index: inferring it fails on
          // arrays of TypeScript's internal `missing` type (see `TupleParts`).
          T extends readonly [unknown?, ...infer TRest]
          ? Prefix extends readonly [infer PrefixHead, ...infer PrefixRest]
            ? [PrefixHead] extends [T[0]]
              ? RemovePrefix<TRest, PrefixRest>
              : never
            : // Prefix starts with rest items, so every param they can reach,
              // up to T's rest param, has to take them.
              Prefix extends readonly T[0][]
              ? T extends TRest
                ? // T is only its rest param.
                  TRest
                : RemovePrefix<TRest, Prefix>
              : never
          : // We got passed a parameter list that isn't what we expected; this
            // is an internal error.
            PartialBindError<"Function parameter list has unexpected shape", T>;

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
export function partialBind<
  F extends StrictFunction,
  PrefixArgs extends BindablePrefixes<Parameters<F>>,
  RemovedPrefix extends RemovePrefix<Parameters<F>, PrefixArgs>,
>(
  func: F,
  ...partial: PrefixArgs
): (
  ...rest: RemovedPrefix extends readonly unknown[] ? RemovedPrefix : never
) => ReturnType<F> {
  // @ts-expect-error [ts2345, ts2322] -- TypeScript infers the generic sub-
  // types too eagerly, making itself blind to the fact that the types match
  // here.
  return (...rest) => func(...partial, ...rest);
}
