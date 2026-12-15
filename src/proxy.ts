// Next 16 Proxy convention (formerly `middleware`). next-intl's package export
// is still named `next-intl/middleware`; only the file convention was renamed.
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  // Run on everything except API routes, Next internals and files with an
  // extension (static assets). Those never need locale resolution.
  matcher: ["/((?!api|_next|_vercel|fonts|.*\\..*).*)"],
};
