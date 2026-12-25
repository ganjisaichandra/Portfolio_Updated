"use client";

import { useEffect, useRef, useState } from "react";
import { animate, spring, stagger, utils } from "animejs";
import { motionOK, onceInView } from "@/lib/motion";

type Status = "idle" | "sending" | "sent" | "error";

const BURST_COLORS = ["#F88041", "#F99C72", "#E33F44", "#DB4264", "#FFB199"];

// anime.js: a burst of confetti from the send button, and a springy pop of the button itself
function burst(button: HTMLElement) {
  const layer = document.createElement("span");
  layer.className = "cform-burst";
  layer.setAttribute("aria-hidden", "true");
  const { left, top, width, height } = button.getBoundingClientRect();
  Object.assign(layer.style, { left: `${left + width / 2}px`, top: `${top + height / 2}px` });
  const bits = Array.from({ length: 26 }, (_, i) => {
    const bit = document.createElement("i");
    bit.style.background = BURST_COLORS[i % BURST_COLORS.length];
    if (i % 3 === 0) bit.style.borderRadius = "50%";
    layer.appendChild(bit);
    return bit;
  });
  document.body.appendChild(layer);
  animate(bits, {
    x: () => utils.random(-170, 170),
    y: () => utils.random(-150, 40),
    rotate: () => utils.random(-240, 240),
    scale: [{ from: 0, to: () => utils.random(0.8, 1.4, 2), duration: 220, ease: "out(3)" }, { to: 0, duration: 520, ease: "in(2)" }],
    duration: 900,
    ease: "out(4)",
    delay: stagger(6),
    onComplete: () => layer.remove(),
  });
  animate(button, { scale: [0.9, 1], ease: spring({ bounce: 0.6, duration: 600 }) });
}

// Sends to /api/contact, which forwards the message to a Discord channel.
// `camera`: swing the form in with the 3D scroll camera. Off on the quick view, where the page should sit still.
export default function ContactForm({ camera = true }: { camera?: boolean }) {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const sendRef = useRef<HTMLButtonElement>(null);

  // anime.js: the form's parts rise in one after another the first time it scrolls into view
  useEffect(() => {
    const form = formRef.current;
    if (!form || !motionOK()) return;
    const parts = form.querySelectorAll<HTMLElement>(".cform-head > *, .cfield, .cform-foot");
    utils.set(parts, { opacity: 0, y: 28 });
    const stop = onceInView(form, () => {
      animate(parts, { opacity: 1, y: 0, duration: 900, ease: "out(4)", delay: stagger(80) });
    }, 0.2);
    return () => {
      stop();
      utils.remove(parts);
      parts.forEach((el) => { el.style.opacity = ""; el.style.transform = ""; });
    };
  }, []);

  useEffect(() => {
    if (status === "sent" && sendRef.current && motionOK()) burst(sendRef.current);
  }, [status]);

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
    <form ref={formRef} className="cform" onSubmit={submit} noValidate={false} data-camera={camera ? "soft" : undefined}>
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
        <button ref={sendRef} type="submit" className="pill-btn cform-send" disabled={status === "sending"}>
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
