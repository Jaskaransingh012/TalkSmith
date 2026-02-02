// components/Lamphome.tsx
"use client";

import { motion } from "framer-motion";
import React from "react";
import { Navbar } from "../Navbar";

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
  chainEnabled?: boolean;
}

export function Lamphome({
  description,
  logoSrc,
  logoAlt,
  navItems = [],
  children,
  className = "",
  chainEnabled = true,
}: LamphomeProps) {
  const titleRef = React.useRef<HTMLHeadingElement>(null);

  return (
    <div
      className={`min-h-full w-full flex flex-col items-center justify-start pt-8 transition-all duration-500 text-gray-900 dark:text-gray-100 ${className}`}
    >
      {/* Navigation */}
      <Navbar
        logoSrc={logoSrc}
        logoAlt={logoAlt}
        navItems={navItems}
        chainEnabled={chainEnabled}
      />

      {/* Title */}
      <motion.h1
        ref={titleRef}
        className="mt-12 text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white text-center px-4 max-w-4xl leading-tight"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.4 }}
      >
        An AI-GYM for Interviews
        <br />
        <span className="text-gray-600 dark:text-gray-400">Train smarter.</span>
      </motion.h1>

      {/* Divider */}
      <div className="mt-6 max-w-md border-t border-gray-200 dark:border-gray-700" />

      {/* Description */}
      {description && (
        <motion.div
          className="mt-6 text-center text-gray-600 dark:text-gray-400 max-w-lg px-4"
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