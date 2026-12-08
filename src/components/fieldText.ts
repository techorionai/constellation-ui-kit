/** Lowercases the first character, for the accessible names "Change status" and "Edit description". */
export function lowerFirst(text: string): string {
  return text.charAt(0).toLowerCase() + text.slice(1);
}

/** The text of the error when a save rejects with no message. */
export const SAVE_FAILED_TEXT = 'The change was not saved. Try again.';
