/**
 * Whether the TypeScript version checking the code maps the rest items of a
 * tuple, and each item after them, at their own index instead of at `number`,
 * as TypeScript 5.3 and earlier do. A mapped type then reads each of those
 * items as the union of all of them.
 *
 * Types that work around it branch on this first. It has no type parameters,
 * so TypeScript resolves such a branch once, where it's declared, instead of
 * at every use.
 *
 * @see https://github.com/microsoft/TypeScript/pull/57031
 */
// TODO [>2]: Remove, with the workarounds that use it, once the minimum TypeScript version is 5.4.
export type MapsRestItemsAtIndex =
  MappedKeys<[...unknown[], unknown]> extends [...number[], number]
    ? false
    : true;

// A mapped type only keeps the shape of a tuple it maps through a type
// parameter.
type MappedKeys<T> = { [Index in keyof T]: Index };
