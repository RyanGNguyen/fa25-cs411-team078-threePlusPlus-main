import React from "react";
import { Link } from "react-router-dom";
import { BookmarkIcon } from "@heroicons/react/24/outline";
import { useQueryApplications } from "../../hooks/useQueryApplications";
import ApplicationsDisplay from "./applications/tabs/ApplicationDisplay";

const Dashboard: React.FC = () => {
  const { applications, applicationsByStatus, isLoading } = useQueryApplications();

  return (
    <div className="max-w-4xl mx-auto p-6 font-sans">
      {/* Applications Section */}
      <section>
        <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
          <BookmarkIcon className="w-6 h-6 text-primary" />
          My Applications
        </h2>
        
        <ApplicationsDisplay 
          applicationsByStatus={applicationsByStatus}
          isLoading={isLoading}
        />
        
        {applications.length === 0 && !isLoading && (
          <div className="mt-4 text-center">
            <Link to="/search" className="text-blue-600 hover:underline">
              Start searching for programs →
            </Link>
          </div>
        )}
      </section>
    </div>
  );
};

export default Dashboard;
