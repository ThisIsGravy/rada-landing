import { describe, expect, it } from "vitest";
import type { ErrorEvent } from "@sentry/react";
import { prepareSiteBreadcrumb, prepareSiteEvent, siteSentryOptions } from "./siteSentry";

describe("the website's error reports", () => {
  it("are errors only, with no personal data from the SDK", () => {
    const options = siteSentryOptions("https://key@o0.ingest.de.sentry.io/1", "production");
    expect(options.sendDefaultPii).toBe(false);
    // No performance tracing.
    expect(options).not.toHaveProperty("tracesSampleRate");
    expect(options).not.toHaveProperty("tracesSampler");
    // No session tracking.
    const integrations = options.integrations as (defaults: { name: string }[]) => { name: string }[];
    expect(integrations([{ name: "BrowserSession" }, { name: "GlobalHandlers" }]).map((i) => i.name)).toEqual(["GlobalHandlers"]);
    expect(options.beforeSend).toBe(prepareSiteEvent);
    expect(options.beforeBreadcrumb).toBe(prepareSiteBreadcrumb);
  });

  it("send the page's address without its query string, and no referrer", () => {
    const event = {
      type: undefined,
      request: {
        url: "https://userada.dev/checkout/success?checkout_id=ch_1&order_id=ord_1&customer_id=cust_1",
        query_string: "checkout_id=ch_1&order_id=ord_1&customer_id=cust_1",
        headers: { "User-Agent": "Mozilla/5.0", Referer: "https://checkout.creem.io/?session=abc" },
      },
    } as unknown as ErrorEvent;
    expect(prepareSiteEvent(event).request).toEqual({
      url: "https://userada.dev/checkout/success",
      headers: { "User-Agent": "Mozilla/5.0" },
    });
  });

  it("cut the query from stack frames' file names (with no stack, Sentry uses the page's address)", () => {
    const event = {
      type: undefined,
      exception: { values: [{ stacktrace: { frames: [{ filename: "https://userada.dev/checkout/success?customer_id=cust_1" }, { filename: "app:///assets/index.js" }] } }] },
    } as unknown as ErrorEvent;
    const frames = prepareSiteEvent(event).exception?.values?.[0].stacktrace?.frames ?? [];
    expect(frames.map((frame) => frame.filename)).toEqual(["https://userada.dev/checkout/success", "app:///assets/index.js"]);
  });

  it("keep no click, typing or console breadcrumbs, and addresses without their query", () => {
    expect(prepareSiteBreadcrumb({ category: "ui.click", message: "button.waitlist-submit" })).toBeNull();
    expect(prepareSiteBreadcrumb({ category: "ui.input", message: "input#email" })).toBeNull();
    expect(prepareSiteBreadcrumb({ category: "fetch", data: { url: "https://formspree.io/f/x?email=a@b.c", status_code: 200 } })?.data)
      .toEqual({ url: "https://formspree.io/f/x", status_code: 200 });
    expect(prepareSiteBreadcrumb({ category: "navigation", data: { from: "/", to: "/checkout/success?order_id=ord_1" } })?.data)
      .toEqual({ from: "/", to: "/checkout/success" });
    expect(prepareSiteBreadcrumb({ category: "console", message: "loaded /checkout/success?order_id=ord_1" })).toBeNull();
  });
});
