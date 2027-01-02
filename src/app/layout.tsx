import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap"
});

export const metadata: Metadata = {
  title: {
    default: "VK Publications — Your Story. Your Moment.",
    template: "%s | VK Publications"
  },
  description: "Discover bestselling ebooks, explore genres and build your digital library with VK Publications.",
  openGraph: {
    title: "VK Publications — Your Story. Your Moment.",
    description: "Discover bestselling ebooks, explore genres and build your digital library with VK Publications.",
    siteName: "VK Publications",
    type: "website"
  }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={poppins.variable}>
      <body className={poppins.className} suppressHydrationWarning>
        {children}
        <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
