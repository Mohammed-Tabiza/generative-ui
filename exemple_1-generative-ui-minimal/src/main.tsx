import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./styles.css";

// Point d'entree React: monte l'application dans le noeud HTML #root.
createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
