import React from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";

interface LayoutProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ title, subtitle, children }) => {
  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-base-100">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header title={title} subtitle={subtitle} />
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
