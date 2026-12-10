import type { RouteObject } from "react-router";
import Layout from "./components/layout/Layout";
import Home from "./pages/Home";
import Dossier from "./pages/Dossier";
import FieldLog from "./pages/FieldLog";
import Cases from "./pages/Cases";
import CaseDetail from "./pages/CaseDetail";
import Inventory from "./pages/Inventory";
import Credentials from "./pages/Credentials";
import Contact from "./pages/Contact";
import NotFound from "./pages/NotFound";

export const routes: RouteObject[] = [
  {
    element: <Layout />,
    children: [
      { path: "/", element: <Home /> },
      { path: "/dossier", element: <Dossier /> },
      { path: "/log", element: <FieldLog /> },
      { path: "/cases", element: <Cases /> },
      { path: "/cases/:key", element: <CaseDetail /> },
      { path: "/inventory", element: <Inventory /> },
      { path: "/credentials", element: <Credentials /> },
      { path: "/contact", element: <Contact /> },
      { path: "*", element: <NotFound /> },
    ],
  },
];
