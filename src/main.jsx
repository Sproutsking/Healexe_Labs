import { createRoot } from "react-dom/client";
import App from "./app/App.jsx";
import "./styles.css";

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error('Required app root element "#root" was not found.');
}

createRoot(rootElement).render(<App />);
