import { createRoot } from "react-dom/client";
import { AstralLegends } from "./game";
import "./globals.css";
import "./classic-theme.css";
import "./remake.css";

createRoot(document.getElementById("root")!).render(<AstralLegends />);
