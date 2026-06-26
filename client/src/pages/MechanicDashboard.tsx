import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { subscribeToPendingRequests, acceptRescueRequest, completeRescueRequest, RescueRequest } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import {
  Wrench,
  MapPin,
  Clock,
  CheckCircle2,
  Phone,
  User,
  ArrowRight,
  ShieldCheck,
  Navigation,
  MessageCircle,
  ChevronDown,
  ChevronUp,
  Star,
  TrendingUp,
} from "lucide-react";
import { db } from "@/lib/firebase";
import { query, collection, where, onSnapshot, getDocs } from "firebase/firestore";
import DashboardNav from "@/components/DashboardNav";
import ChatBox from "@/components/ChatBox";

export default function MechanicDashboard() {
  const { user, profile } = useAuth();
  const [pendingRequests, setPendingRequests] = useState<RescueRequest[]>([]);
  const [activeJob, setActiveJob] = useState<RescueRequest | null>(null);
  const [isOnline, setIsOnline] = useState(true);
  const [showChat, setShowChat] = useState(false);
  const [completedCount, setCompletedCount] = useState(0);

  // Listen for pending jobs
  useEffect(() => {
    if (!user || !isOnline) {
      setPendingRequests([]);
      return;
    }
    const unsubscribe = subscribeToPendingRequests(setPendingRequests);
    return () => unsubscribe();
  }, [user, isOnline]);

  // Listen for the mechanic's active job
  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, "requests"),
      where("mechanicId", "==", user.uid),
      where("status", "==", "accepted")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (!snapshot.empty) {
        setActiveJob({ id: snapshot.docs[0].id, ...snapshot.docs[0].data() } as RescueRequest);
      } else {
        setActiveJob(null);
        setShowChat(false);
      }
    });

    return () => unsubscribe();
  }, [user]);

  // Get completed jobs count
  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, "requests"),
      where("mechanicId", "==", user.uid),
      where("status", "==", "completed")
    );
    getDocs(q).then((snap) => setCompletedCount(snap.size));
  }, [user, activeJob]);

  const handleAcceptJob = async (requestId: string) => {
    if (!user || !profile) return;
    try {
      await acceptRescueRequest(requestId, user.uid, profile.name);
      toast.success("Job accepted! Head to the driver's location.");
    } catch {
      toast.error("Failed to accept job. Try again.");
    }
  };

  const handleCompleteJob = async (requestId: string) => {
    try {
      await completeRescueRequest(requestId);
      toast.success("Job marked as completed! Great work! 🎉");
    } catch {
      toast.error("Failed to complete job");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-16">
      <DashboardNav />

      {/* Dashboard Header */}
      <div className="bg-primary text-white pt-24 pb-16">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-accent/20 rounded-2xl flex items-center justify-center border border-accent/30 shadow-lg">
                <Wrench className="h-7 w-7 text-accent" />
              </div>
              <div>
                <h1 className="text-3xl font-bold mb-1">Mechanic Portal</h1>
                <p className="text-white/70">
                  Welcome, <span className="text-accent font-semibold">{profile?.name}</span>. Ready to help drivers?
                </p>
              </div>
            </div>

            {/* Online/Offline Toggle */}
            <div className="flex items-center gap-3 bg-white/5 p-3 rounded-xl border border-white/10">
              <div className="flex items-center gap-2">
                <span
                  className={`w-3 h-3 rounded-full transition-all ${isOnline ? "bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.8)]" : "bg-gray-400"}`}
                />
                <span className="font-bold text-sm tracking-wide uppercase">
                  {isOnline ? "Online" : "Offline"}
                </span>
              </div>
              <Button
                variant="outline"
                size="sm"
                className={`border-white/20 text-white font-semibold hover:bg-white/10 transition-colors ${
                  isOnline
                    ? "bg-red-500/20 hover:bg-red-500/30 border-red-500/30"
                    : "bg-green-500/20 hover:bg-green-500/30 border-green-500/30"
                }`}
                onClick={() => setIsOnline(!isOnline)}
              >
                Go {isOnline ? "Offline" : "Online"}
              </Button>
            </div>
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-3 gap-4 mt-8">
            <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-center">
              <p className="text-2xl font-bold text-accent">{completedCount}</p>
              <p className="text-white/60 text-xs mt-1">Jobs Completed</p>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-center">
              <p className="text-2xl font-bold text-green-400">{activeJob ? 1 : 0}</p>
              <p className="text-white/60 text-xs mt-1">Active Job</p>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-center">
              <p className="text-2xl font-bold text-amber-400">{isOnline ? pendingRequests.length : 0}</p>
              <p className="text-white/60 text-xs mt-1">Available Jobs</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 -mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          <div className="lg:col-span-2 space-y-8">

            {/* ── Active Job ── */}
            {activeJob && (
              <section className="animate-fade-in">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-1 h-6 bg-accent rounded-full" />
                  <h2 className="text-xl font-bold">Currently Rescuing</h2>
                  <span className="ml-2 px-2 py-0.5 bg-accent/10 text-accent text-xs font-bold rounded-full animate-pulse">
                    LIVE
                  </span>
                </div>
                <Card className="border-accent border-2 shadow-2xl shadow-accent/10 overflow-hidden">
                  <div className="bg-accent px-6 py-3 flex justify-between items-center text-accent-foreground font-bold">
                    <span className="flex items-center gap-2">
                      <Clock className="h-4 w-4" /> IN PROGRESS
                    </span>
                    <span className="text-sm opacity-80">Rescue Ongoing</span>
                  </div>
                  <CardContent className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div>
                        <div className="flex items-center gap-3 mb-6">
                          <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                            <User className="h-6 w-6 text-primary" />
                          </div>
                          <div>
                            <p className="text-xs text-gray-400 uppercase font-black">Driver</p>
                            <p className="font-bold text-lg text-primary">{activeJob.driverName}</p>
                          </div>
                        </div>

                        <Label className="text-xs text-gray-400 uppercase tracking-wider">Vehicle Info</Label>
                        <p className="font-bold mb-4 text-primary mt-1">{activeJob.vehicleDetails}</p>

                        <Label className="text-xs text-gray-400 uppercase tracking-wider">Reported Problem</Label>
                        <p className="text-gray-600 mb-2 bg-gray-50 p-3 rounded-lg border border-gray-100 text-sm mt-1">
                          {activeJob.problemDescription}
                        </p>
                      </div>

                      <div className="flex flex-col bg-primary/5 p-5 rounded-2xl border border-primary/10">
                        <div className="flex items-center gap-2 mb-3">
                          <MapPin className="h-5 w-5 text-accent" />
                          <span className="font-bold text-primary">Destination</span>
                        </div>
                        <p className="text-sm font-medium text-gray-700 mb-6 bg-white p-3 rounded-lg border border-gray-100">
                          {activeJob.location?.address}
                        </p>

                        <div className="mt-auto space-y-3">
                          <Button className="w-full bg-primary hover:bg-primary/90 text-white h-11">
                            <Navigation className="mr-2 h-4 w-4" /> Open Navigation
                          </Button>
                          {activeJob.driverPhone && (
                            <a href={`tel:${activeJob.driverPhone}`} className="block">
                              <Button variant="outline" className="w-full h-11 border-primary/20">
                                <Phone className="mr-2 h-4 w-4" /> Call Driver
                              </Button>
                            </a>
                          )}
                          <Button
                            onClick={() => handleCompleteJob(activeJob.id!)}
                            className="w-full bg-green-600 hover:bg-green-700 text-white h-11 font-bold"
                          >
                            <CheckCircle2 className="mr-2 h-5 w-5" /> Mark as Completed
                          </Button>
                        </div>
                      </div>
                    </div>

                    {/* Chat with driver */}
                    {activeJob.id && user && (
                      <div className="mt-6 border-t border-gray-100 pt-6">
                        <button
                          onClick={() => setShowChat((v) => !v)}
                          className="flex items-center gap-2 text-sm font-semibold text-primary mb-3 hover:text-accent transition-colors"
                        >
                          <MessageCircle className="h-4 w-4" />
                          Chat with {activeJob.driverName}
                          {showChat ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                        </button>
                        {showChat && (
                          <ChatBox
                            requestId={activeJob.id}
                            userId={user.uid}
                            userName={profile?.name ?? "Mechanic"}
                            recipientName={activeJob.driverName}
                          />
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </section>
            )}

            {/* ── Available Requests ── */}
            <section>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-1 h-6 bg-gray-300 rounded-full" />
                <h2 className="text-xl font-bold">New Help Requests Near You</h2>
              </div>

              {!isOnline && (
                <Card className="bg-gray-100/50 border-dashed border-2">
                  <CardContent className="p-8 text-center">
                    <p className="text-gray-500 font-medium">
                      You are currently offline. Go online to see available jobs.
                    </p>
                  </CardContent>
                </Card>
              )}

              {isOnline && pendingRequests.length === 0 && (
                <Card className="border-dashed border-2">
                  <CardContent className="p-12 text-center text-gray-400">
                    <Clock className="h-10 w-10 mx-auto mb-4 opacity-20" />
                    <p className="font-medium">Scanning for nearby requests...</p>
                    <p className="text-xs mt-1">No pending requests at the moment.</p>
                  </CardContent>
                </Card>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {isOnline &&
                  pendingRequests.map((job) => (
                    <Card key={job.id} className="hover:border-accent hover:shadow-xl transition-all group cursor-default">
                      <CardHeader className="pb-3">
                        <div className="flex justify-between items-start">
                          <div className="p-2 bg-primary/5 rounded-lg group-hover:bg-accent/10 transition-colors">
                            <Wrench className="h-5 w-5 text-primary group-hover:text-accent transition-colors" />
                          </div>
                          <span className="text-[10px] bg-amber-100 text-amber-700 px-2 py-1 rounded-full font-bold tracking-tight border border-amber-200">
                            {job.createdAt?.toDate
                              ? new Date(job.createdAt.toDate()).toLocaleTimeString([], {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })
                              : "Just now"}
                          </span>
                        </div>
                        <CardTitle className="text-base mt-3">{job.driverName}</CardTitle>
                        <CardDescription className="flex items-center gap-1 text-xs">
                          <MapPin className="h-3 w-3 flex-shrink-0" />
                          {job.location?.address?.substring(0, 35)}
                          {(job.location?.address?.length ?? 0) > 35 && "..."}
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <p className="text-xs font-bold text-primary mb-1 uppercase tracking-wider">Problem:</p>
                        <p className="text-sm text-gray-600 line-clamp-2 mb-3">{job.problemDescription}</p>
                        <p className="text-xs text-gray-400">
                          Vehicle: <span className="font-semibold text-gray-600">{job.vehicleDetails}</span>
                        </p>
                        <Button
                          onClick={() => handleAcceptJob(job.id!)}
                          size="sm"
                          className="w-full mt-4 bg-accent text-accent-foreground font-bold hover:bg-accent/90"
                          disabled={!!activeJob}
                        >
                          Accept Job <ArrowRight className="ml-1 h-4 w-4" />
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card className="bg-primary text-white border-none shadow-xl">
              <CardHeader className="pb-2">
                <CardDescription className="text-white/60 font-bold uppercase tracking-widest text-[10px] flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" /> Your Performance
                </CardDescription>
                <CardTitle className="text-3xl font-black text-accent">
                  {completedCount} Jobs
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between py-2 border-b border-white/10">
                  <span className="text-sm text-white/70">Jobs Completed</span>
                  <span className="font-bold text-accent">{completedCount}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-white/10">
                  <span className="text-sm text-white/70">Status</span>
                  <span className={`font-bold text-sm ${isOnline ? "text-green-400" : "text-gray-400"}`}>
                    {isOnline ? "● Online" : "○ Offline"}
                  </span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-sm text-white/70">Active Job</span>
                  <span className="font-bold">{activeJob ? "1" : "None"}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-accent" />
                  Verification Badge
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                    <CheckCircle2 className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-green-700">Verified Professional</p>
                    <p className="text-xs text-gray-400">100% profile verified</p>
                  </div>
                </div>
                <p className="text-sm text-gray-500">
                  Your profile is fully verified. You are eligible for high-priority emergency rescues.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Star className="h-5 w-5 text-yellow-400" />
                  Recent Feedback
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                  <div className="flex text-yellow-400 text-sm mb-2">★★★★★</div>
                  <p className="text-xs text-gray-600 font-medium">
                    "Quick response and very professional. Fixed my flat in 10 mins!"
                  </p>
                  <p className="text-[10px] text-gray-400 mt-2">— Sameer K.</p>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                  <div className="flex text-yellow-400 text-sm mb-2">★★★★★</div>
                  <p className="text-xs text-gray-600 font-medium">
                    "Amazing service! Came in 15 minutes and was very helpful."
                  </p>
                  <p className="text-[10px] text-gray-400 mt-2">— Priya M.</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
