"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  BookOpen,
  Menu,
  PenSquare,
  Sparkles,
  GraduationCap,
  Info,
  X,
} from "lucide-react";

interface SiteHeaderProps {
  curatorName?: string | null;
}

export function SiteHeader({ curatorName }: SiteHeaderProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { href: "/", label: "หน้าแรก", icon: BookOpen, active: pathname === "/" },
    {
      href: "/?level=TEACHER",
      label: "สำหรับครูผู้สอน",
      icon: GraduationCap,
      active: false,
    },
    {
      href: "/expressions",
      label: "ศัพท์ & สำนวน",
      icon: Sparkles,
      active: pathname.startsWith("/expressions"),
    },
    {
      href: "/about",
      label: "เกี่ยวกับเว็บ",
      icon: Info,
      active: pathname.startsWith("/about"),
    },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#E6DFD3] bg-[#FBF9F4]/95 backdrop-blur-md">
      {/* Classic subtle academic top stripe */}
      <div className="h-1 w-full bg-gradient-to-r from-[#1B3B6F] via-[#C85A26] to-[#2A6B52]" />

      <div className="mx-auto flex max-w-[1160px] items-center justify-between px-4 py-3 sm:px-6">
        {/* Brand Masthead */}
        <Link href="/" className="group flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#1B3B6F]/15 bg-[#1B3B6F] text-[#FBF9F4] shadow-sm transition-transform group-hover:scale-[1.03]">
            <svg
              viewBox="0 0 28 28"
              fill="none"
              className="h-6 w-6"
              aria-hidden="true"
            >
              <path
                d="M5 6.5C5 5.67 5.67 5 6.5 5H13C13.83 5 14.5 5.67 14.5 6.5V22.5C14.5 21.67 13.83 21 13 21H6.5C5.67 21 5 20.33 5 19.5V6.5Z"
                stroke="currentColor"
                strokeWidth="1.8"
              />
              <path
                d="M23 6.5C23 5.67 22.33 5 21.5 5H15C14.17 5 13.5 5.67 13.5 6.5V22.5C13.5 21.67 14.17 21 15 21H21.5C22.33 21 23 20.33 23 19.5V6.5Z"
                stroke="currentColor"
                strokeWidth="1.8"
              />
              <path
                d="M8 10H11.5M8 13.5H11.5M16.5 10H20M16.5 13.5H19"
                stroke="#F6C391"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div className="leading-tight">
            <div className="flex items-baseline gap-2">
              <span className="font-heading text-xl font-bold tracking-tight text-[#1B3B6F]">
                Eng4Thai
              </span>
              <span className="hidden rounded bg-[#C85A26]/10 px-1.5 py-0.5 text-[11px] font-semibold text-[#C85A26] sm:inline-block">
                คลังสื่อการสอน
              </span>
            </div>
            <p className="text-xs text-[#5C6470]">
              เรียนภาษาอังกฤษด้วยตัวเอง &amp; สื่อสอนฟรีสไตล์ e4thai
            </p>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="เมนูหลัก">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  item.active
                    ? "bg-[#1B3B6F]/10 text-[#1B3B6F]"
                    : "text-[#3E4652] hover:bg-[#EFEAE0] hover:text-[#1B3B6F]"
                }`}
              >
                <Icon className="h-4 w-4 opacity-80" />
                <span>{item.label}</span>
              </Link>
            );
          })}

          <Link
            href="/admin"
            className="ml-2 inline-flex items-center gap-1.5 rounded-lg bg-[#C85A26] px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#AE4B1D]"
          >
            <PenSquare className="h-4 w-4" />
            <span>{curatorName ? "จัดการโพสต์" : "โพสต์บทความ"}</span>
          </Link>
        </nav>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="inline-flex items-center justify-center rounded-lg border border-[#E6DFD3] bg-white p-2 text-[#1B3B6F] md:hidden"
          aria-label="เปิดเมนูนำทาง"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#E6DFD3] bg-white px-4 py-3 shadow-sm md:hidden">
          <div className="flex flex-col gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-[#1F242D] hover:bg-[#F4EFE6]"
                >
                  <Icon className="h-4 w-4 text-[#1B3B6F]" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className="mt-2 flex items-center justify-center gap-2 rounded-lg bg-[#C85A26] px-3 py-2.5 text-sm font-semibold text-white"
            >
              <PenSquare className="h-4 w-4" />
              <span>{curatorName ? `จัดการโพสต์ (${curatorName})` : "เข้าสู่ระบบเพื่อโพสต์สื่อใหม่"}</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
