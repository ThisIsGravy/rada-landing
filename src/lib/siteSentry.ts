// Error reports from this website, to Sentry (EU). They start without a
// consent prompt, so they carry nothing personal (the Privacy page,
// src/Privacy.tsx, section 1 and the Sentry row, says so under our legitimate
// interest in keeping the site working):
//   - errors only: no performance tracing and no session tracking;
//   - no IP address or cookies from the SDK (sendDefaultPii off; the Sentry
//     project's "Prevent storing of IP addresses" setting drops the one the
//     request itself carries);
//   - addresses without their query string: a checkout return carries
//     Creem's checkout, order and customer ids there
//     (/checkout/success?checkout_id=…), and the referrer can carry anything;
//   - breadcrumbs only for page moves and network requests: no clicks or
//     typing (they copy the element's text) and no console messages;
//   - stack frames' file names without their query string (with no stack,
//     Sentry falls back to the page's full address).
import * as Sentry from "@sentry/react";

const withoutQuery = (value: unknown): unknown => (typeof value === "string" ? value.split("?")[0] : value);

/** An error report as it leaves: addresses without their query, and no referrer. */
export function prepareSiteEvent<T extends Sentry.ErrorEvent>(event: T): T {
  for (const exception of event.exception?.values ?? []) {
    for (const frame of exception.stacktrace?.frames ?? []) {
      if (frame.filename) frame.filename = withoutQuery(frame.filename) as string;
    }
  }
  if (event.request) {
    const { query_string: _query, headers, ...request } = event.request;
    const { Referer: _referer, referer: _lowerReferer, ...keptHeaders } = headers ?? {};
    event.request = {
      ...request,
      url: withoutQuery(request.url) as string | undefined,
      ...(headers ? { headers: keptHeaders } : {}),
    };
  }
  return event;
}

/** A breadcrumb as it's kept: page moves and requests only, without their query. */
export function prepareSiteBreadcrumb(breadcrumb: Sentry.Breadcrumb): Sentry.Breadcrumb | null {
  if (breadcrumb.category?.startsWith("ui.") || breadcrumb.category === "console") return null;
  if (breadcrumb.category === "fetch" || breadcrumb.category === "xhr") {
    return { ...breadcrumb, data: { ...breadcrumb.data, url: withoutQuery(breadcrumb.data?.url) } };
  }
  if (breadcrumb.category === "navigation") {
    return { ...breadcrumb, data: { ...breadcrumb.data, from: withoutQuery(breadcrumb.data?.from), to: withoutQuery(breadcrumb.data?.to) } };
  }
  return breadcrumb;
}

/** The Sentry options for this site (exported for the tests). */
export function siteSentryOptions(dsn: string, environment: string): Sentry.BrowserOptions {
  return {
    dsn,
    environment,
    sendDefaultPii: false,
    // Errors only: no tracesSampleRate (no tracing) and no session tracking.
    integrations: (defaults) => defaults.filter((integration) => integration.name !== "BrowserSession"),
    beforeSend: prepareSiteEvent,
    beforeBreadcrumb: prepareSiteBreadcrumb,
  };
}

/** Starts error reporting when the build has a DSN. */
export function startSiteSentry(): void {
  const dsn = import.meta.env.VITE_SENTRY_DSN;
  if (!dsn) return;
  Sentry.init(siteSentryOptions(dsn, import.meta.env.MODE));
}
