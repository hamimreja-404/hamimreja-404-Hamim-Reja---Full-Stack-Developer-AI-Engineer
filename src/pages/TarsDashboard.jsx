import React, { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  Clock,
  Cpu,
  Database,
  Eye,
  Gauge,
  Lock,
  LogOut,
  MessageSquare,
  MousePointerClick,
  RefreshCw,
  Search,
  ShieldAlert,
  Sparkles,
  Users,
  X,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import TarsBot from "@/components/tars/TarsBot";
import RichText from "@/components/tars/RichText";

const API = `${(import.meta.env.VITE_API_URL || "/api").replace(/\/$/, "")}/tars`;
const KEY_STORAGE = "tars-admin-key";

// ---------- helpers ----------
const fmt = new Intl.NumberFormat("en-IN");
const num = (n) => fmt.format(Math.round(n ?? 0));
const ms = (v) => (v ? (v >= 1000 ? `${(v / 1000).toFixed(1)}s` : `${v}ms`) : "–");
const pct = (v) => (v == null ? "–" : `${Math.round(v * 100)}%`);
const compact = (n) => new Intl.NumberFormat("en", { notation: "compact" }).format(n ?? 0);
const istTime = (d, opts) =>
  new Date(d).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", ...opts });
const when = (d) => istTime(d, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
function ago(d) {
  const s = Math.round((Date.now() - new Date(d).getTime()) / 1000);
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}
function uptime(sec) {
  const d = Math.floor(sec / 86400);
  const h = Math.floor((sec % 86400) / 3600);
  const m = Math.floor((sec % 3600) / 60);
  return d ? `${d}d ${h}h` : h ? `${h}h ${m}m` : `${m}m`;
}

async function api(path, key) {
  const res = await fetch(`${API}${path}`, { headers: { "x-admin-key": key } });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(body.error || `Request failed (${res.status})`), { status: res.status });
  return body;
}

const STATUS_STYLES = {
  ok: "bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300",
  faq: "bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-300",
  error: "bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-500/10 dark:text-rose-300",
  aborted: "bg-slate-100 text-slate-600 ring-slate-500/20 dark:bg-slate-800 dark:text-slate-300",
  pending: "bg-slate-100 text-slate-600 ring-slate-500/20 dark:bg-slate-800 dark:text-slate-300",
};
function StatusBadge({ status }) {
  const label = { ok: "Answered", faq: "Saved answer", error: "Failed", aborted: "Closed", pending: "Pending" }[status] ?? status;
  return (
    <span className={cn("inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset", STATUS_STYLES[status] ?? STATUS_STYLES.pending)}>
      {label}
    </span>
  );
}

// ---------- building blocks ----------
function Kpi({ icon: Icon, label, value, hint, accent = "cyan", delay = 0 }) {
  const tones = {
    cyan: "from-cyan-500/15 to-cyan-500/0 text-cyan-600 dark:text-cyan-300",
    indigo: "from-indigo-500/15 to-indigo-500/0 text-indigo-600 dark:text-indigo-300",
    emerald: "from-emerald-500/15 to-emerald-500/0 text-emerald-600 dark:text-emerald-300",
    amber: "from-amber-500/15 to-amber-500/0 text-amber-600 dark:text-amber-300",
    rose: "from-rose-500/15 to-rose-500/0 text-rose-600 dark:text-rose-300",
  };
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}>
      <Card className="relative overflow-hidden">
        <div className={cn("pointer-events-none absolute inset-0 bg-gradient-to-br opacity-70", tones[accent])} />
        <CardContent className="relative p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">{label}</p>
            <Icon className={cn("h-4 w-4", tones[accent].split(" ").slice(2).join(" "))} />
          </div>
          <p className="mt-2 font-heading text-2xl font-bold tabular-nums text-slate-900 dark:text-white">{value}</p>
          {hint && <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{hint}</p>}
        </CardContent>
      </Card>
    </motion.div>
  );
}

function BarList({ items, total, empty = "No data yet" }) {
  if (!items?.length) return <p className="py-6 text-center text-sm text-slate-400">{empty}</p>;
  const max = Math.max(...items.map((i) => i.value));
  return (
    <ul className="space-y-2">
      {items.slice(0, 8).map((item, i) => (
        <li key={item.name} className="relative">
          <motion.div
            className="absolute inset-y-0 left-0 rounded-md bg-cyan-500/10 dark:bg-cyan-400/10"
            initial={{ width: 0 }}
            animate={{ width: `${(item.value / max) * 100}%` }}
            transition={{ duration: 0.6, delay: i * 0.04 }}
          />
          <div className="relative flex items-center justify-between px-2.5 py-1.5 text-sm">
            <span className="truncate pr-3 text-slate-700 dark:text-slate-200">{item.name}</span>
            <span className="shrink-0 tabular-nums text-slate-500 dark:text-slate-400">
              {num(item.value)}
              {total ? <span className="ml-1.5 text-xs text-slate-400">{Math.round((item.value / total) * 100)}%</span> : null}
            </span>
          </div>
        </li>
      ))}
    </ul>
  );
}

