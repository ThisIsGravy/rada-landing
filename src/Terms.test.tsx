import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Terms from "./Terms";
import {
  ALLOWANCE_PLAN_LABELS,
  CREDIT_WEIGHTS,
  DAILY_CREDITS,
  FAIR_USE_CEILINGS,
  LIFETIME_LADDER,
  LIFETIME_PHASES,
  LIFETIME_RACE_ALLOWANCE,
  LIFETIME_SEAT_CAP,
  MODEL_CLASSES,
  PAST_DUE_GRACE_DAYS,
  PRO_RATA_MIN_TERM_YEARS,
  TERMS_VERSION,
  creditCost,
  formatUsd,
  type AllowancePlan,
} from "./lib/pricing";

// The Terms must render every plan figure from the pending-decisions block
// in src/lib/pricing.ts, so a founder decision is a one-line change there.
function termsText() {
  const { container } = render(<Terms />);
  return (container.textContent ?? "").replace(/\s+/g, " ");
}

describe("Terms of Service", () => {
  it("shows the version and a matching last-updated date", () => {
    render(<Terms />);
    expect(screen.getByTestId("terms-version")).toHaveTextContent(
      `Version ${TERMS_VERSION} · Last updated: ${TERMS_VERSION}`,
    );
    expect(TERMS_VERSION).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("renders the lifetime ladder from LIFETIME_LADDER", () => {
    render(<Terms />);
    const table = screen.getByTestId("lifetime-ladder");
    const rows = within(table).getAllByRole("row").slice(1);
    expect(rows).toHaveLength(LIFETIME_LADDER.length);
    LIFETIME_PHASES.forEach((phase, i) => {
      const row = rows[i];
      expect(row).toHaveTextContent(`Phase ${phase.phase}`);
      expect(row).toHaveTextContent(
        `${phase.firstSeat.toLocaleString("en-US")}–${phase.lastSeat.toLocaleString("en-US")}`,
      );
      expect(row).toHaveTextContent(formatUsd(phase.priceUsd));
    });
    expect(LIFETIME_PHASES[LIFETIME_PHASES.length - 1].lastSeat).toBe(LIFETIME_SEAT_CAP);

    const text = termsText();
    expect(text).toContain(`with ${LIFETIME_SEAT_CAP.toLocaleString("en-US")} seats offered in total (see Section 4(f)(iii))`);
    expect(text).toContain(`We offer ${LIFETIME_SEAT_CAP.toLocaleString("en-US")} Ultra Lifetime seats across all phases.`);
    expect(text).not.toContain("capped at");
    expect(text).toContain("The price that applies to you is the price shown when your checkout is created.");
    // Retired figures from the previous version (unless re-adopted in the ladder).
    expect(text).not.toContain("1,430");
    const current = new Set(LIFETIME_LADDER.map((p) => p.priceUsd));
    for (const retired of [550, 650, 750].filter((p) => !current.has(p))) {
      expect(text).not.toContain(formatUsd(retired));
    }
  });

  it("defines lifetime by the managed cloud service and offers the pro-rata refund", () => {
    const text = termsText();
    expect(text).toContain("for as long as Rada operates its managed cloud service");
    expect(text).not.toMatch(/forever/i);
    expect(text).toMatch(new RegExp(`within (\\w+ \\()?${PRO_RATA_MIN_TERM_YEARS}\\)? years of your purchase date`));
    expect(text).toContain(`÷ ${PRO_RATA_MIN_TERM_YEARS * 12}`);
    expect(text).toContain('(the "Minimum Term")');
  });

  it("has a Plans, allowances and fair use section driven by the constants", () => {
    render(<Terms />);
    expect(screen.getByRole("heading", { name: /plans, allowances and fair use/i })).toBeInTheDocument();

    const table = screen.getByTestId("plan-allowances");
    const plans: AllowancePlan[] = ["Pro", "ProAnnual", "Ultra", "Lifetime"];
    const rows = within(table).getAllByRole("row").slice(1);
    plans.forEach((plan, i) => {
      expect(rows[i]).toHaveTextContent(ALLOWANCE_PLAN_LABELS[plan]);
      const cells = within(rows[i]).getAllByRole("cell").map((c) => c.textContent);
      expect(cells).toEqual([
        ALLOWANCE_PLAN_LABELS[plan],
        String(DAILY_CREDITS[plan]),
        formatUsd(FAIR_USE_CEILINGS[plan].softUsd),
        formatUsd(FAIR_USE_CEILINGS[plan].hardUsd),
      ]);
    });

    const text = termsText();
    for (const c of MODEL_CLASSES) {
      expect(text).toMatch(new RegExp(`${c} — ${CREDIT_WEIGHTS[c]} credits? per request \\(${creditCost(c, true)} credits? through the Autorouter\\)`));
    }
    expect(text).toContain("only Fast models remain available on Rada's key");
    expect(text).toContain("cloud requests on Rada's key stop until 00:00 UTC on the 1st of the next month");
    expect(text).toContain("local models and cloud requests with your own API key keep working");
    expect(text).toContain("We may add, remove, or substitute models within a class");
  });

  it("drops the one-sided clauses the lifetime review flagged", () => {
    const text = termsText();
    expect(text).not.toContain("with or without prior notice");
    expect(text).not.toMatch(/non-refundable under any circumstances/i);
    expect(text).not.toMatch(/including any future discontinuation/i);
    expect(text).not.toMatch(/suspected fraud/i);
    expect(text).not.toContain("at any time at our sole discretion");
    expect(text).toContain("at least thirty (30) days before it takes effect");
    expect(text).toContain("never on suspicion alone");
    expect(text).toContain("give you at least fourteen (14) days to remedy it");
    expect(text).toMatch(/IF YOU HOLD AN ULTRA LIFETIME SEAT, THE AMOUNT YOU PAID FOR THAT SEAT/);
    expect(text).toContain("Premium and Frontier models are not available on an Ultra Lifetime seat");
  });

  it("says what the server does with an oversold seat, a failed renewal and a chargeback", () => {
    const text = termsText();
    const cap = LIFETIME_SEAT_CAP.toLocaleString("en-US");
    // §4(f)(iii): create-checkout (the app's checkout) stops new checkouts
    // at release_cap and total_cap (seats sold plus live holds); Creem's own
    // product page does not. record_lifetime_purchase grants every paid seat
    // and flags it for a refund (oversale_release, oversale_total) once the
    // seats sold (less flagged ones not yet refunded) plus other buyers' live
    // holds reach a cap plus the race allowance (rada-app lifetimeLadder.json
    // raceAllowance), so at most cap + allowance seats are kept at one time;
    // seats_ever_sold, which picks the phase, keeps counting refunded ones.
    // It flags sale_closed when lifetime_deals.on_sale is off when it
    // records the payment (on_sale starts off, so before launch too), other
    // than on a hold still live then: both are tested when creem-webhook
    // records the payment, not when Creem took it.
    const allowance = `(\\w+ \\()?${LIFETIME_RACE_ALLOWANCE}\\)?`;
    expect(text).toContain(
      `Checkout in the Rada app stops taking new purchases once the seats on sale (the current batch, or all ${cap} seats) are sold or held for other buyers' checkouts.`,
    );
    expect(text).toContain(
      "A few payments can still complete after that, for example when several complete at the same moment, or when a purchase is made on Creem's own product page.",
    );
    expect(text).toMatch(
      new RegExp(
        `We keep up to ${allowance} of those purchases past that limit, and refund in full any payment past those ${allowance}, so we keep no more than ${(LIFETIME_SEAT_CAP + LIFETIME_RACE_ALLOWANCE).toLocaleString("en-US")} Ultra Lifetime seats across all phases \\(a refunded seat no longer counts\\)\\.`,
      ),
    );
    expect(text).toContain(
      "We will also refund in full any payment we record while the sale is closed, including before it first opens, unless the payment is for a checkout opened while the sale was open whose seat was still held when we recorded the payment. We normally record a payment within seconds of it completing. The seat works until the refund is made, and then it ends.",
    );
    expect(text).toContain(
      "even if the phase changes before your payment completes, subject to the seat cap and the closed-sale rule in Section 4(f)(iii).",
    );
    expect(text).toContain(
      "may keep the sale closed, or close it (pause or stop selling Ultra Lifetime seats), at any time; this does not affect seats already sold.",
    );
    // §4(f)(ii): lifetime_phase_for_ordinal puts any seat past the last
    // phase's range in the last phase.
    expect(text).toContain(
      `Once more seats have been sold in total than the table lists (because refunded seats are sold again, or because of the seats we keep under Section 4(f)(iii)), each further seat is in Phase ${LIFETIME_PHASES[LIFETIME_PHASES.length - 1].phase}, at its price.`,
    );
    // §4(f)(vii): record_lifetime_purchase replaces the buyer's monthly or
    // annual plan and creem-webhook cancels it, flagged or not; after a
    // refund under (iii), ops puts it back (rada-app docs/beta-launch.md
    // section 6, scripts/db-test/tests/lifetime_flagged_restore.sh).
    expect(text).toContain(
      "If we refund that purchase under Section 4(f)(iii), we will put that subscription back: it runs to the end of the period you had already paid for, and renews as before where Creem lets us undo its cancellation.",
    );
    // Retired: the old cap sentences, the refund only when all seats were
    // taken, "sold" for seats kept, and a closed sale tied to when we closed
    // it or to when the payment completed.
    expect(text).not.toContain(`No more than ${cap} Ultra Lifetime seats`);
    expect(text).not.toContain("Ultra Lifetime seats will be sold across all phases");
    expect(text).not.toContain(`If a payment completes when all ${cap} seats are already sold`);
    expect(text).not.toContain("after we have closed the sale");
    expect(text).not.toContain("still held when the payment completed");
    expect(text).not.toContain("any payment beyond that");
    expect(text).not.toContain("no seat is created");
    // §3 and §9(d) leave room for the seat-cap refund, the end of the cloud
    // service and the payment problems in §9(b); §9(b)'s first sentence
    // leaves room for those payment problems.
    expect(text).toContain("only as described in Sections 4(f) and 9.");
    expect(text).toContain("Apart from the payment problems in the next paragraph, we may temporarily suspend your access without prior notice only where");
    expect(text).toContain(
      "Apart from Sections 4(f)(iii), 4(f)(v) and 9(b), we will end an Ultra Lifetime seat only for a material breach of these Terms by you, and never on suspicion alone.",
    );
    // §5(c): fairUse.ts counts a request's estimate until its cost is settled.
    expect(text).toContain("Until we know a request's actual cost, we count an upper estimate of it instead");
    // §9(b): burst.ts PAST_DUE_GRACE_MS and the 'disputed' status.
    expect(text).toMatch(
      new RegExp(`keeps half its daily credits \\(rounded down\\) for (\\w+ \\()?${PAST_DUE_GRACE_DAYS}\\)? days`),
    );
    expect(text).toContain("no cloud access on Rada's key until the payment goes through");
    expect(text).toContain("a payment dispute (chargeback) on any plan, including an Ultra Lifetime purchase, is open, cloud access on Rada's key is paused");
    expect(text).toContain("If the dispute ends in our favour, access resumes.");
    expect(text).toContain("If it ends with the payment returned to you, the plan or seat ends.");
  });

  it("keeps the company-detail placeholders untouched", () => {
    const text = termsText();
    expect(text).toContain("Registry code (registrikood): 111111111");
    expect(text).toContain("VAT (KMKR) number: [VAT NUMBER — to be confirmed]");
    expect(text).toContain("Registered office: [REGISTERED OFFICE ADDRESS], Tallinn, Estonia");
  });
});
