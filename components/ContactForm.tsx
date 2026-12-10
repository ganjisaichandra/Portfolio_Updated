"use client";

import { useState } from "react";

type Status = "idle" | "sending" | "sent" | "error";

// Sends to /api/contact, which forwards the message to a Discord channel.
export default function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "sending") return;
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Something went wrong.");
      form.reset();
      setStatus("sent");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setStatus("error");
    }
  };

  return (
    <form className="cform" onSubmit={submit} noValidate={false} data-camera="soft">
      <div className="cform-head">
        <h3>Send a message</h3>
        <p>It lands straight in my inbox channel. I usually reply within a day.</p>
      </div>
      <div className="cform-row">
        <label className="cfield">
          <span>Name</span>
          <input name="name" type="text" required maxLength={80} autoComplete="name" placeholder="Your name" />
        </label>
        <label className="cfield">
          <span>Email</span>
          <input name="email" type="email" required maxLength={120} autoComplete="email" placeholder="you@company.com" />
        </label>
      </div>
      <label className="cfield">
        <span>Message</span>
        <textarea name="message" required maxLength={2000} rows={4} placeholder="Tell me about the project, timeline, anything…" data-lenis-prevent />
      </label>
      {/* honeypot for bots: hidden from people and screen readers */}
      <input className="cform-trap" name="company" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <div className="cform-foot">
        <button type="submit" className="pill-btn cform-send" disabled={status === "sending"}>
          <span className="pill-btn-label">{status === "sending" ? "Sending…" : "Send message"}</span>
          <i className="pill-btn-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </i>
        </button>
        <p className={`cform-status is-${status}`} role="status" aria-live="polite">
          {status === "sent" && "Thanks! Your message is on its way."}
          {status === "error" && error}
        </p>
      </div>
    </form>
  );
}
