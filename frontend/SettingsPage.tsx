import { useState } from "react";
import { useAuth } from "../auth/AuthContext";
import { PageHead } from "../components/ui";
import { applyTheme, getTheme, type Theme } from "../state/theme";
import { useWorkspace } from "../state/Workspace";

export function SettingsPage() {
  const { user, logout } = useAuth();
  const ws = useWorkspace();
  const [theme, setTheme] = useState<Theme>(getTheme());
  const [msg, setMsg] = useState("");
  return (
    <>
      <PageHead title="Settings" text="Account, appearance, AI providers and local data." />
      <div className="two eq">
        <div className="stack" style={{ alignContent: "start" }}>
          <div className="card"><h3>Account</h3>
            <div className="rowg">{user?.picture && <img src={user.picture} alt="" width={48} height={48} referrerPolicy="no-referrer" style={{ borderRadius: "50%" }} />}<div><b>{user?.name}</b><div className="small muted">{user?.email}</div></div></div>
            <p className="xs muted">Signed in with Google. Sessions end after a period of inactivity set on the server (SESSION_IDLE_MINUTES). Only your Google ID, name, email and picture are stored.</p>
            <button className="btn sec" onClick={logout}>Sign out</button></div>
          <div className="card"><h3>Appearance</h3>
            <label>Theme<select value={theme} onChange={e => { const t = e.target.value as Theme; setTheme(t); applyTheme(t); }}><option value="auto">Match device</option><option value="light">Parchment (light)</option><option value="dark">Lamplight (dark)</option></select></label></div>
        </div>
        <div className="stack" style={{ alignContent: "start" }}>
          <div className="card"><h3>AI providers</h3><p className="small muted">Each capability sits behind an interface, so real models replace the demo ones without changing the app.</p>
            {[["Vision", "Demo vision provider"], ["LLM", "Demo rule-based router"], ["Embeddings", "Demo similarity index"], ["OCR", "Demo OCR provider"], ["Geo / satellite", "Not enabled"]].map(([k, v]) => <div key={k} className="kv"><dt>{k}</dt><dd>{v} <span className="chip demo">Configure on the server</span></dd></div>)}</div>
          <div className="card"><h3>Local data</h3><p className="small muted">Review decisions, added sources and your sites are cached in this browser for your account. Saved investigations and reports live on the server.</p>
            <button className="btn sec" onClick={() => { ws.reset(); setMsg("Local workspace cleared."); }}>Clear local workspace</button>{msg && <span className="small muted" role="status"> {msg}</span>}</div>
        </div>
      </div>
    </>
  );
}
