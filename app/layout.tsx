import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Shelf Storage",
  description:
    "A fast, minimal inventory management app. Track products, quantities, and SKUs with instant search.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <div className="page-shell">
          <header className="top-bar">
            <div className="top-bar-logo" aria-hidden="true">📦</div>
            <span className="top-bar-title">Shelf Storage</span>
            <span className="top-bar-badge">Local · SQLite</span>
          </header>
          <main>{children}</main>
        </div>
      </body>
    </html>
  );
}
