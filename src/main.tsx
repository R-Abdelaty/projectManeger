import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/manrope";
import "./styles.css";
import { PinLock } from "./components/PinLock";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <PinLock />
  </StrictMode>,
);
