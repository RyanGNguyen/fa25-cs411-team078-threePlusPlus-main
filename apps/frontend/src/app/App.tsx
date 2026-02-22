import './App.css'
import { Routes, Route } from "react-router-dom";
import LandingPage from "../pages/landing/LandingPage";
import SearchProgramsPage from "../pages/search/SearchPage";
import Dashboard from "../pages/dashboard/DashboardPage";
import ProtectedRoute from "../components/ProtectedRoute";
import Layout from "../components/layout/Layout";

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Layout title="Dashboard" subtitle="Welcome to your student portal.">
              <Dashboard />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/search"
        element={
          <ProtectedRoute>
            <Layout title="University Programs" subtitle="Search and filter academic programs.">
              <SearchProgramsPage />
            </Layout>
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default App;