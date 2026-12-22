import type { Metadata } from "next";
import { Anton, Inter } from "next/font/google";
import { ToastContainer } from "react-toastify";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import PageContent from "@/components/PageContent";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const anton = Anton({ variable: "--font-anton", subsets: ["latin"], weight: "400" });

const description =
  "Tees, hoodies, jackets and shoes. Search and filter the range, save your favourites and check out as a guest or with an account. A demo store by Mohanad Hisham.";

export const metadata: Metadata = {
  metadataBase: new URL("https://trendlama-shop.vercel.app"),
  title: { default: "TrendLama | Everyday clothing and shoes", template: "%s | TrendLama" },
  description,
  openGraph: { siteName: "TrendLama", type: "website", description },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${anton.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="btn btn-dark fixed top-2 left-2 z-50 -translate-y-20 focus:translate-y-0"
        >
          Skip to content
        </a>
        <Navbar />
        <main id="main" className="flex-1">
          <PageContent>{children}</PageContent>
        </main>
        <Footer />
        <ToastContainer position="bottom-right" autoClose={3500} hideProgressBar />
      </body>
    </html>
  );
}
