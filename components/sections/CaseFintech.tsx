"use client";

import CaseCrumb from "../CaseCrumb";
import Image from "next/image";
import { Annotated, Compare, Glance, Prototype, type CompareData } from "../case/CaseExtras";

// Fintech Trading Platform case study (Zanskar, Jan–Jul 2026), written from the résumé.
// Screens live in /public/images/fintech (737 × 1476 phone captures). Personal account details
// (holdings, bank names, watchlist name, wallet balance) are blurred and the status bar is cropped off.

type Screen = { src: string; alt: string };
const screen = (file: string, alt: string): Screen => ({ src: `/images/fintech/${file}`, alt });

function Phone({ s, hero = false }: { s: Screen; hero?: boolean }) {
  return (
    <figure className={`cs-phone fin-phone ${hero ? "is-hero" : ""}`} data-reveal>
      <Image src={s.src} alt={s.alt} width={737} height={1476} sizes="(max-width: 760px) 70vw, 300px" />
    </figure>
  );
}

const features: { n: string; title: string; points: string[]; screens: Screen[] }[] = [
  {
    n: "01",
    title: "Mutual funds and SIPs",
    points: [
      "A holdings summary sits at the top, so current value, amount invested and return read before anything else.",
      "A screener entry point and illustrated collections (High returns, Tax Saver, Large Cap, Mid Cap, SIP with ₹100) give two quick ways to discover funds.",
      "SIPs split into Active SIPs and SIP Mandate tabs, with clear status labels and an empty state that says what is missing.",
    ],
    screens: [
      screen("mutual-funds.jpg", "Mutual Funds home: holdings summary, screener, SIPs, collections and popular funds"),
      screen("sip-mandate.jpg", "Mutual Funds with the SIP Mandate tab open, showing pending mandates and Set Autopay"),
    ],
  },
  {
    n: "02",
    title: "Alerts",
    points: [
      "Alerts are set in a bottom sheet over the watchlist, so traders never lose their place.",
      "The condition reads like a sentence: indicator, period, “goes above”, target price.",
      "Time-frame and validity are one tap each, and a built-in keypad keeps price entry fast.",
    ],
    screens: [screen("set-alert.jpg", "Set Alert bottom sheet with indicator condition, time-frame, validity and keypad")],
  },
  {
    n: "03",
    title: "Navigation and account",
    points: [
      "One menu holds Profile Settings, a One Click Mode toggle and Quicklinks to every product.",
      "Quicklinks group trading tools and investment products (Option Chain, Commodities, Mutual Funds, G-Sec, ETFs, IPOs), with badges for what is new.",
      "Customise your Home Page, Tutorials and Send feedback sit at the bottom of the same menu.",
    ],
    screens: [screen("quick-menu.jpg", "Account menu with profile settings, one-click mode and quicklinks")],
  },
  {
    n: "04",
    title: "Empty states and illustration",
    points: [
      "Line illustrations in one style turn empty screens into a calm, clear message.",
      "Each empty state says what is missing and why, for example no T-Bills open for bidding right now.",
      "The same visual language runs through in-app graphics such as the collection icons.",
    ],
    screens: [screen("gsec-empty-state.jpg", "Government Securities with an illustrated empty state for T-Bills")],
  },
];

type Area = { title: string; desc: string; icon: keyof typeof icons };

