import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { BackArrow } from "./BackArrow";

export function LegalPage({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <main
      style={{
        minHeight: "100vh",
        padding: "120px 24px 80px",
        maxWidth: 720,
        margin: "0 auto",
        fontFamily: "'Poppins', system-ui, sans-serif",
      }}
    >
      <div style={{ marginBottom: 32 }}>
        <BackArrow />
      </div>
      <h1 style={{ fontSize: "2rem", fontWeight: 700, color: "#0f172a", margin: "0 0 32px" }}>{title}</h1>
      <div style={{ color: "#475569", lineHeight: 1.8, fontSize: 15 }} className="legal-prose">
        {children}
      </div>
      <nav style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 40 }}>
        <Link href="/mentions-legales" style={linkStyle}>
          Mentions légales
        </Link>
        <Link href="/cgu" style={linkStyle}>
          CGU
        </Link>
        <Link href="/cgv" style={linkStyle}>
          CGV
        </Link>
        <Link href="/politique-confidentialite" style={linkStyle}>
          Confidentialité
        </Link>
        <Link href="/cookies" style={linkStyle}>
          Cookies
        </Link>
      </nav>
      <Link
        href="/"
        style={{
          display: "inline-block",
          background: "#ff8c00",
          color: "#fff",
          padding: "14px 28px",
          borderRadius: 8,
          fontWeight: 600,
          textDecoration: "none",
          marginTop: 24,
        }}
      >
        Retour à l&apos;accueil
      </Link>
    </main>
  );
}

const linkStyle: CSSProperties = {
  color: "#0f4c81",
  fontWeight: 600,
  textDecoration: "underline",
};

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <h2 style={{ fontSize: "1.25rem", fontWeight: 600, color: "#0f172a", marginTop: 32 }}>{title}</h2>
      {children}
    </>
  );
}
