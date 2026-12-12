import React from "react";
import ReactDOM from "react-dom/client";
import { createBrowserRouter, createHashRouter, RouterProvider } from "react-router";
// Self-hosted fonts (no third-party requests; Latin subset only)
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/jetbrains-mono/latin-400.css";
import "@fontsource/jetbrains-mono/latin-500.css";
import "./index.css";
import { routes } from "./routes";

// The private preview runs inside a viewer that can't change its URL path,
// so that build keeps routes in the #hash instead (browser back/forward still work).
const router = import.meta.env.VITE_MEMORY_ROUTER ? createHashRouter(routes) : createBrowserRouter(routes);

const app = (
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
);

const root = document.getElementById("root")!;
// Pages are pre-rendered to HTML at build time: hydrate them. (Dev server: render.)
if (root.firstElementChild) ReactDOM.hydrateRoot(root, app);
else ReactDOM.createRoot(root).render(app);