// simple line icons, stroked with the site gradient (#fin-g, defined once below)
const icons = {
  kyc: <><rect x="10" y="8" width="28" height="34" rx="4" /><circle cx="24" cy="21" r="5" /><path d="M16 35c1.6-4 4.5-6 8-6s6.4 2 8 6" /><path d="M31 42l4 4 8-9" /></>,
  settings: <><circle cx="24" cy="24" r="6" /><path d="M24 6v6M24 36v6M6 24h6M36 24h6M11.3 11.3l4.2 4.2M32.5 32.5l4.2 4.2M11.3 36.7l4.2-4.2M32.5 15.5l4.2-4.2" /></>,
  orders: <><path d="M8 36l10-10 7 6 15-16" /><path d="M32 16h8v8" /><path d="M8 42h32" /></>,
  portfolio: <><circle cx="24" cy="24" r="16" /><path d="M24 8v16l12 10" /></>,
  ipo: <><path d="M14 42V20l10-12 10 12v22" /><path d="M14 30h20" /><path d="M24 8v34" /></>,
  funds: <><rect x="8" y="26" width="7" height="14" rx="2" /><rect x="20.5" y="18" width="7" height="22" rx="2" /><rect x="33" y="10" width="7" height="30" rx="2" /></>,
  commodities: <><path d="M10 34l6-14h16l6 14z" /><path d="M16 20l3-8h10l3 8" /><path d="M10 34h28v4H10z" /></>,
  wealth: <><rect x="6" y="10" width="36" height="26" rx="4" /><path d="M12 30l7-7 5 4 10-10" /><path d="M16 42h16" /></>,
  alerts: <><path d="M14 32V22a10 10 0 0 1 20 0v10l3 4H11z" /><path d="M20 40a4 4 0 0 0 8 0" /></>,
  notifications: <><rect x="8" y="10" width="32" height="12" rx="4" /><rect x="8" y="26" width="32" height="12" rx="4" /><circle cx="14" cy="16" r="2" /><circle cx="14" cy="32" r="2" /></>,
  empty: <><path d="M8 30l8-14h16l8 14v10H8z" /><path d="M8 30h10l2 4h8l2-4h10" /><path d="M24 4v6M14 8l3 4M34 8l-3 4" /></>,
  graphics: <><rect x="6" y="8" width="36" height="32" rx="4" /><circle cx="17" cy="19" r="4" /><path d="M6 34l11-10 8 7 6-5 11 9" /></>,
};

const groups: { name: string; note: string; areas: Area[] }[] = [
  {
    name: "Onboarding & account",
    note: "Getting people verified and in control of their account.",
    areas: [
      { title: "KYC flows", desc: "Step-by-step identity verification that gets new investors from sign-up to ready-to-trade.", icon: "kyc" },
      { title: "Account settings", desc: "Profile, preferences and account controls, organised so each setting is easy to find.", icon: "settings" },
    ],
  },
  {
    name: "Investing & trading",
    note: "The core journeys, from placing an order to tracking what you own.",
    areas: [
      { title: "Orders", desc: "Placing, reviewing and tracking orders, with the state of every order clear at a glance.", icon: "orders" },
      { title: "Portfolio", desc: "Holdings and performance laid out so the numbers that matter read first.", icon: "portfolio" },
      { title: "Wealth Dashboard", desc: "One overview of an investor's wealth across products.", icon: "wealth" },
      { title: "IPO", desc: "Discovering upcoming IPOs, applying and following an application's status.", icon: "ipo" },
      { title: "Mutual Funds", desc: "Exploring funds, investing and managing mutual-fund holdings.", icon: "funds" },
      { title: "Commodities", desc: "Trading experiences for commodities within the same platform patterns.", icon: "commodities" },
    ],
  },
  {
    name: "Alerts & notifications",
    note: "Keeping investors informed without overwhelming them.",
    areas: [
      { title: "Alerts", desc: "Alert setup and alert states for the moments an investor needs to act.", icon: "alerts" },
      { title: "Notifications", desc: "In-app notifications designed to be scannable and consistent across platforms.", icon: "notifications" },
    ],
  },
  {
    name: "Illustration & graphics",
    note: "The visual layer that gives the product its personality.",
    areas: [
      { title: "Empty-state illustrations", desc: "Illustrations that turn empty screens into a clear next step.", icon: "empty" },
      { title: "In-app graphics", desc: "Visual assets and graphics used across the product's screens and banners.", icon: "graphics" },
    ],
  },
];

function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <svg className="fin-icon" viewBox="0 0 48 48" fill="none" stroke="url(#fin-g)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {icons[name]}
    </svg>
  );
}

// Fill these in to show them on the page: a wireframe next to its final screen, and the Figma
// prototype's share link. Until then the sections stay hidden.
const compare: CompareData | null = null;
const prototypeUrl: string | null = null;

