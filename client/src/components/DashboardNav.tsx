import { Link, useLocation } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { LogOut, Home, Wrench, Car } from "lucide-react";
import { toast } from "sonner";

export default function DashboardNav() {
  const { user, profile, logout } = useAuth();
  const [, setLocation] = useLocation();

  const handleLogout = async () => {
    try {
      await logout();
      toast.success("Logged out successfully!");
      setLocation("/");
    } catch {
      toast.error("Failed to logout");
    }
  };

  const roleBadgeColor =
    profile?.role === "mechanic"
      ? "bg-amber-100 text-amber-800 border border-amber-200"
      : profile?.role === "admin"
        ? "bg-red-100 text-red-800 border border-red-200"
        : "bg-teal-100 text-teal-800 border border-teal-200";

  const RoleIcon =
    profile?.role === "mechanic" ? Wrench : Car;

  return (
    <nav className="fixed top-0 w-full z-50 bg-white/95 backdrop-blur-md border-b border-gray-100 shadow-sm">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        {/* Left: Logo */}
        <Link href="/">
          <div className="flex items-center gap-2 cursor-pointer">
            <img
              src="https://d2xsxph8kpxj0f.cloudfront.net/310519663783453524/KNywzArMze2HMgapTsHUtx/roadrescue-logo-mark-fVRATHc5UkrURg8XaJKZeD.webp"
              alt="RoadRescue"
              className="h-8 w-8"
            />
            <span className="font-bold text-xl text-primary hidden sm:inline">
              RoadRescue
            </span>
          </div>
        </Link>

        {/* Center: User info */}
        {profile && (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white font-bold text-sm">
              {profile.name?.charAt(0).toUpperCase()}
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-semibold text-gray-800 leading-none">
                {profile.name}
              </p>
              <p className="text-xs text-gray-400 mt-0.5">{user?.email}</p>
            </div>
            <span
              className={`hidden sm:inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${roleBadgeColor}`}
            >
              <RoleIcon className="h-3 w-3" />
              {profile.role}
            </span>
          </div>
        )}

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          <Link href="/">
            <Button
              variant="ghost"
              size="sm"
              className="text-gray-500 hover:text-primary hidden sm:flex items-center gap-1"
            >
              <Home className="h-4 w-4" />
              Home
            </Button>
          </Link>
          <Button
            variant="outline"
            size="sm"
            onClick={handleLogout}
            className="border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300 flex items-center gap-2"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Logout</span>
          </Button>
        </div>
      </div>
    </nav>
  );
}
