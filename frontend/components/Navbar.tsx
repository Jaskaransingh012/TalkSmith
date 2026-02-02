// components/Navbar.tsx
"use client";

import { motion, AnimatePresence, PanInfo } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import React, { useState, useRef } from "react";
import { useTheme } from "next-themes";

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
  titleRef?: React.RefObject<HTMLHeadingElement>;
}
// const titleRef = React.useRef<HTMLHeadingElement>(null);

export function Navbar({
  logoSrc,
  logoAlt = "Logo",
  navItems = [],
  className = "",
  onThemeChange,
  chainEnabled = true,
  titleRef,
}: NavbarProps) {
  const [chainPulled, setChainPulled] = useState(false);
  const [chainLength, setChainLength] = useState(48);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const navBarRef = useRef<HTMLDivElement>(null);
  const { theme, setTheme, resolvedTheme } = useTheme();
  const isDarkMode = resolvedTheme === "dark";

  const handleDragStart = () => {
    setIsDragging(true);
  };

  const handleDragEnd = (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    setIsDragging(false);
    const finalDragY = Math.max(0, info.offset.y);
    if (finalDragY > 8) {
      const newTheme = theme === "dark" ? "light" : "dark";
      setTheme(newTheme);
      setChainPulled(newTheme === "dark");
      setChainLength(newTheme === "dark" ? 72 : 48);
      
      // Call the callback if provided
      if (onThemeChange) {
        onThemeChange(newTheme);
      }
    }
    setTimeout(() => {
      setDragY(0);
    }, 100);
  };

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  return (
    <motion.div
      ref={navBarRef}
      initial={{ width: "95%" }}
      animate={{ width: "95%" }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className={`relative flex items-center justify-between w-full max-w-4xl h-auto py-3 px-6 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm ${className}`}
    >
      {/* Logo */}
      {logoSrc && (
        <Link href="/" className="flex-shrink-0">
          <Image
            src={logoSrc}
            alt={logoAlt}
            width={28}
            height={28}
            className="hover:opacity-80 transition-opacity duration-200"
          />
        </Link>
      )}

      {/* Desktop Navigation */}
      <nav className="hidden sm:flex items-center space-x-6">
        {navItems.map((item, index) => (
          <Link
            key={index}
            href={item.href}
            className="text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors duration-200"
          >
            {item.label}
          </Link>
        ))}
      </nav>

      {/* Mobile Menu Button */}
      <div className="flex items-center">
        <button
          onClick={toggleMobileMenu}
          className="sm:hidden p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors duration-200"
          aria-label="Toggle menu"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>
      </div>

      {/* Theme Toggle Chain */}
      {chainEnabled && (
        <div className="absolute right-6 top-full mt-2 flex flex-col items-center">
          <motion.div
            className="w-1 bg-gray-300 dark:bg-gray-600 rounded-full"
            animate={{
              height: chainLength + dragY,
            }}
            transition={{
              duration: isDragging ? 0.05 : 0.6,
              ease: isDragging ? "linear" : "easeOut",
            }}
          />

          <motion.div
            drag="y"
            dragConstraints={{ top: 0, bottom: 12 }}
            dragElastic={0}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onDrag={(event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
              const newDragY = Math.max(0, info.offset.y);
              setDragY(newDragY);
            }}
            whileHover={{ scale: 1.05 }}
            whileDrag={{
              scale: 1.1,
            }}
            className="w-6 h-6 bg-gray-800 dark:bg-gray-200 rounded-full border-2 border-gray-700 dark:border-gray-300 cursor-grab active:cursor-grabbing"
            animate={{
              rotateZ: chainPulled ? 180 : 0,
            }}
            transition={{
              duration: 0.5,
              ease: "easeInOut",
            }}
            style={{ position: "relative", top: -20 }}
          >
            {isDarkMode && (
              <div className="absolute inset-0 flex items-center justify-center">
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="text-gray-200 dark:text-gray-800"
                >
                  <circle cx="12" cy="12" r="5" />
                  <line x1="12" y1="1" x2="12" y2="3" />
                  <line x1="12" y1="21" x2="12" y2="23" />
                </svg>
              </div>
            )}
            {!isDragging && !chainPulled && (
              <motion.div
                className="absolute -bottom-10 left-1/2 transform -translate-x-1/2 text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap pointer-events-none bg-white/90 dark:bg-gray-900/90 px-2 py-1 rounded"
                initial={{ opacity: 0 }}
                animate={{
                  opacity: [0, 1, 0],
                  y: [0, -2, 0],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                }}
              >
                Pull to toggle
              </motion.div>
            )}
          </motion.div>
        </div>
      )}

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="absolute top-full left-0 right-0 mt-2 sm:hidden bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-50"
          >
            <nav className="flex flex-col py-2">
              {navItems.map((item, index) => (
                <Link
                  key={index}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-4 py-3 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors duration-200"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}