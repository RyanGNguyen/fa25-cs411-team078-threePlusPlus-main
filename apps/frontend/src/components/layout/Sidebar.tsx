import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { UserButton } from "@clerk/clerk-react";
import {
  Squares2X2Icon,
  MagnifyingGlassIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  AcademicCapIcon,
} from "@heroicons/react/24/outline";

const Sidebar: React.FC = () => {
  const [isExpanded, setIsExpanded] = useState(() => {
    const saved = localStorage.getItem("sidebarExpanded");
    return saved !== null ? JSON.parse(saved) : true;
  });
  const location = useLocation();

  useEffect(() => {
    localStorage.setItem("sidebarExpanded", JSON.stringify(isExpanded));
  }, [isExpanded]);

  const toggleSidebar = () => {
    setIsExpanded(!isExpanded);
  };

  const navItems = [
    {
      label: "Dashboard",
      icon: Squares2X2Icon,
      path: "/dashboard",
    },
    {
      label: "Search",
      icon: MagnifyingGlassIcon,
      path: "/search",
    },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <>
      {/* Mobile overlay backdrop */}
      <div className="md:hidden fixed inset-0 bg-black bg-opacity-50 z-40 hidden" />

      {/* Sidebar */}
      <aside
        className={`
          fixed md:sticky top-0 left-0 h-screen
          bg-white dark:bg-base-300 border-r border-gray-200 dark:border-gray-700
          transition-all duration-300 ease-in-out z-50
          ${isExpanded ? "w-56" : "w-16"}
        `}
      >
        <div className="flex flex-col h-full">
          {/* Brand Section */}
          <div className="p-4 border-b border-gray-200 dark:border-gray-700">
            {isExpanded ? (
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <AcademicCapIcon className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h2 className="font-bold text-gray-900 dark:text-white">CP3</h2>
                    <p className="text-xs text-gray-600 dark:text-gray-400 leading-tight">
                      College Program<br />Planning Platform
                    </p>
                  </div>
                </div>
                <button
                  onClick={toggleSidebar}
                  className="p-1 rounded hover:bg-gray-100 dark:hover:bg-base-100 transition-colors duration-200 text-gray-700 dark:text-gray-200 mt-1"
                  aria-label="Collapse sidebar"
                >
                  <ChevronLeftIcon className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex justify-center">
                <button
                  onClick={toggleSidebar}
                  className="p-1 rounded hover:bg-gray-100 dark:hover:bg-base-100 transition-colors duration-200 text-gray-700 dark:text-gray-200"
                  aria-label="Expand sidebar"
                >
                  <ChevronRightIcon className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Navigation Items */}
          <nav className="flex-1 py-4">
            <ul className="space-y-2 px-2">
              {/* Navigation Links */}
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.path);
                return (
                  <li key={item.path}>
                    <Link
                      to={item.path}
                      className={`
                        flex items-center gap-3 px-3 py-2.5 rounded-lg
                        transition-colors duration-200
                        ${
                          active
                            ? "bg-primary text-primary-content"
                            : "hover:bg-gray-100 dark:hover:bg-base-100 text-gray-700 dark:text-gray-200"
                        }
                        ${!isExpanded && "justify-center"}
                      `}
                      title={!isExpanded ? item.label : undefined}
                    >
                      <Icon className="w-5 h-5 flex-shrink-0" />
                      {isExpanded && (
                        <span className="font-medium">{item.label}</span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Profile Section - Bottom of Sidebar */}
          <div className="p-4 border-t border-gray-200 dark:border-gray-700">
            <div
              className={`
                flex items-center gap-3
                ${!isExpanded && "justify-center"}
              `}
            >
              <UserButton />
              {isExpanded && (
                <span className="font-medium text-gray-700 dark:text-gray-200">Settings</span>
              )}
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
