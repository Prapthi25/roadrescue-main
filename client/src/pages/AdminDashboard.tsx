import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";
import { RescueRequest } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { useLocation } from "wouter";
import DashboardNav from "@/components/DashboardNav";
import {
  Users,
  Wrench,
  ClipboardList,
  CheckCircle2,
  Clock,
  XCircle,
  BarChart2,
  Car,
  ShieldCheck,
  Activity,
} from "lucide-react";

interface FirestoreUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: "driver" | "mechanic" | "admin";
  createdAt: string;
}

interface RequestWithId extends RescueRequest {
  id: string;
}

const STATUS_BADGE: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800 border border-amber-200",
  accepted: "bg-teal-100 text-teal-800 border border-teal-200",
  completed: "bg-green-100 text-green-800 border border-green-200",
  cancelled: "bg-red-100 text-red-800 border border-red-200",
};

const STATUS_ICON: Record<string, JSX.Element> = {
  pending: <Clock className="h-3.5 w-3.5" />,
  accepted: <Activity className="h-3.5 w-3.5" />,
  completed: <CheckCircle2 className="h-3.5 w-3.5" />,
  cancelled: <XCircle className="h-3.5 w-3.5" />,
};

export default function AdminDashboard() {
  const { profile, loading } = useAuth();
  const [, setLocation] = useLocation();
  const [users, setUsers] = useState<FirestoreUser[]>([]);
  const [requests, setRequests] = useState<RequestWithId[]>([]);
  const [activeTab, setActiveTab] = useState<"overview" | "requests" | "users">("overview");

  // Access guard — only admin role
  useEffect(() => {
    if (!loading && profile?.role !== "admin") {
      setLocation("/dashboard");
    }
  }, [profile, loading, setLocation]);

  // Real-time users
  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "users"), (snap) => {
      const data = snap.docs.map((d) => ({ id: d.id, ...d.data() })) as FirestoreUser[];
      setUsers(data);
    });
    return () => unsubscribe();
  }, []);

  // Real-time requests
  useEffect(() => {
    const q = query(collection(db, "requests"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snap) => {
      const data = snap.docs.map((d) => ({ id: d.id, ...d.data() })) as RequestWithId[];
      setRequests(data);
    });
    return () => unsubscribe();
  }, []);

  // Stats calculations
  const totalDrivers = users.filter((u) => u.role === "driver").length;
  const totalMechanics = users.filter((u) => u.role === "mechanic").length;
  const pendingCount = requests.filter((r) => r.status === "pending").length;
  const activeCount = requests.filter((r) => r.status === "accepted").length;
  const completedCount = requests.filter((r) => r.status === "completed").length;
  const cancelledCount = requests.filter((r) => r.status === "cancelled").length;
  const completionRate =
    requests.length > 0 ? Math.round((completedCount / requests.length) * 100) : 0;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-16">
      <DashboardNav />

      {/* Header */}
      <div className="bg-primary text-white pt-24 pb-16">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-14 h-14 bg-accent/20 rounded-2xl flex items-center justify-center border border-accent/30">
              <ShieldCheck className="h-7 w-7 text-accent" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Admin Dashboard</h1>
              <p className="text-white/70">Complete platform overview and management</p>
            </div>
          </div>

          {/* Key Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "Total Users", value: users.length, icon: <Users className="h-5 w-5" />, color: "text-blue-300" },
              { label: "Total Requests", value: requests.length, icon: <ClipboardList className="h-5 w-5" />, color: "text-accent" },
              { label: "Completion Rate", value: `${completionRate}%`, icon: <BarChart2 className="h-5 w-5" />, color: "text-green-400" },
              { label: "Active Now", value: activeCount, icon: <Activity className="h-5 w-5" />, color: "text-amber-400" },
            ].map(({ label, value, icon, color }) => (
              <div key={label} className="bg-white/5 border border-white/10 rounded-xl p-4">
                <div className={`flex items-center gap-2 mb-2 ${color}`}>
                  {icon}
                  <span className="text-xs font-semibold uppercase tracking-wider text-white/60">{label}</span>
                </div>
                <p className={`text-3xl font-black ${color}`}>{value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 -mt-6">
        {/* Tabs */}
        <div className="flex gap-1 bg-white border border-gray-200 shadow-sm rounded-xl p-1 mb-8 w-fit">
          {(["overview", "requests", "users"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-2 rounded-lg text-sm font-semibold capitalize transition-all ${
                activeTab === tab
                  ? "bg-primary text-white shadow-sm"
                  : "text-gray-500 hover:text-gray-800"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* ── OVERVIEW TAB ── */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Request Status Cards */}
              {[
                { label: "Pending", count: pendingCount, icon: <Clock className="h-6 w-6" />, color: "border-amber-200 bg-amber-50", iconColor: "text-amber-500", textColor: "text-amber-800" },
                { label: "Active", count: activeCount, icon: <Activity className="h-6 w-6" />, color: "border-teal-200 bg-teal-50", iconColor: "text-teal-500", textColor: "text-teal-800" },
                { label: "Completed", count: completedCount, icon: <CheckCircle2 className="h-6 w-6" />, color: "border-green-200 bg-green-50", iconColor: "text-green-500", textColor: "text-green-800" },
                { label: "Cancelled", count: cancelledCount, icon: <XCircle className="h-6 w-6" />, color: "border-red-200 bg-red-50", iconColor: "text-red-400", textColor: "text-red-700" },
              ].map(({ label, count, icon, color, iconColor, textColor }) => (
                <Card key={label} className={`border-2 ${color} shadow-none`}>
                  <CardContent className="p-5">
                    <div className={`flex items-center justify-between mb-3 ${iconColor}`}>
                      {icon}
                      <span className={`text-3xl font-black ${textColor}`}>{count}</span>
                    </div>
                    <p className={`text-sm font-semibold ${textColor}`}>{label} Requests</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* User breakdown */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Car className="h-5 w-5 text-primary" /> Drivers
                  </CardTitle>
                  <CardDescription>Registered drivers on the platform</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-4xl font-black text-primary">{totalDrivers}</p>
                  <div className="mt-4 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full transition-all"
                      style={{ width: users.length > 0 ? `${(totalDrivers / users.length) * 100}%` : "0%" }}
                    />
                  </div>
                  <p className="text-xs text-gray-400 mt-2">
                    {users.length > 0 ? Math.round((totalDrivers / users.length) * 100) : 0}% of total users
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Wrench className="h-5 w-5 text-accent" /> Mechanics
                  </CardTitle>
                  <CardDescription>Verified mechanics on the platform</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-4xl font-black text-accent">{totalMechanics}</p>
                  <div className="mt-4 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-accent rounded-full transition-all"
                      style={{ width: users.length > 0 ? `${(totalMechanics / users.length) * 100}%` : "0%" }}
                    />
                  </div>
                  <p className="text-xs text-gray-400 mt-2">
                    {users.length > 0 ? Math.round((totalMechanics / users.length) * 100) : 0}% of total users
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Recent Requests */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Recent Rescue Requests</CardTitle>
                <CardDescription>Last 5 rescue requests submitted</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-100">
                        <th className="text-left py-3 px-2 text-xs font-bold text-gray-400 uppercase tracking-wider">Driver</th>
                        <th className="text-left py-3 px-2 text-xs font-bold text-gray-400 uppercase tracking-wider">Vehicle</th>
                        <th className="text-left py-3 px-2 text-xs font-bold text-gray-400 uppercase tracking-wider">Mechanic</th>
                        <th className="text-left py-3 px-2 text-xs font-bold text-gray-400 uppercase tracking-wider">Status</th>
                        <th className="text-left py-3 px-2 text-xs font-bold text-gray-400 uppercase tracking-wider">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {requests.slice(0, 5).map((req) => (
                        <tr key={req.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                          <td className="py-3 px-2 font-medium">{req.driverName}</td>
                          <td className="py-3 px-2 text-gray-500">{req.vehicleDetails}</td>
                          <td className="py-3 px-2 text-gray-500">{req.mechanicName ?? "—"}</td>
                          <td className="py-3 px-2">
                            <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold ${STATUS_BADGE[req.status]}`}>
                              {STATUS_ICON[req.status]}
                              {req.status}
                            </span>
                          </td>
                          <td className="py-3 px-2 text-gray-400 text-xs">
                            {req.createdAt?.toDate
                              ? new Date(req.createdAt.toDate()).toLocaleDateString("en-IN", {
                                  day: "2-digit", month: "short", year: "numeric",
                                })
                              : "—"}
                          </td>
                        </tr>
                      ))}
                      {requests.length === 0 && (
                        <tr>
                          <td colSpan={5} className="py-8 text-center text-gray-400">
                            No requests yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* ── REQUESTS TAB ── */}
        {activeTab === "requests" && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <ClipboardList className="h-5 w-5 text-primary" />
                All Rescue Requests ({requests.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100 bg-gray-50">
                      <th className="text-left py-3 px-3 text-xs font-bold text-gray-400 uppercase tracking-wider">#</th>
                      <th className="text-left py-3 px-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Driver</th>
                      <th className="text-left py-3 px-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Phone</th>
                      <th className="text-left py-3 px-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Vehicle</th>
                      <th className="text-left py-3 px-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Problem</th>
                      <th className="text-left py-3 px-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Location</th>
                      <th className="text-left py-3 px-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Mechanic</th>
                      <th className="text-left py-3 px-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Status</th>
                      <th className="text-left py-3 px-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {requests.map((req, i) => (
                      <tr key={req.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                        <td className="py-3 px-3 text-gray-400 text-xs">{i + 1}</td>
                        <td className="py-3 px-3 font-semibold">{req.driverName}</td>
                        <td className="py-3 px-3 text-gray-500 text-xs">{req.driverPhone || "—"}</td>
                        <td className="py-3 px-3 text-gray-500 text-xs">{req.vehicleDetails}</td>
                        <td className="py-3 px-3 text-gray-500 text-xs max-w-[150px] truncate" title={req.problemDescription}>
                          {req.problemDescription}
                        </td>
                        <td className="py-3 px-3 text-gray-500 text-xs max-w-[120px] truncate" title={req.location?.address}>
                          {req.location?.address ?? "—"}
                        </td>
                        <td className="py-3 px-3 text-gray-500">{req.mechanicName ?? <span className="text-gray-300">—</span>}</td>
                        <td className="py-3 px-3">
                          <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold ${STATUS_BADGE[req.status]}`}>
                            {STATUS_ICON[req.status]}
                            {req.status}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-gray-400 text-xs whitespace-nowrap">
                          {req.createdAt?.toDate
                            ? new Date(req.createdAt.toDate()).toLocaleDateString("en-IN", {
                                day: "2-digit", month: "short", year: "numeric",
                              })
                            : "—"}
                        </td>
                      </tr>
                    ))}
                    {requests.length === 0 && (
                      <tr>
                        <td colSpan={9} className="py-12 text-center text-gray-400">
                          No rescue requests yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}

        {/* ── USERS TAB ── */}
        {activeTab === "users" && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                All Registered Users ({users.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100 bg-gray-50">
                      <th className="text-left py-3 px-3 text-xs font-bold text-gray-400 uppercase tracking-wider">#</th>
                      <th className="text-left py-3 px-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Name</th>
                      <th className="text-left py-3 px-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Email</th>
                      <th className="text-left py-3 px-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Phone</th>
                      <th className="text-left py-3 px-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Role</th>
                      <th className="text-left py-3 px-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Joined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u, i) => (
                      <tr key={u.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                        <td className="py-3 px-3 text-gray-400 text-xs">{i + 1}</td>
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                              {u.name?.charAt(0).toUpperCase()}
                            </div>
                            <span className="font-semibold">{u.name}</span>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-gray-500 text-xs">{u.email}</td>
                        <td className="py-3 px-3 text-gray-500 text-xs">{u.phone || "—"}</td>
                        <td className="py-3 px-3">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${
                              u.role === "mechanic"
                                ? "bg-amber-100 text-amber-800 border border-amber-200"
                                : u.role === "admin"
                                  ? "bg-red-100 text-red-800 border border-red-200"
                                  : "bg-teal-100 text-teal-800 border border-teal-200"
                            }`}
                          >
                            {u.role === "mechanic" ? (
                              <Wrench className="h-3 w-3" />
                            ) : u.role === "admin" ? (
                              <ShieldCheck className="h-3 w-3" />
                            ) : (
                              <Car className="h-3 w-3" />
                            )}
                            {u.role}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-gray-400 text-xs">
                          {u.createdAt
                            ? new Date(u.createdAt).toLocaleDateString("en-IN", {
                                day: "2-digit", month: "short", year: "numeric",
                              })
                            : "—"}
                        </td>
                      </tr>
                    ))}
                    {users.length === 0 && (
                      <tr>
                        <td colSpan={6} className="py-12 text-center text-gray-400">
                          No users registered yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
