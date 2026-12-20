import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "Nivedita Multispeciality Dental Clinic", description: "Book a dental appointment" };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
