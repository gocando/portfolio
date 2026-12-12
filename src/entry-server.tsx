import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { createStaticHandler, createStaticRouter, StaticRouterProvider } from "react-router";
import { routes } from "./routes";

/** Build-time pre-render of one page to HTML (see scripts/prerender.mjs). */
export async function render(url: string) {
  const handler = createStaticHandler(routes);
  const context = await handler.query(new Request(`https://greciaocando.com${url}`));
  if (context instanceof Response) throw new Error(`Unexpected redirect while rendering ${url}`);
  const router = createStaticRouter(handler.dataRoutes, context);
  return renderToString(
    <StrictMode>
      <StaticRouterProvider router={router} context={context} hydrate={false} />
    </StrictMode>
  );
}
