import { useAuth } from "@/contexts/AuthContext";
import DriverDashboard from "./DriverDashboard";
import MechanicDashboard from "./MechanicDashboard";
import { useLocation } from "wouter";
import { useEffect } from "react";

export default function Dashboard() {
  const { user, profile, loading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!loading && !user) {
      setLocation("/login");
    }
  }, [user, loading, setLocation]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-accent border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-500 font-medium">Loading your cockpit...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  // Render dashboard based on role
  if (profile?.role === "mechanic") {
    return <MechanicDashboard />;
  }

  return <DriverDashboard />;
}
