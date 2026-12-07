import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { EDGES, FINDINGS, SIM, SOURCES, verify, type Source } from "../data/demo";
import { answer } from "./answers";

export type Review = "pending" | "accepted" | "rejected" | "edited";
export type FState = { review: Review; note: string; edit: string; extra: string[] };
export type Inv = { title: string; question: string; image: string | null; created: number; findings: Record<string, FState> };
export type Step = { n: string; d: string; st: "wait" | "run" | "done" };
export type ChatMsg = { role: "u" | "a"; text?: string; tools?: string[]; node?: ReactNode; pending?: boolean };
export type UserSite = { name: string; lat: number; lon: number };

export const DEFAULT_QUESTION = "Can you investigate this artifact and find evidence about its possible period and region?";
export function newInv(question: string, image: string | null = null): Inv {
  const findings: Record<string, FState> = {};
  FINDINGS.forEach(f => { findings[f.id] = { review: "pending", note: "", edit: "", extra: [] }; });
  return { title: "Sample ancient coin", question, image, created: Date.now(), findings };
}
export function planTasks(q: string) {
  const p = ["Vision Agent", "Similarity Agent", "Research Agent", "Knowledge Graph", "Verification Agent"];
  if (/inscri|text|script|letter|ocr/i.test(q)) p.splice(1, 0, "Inscription Agent");
  if (/site|where|region|map|coordinate/i.test(q)) p.splice(p.length - 1, 0, "Site Agent");
  return p;
}

type Ctx = {
  inv: Inv; sources: Source[]; running: boolean; steps: Step[]; plan: string[]; chat: ChatMsg[]; userSites: UserSite[]; inscRan: boolean;
  run: (q: string, image: string | null) => void;
  setReview: (id: string, r: Review) => void; saveEdit: (id: string, t: string) => void; saveNote: (id: string, t: string) => void;
  addEvidence: (id: string, src: string) => void; addSource: (s: Source) => void; loadInv: (i: Inv) => void;
  ask: (q: string) => void; addSite: (s: UserSite) => void; removeSite: (i: number) => void; setInscRan: (b: boolean) => void; reset: () => void;
};
const WS = createContext<Ctx>(null!);
export const useWorkspace = () => useContext(WS);

export function WorkspaceProvider({ userId, children }: { userId: number; children: ReactNode }) {
  const key = `archaeoai:ws:${userId}`;
  const [inv, setInv] = useState<Inv>(() => newInv(DEFAULT_QUESTION));
  const [extra, setExtra] = useState<Source[]>([]);
  const [userSites, setUserSites] = useState<UserSite[]>([]);
  const [running, setRunning] = useState(false);
  const [steps, setSteps] = useState<Step[]>([]);
  const [plan, setPlan] = useState<string[]>([]);
  const [chat, setChat] = useState<ChatMsg[]>([]);
  const [inscRan, setInscRan] = useState(false);
  const loaded = useRef(false);
  const sources = [...SOURCES, ...extra];

  useEffect(() => {
    try {
      const r = JSON.parse(localStorage.getItem(key) || "null");
      if (r) { if (r.inv) setInv({ ...r.inv, image: null }); if (r.extra) setExtra(r.extra); if (r.userSites) setUserSites(r.userSites); }
    } catch { /* ignore corrupt storage */ }
    loaded.current = true;
  }, [key]);
  useEffect(() => {
    if (!loaded.current) return;
    try { localStorage.setItem(key, JSON.stringify({ inv: { ...inv, image: null }, extra, userSites })); } catch { /* storage full or blocked */ }
  }, [inv, extra, userSites, key]);

  const patch = (id: string, p: Partial<FState>) => setInv(v => ({ ...v, findings: { ...v.findings, [id]: { ...v.findings[id], ...p } } }));

  const run = (question: string, image: string | null) => {
    if (running) return;
    setRunning(true);
    const p = planTasks(question);
    setPlan(p);
    const list = [
      ["Understanding research question", `Plan: ${p.join(" + ")}`],
      ["Vision Agent", "7 visual features extracted, 2 motifs detected (demo vision provider)"],
      ["Similarity Agent", `${SIM.length} related artifacts found in demo index`],
      ["Research Agent", `${sources.length} relevant sources retrieved from demo knowledge base`],
      ["Knowledge Graph", `${EDGES.length} relationships identified`],
      ["Verification Agent", "Evidence consistency checked, 1 conflict flagged"],
      ["Generating research insight", "Composing evidence-linked findings"],
    ];
    const delay = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? 60 : 700;
    let i = 0;
    const tick = () => {
      setSteps(list.map(([n, d], k) => ({ n, d, st: k < i ? "done" : k === i ? "run" : "wait" })));
      if (i >= list.length) { setInv(newInv(question, image)); setChat([]); setRunning(false); return; }
      i++;
      setTimeout(tick, delay);
    };
    tick();
  };

  const ask = (q: string) => {
    if (!q.trim()) return;
    setChat(c => [...c, { role: "u", text: q }, { role: "a", pending: true }]);
    setTimeout(() => {
      const a = answer(q, inv, sources);
      setChat(c => { const n = [...c]; n[n.length - 1] = { role: "a", tools: a.tools, node: a.node }; return n; });
    }, 600);
  };

  const value: Ctx = {
    inv, sources, running, steps, plan, chat, userSites, inscRan, run, ask, setInscRan,
    setReview: (id, r) => patch(id, { review: r }),
    saveEdit: (id, t) => patch(id, { edit: t, review: "edited" }),
    saveNote: (id, t) => patch(id, { note: t }),
    addEvidence: (id, s) => setInv(v => { const f = v.findings[id]; return f.extra.includes(s) ? v : { ...v, findings: { ...v.findings, [id]: { ...f, extra: [...f.extra, s] } } }; }),
    addSource: s => setExtra(e => [...e, s]),
    loadInv: i => setInv(i),
    addSite: s => setUserSites(a => [...a, s]),
    removeSite: i => setUserSites(a => a.filter((_, k) => k !== i)),
    reset: () => { setInv(newInv(DEFAULT_QUESTION)); setExtra([]); setUserSites([]); setChat([]); setInscRan(false); try { localStorage.removeItem(key); } catch { /* ignore */ } },
  };
  return <WS.Provider value={value}>{children}</WS.Provider>;
}
export { verify };
