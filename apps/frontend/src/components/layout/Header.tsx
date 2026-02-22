import React from "react";

interface HeaderProps {
  title: string;
  subtitle?: string;
}

const Header: React.FC<HeaderProps> = ({ title, subtitle }) => {
  return (
    <header className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-base-300">
      <h1 className="text-2xl font-bold mb-1">{title}</h1>
      {subtitle && (
        <p className="text-gray-600 dark:text-gray-300">{subtitle}</p>
      )}
    </header>
  );
};

export default Header;
