import type { Metadata } from 'next';
import Link from 'next/link';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'TikTok → FB Publisher',
  description: 'Paste TikTok URL, review, publish to Facebook Fanpage',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <div className="ui-shell">
          <header className="ui-header">
            <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-3.5">
              <Link href="/" className="ui-brand">
                TikTok → FB
              </Link>
              <nav className="ui-nav flex gap-5 text-sm">
                <Link href="/">Publish</Link>
                <Link href="/history">History</Link>
                <Link href="/settings/connections">Connections</Link>
                <Link href="/login">Login</Link>
              </nav>
            </div>
          </header>
          <main className="mx-auto max-w-4xl px-4 py-8">{children}</main>
        </div>
      </body>
    </html>
  );
}
