import type { Metadata, Viewport } from "next";
import { Cairo, Amiri } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

const cairo = Cairo({
  variable: "--font-cairo",
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
  display: "swap",
});

const amiri = Amiri({
  variable: "--font-amiri",
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "بن السرايا | أصالة المذاق وعراقة الحكاية",
  description:
    "بن السرايا — قهوة مصرية فاخرة. من أجود حبوب البن، وبخبرة تحميص تجمع بين الأصالة والجودة، نقدم لك قهوة تجعل لكل رشفة حكاية.",
  keywords: ["بن السرايا", "قهوة", "قهوة تركي", "قهوة عربية", "بن محوج", "قهوة مصرية"],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#171F50",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body
        className={`${cairo.variable} ${amiri.variable} antialiased bg-brand-midnight text-brand-ivory overflow-x-clip`}
      >
        {children}
        <Toaster position="top-center" richColors dir="rtl" />
      </body>
    </html>
  );
}
