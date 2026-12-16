"use client";

import React from "react";
import Image from "next/image";

interface SectionHeaderProps {
  label?: string;
  title: string;
  subtitle?: string;
  className?: string;
  /** Optional decorative avatar shown above the label, e.g. "/images/avatars/notionists/sections/skills-ok.svg" */
  avatar?: string;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  label,
  title,
  subtitle,
  className = "",
  avatar,
}) => {
  return (
    <div className={`text-center mb-10 ${className}`}>
      {/* Decorative avatar - small circle above the label */}
      {avatar && (
        <div className="relative mx-auto mb-2.5 h-12 w-12 overflow-hidden rounded-full border border-black/5 bg-white shadow-sm dark:border-white/10 dark:bg-gray-900">
          <Image src={avatar} alt="" fill sizes="48px" unoptimized className="object-cover" />
        </div>
      )}

      {/* Label - pill-shaped, small */}
      {label && (
        <div className="inline-flex items-center px-2 py-0.5 mb-4 text-xs font-medium bg-gray-100/70 text-gray-600 rounded-full border border-gray-200/50 backdrop-blur-sm dark:bg-gray-800/70 dark:text-gray-300 dark:border-gray-700/50">
          {label}
        </div>
      )}

      {/* Main Title - H1 or H2, large & bold */}
      <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">
        {title}
      </h2>

      {/* Subtitle - small text under the title */}
      {subtitle && (
        <p className="mt-3 text-sm sm:text-base text-gray-600 dark:text-gray-300 max-w-xl mx-auto leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>
  );
};

