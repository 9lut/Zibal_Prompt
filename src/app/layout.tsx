'use client';

import "./globals.css";
import { AuthProvider } from "@/lib/auth";
import Nav from "@/components/Nav";
import Footer from "@/components/footer";
import { usePathname } from "next/navigation";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith('/admin');

  return (
    <html lang="th">
      <body className="antialiased">
        <AuthProvider>
          {!isAdminRoute && <Nav />}
          {children}
          {!isAdminRoute && <Footer />}
        </AuthProvider>
      </body>
    </html>
  );
}
