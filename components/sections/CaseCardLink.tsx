"use client";

import CaseCrumb from "../CaseCrumb";
import Image from "next/image";
import { Annotated, Compare, Glance, Prototype, type CompareData } from "../case/CaseExtras";

// CardLink case study (from the standalone case-study page), rebuilt in the portfolio's style.
// Screens live in /public/images/cardlink (390px-wide phone captures).

const S = (file: string) => `/images/cardlink/${file}`;

type Screen = { src: string; alt: string; h?: number; crop?: boolean };
const screen = (file: string, alt: string, h = 844, crop = false): Screen => ({ src: S(file), alt, h, crop });

function Phone({ s, hero = false }: { s: Screen; hero?: boolean }) {
  return (
    <figure className={`cs-phone ${hero ? "is-hero" : ""} ${s.crop ? "is-crop" : ""}`} data-reveal>
      <Image src={s.src} alt={s.alt} width={390} height={s.h ?? 844} sizes="(max-width: 760px) 70vw, 300px" />
    </figure>
  );
}

const features: { n: string; title: string; points: string[]; screens: Screen[]; feature?: boolean }[] = [
  {
    n: "01",
    title: "Onboarding and sign-in",
    points: [
      "Three slides, one promise each: never carry cards, share in one tap, remember everyone. Skip is always visible.",
      "Sign in with Google or a phone OTP, the way Indian users already sign in elsewhere.",
      "A “your number stays private” note answers the first worry before it is asked.",
    ],
    screens: [
      screen("onb-1.png", "Onboarding slide 1: Never carry cards again"),
      screen("onb-2.png", "Onboarding slide 2: Share in one tap"),
      screen("onb-3.png", "Onboarding slide 3: Remember everyone you meet"),
      screen("signin.png", "Sign-in screen with Google and phone OTP"),
    ],
  },
  {
    n: "02",
    title: "Create a card in under a minute",
    points: [
      "Upload a photo of your paper card first. Most people already have one, so nothing needs typing.",
      "Auto-filled fields the AI is unsure about are outlined in amber with “Please check”, so errors are caught before sharing.",
      "The editor shows a live preview of the metal card above every field.",
    ],
    screens: [
      screen("create.png", "Create card: upload paper card or fill manually"),
      screen("autofill.png", "Auto-fill review with the website field flagged", 982, true),
      screen("editor.png", "Card editor with live metal card preview", 1682, true),
    ],
  },
  {
    n: "03",
    title: "Share in one tap",
    feature: true,
    points: [
      "Home is the card itself: a metal card, a large QR code and one primary action, Share my card.",
      "Six channels in one sheet: QR, NFC, link, WhatsApp, email and Wallet.",
      "“Receivers don’t need the app” sits at the bottom of the sheet to remove the main objection.",
    ],
    screens: [screen("home.png", "Home: My Card"), screen("share.png", "Share sheet with six channels")],
  },
  {
    n: "04",
    title: "Remember everyone you meet",
    points: [
      "Contacts are tagged to the event where you met, so filters like “TechSummit 2026” replace memory.",
      "The empty state is an invitation with one action, not a dead end.",
      "Each contact keeps notes, quick actions and a “Draft follow-up with AI” button built from those notes.",
    ],
    screens: [
      screen("contacts.png", "Contacts list with event filters"),
      screen("contacts-empty.png", "Contacts empty state"),
      screen("contact-detail.png", "Contact detail with notes and AI follow-up"),
    ],
  },
  {
    n: "05",
    title: "Events and control",
    feature: true,
    points: [
      "One toggle tags every new contact to the active event, with people met and follow-ups pending at a glance.",
      "Past events show who still needs a follow-up.",
      "Profile keeps privacy and data simple: hide your phone number, export to .vcf or CSV, delete your account.",
    ],
    screens: [screen("events.png", "Events screen with active event tagging"), screen("profile.png", "Profile and settings screen")],
  },
];

const swatches = [
  { name: "Ink", hex: "#0B0F1A" },
  { name: "Champagne gold", hex: "#C9A96E" },
  { name: "Ivory", hex: "#FAF8F4" },
  { name: "Sand", hex: "#F3EFE7" },
  { name: "Slate", hex: "#6B6F7B" },
  { name: "Silver", hex: "#BABABA" },
];

// Fill these in to show them on the page: a wireframe next to its final screen, and the Figma
// prototype's share link. Until then the sections stay hidden.
const compare: CompareData | null = null;
const prototypeUrl: string | null = null;