function TimelineChart({ data, hourly }) {
  const [hover, setHover] = useState(null);
  const W = 720;
  const H = 220;
  const pad = { l: 32, r: 12, t: 12, b: 26 };
  const max = Math.max(4, ...data.map((d) => Math.max(d.questions, d.opens)));
  const bw = (W - pad.l - pad.r) / data.length;
  const y = (v) => pad.t + (H - pad.t - pad.b) * (1 - v / max);
  const linePts = data.map((d, i) => `${pad.l + bw * i + bw / 2},${y(d.sessions)}`).join(" ");
  const label = (d) =>
    hourly ? istTime(d.start, { hour: "numeric" }) : istTime(d.start, { day: "numeric", month: "short" });
  const every = Math.ceil(data.length / 8);

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-56 w-full" onMouseLeave={() => setHover(null)}>
        <defs>
          <linearGradient id="tarsBar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#06b6d4" />
            <stop offset="100%" stopColor="#6366f1" stopOpacity="0.75" />
          </linearGradient>
        </defs>
        {[0, 0.5, 1].map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={W - pad.r} y1={y(max * t)} y2={y(max * t)} className="stroke-slate-200 dark:stroke-slate-800" strokeDasharray="3 4" />
            <text x={pad.l - 6} y={y(max * t) + 4} textAnchor="end" className="fill-slate-400 text-[10px]">
              {Math.round(max * t)}
            </text>
          </g>
        ))}
        {data.map((d, i) => {
          const x = pad.l + bw * i;
          return (
            <g key={d.start} onMouseEnter={() => setHover(i)}>
              <rect x={x} y={pad.t} width={bw} height={H - pad.t - pad.b} fill="transparent" />
              <rect
                x={x + bw * 0.18}
                width={bw * 0.64}
                y={y(d.opens)}
                height={H - pad.b - y(d.opens)}
                rx="2"
                className="fill-slate-200 dark:fill-slate-800"
              />
              <motion.rect
                x={x + bw * 0.28}
                width={bw * 0.44}
                rx="2"
                fill="url(#tarsBar)"
                initial={{ y: H - pad.b, height: 0 }}
                animate={{ y: y(d.questions), height: H - pad.b - y(d.questions) }}
                transition={{ duration: 0.6, delay: i * 0.015 }}
                opacity={hover === null || hover === i ? 1 : 0.45}
              />
              {d.errors > 0 && <circle cx={x + bw / 2} cy={y(d.questions) - 6} r="2.5" className="fill-rose-500" />}
              {i % every === 0 && (
                <text x={x + bw / 2} y={H - 8} textAnchor="middle" className="fill-slate-400 text-[10px]">
                  {label(d)}
                </text>
              )}
            </g>
          );
        })}
        <polyline points={linePts} fill="none" className="stroke-amber-500" strokeWidth="2" strokeLinejoin="round" pointerEvents="none" />
      </svg>
      <AnimatePresence>
        {hover !== null && data[hover] && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none absolute top-2 rounded-lg border border-slate-200 bg-white/95 px-3 py-2 text-xs shadow-lg dark:border-slate-700 dark:bg-slate-900/95"
            style={{ left: `clamp(0px, calc(${((hover + 0.5) / data.length) * 100}% - 70px), calc(100% - 150px))` }}
          >
            <p className="mb-1 font-semibold text-slate-900 dark:text-white">
              {hourly ? istTime(data[hover].start, { hour: "numeric", day: "numeric", month: "short" }) : label(data[hover])}
            </p>
            <p className="text-cyan-600 dark:text-cyan-300">Questions: {data[hover].questions}</p>
            <p className="text-amber-600 dark:text-amber-300">New chats: {data[hover].sessions}</p>
            <p className="text-slate-500">Widget opens: {data[hover].opens}</p>
            {data[hover].errors > 0 && <p className="text-rose-500">Errors: {data[hover].errors}</p>}
          </motion.div>
        )}
      </AnimatePresence>
      <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-500">
        <span className="flex items-center gap-1.5"><span className="h-2 w-3 rounded-sm bg-gradient-to-b from-cyan-500 to-indigo-500" />Questions</span>
        <span className="flex items-center gap-1.5"><span className="h-0.5 w-3 bg-amber-500" />New chats</span>
        <span className="flex items-center gap-1.5"><span className="h-2 w-3 rounded-sm bg-slate-200 dark:bg-slate-700" />Widget opens</span>
        <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-rose-500" />Errors</span>
      </div>
    </div>
  );
}

