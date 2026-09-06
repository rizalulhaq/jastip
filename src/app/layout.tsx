import type { Metadata } from "next";
import { Inter, Poppins } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { ToastProvider } from "@/components/ui/Toast";
import { CartProvider } from "@/contexts/CartContext";
import FloatingCart from "@/components/ui/FloatingCart";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-poppins" });

export const metadata: Metadata = {
  title: "JASPREK - Jasa Titip Geprek Online",
  description: "Geprek-in aja, biar beres! Jasa titip geprek online untuk mahasiswa UPN Veteran Jawa Timur.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${inter.variable} ${poppins.variable}`}>
      <body className="font-body min-h-screen flex flex-col">
        <ToastProvider>
          <CartProvider>
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
            <FloatingCart />
          </CartProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
