export type SearchParams = Promise<{ q?: string | string[] }>;

/** "Contains this text" for SQL. % and _ are wildcards there, so they are escaped. */
export const toPattern = (text: string) => `%${text.replace(/[\\%_]/g, "\\$&")}%`;

/** The search word from the address bar. */
export async function readSearch(params: SearchParams): Promise<string> {
  const { q } = await params;
  return typeof q === "string" ? q.trim().slice(0, 80) : "";
}
