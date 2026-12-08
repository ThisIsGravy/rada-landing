import { routePath } from "./siteNavigation";
import RadaLogoMark from "./components/RadaLogoMark";
import RadaWordmark from "./components/RadaWordmark";

type Processor = {
  name: string;
  role: string;
  region: string;
};

const processors: Processor[] = [
  {
    name: "Supabase",
    role: "Account authentication and Postgres storage for account email, beta invite code, billing records of cloud requests made on Rada's plan, feedback you send from the app, and your answers to whether to share usage data.",
    region: "United States and European Union (dual-region; account data is replicated across both regions for redundancy).",
  },
  {
    name: "Creem.io",
    role: "Merchant of record for all paid subscriptions. Handles payment processing, card storage, VAT and sales-tax collection, invoicing, and refunds.",
    region: "Determined by Creem's own data-processing terms; payment card data is never stored by Rada.",
  },
  {
    name: "Sentry",
    role: "Crash reports and unhandled-error events from the Rada desktop application (only if you choose to share them) and error reports from this website, used solely to diagnose product defects.",
    region: "European Union (Sentry EU region).",
  },
  {
    name: "OpenRouter",
    role: "LLM inference proxy for opt-in cloud requests. Forwards prompts and returns model output. Rada does not log or persist the prompt or output content beyond the duration of the request.",
    region: "Routing is handled by OpenRouter; specific upstream model regions vary per request and are governed by OpenRouter's terms.",
  },
  {
    name: "Formspree",
    role: "Processes the waitlist and enterprise-sales forms on the marketing site (the email address, company, team size, and any message you submit) and forwards them to Rada. The waitlist form also sends the referring page URL (if your browser provides one) and any UTM campaign parameters present in the page link.",
    region: "United States. Form submissions are transmitted to and stored by Formspree under its own data-processing terms.",
  },
  {
    name: "PostHog",
    role: "Product analytics for opt-in in-app usage events: not linked to your account, unless you choose to share them while signed in, in which case they carry your account id (never your email). Only collected after you grant telemetry consent; no prompts, code, file names, or API keys are sent.",
    region: "European Union (PostHog EU region).",
  },
  {
    name: "Vercel",
    role: "Hosting and content delivery for the marketing site at userada.dev. Processes your IP address and standard request logs (such as the requested URL, user agent, and timestamp) when you visit the site.",
    region: "Global edge network, governed by Vercel's own data-processing terms.",
  },
  {
    name: "Titan",
    role: "Email hosting for @userada.dev mailboxes. Stores the emails you send to us, including your email address and message contents, and our replies.",
    region: "Determined by Titan's own data-processing terms.",
  },
];

type Section = {
  id: string;
  title: string;
  body: React.ReactNode;
};

