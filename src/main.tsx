import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { initSmoothScroll } from "./lib/scroll";
import "lenis/dist/lenis.css";
import "./styles/global.css";

initSmoothScroll();

const root = createRoot(document.getElementById("root")!);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
