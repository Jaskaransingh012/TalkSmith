// components/Navbar.tsx
"use client";

import { motion, AnimatePresence, PanInfo } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import React, { useState, useRef } from "react";
import { useTheme } from "next-themes";
import { SignedIn, SignedOut, SignInButton, SignUpButton, UserButton } from "@clerk/nextjs";
import {
  Sword,
  Shield,
  Flame,
  Zap,
  Menu,
  X,
  Crown,
  LogIn,
  UserPlus,
  DotIcon,
  User2Icon
} from "lucide-react";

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
  logoAlt = "TalkSmith",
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

  // Default battle-themed nav items if none provided
  const defaultNavItems: NavItem[] = [
    { href: "/arena", label: "Arena", icon: <Sword className="w-4 h-4" /> },
    { href: "/arsenal", label: "Arsenal", icon: <Shield className="w-4 h-4" /> },
    { href: "/rankings", label: "Rankings", icon: <Crown className="w-4 h-4" /> },
  ];

  const activeNavItems = navItems.length > 0 ? navItems : defaultNavItems;

  return (
    <motion.div
      ref={navBarRef}
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`
        relative flex items-center justify-between
        w-full max-w-7xl mx-auto px-6 py-4
        bg-zinc-900/80 backdrop-blur-xl
        border border-white/10
        rounded-2xl shadow-[0_0_40px_rgba(0,0,0,0.5)]
        overflow-visible z-50
        ${className}
      `}
    >
      {/* Logo Section */}
      <div className="flex items-center gap-4">
        {logoSrc ? (
          <Link href="/" className="relative group">
            <div className="absolute inset-0 bg-indigo-500/20 blur-xl rounded-full group-hover:bg-indigo-500/30 transition-all" />
            <Image
              src={logoSrc}
              alt={logoAlt}
              width={36}
              height={36}
              className="relative z-10"
            />
          </Link>
        ) : (
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:shadow-indigo-500/40 transition-all">
              <Sword className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-xl text-white font-mono tracking-tight hidden sm:block">
              TalkSmith
            </span>
          </Link>
        )}

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1 ml-6">
          {activeNavItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="px-4 py-2 text-sm text-zinc-400 hover:text-white font-mono uppercase tracking-wider transition-all rounded-lg hover:bg-white/5 flex items-center gap-2 group"
            >
              <span className="text-indigo-400 group-hover:text-indigo-300 transition-colors">
                {item.icon}
              </span>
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
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="hidden sm:inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg cursor-pointer bg-zinc-800 text-zinc-300 border border-zinc-700 hover:border-indigo-500/50 hover:text-white hover:bg-zinc-700 transition-all font-mono"
                >
                  <LogIn className="w-4 h-4" />
                  Enter
                </motion.button>
              </SignInButton>
              <Link
              href={'/sign-in'}>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="hidden sm:inline-flex items-center gap-2 px-4 py-2 text-sm font-bold rounded-lg cursor-pointer bg-indigo-500 text-white border border-indigo-400/30 hover:bg-indigo-400 transition-all shadow-[0_0_20px_rgba(99,102,241,0.3)] font-mono"
                >
                  <UserPlus className="w-4 h-4" />
                  Enlist
                </motion.button>
              </Link>
            </SignedOut>

            <SignedIn>
              <div className="flex items-center gap-3">
                <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-zinc-800/50 border border-zinc-700">
                  <Flame className="w-4 h-4 text-amber-400" />
                  <span className="text-xs text-zinc-400 font-mono">Level 12</span>
                </div>
                <UserButton>
                  <UserButton.MenuItems>
                    <UserButton.Action
                      label="Open Profile"
                      labelIcon={<User2Icon />}
                      onClick={() => window.open("/profile", "_blank")}
                    />
                  </UserButton.MenuItems>
                </UserButton>
              </div>
            </SignedIn>
          </>
        ) : (
          <>
            <Link
              href="/signin"
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-zinc-800 text-zinc-300 border border-zinc-700 hover:border-indigo-500/50 hover:text-white transition-all font-mono"
            >
              <LogIn className="w-4 h-4" />
              Enter
            </Link>
            <Link
              href="/signup"
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 text-sm font-bold rounded-lg bg-indigo-500 text-white border border-indigo-400/30 hover:bg-indigo-400 transition-all shadow-[0_0_20px_rgba(99,102,241,0.3)] font-mono"
            >
              <UserPlus className="w-4 h-4" />
              Enlist
            </Link>
          </>
        )}

        {/* Mobile Menu Toggle */}
        <motion.button
          onClick={() => setMobileMenuOpen((v) => !v)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="md:hidden p-2 rounded-lg bg-zinc-800/50 border border-zinc-700 text-zinc-300 hover:text-white hover:border-indigo-500/30 transition"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </motion.button>
      </div>

      {/* Power Lever (Chain) - Themed as Battle Lever */}
      {chainEnabled && (
        <div className="absolute right-6 top-[100%] mt-2 z-50 flex flex-col items-center">
          {/* Chain/Lever rod */}
          <motion.div
            className="w-1.5 bg-gradient-to-b from-zinc-600 to-zinc-800 rounded-full relative overflow-hidden"
            animate={{ height: chainLength + dragY }}
            transition={{ duration: isDragging ? 0.05 : 0.5 }}
          >
            {/* Energy pulse effect */}
            <motion.div
              className="absolute inset-x-0 h-4 bg-gradient-to-b from-indigo-500/50 to-transparent"
              animate={{ y: [0, chainLength + dragY] }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            />
          </motion.div>

          {/* Lever handle */}
          <motion.div
            drag="y"
            dragConstraints={{ top: 0, bottom: 14 }}
            dragElastic={0}
            onDragStart={() => setIsDragging(true)}
            onDrag={(e, info) => setDragY(Math.max(0, info.offset.y))}
            onDragEnd={handleDragEnd}
            className="
              w-8 h-8 rounded-lg cursor-grab
              bg-gradient-to-br from-indigo-500 to-purple-600
              border-2 border-indigo-400/50
              shadow-[0_0_20px_rgba(99,102,241,0.4)]
              flex items-center justify-center
            "
            style={{ marginTop: -16 }}
            whileDrag={{ scale: 1.15, rotate: 5 }}
            whileHover={{ boxShadow: "0 0 30px rgba(99,102,241,0.6)" }}
          >
            <Zap className="w-4 h-4 text-white" />
          </motion.div>

          {/* Lever label */}
          <span className="text-[10px] text-zinc-500 font-mono mt-1 uppercase tracking-wider">
            Power
          </span>
        </div>
      )}

      {/* Mobile Menu - Battle Themed */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="
              absolute top-full left-0 right-0 mt-3
              md:hidden
              bg-zinc-900/95 backdrop-blur-xl
              border border-white/10
              rounded-2xl shadow-[0_0_40px_rgba(0,0,0,0.5)] z-40 overflow-hidden
            "
          >
            {/* Menu header */}
            <div className="px-4 py-3 border-b border-white/10 bg-zinc-800/50">
              <span className="text-xs text-zinc-500 font-mono uppercase tracking-wider">Battle Stations</span>
            </div>

            <nav className="flex flex-col p-2">
              {activeNavItems.map((item, i) => (
                <motion.div
                  key={item.href}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Link
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-4 py-3 text-sm text-zinc-300 hover:text-white hover:bg-white/5 rounded-lg transition-all font-mono uppercase tracking-wider"
                  >
                    <span className="text-indigo-400">{item.icon}</span>
                    {item.label}
                  </Link>
                </motion.div>
              ))}

              <div className="border-t border-white/10 mt-2 pt-2">
                <Link
                  href="/signin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-4 py-3 text-sm text-zinc-300 hover:text-white hover:bg-white/5 rounded-lg transition-all font-mono"
                >
                  <LogIn className="w-4 h-4" />
                  Enter Arena
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-4 py-3 text-sm font-bold text-indigo-400 hover:text-indigo-300 hover:bg-indigo-500/10 rounded-lg transition-all font-mono mt-1"
                >
                  <UserPlus className="w-4 h-4" />
                  Enlist Now
                </Link>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Ambient glow effect */}
      <div className="absolute -inset-px rounded-2xl bg-gradient-to-r from-indigo-500/0 via-indigo-500/10 to-purple-500/0 opacity-0 hover:opacity-100 transition-opacity pointer-events-none" />
    </motion.div>
  );
}