export default function CaseCardLink() {
  return (
    <article className="section cs" aria-labelledby="cs-title">
      {/* ---------- hero ---------- */}
      <CaseCrumb title="CardLink" />
      <header className="cs-hero">
        <div className="section-label"><span>01</span> Case study · Product design + Product management</div>
        <h1 id="cs-title" className="cs-title">
          <small>CardLink</small>
          Your visiting card, <em>reimagined.</em>
        </h1>
        <p className="cs-lead">
          CardLink replaces paper business cards with one digital card you share by QR code, NFC tap, link or WhatsApp. The
          person you meet saves it in one tap, with no app to install.
        </p>
        <dl className="cs-meta">
          <div><dt>Role</dt><dd>Product designer and product manager (solo)</dd></div>
          <div><dt>Tools</dt><dd>Figma, Figma AI agent, Claude</dd></div>
          <div><dt>Deliverables</dt><dd>MVP scope, user flow, 14 screens, design system</dd></div>
        </dl>
        <div className="cs-hero-phones" data-camera="soft">
          <Phone s={screen("onb-1.png", "Onboarding screen: Never carry cards again")} hero />
          <Phone s={screen("home.png", "Home screen with the metal business card, QR code and weekly stats")} hero />
          <Phone s={screen("contact-detail.png", "Contact detail screen with notes and AI follow-up")} hero />
        </div>
      </header>

      <Glance
        rows={[
          { label: "Problem", text: "Paper cards from events rarely become saved contacts, and the conversations behind them fade within days." },
          { label: "My role", text: "Product designer and product manager, solo: scope, flows, UI and design system." },
          { label: "What I made", text: "An MVP scope with metrics, an end-to-end flow, 14 high-fidelity screens and a tokenised design system." },
          { label: "Where it is", text: "A complete concept, ready to test with people who attend events." },
        ]}
        stats={[
          { value: "14", label: "high-fidelity screens" },
          { value: "6", label: "ways to share a card" },
          { value: "0", label: "apps the receiver needs" },
          { value: "1", label: "core loop to prove first" },
        ]}
      />

      {/* ---------- problem ---------- */}
      <section data-camera className="cs-block cs-split">
        <div>
          <p className="cs-eyebrow">The problem</p>
          <h2 className="cs-h2">Cards get collected. Connections get lost.</h2>
        </div>
        <div className="cs-copy">
          <p>People come home from conferences with a stack of paper cards that rarely become saved contacts, and the conversations behind them fade within days.</p>
          <p><b>How might we</b> help professionals at events exchange details instantly and turn those meetings into real follow-ups, without either side typing anything?</p>
        </div>
        <div className="cs-cards cs-span">
          <div className="cs-card"><h3>For the giver</h3><p>Cards run out, go out of date when you change jobs, and you never know who kept yours.</p></div>
          <div className="cs-card"><h3>For the receiver</h3><p>Typing cards into a phone is slow, so most never get saved or followed up.</p></div>
          <div className="cs-card"><h3>The gap</h3><p>Few tools combine no-app sharing, event context and follow-up help for people who network on WhatsApp.</p></div>
        </div>
      </section>

      {/* ---------- users ---------- */}
      <section data-camera className="cs-block">
        <p className="cs-eyebrow">Who it&apos;s for</p>
        <h2 className="cs-h2">Two people in every exchange</h2>
        <p className="cs-sub">The sharer uses the app. The receiver may never install it, so their side has to work in a browser.</p>
        <div className="cs-cards">
          <div className="cs-card"><h3>The networker</h3><small>Founder or freelancer, many events a year</small><p>Wants to share fast, look premium and remember who they met.</p></div>
          <div className="cs-card"><h3>The sales lead</h3><small>Business development at a company</small><p>Needs to capture leads and follow up before they go cold.</p></div>
          <div className="cs-card is-accent"><h3>The receiver</h3><small>Anyone handed a card</small><p>Wants to save it in one tap, without installing anything.</p></div>
        </div>
      </section>

      {/* ---------- strategy ---------- */}
      <section data-camera className="cs-block">
        <p className="cs-eyebrow">Product strategy</p>
        <h2 className="cs-h2">One loop to prove first</h2>
        <p className="cs-sub">Share a card, the receiver saves it, the sharer sees it landed. Everything else waits until that loop works.</p>
        <div className="cs-strategy">
          <div className="cs-card is-accent cs-north">
            <small>North-star metric</small>
            <h3>Cards saved by receivers per week</h3>
            <p>It only grows when both sides get value. Supporting: time to first share, share-back rate, week-4 retention, follow-ups within 48 hours.</p>
          </div>
          <div className="cs-moscow">
            <div className="cs-card"><small>Must</small><p>Card builder with photo auto-fill, QR and link sharing, receiver card page, contacts</p></div>
            <div className="cs-card"><small>Should</small><p>Share-back form, event tags, WhatsApp sharing, Wallet pass</p></div>
            <div className="cs-card"><small>Could</small><p>NFC tap, AI follow-up drafts, card analytics</p></div>
            <div className="cs-card is-muted"><small>Not yet</small><p>Team admin, CRM sync, organizer tools</p></div>
          </div>
        </div>
        <ol className="cs-flow" aria-label="Core flow">
          <li>Create card</li>
          <li>Share by QR, tap or link</li>
          <li className="is-key">Receiver opens page, no app</li>
          <li>Saves contact, shares back</li>
          <li>Tagged to event, follow up</li>
        </ol>
      </section>

      {/* ---------- features ---------- */}
      {features.map((f) => (
        <section key={f.n} data-camera className={`cs-block cs-feature ${f.feature ? "is-band" : ""}`}>
          <div className="cs-feature-head">
            <div>
              <span className="cs-num">{f.n}</span>
              <h2 className="cs-h2">{f.title}</h2>
            </div>
            <ul className="cs-points">{f.points.map((p) => <li key={p}>{p}</li>)}</ul>
          </div>
          <div className={`cs-screens n-${f.screens.length}`}>
            {f.screens.map((s) => <Phone key={s.src} s={s} />)}
          </div>
        </section>
      ))}

      {/* ---------- a screen, annotated ---------- */}
      <Annotated
        eyebrow="Design decisions"
        title="Inside the share sheet"
        sub="Hover or tap a number to see why each part is there."
        src={S("share.png")}
        alt="CardLink share sheet with six sharing channels below the metal card"
        width={390}
        height={844}
        spots={[
          { x: 83, y: 17.5, title: "The card stays in view", note: "The metal card stays visible above the share sheet." },
          { x: 11, y: 57.8, title: "Six channels, one sheet", note: "QR, NFC, link, WhatsApp, email and Wallet all live in one list." },
          { x: 52, y: 97, title: "Answer the first objection", note: "“Receivers don’t need the app” sits at the bottom of the sheet to remove the main reason people hesitate." },
        ]}
      />
      {compare && <Compare data={compare} />}
      {prototypeUrl && <Prototype url={prototypeUrl} title="Tap through CardLink" />}

      {/* ---------- design system ---------- */}
      <section data-camera className="cs-block">
        <p className="cs-eyebrow">App design system</p>
        <h2 className="cs-h2">Quiet luxury, built from tokens</h2>
        <p className="cs-sub">A black metal card is the hero of every screen. Everything around it stays calm, so the card does the talking.</p>
        <div className="cs-swatches">
          {swatches.map((c) => (
            <div key={c.name} className="cs-swatch">
              <i style={{ background: c.hex }} />
              <b>{c.name}</b>
              <span>{c.hex}</span>
            </div>
          ))}
        </div>
        <div className="cs-cards">
          <div className="cs-card"><p className="cs-type cs-type-serif">Playfair Display</p><small>Headings and names on cards · SemiBold 24 / 20 / 18 / 16</small></div>
          <div className="cs-card"><p className="cs-type">Inter</p><small>Body, labels and buttons · Regular 16 / 14, Medium 13</small></div>
          <div className="cs-card"><h3>Components and tokens</h3><p>Metal card, buttons, inputs with a warning state, filter chips, list rows, bottom sheet and tab bar. Colour, spacing and radius variables in light and dark modes, plus five depth styles.</p></div>
        </div>
      </section>

      {/* ---------- outcome ---------- */}
      <section data-camera className="cs-block cs-split">
        <div>
          <p className="cs-eyebrow">Outcome</p>
          <h2 className="cs-h2">A complete concept, ready to test</h2>
          <p className="cs-sub">Scoped MVP and metrics, an end-to-end flow, 14 high-fidelity screens and a tokenised design system.</p>
        </div>
        <div className="cs-copy">
          <h3>What I learned</h3>
          <ul className="cs-points">
            <li>The receiver, not the sharer, decides whether a sharing product works, so their page came first.</li>
            <li>Premium is mostly restraint: one hero object, one accent colour, generous space.</li>
            <li>Clear, structured prompts make AI design tools produce consistent screens.</li>
          </ul>
          <h3>Next steps</h3>
          <ul className="cs-points">
            <li>Interview 5–8 recent event attendees and test the prototype at a local meetup.</li>
            <li>Design the receiver&apos;s public card page and the share-back form.</li>
            <li>Build the core loop and measure the share-to-save rate.</li>
          </ul>
        </div>
      </section>
    </article>
  );
}
