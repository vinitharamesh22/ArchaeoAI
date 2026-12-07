import { useSearchParams } from "react-router-dom";
import { Coin } from "../components/Coin";
import { Topo } from "../components/Topo";
import { useAuth } from "./AuthContext";
import { googleLoginUrl } from "./api";

const MESSAGES: Record<string, string> = {
  access_denied: "Google sign-in was cancelled. Try again when you are ready.",
  oauth_failed: "Google sign-in could not be completed. Try again.",
  email_not_verified: "Your Google email address is not verified. Verify it with Google, then sign in again.",
  domain_not_allowed: "This workspace only accepts accounts from approved organizations.",
};

export function LoginPage() {
  const [params] = useSearchParams();
  const { sessionExpired } = useAuth();
  const error = params.get("error");
  return (
    <div className="loginwrap">
      <section className="art">
        <Topo seed={2} />
        <div className="coinbig"><Coin /></div>
        <h1>Evidence first.<br />Interpretation second.</h1>
        <p>Artifacts, inscriptions, sites and sources in one workspace where every claim shows its evidence and its uncertainty.</p>
      </section>
      <section className="panel">
        <div className="signin">
          <div className="logo"><span className="mark" aria-hidden="true" /><b>ArchaeoAI</b></div>
          <h2>Sign in to your research workspace</h2>
          {sessionExpired && <p role="alert" className="warn">Your session expired. Sign in again to continue. Your work is saved.</p>}
          {error && <p role="alert" className="warn">{MESSAGES[error] ?? MESSAGES.oauth_failed}</p>}
          <a className="gbtn" href={googleLoginUrl}>
            <svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>
            Continue with Google
          </a>
          <p className="muted small">We store your Google ID, name, email and picture. We never see or store your password.</p>
          <div className="note">AI-generated archaeological interpretations are hypotheses and should be verified by qualified researchers.</div>
        </div>
      </section>
    </div>
  );
}
