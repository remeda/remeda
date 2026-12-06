import { parse as markedParse, type MarkedOptions } from "marked";

const MARKED_OPTIONS = {
  gfm: true,
} satisfies MarkedOptions;

/**
 * Convert markdown to HTML using marked. The output isn't sanitized, so the
 * markdown must come from a trusted source.
 */
export async function asHtml(markdown: string): Promise<string> {
  return await markedParse(markdown, MARKED_OPTIONS);
}
