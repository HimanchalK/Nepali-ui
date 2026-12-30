import type { Metadata, Viewport } from "next";
import { Figtree, Geist_Mono, Noto_Sans_Devanagari } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { ThemeProvider } from "@/providers/theme-provider";
import { AUTHOR, SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL } from "@/lib/site";
import { LANGUAGE_SCRIPT } from "@/lib/language-script";
import { SETUP_SCRIPT } from "@/lib/setup-script";
import { THEME_SCRIPT } from "@/lib/themes";
import "./globals.css";

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
});

// Takes over for the letters Figtree does not have.
const notoDevanagari = Noto_Sans_Devanagari({
  variable: "--font-noto-devanagari",
  subsets: ["devanagari"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  // "./" is the address of the current page.
  alternates: { canonical: "./" },
  title: {
    default: SITE_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  keywords: ["nepali ui", "nepali date picker", "bikram sambat", "bs calendar", "react date picker", "nepali date picker laravel", "nepali date picker vue", "nepali date picker html", "nepali date npm", "bs to ad converter", "nepal", "nepali calendar", "nepali fiscal year", "nepal address picker", "nepal province district municipality ward", "nepali rupee input", "lakh crore formatting", "nepali number to words", "nepal phone number input", "nepali form components", "nepali event calendar", "nepal map", "preeti to unicode", "unicode to preeti", "nepali data table", "shadcn", "shadcn registry"],
  authors: [AUTHOR],
  creator: AUTHOR.name,
  // Titles and descriptions of shared links come from each page.
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "./",
    siteName: SITE_NAME,
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: SITE_TITLE }],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/og-image.png"],
  },
  // The codes of Google Search Console and Bing Webmaster Tools, set where the site is built.
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION,
    other: process.env.BING_SITE_VERIFICATION
      ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION }
      : undefined,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#b9dcf8" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0f26" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${figtree.variable} ${notoDevanagari.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <body className="font-sans antialiased">
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT + LANGUAGE_SCRIPT + SETUP_SCRIPT }} />
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}
