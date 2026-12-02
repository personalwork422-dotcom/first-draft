import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Northstar | Digital SAT",
  description: "A focused digital SAT practice and examination environment."
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}