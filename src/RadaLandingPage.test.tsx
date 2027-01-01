import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import RadaLandingPage from "./RadaLandingPage";
import { renderRoute } from "./SiteRouter";
import Terms from "./Terms";
import { LIFETIME_LADDER, PRICING_TIERS, formatUsd } from "./lib/pricing";
import { ROUTE_META, ROUTE_PATHS, type SitePageRoute } from "./siteNavigation";

describe("RadaLandingPage", () => {
  it("renders the waitlist headline and CTA", () => {
    render(<RadaLandingPage />);

    expect(
      screen.getByText(/Your AI\. Your machine\./i),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /join the waitlist/i }),
    ).toBeInTheDocument();
    expect(screen.getAllByText(/early access/i).length).toBeGreaterThan(0);
  });

  it("renders the comparison table with competitor column", () => {
    render(<RadaLandingPage />);

    expect(screen.getByText(/how rada compares/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Grok Build \/ Claude Code \/ Codex/i),
    ).toBeInTheDocument();
  });

  it("links Privacy and Terms with real hrefs in both the header and footer", () => {
    render(<RadaLandingPage />);

    const header = screen.getByRole("navigation", { name: /primary/i });
    expect(within(header).getByRole("link", { name: /^privacy$/i })).toHaveAttribute("href", "/privacy");
    expect(within(header).getByRole("link", { name: /^terms$/i })).toHaveAttribute("href", "/terms");
    expect(within(header).getByRole("link", { name: /^pricing$/i })).toHaveAttribute("href", "#pricing");

    const footer = screen.getByRole("navigation", { name: /footer/i });
    expect(within(footer).getByRole("link", { name: /privacy policy/i })).toHaveAttribute("href", "/privacy");
    expect(within(footer).getByRole("link", { name: /terms of service/i })).toHaveAttribute("href", "/terms");
  });

  it("shows public pricing for every tier with USD and billing period", () => {
    render(<RadaLandingPage />);

    const pricing = screen.getByRole("region", { name: /^pricing$/i });
    expect(pricing).toHaveAttribute("id", "pricing");
    for (const plan of PRICING_TIERS) {
      const card = within(pricing).getByRole("article", { name: new RegExp(`^${plan.name}$`, "i") });
      expect(within(card).getByText(`$${plan.monthlyPriceUsd}`)).toBeInTheDocument();
      if (plan.monthlyPriceUsd > 0) {
        expect(within(card).getByText(/USD \/ month/)).toBeInTheDocument();
      }
      if (plan.annualPriceUsd != null) {
        expect(within(card).getByText(new RegExp(`\\$${plan.annualPriceUsd} USD / year`))).toBeInTheDocument();
      }
    }
    expect(within(pricing).getByText(/Creem\.io/)).toBeInTheDocument();
    expect(within(pricing).getByText(/exclusive of VAT and sales tax/i)).toBeInTheDocument();
    expect(within(pricing).getByRole("link", { name: /refund terms/i })).toHaveAttribute("href", "/terms#subscriptions");
  });

  it("does not offer a checkout on the site (checkout lives in the app)", () => {
    render(<RadaLandingPage />);
    expect(screen.queryByRole("button", { name: /buy|subscribe|checkout/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /buy|subscribe|checkout/i })).not.toBeInTheDocument();
    expect(screen.getAllByText(/available in the app/i).length).toBeGreaterThan(0);
  });

  it("publishes no Ultra Lifetime price (not a live product)", () => {
    render(<RadaLandingPage />);
    const pricing = screen.getByRole("region", { name: /^pricing$/i });
    expect(within(pricing).queryByText(/lifetime/i)).not.toBeInTheDocument();
    const page = document.body.textContent ?? "";
    for (const { priceUsd } of LIFETIME_LADDER) {
      expect(page).not.toContain(formatUsd(priceUsd));
    }
    // Retired ladder figures and seat counts must not resurface either.
    expect(page).not.toMatch(/\$650|\$750|1,430|358 seats/);
  });

  it("describes Ultra Lifetime with the Terms definition and links to it", () => {
    render(<RadaLandingPage />);
    expect(screen.getByText(/for as long as Rada operates its managed cloud service/i)).toBeInTheDocument();
    const lifetimeLink = screen
      .getAllByRole("link", { name: /terms of service/i })
      .find((a) => a.getAttribute("href") === "/terms#ultra-lifetime");
    expect(lifetimeLink).toBeDefined();
  });

  it("matches the prices stated in the Terms of Service §4", () => {
    const { container } = render(<Terms />);
    const text = container.textContent ?? "";
    const pro = PRICING_TIERS.find((t) => t.tier === "Pro")!;
    const ultra = PRICING_TIERS.find((t) => t.tier === "Ultra")!;
    expect(text).toContain(`Pro Monthly — $${pro.monthlyPriceUsd} per month`);
    expect(text).toContain(`Ultra Monthly — $${ultra.monthlyPriceUsd} per month`);
    expect(text).toContain(`Pro Annual — $${pro.annualPriceUsd} per year`);
    expect(text).toContain("Creem.io");
  });

  it("states the same 14-day refund window as the Terms, which also carry the withdrawal waiver", () => {
    render(<RadaLandingPage />);
    expect(screen.getByText(/within 14 days of the original charge/i)).toBeInTheDocument();

    const { container } = render(<Terms />);
    const terms = container.textContent ?? "";
    expect(terms).toContain("within fourteen (14) days of the original charge");
    expect(terms).toContain("An Ultra Lifetime purchase may be refunded in full within fourteen (14) days of purchase");
    expect(terms).not.toMatch(/non-refundable|under any circumstances/i);
    expect(terms).not.toMatch(/thirty \(30\) days of (the original charge|purchase)/);
    expect(terms).toContain("Right of withdrawal and its waiver");
    expect(terms).toContain("lose your statutory right of withdrawal");
  });
});

describe("site copy", () => {
  // Ultra Lifetime is defined as "for as long as Rada operates its managed
  // cloud service" (Terms §4(f)(i)). No page may promise more than that.
  const routes = Object.keys(ROUTE_PATHS) as SitePageRoute[];

  it.each(routes)("the %s page never says \"forever\"", (route) => {
    const { container, unmount } = render(renderRoute(route));
    expect(container.textContent ?? "").not.toMatch(/forever/i);
    unmount();
  });

  it("no route title or description says \"forever\"", () => {
    for (const meta of Object.values(ROUTE_META)) {
      expect(`${meta.title} ${meta.description}`).not.toMatch(/forever/i);
    }
  });

  // Claims the app does not back: no Linux build ships, the app has no
  // priority queue, Free reaches cloud with your own key, and rivals are
  // not all cloud-only (Cursor is now Grok Build). "Cloud only when" is
  // the hero's line about Rada itself.
  const RETIRED_CLAIMS =
    /linux|cloud[- ]only(?! when)|every ai coding tool|priority (routing|queue)|local models only|cursor \/|when it goes live|(opens|coming) at launch|your api keys|bring-your-own-key/i;

  it.each(routes)("the %s page makes none of the retired claims", (route) => {
    const { container, unmount } = render(renderRoute(route));
    expect(container.textContent ?? "").not.toMatch(RETIRED_CLAIMS);
    unmount();
  });

  it("no route title or description makes a retired claim", () => {
    for (const meta of Object.values(ROUTE_META)) {
      expect(`${meta.title} ${meta.description}`).not.toMatch(RETIRED_CLAIMS);
    }
  });
});
