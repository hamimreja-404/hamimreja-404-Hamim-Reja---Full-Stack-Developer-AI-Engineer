// Client for the TARS backend. The browser only sends the new message plus a session id;
// the server manages the Gemini conversation and shared knowledge store.
const API_BASE = (import.meta.env.VITE_API_URL || "/api").replace(/\/$/, "");
const STORAGE_KEY = "tars-chat-v1";

export function newSessionId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return `s-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function loadChat() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY));
    if (saved?.sessionId && Array.isArray(saved.messages)) return saved;
  } catch {
    /* storage blocked or corrupt */
  }
  return { sessionId: newSessionId(), messages: [] };
}

export function saveChat(chat) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...chat, messages: chat.messages.slice(-60) }));
  } catch {
    /* storage blocked: the chat still works for this visit */
  }
}

export function trackEvent(sessionId, type, meta) {
  try {
    const body = JSON.stringify({ sessionId, type, meta });
    fetch(`${API_BASE}/tars/event`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
    }).catch(() => {});
  } catch {
    /* analytics must never break the chat */
  }
}

/**
 * Sends one message and streams the reply.
 * onDelta(text) receives the streamed pieces before the final status and sources.
 */
export async function streamChat({ sessionId, message, signal, onDelta }) {
  const response = await fetch(`${API_BASE}/tars/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      sessionId,
      message,
      page: window.location.pathname + window.location.hash,
      referrer: document.referrer,
    }),
    signal,
  });

  if (!response.ok || !response.body) {
    let error = "TARS can't reach base right now. Try again in a moment.";
    try {
      error = (await response.json()).error || error;
    } catch {
      /* not JSON */
    }
    const err = new Error(error);
    err.status = response.status;
    throw err;
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let result = null;

  const handle = (raw) => {
    const data = raw.replace(/^data:\s?/gm, "").trim();
    if (!data) return;
    const event = JSON.parse(data);
    if (event.type === "delta") onDelta(event.text);
    if (event.type === "done") {
      result = { status: event.status, latencyMs: event.latencyMs, sources: event.sources ?? [] };
    }
  };

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let boundary;
    while ((boundary = /\r?\n\r?\n/.exec(buffer))) {
      handle(buffer.slice(0, boundary.index));
      buffer = buffer.slice(boundary.index + boundary[0].length);
    }
  }
  buffer += decoder.decode();
  if (buffer.trim()) handle(buffer);
  if (!result) throw new Error("The reply was interrupted. Try again.");
  return result;
}
