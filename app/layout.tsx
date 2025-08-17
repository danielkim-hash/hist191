import "./../styles/globals.css";
import React from "react";

export const metadata = {
  title: "HIST191 — Survey & Grading Contract",
  description: "Choose your path for Dr. Kim's HIST 191 - Premodern Asia: A Material History"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
