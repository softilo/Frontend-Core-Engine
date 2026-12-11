import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import type { CSSProperties } from "react";
import { siteConfig } from "../config/site.config";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const isPublic = siteConfig.features.enablePublicLanding;

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.siteUrl),
  title: {
    default: siteConfig.appName,
    template: `%s | ${siteConfig.appName}`,
  },
  description: siteConfig.description,
  icons: {
    icon: siteConfig.faviconUrl,
  },
  robots: isPublic
    ? { index: true, follow: true }
    : { index: false, follow: false, nocache: true },
};

const themeVariables = {
  "--color-primary": siteConfig.theme.primaryColor,
  "--color-secondary": siteConfig.theme.secondaryColor,
  "--color-accent": siteConfig.theme.accentColor,
} as CSSProperties;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      style={themeVariables}
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
