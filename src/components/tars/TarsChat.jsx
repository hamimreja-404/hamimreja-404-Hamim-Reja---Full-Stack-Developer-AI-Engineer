import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { ArrowRight, ArrowUp, Briefcase, Code2, ExternalLink, Layers, Plus, RotateCcw, Square, X } from "lucide-react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import RichText from "./RichText";
import { loadChat, newSessionId, saveChat, streamChat, trackEvent } from "./tarsApi";
import "./tarsChat.css";

gsap.registerPlugin(useGSAP);

const MAX_CHARS = 500;
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
const SUGGESTIONS = [
  { label: "Explore projects", prompt: "Which of Hamim's projects should I check out?", icon: Layers },
  { label: "Ask about my tech stack", prompt: "What technologies does Hamim work with?", icon: Code2 },
  { label: "Hiring or project inquiry", prompt: "Is Hamim available for work, and how can I contact him?", icon: Briefcase },
];

function restoreChat() {
  const saved = loadChat();
  return {
    ...saved,
    messages: saved.messages.map((message) =>
      ["thinking", "streaming"].includes(message.status)
        ? { ...message, status: "stopped", text: message.text || "Reply interrupted." }
        : message,
    ),
  };
}

function TarsMark({ size = "" }) {
  return (
    <span className={"tars-mark " + size} aria-hidden="true">
      <i /><i /><i /><i />
    </span>
  );
}

function Message({ message, onRetry }) {
  const rowRef = useRef(null);
  useGSAP(() => {
    if (window.matchMedia(REDUCED_MOTION).matches) return;
    gsap.from(rowRef.current, { autoAlpha: 0, y: 8, duration: 0.24, ease: "power2.out" });
  }, { scope: rowRef });

  if (message.role === "user") {
    return <div className="tars-message tars-message--user" ref={rowRef}>{message.text}</div>;
  }
  return (
    <article className="tars-reply" ref={rowRef} aria-label="TARS reply">
      <div className="tars-reply-byline"><TarsMark size="tars-mark--small" /> TARS</div>
      <div className="tars-message tars-message--reply">
        {message.status === "thinking" ? (
          <span className="tars-thinking">Thinking<span className="tars-dots" /></span>
        ) : (
          <div className={message.status === "streaming" ? "tars-streaming" : undefined}>
            <RichText text={message.text} />
          </div>
        )}
        {message.status === "faq" && <p className="tars-reply-note">Saved answer</p>}
        {message.status === "stopped" && <p className="tars-reply-note">Reply stopped</p>}
        {onRetry && (
          <button className="tars-retry" type="button" onClick={onRetry}>
            <RotateCcw size={14} /> Try again
          </button>
        )}
      </div>
      {message.sources?.length > 0 && (
        <div className="tars-sources">
          {message.sources.map(({ label, url }) => (
            <a href={url} key={url} target="_blank" rel="noopener noreferrer">
              {label}<ExternalLink size={12} aria-hidden="true" />
            </a>
          ))}
        </div>
      )}
    </article>
  );
}