export default function CaseFintech() {
  return (
    <article className="section cs cs-fin" aria-labelledby="cs-title">
      {/* shared gradient for every line icon */}
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
        <defs>
          <linearGradient id="fin-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FF8A3D" />
            <stop offset="0.5" stopColor="#D0738A" />
            <stop offset="1" stopColor="#B7B0F0" />
          </linearGradient>
        </defs>
      </svg>

      {/* ---------- hero ---------- */}
      <CaseCrumb title="Fintech Trading Platform" />
      <header className="cs-hero fin-hero">
        <div>
          <div className="section-label"><span>02</span> Case study · Product design</div>
          <h1 id="cs-title" className="cs-title">
            <small>Fintech Trading Platform</small>
            Investing that feels <em>clear.</em>
          </h1>
          <p className="cs-lead">
            At Zanskar I designed mobile, web and tablet experiences for a fintech trading platform, from KYC onboarding to
            orders, portfolio, IPO and mutual funds, plus the alerts, illustrations and graphics around them.
          </p>
        </div>
        <dl className="cs-meta fin-meta">
          <div><dt>Role</dt><dd>AI Product Focused UI/UX Designer</dd></div>
          <div><dt>Company · Timeline</dt><dd>Zanskar · Jan — Jul 2026</dd></div>
          <div><dt>Platforms</dt><dd>Mobile, web and tablet</dd></div>
          <div><dt>Team</dt><dd>Product managers and developers</dd></div>
          <div><dt>Design tools</dt><dd>Figma, FigJam, Adobe Illustrator, Photoshop</dd></div>
          <div><dt>AI tools</dt><dd>Claude Design, Google Stitch, Figma Agent, Gemini</dd></div>
          <div className="fin-meta-wide"><dt>Deliverables</dt><dd>Wireframes, high-fidelity UI, prototypes, design-system components, visual assets</dd></div>
        </dl>
        <div className="cs-hero-phones" data-camera="soft">
          <Phone s={screen("quick-menu.jpg", "Account menu with quicklinks to every product")} hero />
          <Phone s={screen("mutual-funds.jpg", "Mutual Funds home with holdings, SIPs and collections")} hero />
          <Phone s={screen("set-alert.jpg", "Set Alert bottom sheet")} hero />
        </div>
        <p className="fin-nda">
          <i aria-hidden="true" />
          Personal account details in these screens are blurred.
        </p>
      </header>

      <Glance
        rows={[
          { label: "Problem", text: "A trading platform asks people to make money decisions quickly, so every journey has to feel trustworthy and easy to follow." },
          { label: "My role", text: "AI Product Focused UI/UX Designer at Zanskar, working with product managers and developers." },
          { label: "What I made", text: "Wireframes, high-fidelity UI, prototypes, design-system components and visual assets." },
          { label: "Result", text: "Improved user flows, information architecture and dashboards for usability, consistency and engagement." },
        ]}
        stats={[
          { value: "11", label: "product areas designed" },
          { value: "3", label: "platforms: mobile, web, tablet" },
          { value: "4", label: "themes, one design system" },
          { value: "7", label: "months, Jan to Jul 2026" },
        ]}
      />

      {/* ---------- the brief ---------- */}
      <section data-camera className="cs-block cs-split">
        <div>
          <p className="cs-eyebrow">The brief</p>
          <h2 className="cs-h2">Many products, one consistent platform</h2>
        </div>
        <div className="cs-copy">
          <p>
            A trading platform asks people to make decisions about their money, often quickly. Every journey, from verifying
            identity to placing an order or applying for an IPO, has to feel trustworthy and easy to follow.
          </p>
          <p>
            My role was to design those journeys across <b>mobile, web and tablet</b>, and keep them consistent as the
            product grew, working closely with product managers and developers.
          </p>
        </div>
      </section>

      {/* ---------- what I worked on ---------- */}
      <section data-camera className="cs-block">
        <p className="cs-eyebrow">What I worked on</p>
        <h2 className="cs-h2">Eleven areas, four themes</h2>
        <p className="cs-sub">From the first KYC step to the graphics that fill an empty screen.</p>
        <div className="fin-groups">
          {groups.map((g, gi) => (
            <div key={g.name} className="fin-group">
              <div className="fin-group-head">
                <span className="cs-num">0{gi + 1}</span>
                <div>
                  <h3>{g.name}</h3>
                  <p>{g.note}</p>
                </div>
              </div>
              <div className={`fin-areas n-${g.areas.length}`}>
                {g.areas.map((a) => (
                  <div key={a.title} className="cs-card fin-area" data-reveal>
                    <Icon name={a.icon} />
                    <h4>{a.title}</h4>
                    <p>{a.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- screens ---------- */}
      {features.map((f) => (
        <section key={f.n} data-camera className="cs-block cs-feature">
          <div className="cs-feature-head">
            <div>
              <span className="cs-num">{f.n}</span>
              <h2 className="cs-h2">{f.title}</h2>
            </div>
            <ul className="cs-points">{f.points.map((p) => <li key={p}>{p}</li>)}</ul>
          </div>
          <div className={`cs-screens n-${f.screens.length}`}>
            {f.screens.map((sc) => <Phone key={sc.src} s={sc} />)}
          </div>
        </section>
      ))}

      {/* ---------- a screen, annotated ---------- */}
      <Annotated
        eyebrow="Design decisions"
        title="One menu, every product"
        sub="Hover or tap a number to see what each part of the account menu does."
        src="/images/fintech/quick-menu.jpg"
        alt="Account menu with Profile Settings, One Click Mode, Quicklinks and settings"
        width={737}
        height={1476}
        spots={[
          { x: 28, y: 9.3, title: "Account controls first", note: "Profile Settings and the One Click Mode toggle sit at the top of the menu." },
          { x: 57, y: 19.9, title: "Quicklinks to every product", note: "Trading tools and investment products (Option Chain, Commodities, Mutual Funds, G-Sec, ETFs, IPOs) sit in one grid." },
          { x: 66, y: 51.3, title: "Badges for what is new", note: "Small badges flag new items in a product without adding another screen." },
          { x: 85, y: 68.4, title: "Settings and help at the bottom", note: "Customise your Home Page, Tutorials and Send feedback sit at the bottom of the same menu." },
        ]}
      />
      {compare && <Compare data={compare} />}
      {prototypeUrl && <Prototype url={prototypeUrl} title="Tap through the trading app" />}

      {/* ---------- process ---------- */}
      <section data-camera className="cs-block">
        <p className="cs-eyebrow">How I worked</p>
        <h2 className="cs-h2">From wireframe to shipped component</h2>
        <p className="cs-sub">Each feature moved through the same steps, with product and engineering involved throughout.</p>
        <ol className="cs-flow fin-flow" aria-label="Design process">
          <li>Wireframes</li>
          <li>High-fidelity UI</li>
          <li className="is-key">Interactive prototypes</li>
          <li>Design-system components</li>
          <li>Visual assets &amp; handoff</li>
        </ol>
      </section>

      {/* ---------- focus ---------- */}
      <section data-camera className="cs-block">
        <p className="cs-eyebrow">What I focused on</p>
        <h2 className="cs-h2">Usability, consistency, engagement</h2>
        <div className="cs-cards">
          <div className="cs-card" data-reveal>
            <h3>Clearer user flows</h3>
            <p>Reworked user flows so journeys like KYC, orders and IPO applications ask for less effort and have fewer dead ends.</p>
          </div>
          <div className="cs-card" data-reveal>
            <h3>Structured information</h3>
            <p>Improved the information architecture so features across a growing product stay easy to find.</p>
          </div>
          <div className="cs-card is-accent" data-reveal>
            <h3>Readable dashboards</h3>
            <p>Shaped the portfolio and wealth dashboards so key numbers read first and the rest supports them.</p>
          </div>
        </div>
      </section>

      {/* ---------- design system ---------- */}
      <section data-camera className="cs-block cs-split">
        <div>
          <p className="cs-eyebrow">Design system</p>
          <h2 className="cs-h2">Reusable by default</h2>
          <p className="cs-sub">Building components once and reusing them kept eleven areas and three platforms feeling like one product.</p>
        </div>
        <div className="cs-copy">
          <ul className="cs-points">
            <li>Reusable design-system components shared by mobile, web and tablet.</li>
            <li>Consistent patterns for alerts, notifications and empty states, so the same situation looks the same everywhere.</li>
            <li>Illustrations and in-app graphics made to one visual style, so the product reads as a single brand.</li>
            <li>Close collaboration with developers so components matched the designs in the build.</li>
          </ul>
        </div>
      </section>

      {/* ---------- close ---------- */}
      <section data-camera className="cs-block cs-split">
        <div>
          <p className="cs-eyebrow">In short</p>
          <h2 className="cs-h2">End-to-end product design for a live trading platform</h2>
        </div>
        <div className="cs-copy">
          <p>
            Seven months designing across onboarding, trading, alerts and illustration, on three platforms, working with
            product managers and developers from first wireframe to shipped component.
          </p>
          <p><b>Want the full walkthrough?</b> Get in touch and I&apos;ll take you through it.</p>
        </div>
      </section>
    </article>
  );
}
