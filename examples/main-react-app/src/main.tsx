import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.tsx";
import { registerMicroApps, start } from "qiankun";
import microApps from "./micro-apps.ts";

registerMicroApps(microApps);

start(/* {
  sandbox: {
    strictStyleIsolation: true,
    // experimentalStyleIsolation: true
  }
} */);

console.log('=== main-react-app ===');
window.lp = 'lp'
console.log('设置window.lp: ',window.lp);
console.log('=== main-react-app ===');

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);

