"use client";
import React from "react";

interface SubmenuProps {
  isOpen: boolean;
  children: React.ReactNode;
  className?: string;
}

export function Submenu({ isOpen, children, className = "" }: SubmenuProps) {
  return (
    <div
      className={`
        overflow-hidden transition-all duration-300 ease-in-out
        ${isOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0"}
        ${className}
      `}
    >
      <div className="pt-2 space-y-2">{children}</div>
    </div>
  );
}

