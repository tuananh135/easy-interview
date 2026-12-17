/**
 * Local, offline replacement for the hosted Cloudflare Worker API.
 *
 * Every `/api/*` call that used to go to the remote backend is answered here
 * from localStorage, so the app runs without sign-in or any server.
 */
import type {
  NotesResponse,
  SavedNote,
  UserInterviewContext,
} from "@/lib/types";

export const LOCAL_USER = {
  id: "local-user",
  email: null as string | null,
  name: "Local user",
  isApproved: true,
  isBanned: false,
};

const NOTES_KEY = "local_backend_notes";
const CONTEXT_KEY = "local_backend_interview_context";

const EMPTY_CONTEXT: UserInterviewContext = {
  interviewNotes: null,
  resumeText: null,
  resumeFileName: null,
  jobDescription: null,
  updatedAt: null,
};

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or unavailable */
  }
}

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function parseBody<T>(init: RequestInit): T {
  try {
    return typeof init.body === "string"
      ? (JSON.parse(init.body) as T)
      : ({} as T);
  } catch {
    return {} as T;
  }
}

function listNotes(url: URL): Response {
  const page = Math.max(1, Number(url.searchParams.get("page")) || 1);
  const limit = Math.max(1, Number(url.searchParams.get("limit")) || 10);
  const q = (url.searchParams.get("q") ?? "").toLowerCase();
  const tag = url.searchParams.get("tag") ?? "";
  const filtered = readJson<SavedNote[]>(NOTES_KEY, []).filter(
    (n) =>
      (!tag || n.tag === tag) && (!q || n.content.toLowerCase().includes(q)),
  );
  const total = filtered.length;
  const body: NotesResponse = {
    notes: filtered.slice((page - 1) * limit, page * limit),
    pagination: {
      page,
      limit,
      total,
      totalPages: total === 0 ? 0 : Math.ceil(total / limit),
    },
  };
  return json(body);
}

function exportNotes(init: RequestInit): Response {
  const { format, noteIds } = parseBody<{
    format?: "markdown" | "pdf";
    noteIds?: string[];
  }>(init);
  const all = readJson<SavedNote[]>(NOTES_KEY, []);
  const notes =
    noteIds && noteIds.length > 0
      ? all.filter((n) => noteIds.includes(n.id))
      : all;
  const markdown = [
    "# Interview notes",
    "",
    ...notes.map(
      (n) =>
        `## ${n.tag || "note"} — ${new Date(n.createdAt).toLocaleString()}\n\n${n.content}\n`,
    ),
  ].join("\n");
  if (format === "pdf") {
    const escaped = markdown
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
    return new Response(
      `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Interview notes</title></head><body><pre style="white-space:pre-wrap;font-family:sans-serif">${escaped}</pre></body></html>`,
      { status: 200, headers: { "Content-Type": "text/html" } },
    );
  }
  return new Response(markdown, {
    status: 200,
    headers: { "Content-Type": "text/markdown" },
  });
}

export async function localApiFetch(
  path: string,
  init: RequestInit = {},
): Promise<Response> {
  if (init.signal?.aborted) {
    throw new DOMException("Aborted", "AbortError");
  }
  const method = (init.method ?? "GET").toUpperCase();
  const url = new URL(path, "http://local");
  const p = url.pathname;

  if (p === "/api/interview-context") {
    if (method === "PATCH") {
      const fields = parseBody<Partial<UserInterviewContext>>(init);
      const next: UserInterviewContext = {
        ...readJson(CONTEXT_KEY, EMPTY_CONTEXT),
        ...fields,
        updatedAt: new Date().toISOString(),
      };
      writeJson(CONTEXT_KEY, next);
      return json({ context: next });
    }
    return json({ context: readJson(CONTEXT_KEY, EMPTY_CONTEXT) });
  }

  if (p === "/api/notes") {
    if (method === "POST") {
      const { content, tag } = parseBody<{ content?: string; tag?: string }>(
        init,
      );
      const note: SavedNote = {
        id: crypto.randomUUID(),
        userId: LOCAL_USER.id,
        content: content ?? "",
        tag: tag ?? "",
        createdAt: new Date().toISOString(),
      };
      writeJson(NOTES_KEY, [note, ...readJson<SavedNote[]>(NOTES_KEY, [])]);
      return json({ note }, 201);
    }
    return listNotes(url);
  }

  if (p.startsWith("/api/notes/") && method === "DELETE") {
    const id = decodeURIComponent(p.slice("/api/notes/".length));
    writeJson(
      NOTES_KEY,
      readJson<SavedNote[]>(NOTES_KEY, []).filter((n) => n.id !== id),
    );
    return json({ success: true });
  }

  if (p === "/api/export") return exportNotes(init);

  if (p === "/api/announcements/active") return json({ announcements: [] });

  // Telemetry, usage reports, announcement dismissals: accepted and dropped.
  return json({ success: true });
}
