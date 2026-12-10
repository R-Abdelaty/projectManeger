import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/manrope";
import "./styles.css";
import { PinLock } from "./components/PinLock";
// A reload never reopens a card, so drop a leftover "card open" history step.
if (history.state?.card) history.replaceState(null, "");

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <PinLock />
  </StrictMode>,
);
