/**
 * Returns a value whose type is exactly `T`. This is the default way to feed a
 * specific type into the function under test in type tests (`*.test-d.ts`), so
 * that the test states the type it is about, without a value to look past:
 *
 *     chunk($typed<string[]>(), 2)
 *     constant($typed<number>())
 *     merge($typed<MyInterface>(), $typed<{ a?: string }>())
 *
 * Pass a plain value instead when:
 *
 * - the test is about what TypeScript infers from that value:
 * `chunk([1, 2, 3], 2)`.
 * - the type is a constant that `as const` can spell: `[1, 2, 3] as const`.
 *
 * It has no implementation, so calling it in a test that runs would throw.
 */
// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- T is supplied explicitly by the caller and surfaced as the return type; making T appear elsewhere would defeat the helper's purpose.
export declare function $typed<T>(): T;
