import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./auth/AuthContext";
import { LoginPage } from "./auth/LoginPage";
import { ProtectedRoute } from "./auth/ProtectedRoute";
import { Shell } from "./components/Shell";
import { ArtifactPage } from "./pages/ArtifactPage";
import { AssistantPage } from "./pages/AssistantPage";
import { Dashboard } from "./pages/Dashboard";
import { EvidencePage } from "./pages/EvidencePage";
import { GraphPage } from "./pages/GraphPage";
import { InscriptionPage } from "./pages/InscriptionPage";
import { ReportsPage } from "./pages/ReportsPage";
import { SavedPage } from "./pages/SavedPage";
import { SettingsPage } from "./pages/SettingsPage";
import { SitesPage } from "./pages/SitesPage";
import { SourcesPage } from "./pages/SourcesPage";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<Shell />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/artifact" element={<ArtifactPage />} />
              <Route path="/inscription" element={<InscriptionPage />} />
              <Route path="/sites" element={<SitesPage />} />
              <Route path="/assistant" element={<AssistantPage />} />
              <Route path="/graph" element={<GraphPage />} />
              <Route path="/evidence" element={<EvidencePage />} />
              <Route path="/sources" element={<SourcesPage />} />
              <Route path="/saved" element={<SavedPage />} />
              <Route path="/reports" element={<ReportsPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