function HourChart({ hours }) {
  const max = Math.max(1, ...hours.map((h) => h.value));
  return (
    <div>
      <div className="flex h-28 items-end gap-[3px]">
        {hours.map((h, i) => (
          <div key={h.hour} className="group relative flex-1">
            <motion.div
              className="rounded-t-sm bg-gradient-to-t from-indigo-500/70 to-cyan-400"
              initial={{ height: 0 }}
              animate={{ height: `${Math.max(3, (h.value / max) * 112)}px` }}
              transition={{ duration: 0.5, delay: i * 0.015 }}
              style={{ opacity: h.value ? 1 : 0.25 }}
            />
            <span className="pointer-events-none absolute -top-6 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded bg-slate-900 px-1.5 py-0.5 text-[10px] text-white opacity-0 transition-opacity group-hover:opacity-100">
              {h.hour}:00 · {h.value}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-1.5 flex justify-between text-[10px] text-slate-400">
        <span>00</span><span>06</span><span>12</span><span>18</span><span>23</span>
      </div>
    </div>
  );
}

// ---------- login ----------
function Login({ onLogin }) {
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await api("/admin/health", value);
      onLogin(value);
    } catch (err) {
      setError(err.status === 401 ? "Wrong password." : err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4 dark:bg-slate-950">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-sm">
        <Card>
          <CardHeader className="items-center text-center">
            <TarsBot size="lg" state={loading ? "thinking" : "idle"} showLogo />
            <CardTitle className="pt-3 font-mono tracking-[0.25em]">TARS CONTROL</CardTitle>
            <CardDescription>Chat analytics for hamimreja.in</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={submit} className="space-y-3">
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input type="password" autoFocus placeholder="Admin password" value={value} onChange={(e) => setValue(e.target.value)} className="pl-9" />
              </div>
              {error && <p className="text-sm text-rose-600">{error}</p>}
              <button
                type="submit"
                disabled={!value || loading}
                className="h-9 w-full rounded-md bg-slate-900 text-sm font-medium text-white transition hover:bg-slate-800 disabled:opacity-50 dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400"
              >
                {loading ? "Checking…" : "Unlock"}
              </button>
              <a href="/" className="flex items-center justify-center gap-1 pt-1 text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200">
                <ArrowLeft className="h-3 w-3" /> Back to site
              </a>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

// ---------- session transcript drawer ----------
function SessionDrawer({ sessionId, adminKey, onClose }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    setData(null);
    api(`/admin/sessions/${encodeURIComponent(sessionId)}`, adminKey).then(setData).catch((e) => setError(e.message));
  }, [sessionId, adminKey]);

  return (
    <motion.div className="fixed inset-0 z-50 flex justify-end bg-slate-950/30 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.aside
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "spring", stiffness: 300, damping: 32 }}
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-lg flex-col border-l border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950"
      >
        <div className="flex items-center justify-between border-b border-slate-200 p-4 dark:border-slate-800">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-slate-400">Conversation</p>
            <p className="font-mono text-sm text-slate-700 dark:text-slate-200">{sessionId.slice(0, 18)}…</p>
          </div>
          <button onClick={onClose} className="rounded-md p-2 hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Close">
            <X className="h-4 w-4" />
          </button>
        </div>
        {error && <p className="p-4 text-sm text-rose-600">{error}</p>}
        {!data && !error && (
          <div className="space-y-3 p-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-16" />)}</div>
        )}
        {data && (
          <>
            <div className="grid grid-cols-3 gap-px border-b border-slate-200 bg-slate-200 text-xs dark:border-slate-800 dark:bg-slate-800">
              {[
                ["Started", when(data.startedAt)],
                ["Device", `${data.device ?? "?"} · ${data.browser ?? "?"}`],
                ["OS", data.os ?? "?"],
                ["Came from", data.referrer ?? "Direct"],
                ["Page", data.landingPage ?? "/"],
                ["Tokens", `${compact(data.tokensIn)} in · ${compact(data.tokensOut)} out`],
              ].map(([k, v]) => (
                <div key={k} className="bg-white p-3 dark:bg-slate-950">
                  <p className="text-slate-400">{k}</p>
                  <p className="truncate font-medium text-slate-700 dark:text-slate-200">{v}</p>
                </div>
              ))}
            </div>
            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {data.messages.map((m, i) =>
                m.role === "user" ? (
                  <div key={i} className="ml-10">
                    <p className="mb-1 text-right text-[10px] text-slate-400">{when(m.at)}</p>
                    <div className="rounded-lg rounded-br-none bg-slate-900 px-3 py-2 text-sm text-white dark:bg-cyan-500/15 dark:text-cyan-50">{m.text}</div>
                  </div>
                ) : (
                  <div key={i} className="mr-10">
                    <div className="rounded-lg rounded-tl-none border border-l-[3px] border-slate-200 border-l-cyan-500 px-3 py-2 text-sm text-slate-700 dark:border-slate-800 dark:text-slate-300">
                      <RichText text={m.text} />
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-[10px] text-slate-400">
                      <StatusBadge status={m.status} />
                      {m.latencyMs != null && <span>{ms(m.latencyMs)}</span>}
                      {m.firstTokenMs != null && <span>first token {ms(m.firstTokenMs)}</span>}
                      {m.model && <span className="font-mono">{m.model}</span>}
                      {m.tokensIn ? <span>{compact(m.tokensIn)} in{m.tokensCached ? ` (${compact(m.tokensCached)} cached)` : ""} · {m.tokensOut} out</span> : null}
                      {m.error && <span className="text-rose-500">{m.error}</span>}
                    </div>
                  </div>
                ),
              )}
              {data.events?.length > 0 && (
                <div className="border-t border-dashed border-slate-200 pt-3 dark:border-slate-800">
                  <p className="mb-2 text-xs font-medium uppercase tracking-wider text-slate-400">Widget events</p>
                  <ul className="space-y-1 text-xs text-slate-500">
                    {data.events.map((e) => (
                      <li key={e._id} className="flex justify-between gap-3">
                        <span className="font-mono">{e.type}{typeof e.meta === "string" ? ` · ${e.meta}` : ""}</span>
                        <span>{when(e.at)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </>
        )}
      </motion.aside>
    </motion.div>
  );
}

// ---------- main ----------
export default function TarsDashboard() {
  const [adminKey, setAdminKey] = useState(() => {
    try {
      return window.sessionStorage.getItem(KEY_STORAGE) || "";
    } catch {
      return "";
    }
  });
  const [tab, setTab] = useState("overview");
  const [range, setRange] = useState("7d");
  const [overview, setOverview] = useState(null);
  const [health, setHealth] = useState(null);
  const [sessions, setSessions] = useState(null);
  const [sessionSearch, setSessionSearch] = useState("");
  const [questionFilter, setQuestionFilter] = useState("");
  const [openSession, setOpenSession] = useState(null);
  const [expanded, setExpanded] = useState(null);
  const [loading, setLoading] = useState(false);
  const [probing, setProbing] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [error, setError] = useState("");
  const [updatedAt, setUpdatedAt] = useState(null);

  useEffect(() => {
    document.title = "TARS Control · Hamim Reja";
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    return () => meta.remove();
  }, []);

  const login = (key) => {
    try {
      window.sessionStorage.setItem(KEY_STORAGE, key);
    } catch {
      /* ignore */
    }
    setAdminKey(key);
  };
  const logout = () => {
    try {
      window.sessionStorage.removeItem(KEY_STORAGE);
    } catch {
      /* ignore */
    }
    setAdminKey("");
    setOverview(null);
    setHealth(null);
  };

  const load = useCallback(async () => {
    if (!adminKey) return;
    setLoading(true);
    setError("");
    try {
      const [o, h, s] = await Promise.all([
        api(`/admin/overview?range=${range}`, adminKey),
        api("/admin/health", adminKey),
        api(`/admin/sessions?limit=80${sessionSearch ? `&q=${encodeURIComponent(sessionSearch)}` : ""}`, adminKey),
      ]);
      setOverview(o);
      setHealth(h);
      setSessions(s);
      setUpdatedAt(new Date());
    } catch (err) {
      if (err.status === 401) logout();
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [adminKey, range, sessionSearch]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!autoRefresh || !adminKey) return;
    const id = setInterval(load, 30_000);
    return () => clearInterval(id);
  }, [autoRefresh, adminKey, load]);

  const probe = async () => {
    setProbing(true);
    try {
      setHealth(await api("/admin/health?probe=1", adminKey));
    } catch (err) {
      setError(err.message);
    } finally {
      setProbing(false);
    }
  };

  const filteredQuestions = useMemo(() => {
    const q = questionFilter.trim().toLowerCase();
    const list = overview?.recentQuestions ?? [];
    return q ? list.filter((r) => r.text.toLowerCase().includes(q) || r.answer.toLowerCase().includes(q)) : list;
  }, [overview, questionFilter]);

  if (!adminKey) return <Login onLogin={login} />;

  const t = overview?.totals;
  const errorRate = t?.replies ? (t.errors / t.replies) : null;
  const limits = health?.limits;

  return (
    <div className="min-h-screen bg-slate-50 pb-16 dark:bg-slate-950">
      {/* top bar */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/85 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/85">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
          <TarsBot size="md" state={loading ? "thinking" : "idle"} showLogo />
          <div className="mr-auto">
            <h1 className="font-mono text-base font-bold tracking-[0.25em] text-slate-900 dark:text-white">TARS CONTROL</h1>
            <p className="text-xs text-slate-500">
              {updatedAt ? `Updated ${istTime(updatedAt, { hour: "2-digit", minute: "2-digit", second: "2-digit" })} IST` : "Loading…"}
              {health && (
                <span className="ml-2 inline-flex items-center gap-1">
                  <span className={cn("h-1.5 w-1.5 rounded-full", health.database.state === "connected" && health.gemini.keyConfigured && health.gemini.storeConfigured ? "bg-emerald-500" : "bg-amber-500")} />
                  {health.database.state === "connected" && health.gemini.keyConfigured && health.gemini.storeConfigured ? "All systems nominal" : "Check Backend tab"}
                </span>
              )}
            </p>
          </div>
          <Tabs value={range} onValueChange={setRange}>
            <TabsList>
              {["24h", "7d", "30d", "90d"].map((r) => (
                <TabsTrigger key={r} value={r} className="px-2.5 text-xs">{r}</TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-500">
            <input type="checkbox" checked={autoRefresh} onChange={(e) => setAutoRefresh(e.target.checked)} className="accent-cyan-500" />
            Live
          </label>
          <button onClick={load} className="rounded-md border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800" aria-label="Refresh">
            <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
          </button>
          <button onClick={logout} className="rounded-md border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800" aria-label="Log out">
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
        {error && (
          <div className="mb-4 flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
            <AlertTriangle className="h-4 w-4 shrink-0" /> {error}
          </div>
        )}

        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="h-10">
            <TabsTrigger value="overview"><Activity className="h-3.5 w-3.5" />Overview</TabsTrigger>
            <TabsTrigger value="questions"><MessageSquare className="h-3.5 w-3.5" />Questions</TabsTrigger>
            <TabsTrigger value="sessions"><Users className="h-3.5 w-3.5" />Chats</TabsTrigger>
            <TabsTrigger value="backend"><Cpu className="h-3.5 w-3.5" />Backend</TabsTrigger>
          </TabsList>

          {/* ---------------- OVERVIEW ---------------- */}
          <TabsContent value="overview" className="space-y-6">
            {!t ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="h-28" />)}</div>
            ) : (
              <>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <Kpi icon={MessageSquare} label="Questions asked" value={num(t.questions)} hint={`${t.avgQuestionsPerSession.toFixed(1)} per chat`} />
                  <Kpi icon={Users} label="Conversations" value={num(t.sessions)} hint={`${num(t.visitors)} unique visitors`} accent="indigo" delay={0.03} />
                  <Kpi icon={MousePointerClick} label="Widget opens" value={num(t.opens)} hint={`${pct(t.engagementRate)} started chatting`} accent="emerald" delay={0.06} />
                  <Kpi icon={Sparkles} label="Suggestion clicks" value={num(t.suggestionClicks)} hint={`${num(t.resets)} chats reset`} accent="amber" delay={0.09} />
                  <Kpi icon={Clock} label="Avg reply time" value={ms(t.avgLatencyMs)} hint={`p95 ${ms(t.p95LatencyMs)}`} accent="indigo" delay={0.12} />
                  <Kpi icon={Zap} label="First token" value={ms(t.avgFirstTokenMs)} hint="Time until TARS starts typing" delay={0.15} />
                  <Kpi icon={ShieldAlert} label="Error rate" value={pct(errorRate)} hint={`${t.errors} failed · ${t.faqFallbacks} saved answers · ${t.rateLimited} rate-limited`} accent={errorRate > 0.05 ? "rose" : "emerald"} delay={0.18} />
                  <Kpi icon={Gauge} label="Tokens used" value={compact(t.tokensIn + t.tokensOut)} hint={`${compact(t.tokensCached)} of ${compact(t.tokensIn)} input cached`} accent="amber" delay={0.21} />
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                  <Card className="lg:col-span-2">
                    <CardHeader>
                      <CardTitle>Activity</CardTitle>
                      <CardDescription>{range === "24h" ? "Per hour" : "Per day"}, India time</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <TimelineChart data={overview.timeline} hourly={range === "24h"} />
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardTitle>When people ask</CardTitle>
                      <CardDescription>Questions by hour of day (IST)</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <HourChart hours={overview.hours} />
                    </CardContent>
                  </Card>
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                  <Card className="lg:col-span-2">
                    <CardHeader>
                      <CardTitle>Top questions</CardTitle>
                      <CardDescription>Grouped by wording</CardDescription>
                    </CardHeader>
                    <CardContent>
                      {overview.topQuestions.length ? (
                        <ol className="space-y-1">
                          {overview.topQuestions.map((q, i) => (
                            <li key={q.text + i} className="flex items-center gap-3 rounded-md px-2 py-1.5 text-sm hover:bg-slate-50 dark:hover:bg-slate-800/50">
                              <span className="w-5 text-right font-mono text-xs text-slate-400">{i + 1}</span>
                              <span className="flex-1 truncate text-slate-700 dark:text-slate-200">{q.text}</span>
                              <span className="text-xs text-slate-400">{ago(q.lastAt)}</span>
                              <span className="min-w-[2rem] rounded-md bg-cyan-50 px-1.5 py-0.5 text-center text-xs font-semibold tabular-nums text-cyan-700 dark:bg-cyan-500/10 dark:text-cyan-300">{q.count}</span>
                            </li>
                          ))}
                        </ol>
                      ) : (
                        <p className="py-6 text-center text-sm text-slate-400">No questions in this range yet.</p>
                      )}
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardTitle>Reply outcomes</CardTitle>
                      <CardDescription>How each question was answered</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <BarList items={overview.breakdowns.statuses.map((s) => ({ ...s, name: { ok: "Answered by Gemini", faq: "Saved answer (fallback)", error: "Failed", aborted: "Visitor closed" }[s.name] ?? s.name }))} total={t.replies} />
                    </CardContent>
                  </Card>
                </div>

                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {[
                    ["Devices", overview.breakdowns.devices],
                    ["Browsers", overview.breakdowns.browsers],
                    ["Operating systems", overview.breakdowns.os],
                    ["Came from", overview.breakdowns.referrers],
                    ["Page when chatting", overview.breakdowns.pages],
                    ["Countries", overview.breakdowns.countries],
                  ].map(([title, items]) => (
                    <Card key={title}>
                      <CardHeader className="pb-3"><CardTitle className="text-sm">{title}</CardTitle></CardHeader>
                      <CardContent><BarList items={items} total={t.activeSessions} /></CardContent>
                    </Card>
                  ))}
                </div>
              </>
            )}
          </TabsContent>

          {/* ---------------- QUESTIONS ---------------- */}
          <TabsContent value="questions">
            <Card>
              <CardHeader className="flex-row flex-wrap items-center justify-between gap-3 space-y-0">
                <div>
                  <CardTitle>Recent questions</CardTitle>
                  <CardDescription>Latest 60 in this range. Click a row to see TARS's answer.</CardDescription>
                </div>
                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input placeholder="Filter questions…" value={questionFilter} onChange={(e) => setQuestionFilter(e.target.value)} className="pl-9" />
                </div>
              </CardHeader>
              <CardContent className="px-0 sm:px-5">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-36">Time (IST)</TableHead>
                      <TableHead>Question</TableHead>
                      <TableHead className="hidden md:table-cell">Status</TableHead>
                      <TableHead className="hidden md:table-cell">Reply</TableHead>
                      <TableHead className="hidden lg:table-cell">Device</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredQuestions.map((q, i) => (
                      <React.Fragment key={`${q.sessionId}-${q.at}`}>
                        <TableRow className="cursor-pointer" onClick={() => setExpanded(expanded === i ? null : i)}>
                          <TableCell className="whitespace-nowrap text-xs text-slate-500">{when(q.at)}</TableCell>
                          <TableCell className="max-w-md font-medium text-slate-800 dark:text-slate-100">{q.text}</TableCell>
                          <TableCell className="hidden md:table-cell"><StatusBadge status={q.status} /></TableCell>
                          <TableCell className="hidden text-xs tabular-nums text-slate-500 md:table-cell">{ms(q.latencyMs)}</TableCell>
                          <TableCell className="hidden text-xs text-slate-500 lg:table-cell">{q.device ?? "–"}{q.country ? ` · ${q.country}` : ""}</TableCell>
                        </TableRow>
                        {expanded === i && (
                          <TableRow className="bg-slate-50/70 hover:bg-slate-50/70 dark:bg-slate-900/60">
                            <TableCell colSpan={5}>
                              <div className="flex flex-col gap-2 border-l-[3px] border-cyan-500 pl-3 text-sm text-slate-600 dark:text-slate-300 sm:flex-row sm:items-start sm:justify-between">
                                <p className="whitespace-pre-wrap">{q.answer || "(no answer stored)"}{q.answer.length >= 280 ? "…" : ""}</p>
                                <button onClick={() => setOpenSession(q.sessionId)} className="shrink-0 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium hover:bg-white dark:border-slate-700 dark:hover:bg-slate-800">
                                  <Eye className="mr-1 inline h-3 w-3" /> Full chat
                                </button>
                              </div>
                            </TableCell>
                          </TableRow>
                        )}
                      </React.Fragment>
                    ))}
                  </TableBody>
                </Table>
                {!filteredQuestions.length && <p className="py-10 text-center text-sm text-slate-400">Nothing here yet.</p>}
              </CardContent>
            </Card>
          </TabsContent>

          {/* ---------------- SESSIONS ---------------- */}
          <TabsContent value="sessions">
            <Card>
              <CardHeader className="flex-row flex-wrap items-center justify-between gap-3 space-y-0">
                <div>
                  <CardTitle>Conversations</CardTitle>
                  <CardDescription>Each row is one visitor chat. Search looks inside every message.</CardDescription>
                </div>
                <form
                  className="relative w-full sm:w-64"
                  onSubmit={(e) => {
                    e.preventDefault();
                    setSessionSearch(new FormData(e.currentTarget).get("q")?.toString() ?? "");
                  }}
                >
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input name="q" placeholder="Search chats, then Enter" defaultValue={sessionSearch} className="pl-9" />
                </form>
              </CardHeader>
              <CardContent className="px-0 sm:px-5">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>First question</TableHead>
                      <TableHead className="text-right">Qs</TableHead>
                      <TableHead className="hidden md:table-cell">Visitor</TableHead>
                      <TableHead className="hidden sm:table-cell">Last active</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(sessions ?? []).map((s) => (
                      <TableRow key={s.sessionId} className="cursor-pointer" onClick={() => setOpenSession(s.sessionId)}>
                        <TableCell className="max-w-sm">
                          <p className="truncate font-medium text-slate-800 dark:text-slate-100">{s.firstQuestion || "–"}</p>
                          {s.errorCount > 0 && <p className="text-xs text-rose-500">{s.errorCount} failed repl{s.errorCount > 1 ? "ies" : "y"}</p>}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">{s.questionCount}</TableCell>
                        <TableCell className="hidden text-xs text-slate-500 md:table-cell">
                          {s.device} · {s.browser} · {s.referrer}
                          <span className="ml-1 font-mono text-slate-400">#{s.visitorHash?.slice(0, 6)}</span>
                        </TableCell>
                        <TableCell className="hidden whitespace-nowrap text-xs text-slate-500 sm:table-cell">{ago(s.lastActiveAt)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {sessions && !sessions.length && <p className="py-10 text-center text-sm text-slate-400">No conversations found.</p>}
              </CardContent>
            </Card>
          </TabsContent>

          {/* ---------------- BACKEND ---------------- */}
          <TabsContent value="backend" className="space-y-6">
            {!health ? (
              <div className="grid gap-4 md:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-48" />)}</div>
            ) : (
              <>
                <div className="grid gap-6 md:grid-cols-3">
                  <Card>
                    <CardHeader className="flex-row items-center justify-between space-y-0 pb-3">
                      <CardTitle className="text-sm">API server</CardTitle>
                      <Cpu className="h-4 w-4 text-cyan-500" />
                    </CardHeader>
                    <CardContent className="space-y-2 text-sm">
                      {[
                        ["Uptime", uptime(health.server.uptimeSec)],
                        ["Node", health.server.node],
                        ["Memory (RSS)", `${health.server.rssMb} MB`],
                        ["Heap used", `${health.server.heapMb} MB`],
                        ["Chats in memory", health.server.cachedSessions],
                      ].map(([k, v]) => (
                        <div key={k} className="flex justify-between"><span className="text-slate-500">{k}</span><span className="font-medium tabular-nums">{v}</span></div>
                      ))}
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="flex-row items-center justify-between space-y-0 pb-3">
                      <CardTitle className="text-sm">MongoDB</CardTitle>
                      <Database className={cn("h-4 w-4", health.database.state === "connected" ? "text-emerald-500" : "text-rose-500")} />
                    </CardHeader>
                    <CardContent className="space-y-2 text-sm">
                      {[
                        ["State", health.database.state],
                        ["Ping", health.database.pingMs != null ? `${health.database.pingMs} ms` : "–"],
                        ["Stored chats", health.database.sessions ?? "–"],
                        ["Stored events", health.database.events ?? "–"],
                      ].map(([k, v]) => (
                        <div key={k} className="flex justify-between"><span className="text-slate-500">{k}</span><span className="font-medium tabular-nums">{v}</span></div>
                      ))}
                      <p className="pt-1 text-xs text-slate-400">Widget events auto-delete after 90 days.</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="flex-row items-center justify-between space-y-0 pb-3">
                      <CardTitle className="text-sm">Gemini</CardTitle>
                      <Sparkles className={cn("h-4 w-4", health.gemini.keyConfigured ? "text-emerald-500" : "text-rose-500")} />
                    </CardHeader>
                    <CardContent className="space-y-2 text-sm">
                      <div className="flex justify-between"><span className="text-slate-500">API key</span><span className={cn("font-medium", health.gemini.keyConfigured ? "text-emerald-600" : "text-rose-600")}>{health.gemini.keyConfigured ? "Configured" : "Missing"}</span></div>
                      <div className="flex justify-between gap-3"><span className="text-slate-500">Model chain</span><span className="truncate text-right font-mono text-xs">{health.gemini.models.join(" → ")}</span></div>
                      <div className="flex justify-between"><span className="text-slate-500">Portfolio knowledge store</span><span className={cn("font-medium", health.gemini.storeConfigured ? "text-emerald-600" : "text-rose-600")}>{health.gemini.storeConfigured ? "Configured" : "Missing"}</span></div>
                      <button onClick={probe} disabled={probing} className="mt-2 flex h-8 w-full items-center justify-center gap-2 rounded-md border border-slate-200 text-xs font-medium hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:hover:bg-slate-800">
                        <Zap className={cn("h-3.5 w-3.5", probing && "animate-pulse")} /> {probing ? "Pinging Gemini…" : "Test Gemini now (uses 1 request)"}
                      </button>
                      {health.gemini.probe && (
                        <p className={cn("text-xs", health.gemini.probe.ok ? "text-emerald-600" : "text-rose-600")}>
                          {health.gemini.probe.ok ? `OK · ${health.gemini.probe.model} · ${ms(health.gemini.probe.ms)}` : health.gemini.probe.error}
                        </p>
                      )}
                    </CardContent>
                  </Card>
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle>Free-tier guard</CardTitle>
                    <CardDescription>
                      Limits that protect your Gemini quota. Change them with TARS_PER_MINUTE, TARS_PER_VISITOR_DAY and TARS_DAILY_LIMIT in the backend .env.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <div className="mb-1.5 flex justify-between text-sm">
                        <span className="text-slate-500">Messages today (all visitors, since server start)</span>
                        <span className="font-medium tabular-nums">{limits.usedToday} / {limits.globalDay}</span>
                      </div>
                      <Progress value={(limits.usedToday / limits.globalDay) * 100} indicatorClassName={limits.usedToday / limits.globalDay > 0.8 ? "from-amber-500 to-rose-500" : undefined} />
                    </div>
                    <div className="grid gap-3 text-sm sm:grid-cols-4">
                      {[
                        ["Per visitor / minute", limits.perMinute],
                        ["Per visitor / day", limits.perVisitorDay],
                        ["Max message length", `${limits.maxMessageChars} chars`],
                        ["Questions per chat", limits.maxQuestionsPerSession],
                      ].map(([k, v]) => (
                        <div key={k} className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                          <p className="text-xs text-slate-500">{k}</p>
                          <p className="mt-1 font-semibold tabular-nums">{v}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <div className="grid gap-6 lg:grid-cols-3">
                  <Card className="lg:col-span-2">
                    <CardHeader>
                      <CardTitle>Recent errors</CardTitle>
                      <CardDescription>Since the server last started. Fallbacks mean one model was busy and the next one answered.</CardDescription>
                    </CardHeader>
                    <CardContent className="px-0 sm:px-5">
                      {health.recentErrors.length ? (
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead className="w-32">When</TableHead>
                              <TableHead>Kind</TableHead>
                              <TableHead>Detail</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {health.recentErrors.map((e, i) => (
                              <TableRow key={i}>
                                <TableCell className="whitespace-nowrap text-xs text-slate-500">{ago(e.at)}</TableCell>
                                <TableCell><span className="font-mono text-xs">{e.kind}{e.status ? ` ${e.status}` : ""}</span></TableCell>
                                <TableCell className="text-xs text-slate-600 dark:text-slate-300">
                                  {e.message ?? e.attempts?.map((a) => `${a.model}: ${a.status}`).join(", ")}
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      ) : (
                        <p className="py-8 text-center text-sm text-slate-400">No errors. TARS is behaving.</p>
                      )}
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardTitle>Models used</CardTitle>
                      <CardDescription>Successful replies in this range</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <BarList items={overview?.breakdowns.models} total={t?.ok} />
                    </CardContent>
                  </Card>
                </div>
              </>
            )}
          </TabsContent>
        </Tabs>
      </main>

      <AnimatePresence>
        {openSession && <SessionDrawer key={openSession} sessionId={openSession} adminKey={adminKey} onClose={() => setOpenSession(null)} />}
      </AnimatePresence>
    </div>
  );
}
