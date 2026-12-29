export type { Section } from "../core/types.ts";
import { filePolicy } from "../core/files.ts";
import { dispatch } from "../core/registry.ts";
export const { allowed, maxSize } = filePolicy;
export async function read(file: File, progress: (message: string) => void) {
  return dispatch("document-parser", await dispatch("file-import", file), {
    progress,
  });
}
export const download = (link: string) => dispatch("link-import", link);
