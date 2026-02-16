import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Omar's Dealership",
  description: "Dealer management app (inventory, customers, deals, expenses)",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="min-h-screen">
          {children}
        </div>
      </body>
    </html>
  );
}
