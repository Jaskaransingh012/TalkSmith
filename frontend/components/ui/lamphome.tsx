"use client";

import { motion, AnimatePresence, PanInfo } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import React, { useState, useEffect, useRef } from "react";
import { useTheme } from "next-themes";

interface NavItem {
  href: string;
  label: string;
  icon?: React.ReactNode;
}

interface LamphomeProps {
  description?: string | React.ReactNode;
  logoSrc?: string;
  logoAlt?: string;
  navItems?: NavItem[];
  children?: React.ReactNode;
  className?: string;
}

export function Lamphome({
  description,
  logoSrc,
  logoAlt,
  navItems = [],
  children,
  className = "",
}: LamphomeProps) {
  const [chainPulled, setChainPulled] = useState(false);
  const [chainLength, setChainLength] = useState(48);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const titleRef = useRef<HTMLHeadingElement>(null);
  const navBarRef = useRef<HTMLDivElement>(null);

  const { theme, setTheme, resolvedTheme } = useTheme();
  const isDarkMode = resolvedTheme === "dark";

  useEffect(() => {
    if (resolvedTheme === "dark") {
      setChainPulled(true);
      setChainLength(72);
    } else {
      setChainPulled(false);
      setChainLength(48);
    }
  }, [resolvedTheme]);

  const calculateGlowPosition = (currentDragY: number) => {
    if (!titleRef.current || !navBarRef.current) return "below";
    const navBarRect = navBarRef.current.getBoundingClientRect();
    const titleRect = titleRef.current.getBoundingClientRect();
    const chainEndY = navBarRect.bottom + chainLength + currentDragY;
    const titleCenterY = titleRect.top + titleRect.height / 2;
    return chainEndY < titleCenterY ? "above" : "below";
  };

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
    }
    setTimeout(() => {
      setDragY(0);
    }, 100);
  };

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  return (
    <div
      className={`min-h-full w-full flex flex-col items-center justify-start pt-8 transition-all duration-500 text-gray-900 ${className}`}
    >
      {/* Navigation */}
      <motion.div
        ref={navBarRef}
        initial={{ width: "95%" }}
        animate={{ width: "95%" }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="relative flex items-center justify-between w-full max-w-4xl h-auto py-3 px-6 bg-white border border-gray-200 rounded-xl shadow-sm"
      >
        {logoSrc && (
          <div className="flex-shrink-0">
            <Image
              src={logoSrc}
              alt={logoAlt || "Logo"}
              width={28}
              height={28}
              className="hover:opacity-80 transition-opacity duration-200"
            />
          </div>
        )}

        <nav className="hidden sm:flex items-center space-x-6">
          {navItems.map((item, index) => (
            <Link
              key={index}
              href={item.href}
              className="text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors duration-200"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center">
          <button
            onClick={toggleMobileMenu}
            className="sm:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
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

        {/* Theme Toggle */}
        <div className="absolute right-6 top-full mt-2 flex flex-col items-center">
          <motion.div
            className="w-1 bg-gray-300 rounded-full"
            animate={{
              height: chainLength + dragY,
            }}
            transition={{
              duration: isDragging ? 0.05 : 0.6,
              ease: isDragging ? "linear" : "easeOut",
            }}
            style={{
              height: `${chainLength + dragY}px`,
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
            className="w-6 h-6 bg-gray-800 rounded-full border-2 border-gray-700 cursor-grab active:cursor-grabbing"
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
                  className="text-gray-200"
                >
                  <circle cx="12" cy="12" r="5" />
                  <line x1="12" y1="1" x2="12" y2="3" />
                  <line x1="12" y1="21" x2="12" y2="23" />
                </svg>
              </div>
            )}
            {!isDragging && !chainPulled && (
              <motion.div
                className="absolute -bottom-10 left-1/2 transform -translate-x-1/2 text-xs text-gray-500 whitespace-nowrap pointer-events-none bg-white/90 px-2 py-1 rounded"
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

        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="absolute top-full left-0 right-0 mt-2 sm:hidden bg-white border border-gray-200 rounded-lg shadow-lg z-50"
            >
              <nav className="flex flex-col py-2">
                {navItems.map((item, index) => (
                  <Link
                    key={index}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-4 py-3 text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50 transition-colors duration-200"
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Title */}
      <motion.h1
        ref={titleRef}
        className="mt-12 text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 text-center px-4 max-w-4xl leading-tight"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.4 }}
      >
        An AI-GYM for Interviews
        <br />
        <span className="text-gray-600">Train smarter.</span>
      </motion.h1>

      {/* Divider */}
      <div className="mt-6 max-w-md border-t border-gray-200" />

      {/* Description */}
      {description && (
        <motion.div
          className="mt-6 text-center text-gray-600 max-w-lg px-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
        >
          {description}
        </motion.div>
      )}

      {/* Children */}
      {children && (
        <motion.div
          className="mt-8 w-full flex justify-center"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.8 }}
        >
          {children}
        </motion.div>
      )}
    </div>
  );
}