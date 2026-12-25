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
    <HashRouter>
      <ProgressProvider>
        <App />
      </ProgressProvider>
    </HashRouter>
  </StrictMode>,
);
