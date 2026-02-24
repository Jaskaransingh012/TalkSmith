// components/Navbar.tsx
"use client";

import { motion, AnimatePresence, PanInfo } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import React, { useState, useRef } from "react";
import { useTheme } from "next-themes";
import { SignedIn, SignedOut, SignInButton, SignUpButton, UserButton } from "@clerk/nextjs";

interface NavItem {
  href: string;
  label: string;
  icon?: React.ReactNode;
}

interface NavbarProps {
  logoSrc?: string;
  logoAlt?: string;
  navItems?: NavItem[];
  className?: string;
  onThemeChange?: (theme: string) => void;
  chainEnabled?: boolean;
}

export function Navbar({
  logoSrc,
  logoAlt = "Logo",
  navItems = [],
  className = "",
  onThemeChange,
  chainEnabled = true,
}: NavbarProps) {
  const clerkEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);
  const [chainPulled, setChainPulled] = useState(false);
  const [chainLength, setChainLength] = useState(48);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const navBarRef = useRef<HTMLDivElement>(null);
  const { theme, setTheme, resolvedTheme } = useTheme();
  const isDarkMode = resolvedTheme === "dark";

  const handleDragEnd = (
    _: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    setIsDragging(false);

    if (info.offset.y > 8) {
      const newTheme = theme === "dark" ? "light" : "dark";
      setTheme(newTheme);
      setChainPulled(newTheme === "dark");
      setChainLength(newTheme === "dark" ? 72 : 48);
      onThemeChange?.(newTheme);
    }

    setTimeout(() => setDragY(0), 100);
  };

  return (
    <motion.div
      ref={navBarRef}
      className={`
        relative flex items-center justify-between
        w-full max-w-8xl px-6 py-3
        bg-white dark:bg-gray-900
        border border-gray-200 dark:border-gray-700
        rounded-xl shadow-sm
        overflow-visible
        ${className}
      `}
    >
      {/* Logo */}
      <div className="flex items-center gap-6">
        {logoSrc && (
          <Link href="/">
            <Image src={logoSrc} alt={logoAlt} width={28} height={28} />
          </Link>
        )}
        </div>

        <div>
        {/* Desktop Nav */}
        <nav className="hidden sm:flex items-center gap-6">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm text-gray-700 dark:text-gray-300 hover:text-black dark:hover:text-white"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-3">
        {clerkEnabled ? (
          <>
            <SignedOut>
              <SignInButton>
                <button className="
                hidden sm:inline-flex
                px-4 py-1.5 text-sm font-medium
                rounded-lg cursor-pointer
                bg-gray-900 text-white
                dark:bg-white dark:text-gray-900
                hover:opacity-90 transition
                ">Sign in</button>
              </SignInButton>
              <SignUpButton>
                <button className="
                hidden sm:inline-flex
                px-4 py-1.5 text-sm font-medium
                rounded-lg cursor-pointer
                bg-gray-900 text-white
                dark:bg-white dark:text-gray-900
                hover:opacity-90 transition
                ">Sign Up</button>
              </SignUpButton>
            </SignedOut>

            <SignedIn>
              <UserButton />
            </SignedIn>
          </>
        ) : (
          <>
            <Link
              href="/signin"
              className="
              hidden sm:inline-flex
              px-4 py-1.5 text-sm font-medium
              rounded-lg cursor-pointer
              bg-gray-900 text-white
              dark:bg-white dark:text-gray-900
              hover:opacity-90 transition
              "
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              className="
              hidden sm:inline-flex
              px-4 py-1.5 text-sm font-medium
              rounded-lg cursor-pointer
              bg-gray-900 text-white
              dark:bg-white dark:text-gray-900
              hover:opacity-90 transition
              "
            >
              Sign Up
            </Link>
          </>
        )}

        {/* Mobile Menu */}
        <button
          onClick={() => setMobileMenuOpen((v) => !v)}
          className="sm:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
        >
          ☰
        </button>
      </div>

      {/* Theme Toggle Chain */}
      {chainEnabled && (
        <div className="absolute right-6 top-[100%] mt-2 z-50 flex flex-col items-center">
          <motion.div
            className="w-1 bg-gray-300 dark:bg-gray-600 rounded-full"
            animate={{ height: chainLength + dragY }}
            transition={{ duration: isDragging ? 0.05 : 0.5 }}
          />

          <motion.div
            drag="y"
            dragConstraints={{ top: 0, bottom: 14 }}
            dragElastic={0}
            onDragStart={() => setIsDragging(true)}
            onDrag={(e, info) => setDragY(Math.max(0, info.offset.y))}
            onDragEnd={handleDragEnd}
            className="
              w-6 h-6 rounded-full cursor-grab
              bg-gray-900 dark:bg-gray-100
              border-2 border-gray-700 dark:border-gray-300
            "
            style={{ marginTop: -12 }}
            whileDrag={{ scale: 1.15 }}
          />
        </div>
      )}

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="
              absolute top-full left-0 right-0 mt-2
              sm:hidden
              bg-white dark:bg-gray-900
              border border-gray-200 dark:border-gray-700
              rounded-lg shadow-lg z-40
            "
          >
            <nav className="flex flex-col">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-4 py-3 text-sm hover:bg-gray-50 dark:hover:bg-gray-800"
                >
                  {item.label}
                </Link>
              ))}

              {/* Mobile Sign In */}
              <Link
                href="/signin"
                className="
                  px-4 py-3 text-sm font-medium
                  bg-gray-900 text-white
                  dark:bg-white dark:text-gray-900
                "
              >
                Sign in
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
