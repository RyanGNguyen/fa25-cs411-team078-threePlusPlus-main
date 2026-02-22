import { useState } from "react";
import {
  SignedIn,
  SignedOut,
  SignIn,
  SignUp,
} from "@clerk/clerk-react";
import { Navigate } from "react-router-dom";

const LandingPage = () => {
  const [isSignIn, setIsSignIn] = useState(true);

  return (
    <>
      <SignedIn>
        <Navigate to="/dashboard" replace />
      </SignedIn>
      <SignedOut>
        <div className="min-h-screen flex items-center justify-center bg-white dark:bg-gray-950 px-4">
          <div className="w-full max-w-md">
            <h1 className="text-3xl font-semibold text-center mb-8 text-gray-900 dark:text-gray-100">
              University Programs
            </h1>
            <div className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-6">
              <div className="flex border-b border-gray-300 dark:border-gray-700 mb-6">
                <button
                  onClick={() => setIsSignIn(true)}
                  className={`flex-1 py-2 text-center font-medium transition-colors ${
                    isSignIn
                      ? "text-gray-900 dark:text-gray-100 border-b-2 border-gray-900 dark:border-gray-100"
                      : "text-gray-500 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                  }`}
                >
                  Sign In
                </button>
                <button
                  onClick={() => setIsSignIn(false)}
                  className={`flex-1 py-2 text-center font-medium transition-colors ${
                    !isSignIn
                      ? "text-gray-900 dark:text-gray-100 border-b-2 border-gray-900 dark:border-gray-100"
                      : "text-gray-500 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                  }`}
                >
                  Sign Up
                </button>
              </div>
              <div className="flex justify-center">
                {isSignIn ? <SignIn /> : <SignUp />}
              </div>
            </div>
          </div>
        </div>
      </SignedOut>
    </>
  );
};

export default LandingPage;