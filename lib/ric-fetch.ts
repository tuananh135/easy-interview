/**
 * API fetch used by the renderer. There is no hosted backend: every `/api/*`
 * call is answered locally (see lib/local-backend.ts).
 */
import { localApiFetch } from "@/lib/local-backend";

export function ricFetch(
  path: string,
  init: RequestInit = {},
): Promise<Response> {
  return localApiFetch(path, init);
}
