import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { AgUiConsole } from "../components/AgUiConsole";
import "./styles.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AgUiConsole />
  </StrictMode>
);