const sections: Section[] = [
  {
    id: "what-we-collect",
    title: "1. What We Collect",
    body: (
      <>
        <p>The Service collects only the following categories of personal data:</p>
        <ul className="mt-3 list-disc space-y-1.5 pl-5">
          <li>
            <span className="text-white">Account email</span> — provided when
            you create an account, stored in Supabase auth, used to identify
            your account and to send transactional emails (sign-in links,
            billing receipts, security notifications).
          </li>
          <li>
            <span className="text-white">Beta invite code</span> — the redeemed
            invite code is recorded against your profile so we can attribute
            beta cohorts and revoke access if necessary.
          </li>
          <li>
            <span className="text-white">Local diagnostics</span> — when you
            choose to share usage data, the desktop app writes structured
            event logs to{" "}
            <code className="rounded bg-white/[0.06] px-1.5 py-0.5 text-[12px] text-zinc-200">
              diagnostics/rada-events.jsonl
            </code>{" "}
            in its app data folder (Application Support on macOS, AppData on
            Windows). These logs stay on your device and are never uploaded by
            Rada unless you explicitly attach them to a support ticket.
          </li>
          <li>
            <span className="text-white">Usage events</span> — only if you
            choose to share usage data, the desktop app sends Rada's own
            named events to PostHog (EU region):
            <ul className="mt-1.5 list-[circle] space-y-1 pl-5">
              <li>
                setup completed, each run's outcome, a plan checkout started,
                and changes kept;
              </li>
              <li>
                for each cloud run (cloud_request_completed): the model and
                its lane, the kind of work, whether it ran on Rada's plan or
                your own OpenRouter key, your computer's memory use as a band
                (normal, elevated or critical), the request's size and cost,
                and whether Auto-Cloud sent it;
              </li>
              <li>
                each time Auto-Cloud sends a Run to the cloud
                (auto_cloud_triggered): that it was a Run too big for the
                local model, whether it went on Rada's plan or your own
                OpenRouter key, whether it used the Autorouter or the cloud
                model you picked (this event does not name the model), your
                plan (Free, Pro or Ultra), the kind of work, and whether you
                were working in a project folder or in Scratch;
              </li>
              <li>
                once per launch, your computer's hardware: its memory size
                (rounded to a size class such as 16 GB), processor type (arm64
                or x64), operating system and its major version, graphics type
                (Apple silicon, NVIDIA, AMD or none), the Ollama version, which
                of Rada's own local models are installed, and Rada's version;
              </li>
              <li>
                for each local model run: which of Rada's models ran, the kind
                of work, how long the model took to load and to start
                answering, how many tokens the request and the reply had and
                how fast it answered, memory use (rounded), how much of the
                model's room the request took, and whether it worked; when a
                local run is refused (not enough memory, or too big) and what
                you did next, or that Auto-Cloud decided to send it to the
                cloud; and when a model had to load.
              </li>
            </ul>
            Each event also carries your operating system, browser engine and
            user-agent string, screen and window size, time zone and language,
            and a random device id kept on your device. A model that isn't on
            Rada's own list is sent as "other", never by its name. Events are
            not linked to your account, unless you choose to share while
            signed in: then each event carries your account id (never your
            email). Rada does not record clicks, page views or screen
            recordings, and never sends prompts, code, file names, or API
            keys. PostHog receives your IP address with each request; Rada's
            PostHog project is set to discard it.
          </li>
          <li>
            <span className="text-white">Your answer about usage data</span>{" "}
            — each time you answer whether to share usage data (yes or no), we
            keep that answer with your account, with where in the app you gave
            it, the version of the wording you saw, and when, as a record of
            your choice. An answer given while signed out stays on your device
            and is saved with the account you next sign in with.
          </li>
          <li>
            <span className="text-white">Cloud request records</span> — for
            cloud requests made on Rada's plan, the model, an opaque
            request id, the credits charged, the cost and timestamps are
            stored in Supabase with your account for quota accounting and
            billing reconciliation. Prompt and response content are not
            included.
          </li>
          <li>
            <span className="text-white">Feedback you send</span> — when you
            use Send feedback in the app (signed in), your message, and, if you
            leave "include details" on, Rada's version, your operating system,
            processor architecture and memory, whether you run locally or in
            the cloud, the model names, your plan and whether diagnostics are
            on. Stored in Supabase with your account.
          </li>
          <li>
            <span className="text-white">Sentry crash and error events</span>{" "}
            — from the desktop app, only if you choose to share crash reports:
            stack traces, breadcrumbs (without clicks, file names, or the
            query strings of addresses), and OS and app version metadata. From
            this website, error reports (the error, the page's address without
            its query string, your browser and operating system, your language
            and time zone, and a short trail of recent page and network events,
            also without query strings), sent without asking, under our
            legitimate interest in keeping the site working. Neither carries your account details, and Rada's Sentry
            project is set not to store IP addresses. Both go to Sentry (EU
            region) for defect diagnosis.
          </li>
          <li>
            <span className="text-white">Billing data</span> — handled by
            Creem; we receive only a customer reference, subscription tier,
            and invoice metadata.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "what-we-do-not-collect",
    title: "2. What We Do NOT Collect",
    body: (
      <>
        <p>
          Rada's servers do not collect, log or keep any of the following:
        </p>
        <ul className="mt-3 list-disc space-y-1.5 pl-5">
          <li>The text of your prompts.</li>
          <li>The contents of your source code or repositories.</li>
          <li>The contents of any file Rada reads from your filesystem.</li>
          <li>
            The text of any model output (cloud or local) generated for you.
          </li>
        </ul>
        <p className="mt-3">
          Local runs never leave your device, with two exceptions. Project
          memory (on unless you turn it off in Settings) keeps, on your
          computer, what you asked for in each run whose changes you kept,
          local or cloud, with the names of the files it changed, and later
          cloud runs and Chat questions in the same project send the most
          recent of these along. And Auto-Cloud (off unless you turn it on in
          Settings) can send a Run that is too big for the local model to the
          cloud instead, as a cloud request under the rules below; your route
          stays Local, Chat is not affected, and the run shows in "What was
          sent". When you send a request to a cloud model, or Auto-Cloud
          sends one for you, the prompt, the code and file contents it needs, and
          the model's reply do leave your device, to reach the model:
          directly from the app to OpenRouter when you use your own
          OpenRouter key, or, on a Rada plan, through Rada's cloud proxy (a
          Supabase Edge Function), which forwards the request to OpenRouter
          and passes the reply back. The proxy does not log or store the
          prompt, code, file contents or output; it keeps only the billing
          record described in section 1. Before any cloud request leaves your
          device, including one Auto-Cloud sends, the app removes secrets it
          recognises (such as API keys and tokens) and never sends files that hold
          credentials (such as .env files). Auto-Cloud sends nothing, and the
          app shows its usual notice instead, if the open file may hold
          credentials, if your folder's ignore files leave the open file out
          and you have not said to send it, or if anything that would go with
          the run (other files, or the project's notes) was held back or
          could not be read. For a cloud run, "What was sent" (from the run's
          result or Settings → Privacy) shows the prompt and notes it carried,
          which files went with it, which secrets were held back and, for a
          Run Auto-Cloud sent, why; for inline suggestions, Settings → Privacy
          shows how many were sent.
        </p>
        <p className="mt-3">
          Cloud requests forwarded through OpenRouter are subject to
          OpenRouter's own terms.
        </p>
      </>
    ),
  },
  {
    id: "processors",
    title: "3. Third-Party Processors",
    body: (
      <>
        <p>
          We rely on the following sub-processors. Each processes personal
          data only on documented instructions from Rada and is bound by a
          data-processing agreement.
        </p>
        <div className="mt-4 overflow-hidden rounded-2xl border border-[#333]">
          {processors.map((processor, index) => (
            <div
              key={processor.name}
              className={`grid gap-2 px-5 py-5 ${
                index % 2 === 0 ? "bg-white/[0.02]" : "bg-transparent"
              } ${index !== processors.length - 1 ? "border-b border-[#222]" : ""}`}
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="text-base font-semibold tracking-[-0.02em] text-white">
                  {processor.name}
                </div>
                <div className="text-[11px] font-medium uppercase tracking-[0.18em] text-blue-400">
                  {processor.region}
                </div>
              </div>
              <p className="text-sm leading-7 text-zinc-400">{processor.role}</p>
            </div>
          ))}
        </div>
      </>
    ),
  },
  {
    id: "retention",
    title: "4. Data Retention",
    body: (
      <>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            <span className="text-white">Account records</span> are retained
            for the lifetime of your account and for up to ninety (90) days
            after closure to handle billing reversals and legal obligations.
          </li>
          <li>
            <span className="text-white">Usage events</span> in PostHog,
            cloud_request_completed included, are kept for up to about
            fourteen (14) months: one (1) year from the date of the event,
            then deleted in PostHog's monthly clean-up.
          </li>
          <li>
            <span className="text-white">Your answers about usage data</span>{" "}
            and <span className="text-white">feedback you send</span> are kept
            for the lifetime of your account and deleted with it.
          </li>
          <li>
            <span className="text-white">Sentry events</span> are retained for
            ninety (90) days under our Sentry plan and then automatically
            purged.
          </li>
          <li>
            <span className="text-white">Local diagnostics</span> remain on
            your device and are rotated according to your local disk policy;
            you can delete them at any time.
          </li>
          <li>
            <span className="text-white">Billing records</span> retained by
            Creem are kept according to applicable tax and accounting law
            (typically seven years in Estonia).
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "rights",
    title: "5. Your Rights Under the GDPR",
    body: (
      <>
        <p>
          Because Rada is operated by an Estonian entity and offers its
          Service to individuals in the European Economic Area, the General
          Data Protection Regulation applies. You have the right to:
        </p>
        <ul className="mt-3 list-disc space-y-1.5 pl-5">
          <li>
            <span className="text-white">Access</span> the personal data we
            hold about you and obtain a copy.
          </li>
          <li>
            <span className="text-white">Rectify</span> inaccurate or
            incomplete personal data.
          </li>
          <li>
            <span className="text-white">Erasure</span> ("right to be
            forgotten") of personal data, subject to legal retention
            obligations.
          </li>
          <li>
            <span className="text-white">Data portability</span> — receive
            your data in a structured, commonly used, machine-readable format.
          </li>
          <li>
            <span className="text-white">Object</span> to processing based on
            our legitimate interests.
          </li>
          <li>
            <span className="text-white">Withdraw consent</span> for any
            processing that relies on consent (e.g. sharing usage data, in
            the app's Settings → Privacy), at any time and without
            affecting the lawfulness of
            processing carried out before withdrawal.
          </li>
        </ul>
        <p className="mt-3">
          To exercise any of these rights, contact{" "}
          <a
            href="mailto:privacy@userada.dev"
            className="text-blue-300 underline-offset-4 hover:underline"
          >
            privacy@userada.dev
          </a>
          . We will respond within thirty (30) days.
        </p>
      </>
    ),
  },
  {
    id: "complaints",
    title: "6. Complaints",
    body: (
      <>
        <p>
          If you believe we have not handled your personal data in accordance
          with applicable law, you have the right to lodge a complaint with
          your local supervisory authority. Rada's lead supervisory authority
          is the{" "}
          <span className="text-white">
            Estonian Data Protection Inspectorate (Andmekaitse Inspektsioon)
          </span>
          ,{" "}
          <a
            href="https://www.aki.ee/en"
            target="_blank"
            rel="noreferrer"
            className="text-blue-300 underline-offset-4 hover:underline"
          >
            aki.ee/en
          </a>
          .
        </p>
      </>
    ),
  },
  {
    id: "changes",
    title: "7. Changes to This Policy",
    body: (
      <p>
        We may update this Privacy Policy from time to time. Material changes
        will be communicated by email to active accounts at least thirty (30)
        days before they take effect. The "Last updated" date at the top of
        this page indicates when the policy was most recently revised.
      </p>
    ),
  },
];

export default function Privacy() {
  return (
    <main className="relative min-h-[100dvh] bg-[#0e0e0e] text-zinc-100">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-0 h-[26rem] w-[26rem] -translate-x-1/2 rounded-full bg-blue-500/10 blur-[130px]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(59,130,246,0.08),transparent_30%),linear-gradient(to_bottom,rgba(255,255,255,0.02),transparent_32%)]" />
      </div>

      <div className="relative mx-auto flex min-h-[100dvh] w-full max-w-4xl flex-col px-6 pb-20 pt-6 sm:px-8 lg:px-10">
        <header className="sticky top-0 z-20 rounded-full border border-[#333] bg-[#0e0e0e]/80 px-4 py-3 backdrop-blur-xl">
          <nav className="flex items-center justify-between gap-4">
            <a
              href={routePath("landing")}
              aria-label="Rada home"
              className="flex items-center gap-3 border-0 bg-transparent p-0 text-left no-underline"
            >
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#333] bg-white/[0.03]">
                <RadaLogoMark className="h-9 w-9 object-contain select-none" />
              </div>
              <RadaWordmark
                className="h-14 w-[188px] object-contain select-none max-sm:hidden sm:w-[208px]"
                showMark={false}
              />
            </a>

            <div className="flex items-center gap-3">
              <a
                href={routePath("terms")}
                className="hidden text-sm text-zinc-400 no-underline transition hover:text-white sm:inline-flex"
              >
                Terms
              </a>
              <a
                href={routePath("landing")}
                className="inline-flex items-center justify-center rounded-full border border-[#333] bg-white/[0.03] px-4 py-2 text-sm font-medium text-zinc-100 no-underline transition hover:border-blue-500/30 hover:bg-blue-500/10"
              >
                Back to home
              </a>
            </div>
          </nav>
        </header>

        <section className="mt-12">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#333] bg-white/[0.03] px-4 py-2 text-xs font-medium uppercase tracking-[0.22em] text-blue-400">
            Legal
          </div>
          <h1 className="mt-6 text-balance text-4xl font-semibold tracking-[-0.05em] text-white sm:text-5xl">
            Privacy Policy
          </h1>
          <p className="mt-4 text-sm text-zinc-500">Last updated: 2026-12-07</p>

          <div
            role="note"
            className="mt-8 rounded-2xl border border-[#333] bg-white/[0.03] p-5 text-sm leading-7 text-zinc-300"
          >
            <div className="text-[11px] font-semibold uppercase tracking-[0.24em] text-blue-400">
              Data controller
            </div>
            <p className="mt-2 text-zinc-300">
              <strong className="text-white">Rada OÜ</strong> (registrikood
              111111111), a private limited company registered in the Republic
              of Estonia, registered office [REGISTERED OFFICE ADDRESS],
              Tallinn, Estonia, is the controller for personal data processed
              via the Service. Data-protection contact:{" "}
              <a
                href="mailto:privacy@userada.dev"
                className="text-blue-300 underline-offset-4 hover:underline"
              >
                privacy@userada.dev
              </a>
              .
            </p>
          </div>

          <div className="mt-10 space-y-10 text-sm leading-7 text-zinc-300">
            {sections.map((section) => (
              <article key={section.id} id={section.id}>
                <h2 className="text-xl font-semibold tracking-[-0.03em] text-white">
                  {section.title}
                </h2>
                <div className="mt-3 space-y-2">{section.body}</div>
              </article>
            ))}

            <article id="contact">
              <h2 className="text-xl font-semibold tracking-[-0.03em] text-white">
                8. Contact
              </h2>
              <p className="mt-3">
                The data controller for personal data processed via the
                Service is Rada OÜ, Estonia. Privacy questions, GDPR rights
                requests, and data-processing agreement requests can be sent
                to{" "}
                <a
                  href="mailto:privacy@userada.dev"
                  className="text-blue-300 underline-offset-4 hover:underline"
                >
                  privacy@userada.dev
                </a>
                .
              </p>
            </article>
          </div>
        </section>
      </div>
    </main>
  );
}
