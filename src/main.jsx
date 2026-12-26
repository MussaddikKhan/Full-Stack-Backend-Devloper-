import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import App from "./app/App";
import { ProgressProvider } from "./hooks/useProgress";
import "./styles/base.css";
import "./styles/library.css";
import "./styles/study.css";
createRoot(document.getElementById("root")).render(
  <StrictMode>
    {/* Commit route changes before a quick filter edit can reuse the previous list. */}
    <HashRouter useTransitions={false}>
      <ProgressProvider>
        <App />
      </ProgressProvider>
    </HashRouter>
  </StrictMode>,
);
