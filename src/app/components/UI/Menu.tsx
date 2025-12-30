"use client";
import React, { useState } from "react";
import { MenuItem } from "./MenuItem";
import { Submenu } from "./Submenu";
import { LevelsSubmenu } from "./LevelsSubmenu";
import { SpheresSubmenu } from "./SpheresSubmenu";
import { StarSubmenu } from "./StarSubmenu";
import { Button } from "./Button";

type SubmenuType = "levels" | "spheres" | "star" | null;

export function Menu() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [openSubmenu, setOpenSubmenu] = useState<SubmenuType>(null);

  const toggleSubmenu = (submenu: SubmenuType) => {
    setOpenSubmenu(openSubmenu === submenu ? null : submenu);
  };

  const menuItems = [
    {
      id: "levels" as const,
      label: "Levels",
      icon: "🎄",
    },
    {
      id: "spheres" as const,
      label: "Spheres",
      icon: "🔴",
    },
    {
      id: "star" as const,
      label: "Star",
      icon: "⭐",
    },
  ];

  return (
    <>
      {/* Collapsed Menu Button */}
      <div className={`fixed top-4 left-4 z-50 md:top-4 md:left-4 transition-all duration-300 ${isCollapsed ? "opacity-100 scale-100" : "opacity-0 scale-0 pointer-events-none"}`}>
        <Button
          variant="primary"
          size="lg"
          onClick={() => setIsCollapsed(false)}
          className="rounded-full w-14 h-14 p-0 flex items-center justify-center text-2xl shadow-2xl"
        >
          ☰
        </Button>
      </div>

      {/* Desktop: Left Column */}
      <div className={`hidden select-none md:flex fixed left-0 top-0 h-full w-full max-w-[33vw] z-50 transition-all duration-300 ease-in-out ${isCollapsed ? "opacity-0 -translate-x-full pointer-events-none" : "opacity-100 translate-x-0"}`}>
        <div className="w-full p-4 overflow-y-auto">
          <div className="space-y-2">
            {menuItems.map((item) => (
              <div key={item.id}>
                <MenuItem
                  label={item.label}
                  icon={item.icon}
                  onClick={() => toggleSubmenu(item.id)}
                  isActive={openSubmenu === item.id}
                  hasSubmenu
                  isSubmenuOpen={openSubmenu === item.id}
                />
                <Submenu isOpen={openSubmenu === item.id}>
                  {item.id === "levels" && <LevelsSubmenu />}
                  {item.id === "spheres" && <SpheresSubmenu />}
                  {item.id === "star" && <StarSubmenu />}
                </Submenu>
              </div>
            ))}

            <MenuItem
              label="Hide Controls"
              icon="👁️"
              onClick={() => setIsCollapsed(true)}
            />
          </div>
        </div>
      </div>

      {/* Mobile: Bottom Navigation */}
      <div className={`md:hidden fixed bottom-0 left-0 right-0 z-50 p-4 transition-all duration-300 ease-in-out ${isCollapsed ? "opacity-0 translate-y-full pointer-events-none" : "opacity-100 translate-y-0"}`}>
        {/* Submenus appear above buttons on mobile */}
        <div className="absolute bottom-full left-0 right-0 mb-2 px-4">
          {menuItems.map((item) => (
            <div key={item.id} className="flex justify-center">
              <Submenu isOpen={openSubmenu === item.id} className="origin-bottom w-full max-w-sm">
                {item.id === "levels" && <LevelsSubmenu />}
                {item.id === "spheres" && <SpheresSubmenu />}
                {item.id === "star" && <StarSubmenu />}
              </Submenu>
            </div>
          ))}
        </div>
        <div className="flex justify-center items-center gap-2">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => toggleSubmenu(item.id)}
              className={`
                w-12 h-12 rounded-lg transition-all duration-200
                font-bold text-white border-2 transform hover:scale-105 active:scale-95
                shadow-lg hover:shadow-xl flex items-center justify-center text-2xl
                ${
                  openSubmenu === item.id
                    ? "bg-green-600 border-green-800"
                    : "bg-red-600 border-red-800 hover:bg-red-700"
                }
              `}
            >
              {item.icon}
            </button>
          ))}
          <button
            onClick={() => setIsCollapsed(true)}
            className="w-12 h-12 rounded-lg transition-all duration-200 font-bold text-white border-2 transform hover:scale-105 active:scale-95 shadow-lg hover:shadow-xl bg-red-600 border-red-800 hover:bg-red-700 flex items-center justify-center text-2xl"
          >
            👁️
          </button>
        </div>
      </div>
    </>
  );
}

