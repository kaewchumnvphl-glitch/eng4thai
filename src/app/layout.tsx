import type { Metadata } from "next";
import type { ReactNode } from "react";
import { IBM_Plex_Sans_Thai, Sarabun } from "next/font/google";
import "./globals.css";

const sarabun = Sarabun({
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-sarabun",
  display: "swap",
});

const ibmPlexThai = IBM_Plex_Sans_Thai({
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-thai",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://eng4thai.vercel.app"),
  title: {
    default: "Eng4Thai — คลังสื่อการสอนและเรียนภาษาอังกฤษด้วยตัวเอง",
    template: "%s | Eng4Thai",
  },
  description:
    "เว็บไซต์รวบรวมและแนะนำสื่อการสอนภาษาอังกฤษฟรี ใบงาน PDF ไฟล์เสียง MP3 นิทานแบ่งระดับ และเทคนิคฝึกภาษาด้วยตัวเองสไตล์ e4thai",
  verification: {
    google: "qA17-1VnNK1Xs4ePayHfm1ZhjNXCyALKof-CYJmhc6c",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="th" className={`${sarabun.variable} ${ibmPlexThai.variable}`}>
      <body className="min-h-screen bg-[#FBF9F4] text-[#1F242D] antialiased selection:bg-[#C85A26]/20 selection:text-[#1B3B6F]">
        {children}
      </body>
    </html>
  );
}
