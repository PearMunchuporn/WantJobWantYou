import type { Metadata } from "next";
import { Encode_Sans } from "next/font/google";
import "flag-icons/css/flag-icons.min.css";
import "./globals.css";
import AuthProvider from "@/components/AuthProvider";
import Header from "@/components/Header";

const encodeSans = Encode_Sans({ variable: "--font-encode", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "WantJob WantYou",
  description: "Find developer jobs and check your resume score before you apply",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={encodeSans.variable}>
      <body className="min-h-screen font-sans antialiased">
        <AuthProvider>
          <Header />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}