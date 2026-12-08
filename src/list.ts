/**
 * The range text of a list page (guideline section 9.7). `first` is the 1-based position of the
 * first item and `count` is the number of items on the page. Examples: "1 to 25 of 140" and
 * "26 to 50" (with no total). With `count` 0 it returns an empty string.
 */
export function formatListRange(first: number, count: number, total?: number): string {
  if (count <= 0) return '';
  const range = `${first} to ${first + count - 1}`;
  return total === undefined ? range : `${range} of ${total}`;
}
