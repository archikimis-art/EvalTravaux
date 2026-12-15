"use client";

import { useEffect, useState } from "react";

const CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT ?? "";
const SLOT = process.env.NEXT_PUBLIC_ADSENSE_SLOT ?? "";
const KEY = "evaltravaux_ads";

function configured() {
  return CLIENT.startsWith("ca-pub-") && /^\d+$/.test(SLOT);
}

function readChoice() {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

function loadScript() {
  if (document.querySelector("script[data-eval-ads]")) return;
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${CLIENT}`;
  script.crossOrigin = "anonymous";
  script.dataset.evalAds = "1";
  document.head.appendChild(script);
}

export function AdConsent() {
  const [choice, setChoice] = useState<string | null>("pending");

  useEffect(() => {
    setChoice(readChoice());
  }, []);

  if (!configured() || choice !== null) return null;

  const save = (value: "granted" | "denied") => {
    localStorage.setItem(KEY, value);
    window.dispatchEvent(new Event("evaltravaux-ads"));
    setChoice(value);
  };

  return (
    <div className="ads-consent" role="dialog" aria-label="Cookies publicitaires">
      <p>Les annonces Google financent le site. Elles ne s&apos;affichent que si vous acceptez les cookies publicitaires.</p>
      <div>
        <button className="quote-secondary" type="button" onClick={() => save("denied")}>Refuser</button>
        <button className="home-btn" type="button" onClick={() => save("granted")}>Accepter</button>
      </div>
    </div>
  );
}

export function AdSlot() {
  const [granted, setGranted] = useState(false);

  useEffect(() => {
    const sync = () => setGranted(readChoice() === "granted" && configured());
    sync();
    window.addEventListener("evaltravaux-ads", sync);
    return () => window.removeEventListener("evaltravaux-ads", sync);
  }, []);

  useEffect(() => {
    if (!granted) return;
    loadScript();
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      /* le bloc est déjà demandé */
    }
  }, [granted]);

  if (!granted) return null;

  return (
    <aside className="ad-slot" aria-label="Publicité">
      <span>Publicité</span>
      <ins
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client={CLIENT}
        data-ad-slot={SLOT}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  );
}

declare global {
  interface Window {
    adsbygoogle?: Record<string, unknown>[];
  }
}