function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [chat, setChat] = useState(restoreChat);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const panel = useRef(null);
  const launcher = useRef(null);
  const closeButton = useRef(null);
  const composer = useRef(null);
  const transcript = useRef(null);
  const follow = useRef(true);
  const request = useRef(null);
  const empty = chat.messages.length === 0;
  const last = chat.messages.at(-1);

  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    if (!busy) saveChat(chat);
  }, [busy, chat]);

  useLayoutEffect(() => {
    const node = transcript.current;
    if (open && follow.current && node) node.scrollTop = node.scrollHeight;
  }, [open, chat.messages]);

  useEffect(() => {
    if (!open) return;
    const viewport = window.visualViewport;
    const dialog = panel.current;
    const previousOverflow = document.body.style.overflow;
    const updateViewport = () => {
      if (!viewport) return;
      dialog.style.setProperty("--tars-viewport", viewport.height + "px");
      dialog.style.setProperty("--tars-offset", viewport.offsetTop + "px");
    };
    document.body.style.overflow = "hidden";
    updateViewport();
    viewport?.addEventListener("resize", updateViewport);
    viewport?.addEventListener("scroll", updateViewport);
    return () => {
      document.body.style.overflow = previousOverflow;
      viewport?.removeEventListener("resize", updateViewport);
      viewport?.removeEventListener("scroll", updateViewport);
    };
  }, [open]);

  useGSAP(() => {
    const dialog = panel.current;
    const reduced = window.matchMedia(REDUCED_MOTION).matches;
    if (open) {
      if (!dialog.open) dialog.showModal();
      closeButton.current?.focus({ preventScroll: true });
      if (!reduced) {
        gsap.fromTo(dialog, { autoAlpha: 0, y: 16, scale: 0.96, "--tars-backdrop": 0 }, {
          autoAlpha: 1, y: 0, scale: 1, "--tars-backdrop": 0.42, duration: 0.35, ease: "power3.out",
        });
      }
    } else if (dialog.open) {
      const finish = () => {
        dialog.close();
        launcher.current?.focus({ preventScroll: true });
      };
      if (reduced) finish();
      else gsap.to(dialog, { autoAlpha: 0, y: 12, scale: 0.97, "--tars-backdrop": 0, duration: 0.2, ease: "power2.in", onComplete: finish });
    }
  }, { dependencies: [open], revertOnUpdate: true });

  useGSAP(() => {
    if (!open || !empty || window.matchMedia(REDUCED_MOTION).matches) return;
    gsap.from("[data-tars-intro]", { autoAlpha: 0, y: 10, duration: 0.3, stagger: 0.045, ease: "power2.out" });
  }, { scope: panel, dependencies: [open, empty], revertOnUpdate: true });

  function toggle(next) {
    setOpen(next);
    trackEvent(chat.sessionId, next ? "open" : "close");
  }

  function focusComposer() {
    if (window.matchMedia("(pointer: fine)").matches) composer.current?.focus({ preventScroll: true });
  }

  function reset() {
    const pending = request.current;
    request.current = null;
    pending?.abort();
    trackEvent(chat.sessionId, "reset");
    follow.current = true;
    setChat({ sessionId: newSessionId(), messages: [] });
    setInput("");
    setBusy(false);
    focusComposer();
  }

  async function send(raw, { suggestion = false, retry = false } = {}) {
    const text = raw.trim().slice(0, MAX_CHARS);
    if (!text || request.current) return;
    const controller = new AbortController();
    request.current = controller;
    const sid = chat.sessionId;
    const answerId = newSessionId();
    if (suggestion) trackEvent(sid, "suggestion", text);
    follow.current = true;
    setInput("");
    setBusy(true);
    setChat((current) => ({
      ...current,
      messages: [
        ...(retry ? current.messages.slice(0, -2) : current.messages),
        { id: newSessionId(), role: "user", text },
        { id: answerId, role: "tars", text: "", status: "thinking" },
      ],
    }));
    function updateReply(patch) {
      setChat((current) => {
        const reply = current.messages.at(-1);
        if (current.sessionId !== sid || reply?.id !== answerId) return current;
        return { ...current, messages: [...current.messages.slice(0, -1), { ...reply, ...patch }] };
      });
    }
    let replyText = "";
    try {
      const result = await streamChat({
        sessionId: sid,
        message: text,
        signal: controller.signal,
        onDelta: (delta) => {
          replyText += delta;
          updateReply({ text: replyText, status: "streaming" });
        },
      });
      updateReply({ ...result, status: replyText ? result.status : "error", text: replyText || "No reply came back. Try again." });
    } catch (error) {
      updateReply(controller.signal.aborted
        ? { text: replyText, status: "stopped" }
        : { text: replyText || error.message, status: "error" });
    } finally {
      if (request.current === controller) {
        request.current = null;
        setBusy(false);
      }
    }
  }

  return (
    <>
      <button ref={launcher} className="tars-launcher" type="button" onClick={() => toggle(true)}
        aria-haspopup="dialog" aria-controls="tars-chat" aria-expanded={open}>
        <TarsMark />
        <span>Ask TARS</span>
        <ArrowRight size={15} aria-hidden="true" />
      </button>

      <dialog id="tars-chat" ref={panel} className="tars-panel" aria-labelledby="tars-title"
        onCancel={(event) => { event.preventDefault(); toggle(false); }}>
        <header className="tars-header">
          <TarsMark />
          <div className="tars-heading">
            <h2 id="tars-title">TARS</h2>
            <p>Portfolio assistant</p>
          </div>
          <button type="button" className="tars-new" onClick={reset}><Plus size={16} /> New chat</button>
          <button ref={closeButton} type="button" className="tars-icon-button" aria-label="Close chat" onClick={() => toggle(false)}>
            <X size={20} />
          </button>
        </header>

        <div ref={transcript} className="tars-transcript" onScroll={(event) => {
          const node = event.currentTarget;
          follow.current = node.scrollHeight - node.scrollTop - node.clientHeight < 48;
        }}>
          {empty ? (
            <div className="tars-welcome">
              <div className="tars-welcome-art" data-tars-intro><TarsMark size="tars-mark--hero" /></div>
              <h3 data-tars-intro>Ask me about Hamim.</h3>
              <p data-tars-intro>Explore his work, the tech behind it, or how to get in touch.</p>
              <div className="tars-starters">
                {SUGGESTIONS.map(({ label, prompt, icon: Icon }) => (
                  <button type="button" key={label} data-tars-intro onClick={() => send(prompt, { suggestion: true })}>
                    <Icon size={17} aria-hidden="true" /><span>{label}</span><ArrowRight size={15} aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="tars-messages">
              {chat.messages.map((message) => (
                <Message key={message.id} message={message}
                  onRetry={!busy && message === last && message.status === "error"
                    ? () => send(chat.messages.at(-2).text, { retry: true }) : undefined} />
              ))}
            </div>
          )}
        </div>

        <footer className="tars-footer">
          <form className="tars-form" onSubmit={(event) => { event.preventDefault(); send(input); }}>
            <textarea ref={composer} rows={1} maxLength={MAX_CHARS} aria-label="Message TARS" value={input}
              placeholder="Ask about Hamim’s work…"
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  send(input);
                }
              }} />
            {busy ? (
              <button className="tars-send" type="button" aria-label="Stop reply" onClick={() => request.current?.abort()}>
                <Square size={15} fill="currentColor" />
              </button>
            ) : (
              <button className="tars-send" type="submit" aria-label="Send message" disabled={!input.trim()}>
                <ArrowUp size={21} />
              </button>
            )}
          </form>
          {input.length > 420 && <p className="tars-count">{MAX_CHARS - input.length} characters left</p>}
          <span className="sr-only" role="status">
            {busy ? "TARS is replying." : last?.status === "error" ? "Reply failed." : last && "Reply complete."}
          </span>
        </footer>
      </dialog>
    </>
  );
}

export default function TarsChat() {
  const { pathname } = useLocation();
  return pathname.startsWith("/admin") ? null : <ChatWidget />;
}
