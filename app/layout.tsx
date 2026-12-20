import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Airavat Seva",
  description: "Online Seva Kendra for Students and Farmers",
  manifest: "/manifest.json",
  icons: {
    icon: "/airavat-brand-logo.png",
    apple: "/airavat-brand-logo.png",
  },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var t = localStorage.getItem('airavat_theme') || 'default';
                  if (t !== 'black' && t !== 'white') t = 'default';
                  document.documentElement.setAttribute('data-theme', t);
                  document.documentElement.style.colorScheme = t === 'white' ? 'light' : 'dark';
                  var bg = t === 'white' ? '#f4f6f9' : t === 'black' ? '#000000' : '#020617';
                  document.documentElement.style.backgroundColor = bg;
                  var meta = document.querySelector('meta[name="theme-color"]');
                  if (!meta) {
                    meta = document.createElement('meta');
                    meta.setAttribute('name', 'theme-color');
                    document.head.appendChild(meta);
                  }
                  meta.setAttribute('content', bg);
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}