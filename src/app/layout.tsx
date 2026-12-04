import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { Toaster } from "react-hot-toast";
import "./styles/globals.scss";
import { Providers } from "./providers";
import "@aejkatappaja/phantom-ui/ssr.css";
import { Analytics } from "@vercel/analytics/next";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
});

const Mono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://futostudentsresults.com.ng"),
  title: {
    default: "FUTO Students Results Portal | View Academic Results Online",
    template: "%s | Student Results Portal",
  },
  description:
    "View your academic results online with a secure student login. Semester grades and course scores by session, managed by department advisors.",
  applicationName: "Student Results Portal",
  keywords: [
    "FUTO",
    "student results portal",
    "view academic results online",
    "university results portal",
    "semester results",
    "student login results",
  ],
  authors: [
    { name: "Nellify Technologies", url: "https://nellify.vercel.app" },
    { name: "Nelson Erege" },
  ],
  creator: "Nellify Technologies",
  category: "education",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "FUTO Students Results Portal | View Academic Results Online",
    description:
      "Secure student access to semester grades and course scores, with advisor-managed results.",
    url: "/",
    siteName: "FUTO Students Results Portal",
    type: "website",
    locale: "en_NG",
  },
  twitter: {
    card: "summary_large_image",
    title: "FUTO Students Results Portal",
    description:
      "Secure student access to semester grades and course scores, with advisor-managed results.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${Mono.variable} antialiased `}>
        <Providers>
          {children}
          <Analytics />
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3000,
              style: {
                background: "#dbeafe",
                color: "#1e40af",
                borderRadius: "8px",
                border: "2px solid #3b82f6",
              },
            }}
          />
        </Providers>
      </body>
    </html>
  );
}
