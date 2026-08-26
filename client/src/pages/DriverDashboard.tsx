import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { createRescueRequest, subscribeToMyRequests, RescueRequest } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import {
  Wrench,
  MapPin,
  Clock,
  CheckCircle2,
  AlertCircle,
  Phone,
  Navigation,
  MessageCircle,
  ChevronDown,
  ChevronUp,
  Car,
  BadgeAlert,
  Locate,
  Loader2,
  Brain,
  Zap,
} from "lucide-react";
import DashboardNav from "@/components/DashboardNav";
import ChatBox from "@/components/ChatBox";

const STATUS_CONFIG = {
  pending: {
    label: "Waiting for Mechanic...",
    badge: "bg-amber-100 text-amber-800 border border-amber-200",
    bar: "bg-amber-400",
  },
  accepted: {
    label: "Mechanic is on the way!",
    badge: "bg-teal-100 text-teal-800 border border-teal-200",
    bar: "bg-teal-400",
  },
  completed: {
    label: "Rescue Completed",
    badge: "bg-green-100 text-green-800 border border-green-200",
    bar: "bg-green-400",
  },
  cancelled: {
    label: "Cancelled",
    badge: "bg-red-100 text-red-800 border border-red-200",
    bar: "bg-red-400",
  },
};

export default function DriverDashboard() {
  const { user, profile } = useAuth();
  const [requests, setRequests] = useState<RescueRequest[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showChat, setShowChat] = useState(false);

  // Form states
  const [vehicle, setVehicle] = useState("");
  const [problem, setProblem] = useState("");
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  // ── Inline AI Diagnosis state ──
  const [aiSymptom, setAiSymptom] = useState("");
  const [aiResult, setAiResult] = useState<{ fault: string; confidence: number; mechanic: string } | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  // Simple inline AI engine (English only, lightweight)
  const AI_RULES = [
    { kw: ["won't start", "battery", "no power", "dim light"], fault: "Battery Issue", mechanic: "Auto Electrician", conf: 92 },
    { kw: ["overheat", "hot", "steam", "temperature"], fault: "Cooling System Issue", mechanic: "Engine Specialist", conf: 88 },
    { kw: ["flat tyre", "puncture", "flat tire", "tyre"], fault: "Flat Tyre", mechanic: "Tyre Specialist", conf: 95 },
    { kw: ["brake", "no brake", "brake fail"], fault: "Brake Failure", mechanic: "Brake Specialist", conf: 90 },
    { kw: ["oil leak", "leaking", "dripping"], fault: "Fluid Leak", mechanic: "General Mechanic", conf: 82 },
    { kw: ["noise", "knock", "rattling", "sound"], fault: "Engine Knocking", mechanic: "Engine Specialist", conf: 78 },
    { kw: ["steering", "hard to turn", "stiff"], fault: "Steering Issue", mechanic: "Steering Specialist", conf: 80 },
    { kw: ["gear", "transmission", "shifting"], fault: "Transmission Problem", mechanic: "Transmission Specialist", conf: 85 },
    { kw: ["fuel", "petrol", "diesel", "no fuel"], fault: "Fuel System Issue", mechanic: "Fuel Specialist", conf: 87 },
    { kw: ["alternator", "not charging", "charging"], fault: "Alternator Failure", mechanic: "Auto Electrician", conf: 89 },
    // Kannada keywords
    { kw: ["ಬ್ಯಾಟರಿ", "ಸ್ಟಾರ್ಟ್ ಆಗುತ್ತಿಲ್ಲ"], fault: "Battery Issue", mechanic: "Auto Electrician", conf: 92 },
    { kw: ["ಟಯರ್ ಪಂಚರ್", "ಫ್ಲಾಟ್"], fault: "Flat Tyre", mechanic: "Tyre Specialist", conf: 95 },
    { kw: ["ಎಂಜಿನ್ ಬಿಸಿ", "ಓವರ್ ಹೀಟ್"], fault: "Cooling System Issue", mechanic: "Engine Specialist", conf: 88 },
    { kw: ["ಬ್ರೇಕ್"], fault: "Brake Failure", mechanic: "Brake Specialist", conf: 90 },
    // Hindi keywords
    { kw: ["बैटरी", "स्टार्ट नहीं"], fault: "Battery Issue", mechanic: "Auto Electrician", conf: 92 },
    { kw: ["टायर पंचर", "पंक्चर"], fault: "Flat Tyre", mechanic: "Tyre Specialist", conf: 95 },
    { kw: ["इंजन गर्म", "ओवरहीट"], fault: "Cooling System Issue", mechanic: "Engine Specialist", conf: 88 },
    { kw: ["ब्रेक"], fault: "Brake Failure", mechanic: "Brake Specialist", conf: 90 },
    // Telugu keywords
    { kw: ["బ్యాటరీ", "స్టార్ట్"], fault: "Battery Issue", mechanic: "Auto Electrician", conf: 92 },
    { kw: ["టైర్", "పంచర్"], fault: "Flat Tyre", mechanic: "Tyre Specialist", conf: 95 },
    { kw: ["వేడి", "ఇంజిన్"], fault: "Cooling System Issue", mechanic: "Engine Specialist", conf: 88 },
    { kw: ["బ్రేక్"], fault: "Brake Failure", mechanic: "Brake Specialist", conf: 90 },
    // Tamil keywords
    { kw: ["பேட்டரி", "ஸ்டார்ட்"], fault: "Battery Issue", mechanic: "Auto Electrician", conf: 92 },
    { kw: ["டயர்", "பஞ்சர்"], fault: "Flat Tyre", mechanic: "Tyre Specialist", conf: 95 },
    { kw: ["சூடு", "இன்ஜின்"], fault: "Cooling System Issue", mechanic: "Engine Specialist", conf: 88 },
    { kw: ["பிரேக்"], fault: "Brake Failure", mechanic: "Brake Specialist", conf: 90 },
  ];

  const runInlineAI = (text: string) => {
    setAiSymptom(text);
    if (!text.trim()) { setAiResult(null); return; }
    setAiLoading(true);
    setAiResult(null);
    setTimeout(() => {
      const lower = text.toLowerCase();
      let best: typeof AI_RULES[0] | null = null;
      let maxHits = 0;
      for (const rule of AI_RULES) {
        const hits = rule.kw.filter(k => lower.includes(k.toLowerCase())).length;
        if (hits > maxHits) { maxHits = hits; best = rule; }
      }
      setAiResult(best && maxHits > 0 ? { fault: best.fault, confidence: best.conf, mechanic: best.mechanic } : null);
      setAiLoading(false);
    }, 350);
  };

  // Auto-detect GPS location using browser API + OpenStreetMap reverse geocoding
  const detectLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Your browser doesn't support location detection.");
      return;
    }
    setLocationLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        setCoords({ lat: latitude, lng: longitude });
        try {
          // Free reverse geocoding — no API key needed
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`,
            { headers: { "Accept-Language": "en" } }
          );
          const data = await res.json();
          const addr = data.display_name ?? `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
          setAddress(addr);
          toast.success("📍 Location detected successfully!");
        } catch {
          // Fallback: show raw coordinates if geocoding fails
          setAddress(`${latitude.toFixed(6)}, ${longitude.toFixed(6)}`);
          toast.success("📍 GPS coordinates captured!");
        } finally {
          setLocationLoading(false);
        }
      },
      (err) => {
        setLocationLoading(false);
        if (err.code === err.PERMISSION_DENIED) {
          toast.error("Location permission denied. Please type your address manually.");
        } else {
          toast.error("Could not detect location. Please type your address.");
        }
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  useEffect(() => {
    if (user) {
      const unsubscribe = subscribeToMyRequests(user.uid, (data) => {
        setRequests(data.sort((a, b) => {
          const aTime = a.createdAt?.toDate?.()?.getTime() ?? 0;
          const bTime = b.createdAt?.toDate?.()?.getTime() ?? 0;
          return bTime - aTime;
        }));
      });
      return () => unsubscribe();
    }
  }, [user]);

  const handleSubmitRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profile) return;

    setLoading(true);
    try {
      await createRescueRequest({
        driverId: user.uid,
        driverName: profile.name,
        driverPhone: profile.phone || "",
        vehicleDetails: vehicle,
        problemDescription: problem,
        location: {
          latitude: coords?.lat ?? 0,
          longitude: coords?.lng ?? 0,
          address: address,
        },
      });

      toast.success("Rescue request sent! Mechanics are being notified.");
      setIsModalOpen(false);
      setVehicle("");
      setProblem("");
      setAddress("");
      setCoords(null);
    } catch {
      toast.error("Failed to send request. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const activeRequest = requests.find(
    (r) => r.status === "pending" || r.status === "accepted"
  );
  const pastRequests = requests.filter(
    (r) => r.status === "completed" || r.status === "cancelled"
  );

  return (
    <div className="min-h-screen bg-gray-50 pb-16">
      <DashboardNav />

      {/* Dashboard Header */}
      <div className="bg-primary text-white pt-24 pb-16">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-accent/20 rounded-xl flex items-center justify-center border border-accent/30">
                  <Car className="h-5 w-5 text-accent" />
                </div>
                <h1 className="text-3xl font-bold">
                  Driver Dashboard
                </h1>
              </div>
              <p className="text-white/70 ml-13">
                Welcome, <span className="text-accent font-semibold">{profile?.name}</span>. Need assistance? We're here to help.
              </p>
            </div>

            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
              <DialogTrigger asChild>
                <Button
                  className="bg-accent hover:bg-accent/90 text-accent-foreground px-8 py-6 text-base font-bold shadow-xl shadow-accent/20"
                  disabled={!!activeRequest}
                >
                  <Wrench className="mr-2 h-5 w-5" /> Request Rescue Now
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <form onSubmit={handleSubmitRequest}>
                  <DialogHeader>
                    <DialogTitle>Request Rescue Assistance</DialogTitle>
                    <DialogDescription>
                      Describe your problem and vehicle details. A verified mechanic will be notified immediately.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid gap-2">
                      <Label htmlFor="vehicle">Vehicle Details (Model, Color, Plate)</Label>
                      <Input
                        id="vehicle"
                        placeholder="e.g. White Honda City, KA01AB1234"
                        required
                        value={vehicle}
                        onChange={(e) => setVehicle(e.target.value)}
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="problem">What's the problem?</Label>
                      {/* ── Inline AI Diagnosis ── */}
                      <div className="bg-gradient-to-r from-primary/5 to-accent/5 border border-accent/20 rounded-xl p-3 mb-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Brain className="h-4 w-4 text-accent" />
                          <span className="text-xs font-bold text-primary uppercase tracking-wider">AI Diagnosis (optional)</span>
                        </div>
                        <div className="relative">
                          <input
                            type="text"
                            value={aiSymptom}
                            onChange={(e) => runInlineAI(e.target.value)}
                            placeholder="Describe symptoms in English / ಕನ್ನಡ / हिंदी / తెలుగు / தமிழ்…"
                            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:border-accent focus:outline-none bg-white pr-8"
                          />
                          {aiLoading && <Loader2 className="absolute right-2 top-2.5 h-4 w-4 text-accent animate-spin" />}
                        </div>
                        {aiResult && (
                          <div className="mt-2 flex items-center justify-between bg-white border border-green-200 rounded-lg px-3 py-2">
                            <div className="flex items-center gap-2">
                              <Zap className="h-4 w-4 text-accent shrink-0" />
                              <div>
                                <p className="text-xs font-bold text-primary">{aiResult.fault}</p>
                                <p className="text-[10px] text-gray-400">{aiResult.mechanic} · {aiResult.confidence}% confidence</p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setProblem(`${aiResult.fault} — ${aiSymptom}`);
                                setAiSymptom("");
                                setAiResult(null);
                              }}
                              className="text-xs font-bold text-accent hover:text-accent/80 border border-accent/30 rounded-lg px-2 py-1 transition-colors"
                            >
                              Use this ✓
                            </button>
                          </div>
                        )}
                      </div>
                      <Textarea
                        id="problem"
                        placeholder="Describe the issue (e.g. flat tyre, engine won't start, dead battery...)"
                        required
                        value={problem}
                        onChange={(e) => setProblem(e.target.value)}
                        className="min-h-[90px]"
                      />
                    </div>
                    <div className="grid gap-2">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="address">Your Current Location / Address</Label>
                        <button
                          type="button"
                          onClick={detectLocation}
                          disabled={locationLoading}
                          className="flex items-center gap-1.5 text-xs font-semibold text-accent hover:text-accent/80 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                          {locationLoading ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Locate className="h-3.5 w-3.5" />
                          )}
                          {locationLoading ? "Detecting..." : "Detect My Location"}
                        </button>
                      </div>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                        <Input
                          id="address"
                          className={`pl-10 pr-3 transition-colors ${
                            coords ? "border-green-400 bg-green-50 text-green-800" : ""
                          }`}
                          placeholder="Tap 'Detect My Location' or type manually"
                          required
                          value={address}
                          onChange={(e) => {
                            setAddress(e.target.value);
                            // If user manually edits, clear stored GPS coords
                            setCoords(null);
                          }}
                        />
                        {coords && (
                          <span className="absolute right-3 top-2.5 text-[10px] font-bold text-green-600 flex items-center gap-1">
                            <span className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                            GPS
                          </span>
                        )}
                      </div>
                      {coords && (
                        <p className="text-[10px] text-green-600 flex items-center gap-1">
                          <Locate className="h-3 w-3" />
                          Coordinates: {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
                        </p>
                      )}
                    </div>
                  </div>
                  <DialogFooter>
                    <Button
                      type="submit"
                      className="bg-primary w-full py-6 text-base font-bold"
                      disabled={loading}
                    >
                      {loading ? "Sending Request..." : "Confirm & Send Request"}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-3 gap-4 mt-8">
            <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-center">
              <p className="text-2xl font-bold text-accent">{requests.length}</p>
              <p className="text-white/60 text-xs mt-1">Total Requests</p>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-center">
              <p className="text-2xl font-bold text-green-400">{requests.filter(r => r.status === "completed").length}</p>
              <p className="text-white/60 text-xs mt-1">Completed</p>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-center">
              <p className="text-2xl font-bold text-amber-400">{activeRequest ? 1 : 0}</p>
              <p className="text-white/60 text-xs mt-1">Active Now</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 -mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Active Request Section */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center gap-2">
              <div className="w-1 h-6 bg-accent rounded-full" />
              <h2 className="text-xl font-bold">Active Request</h2>
            </div>

            {activeRequest ? (
              <Card className="border-accent/30 shadow-xl overflow-hidden">
                {/* Status Bar */}
                <div className="h-1 w-full bg-gray-100">
                  <div
                    className={`h-full transition-all duration-500 ${STATUS_CONFIG[activeRequest.status]?.bar ?? "bg-gray-300"} ${activeRequest.status === "pending" ? "w-1/3" : "w-2/3"}`}
                  />
                </div>
                <div className="bg-accent/5 border-b border-accent/20 px-6 py-3 flex justify-between items-center">
                  <span className="flex items-center gap-2 text-sm font-bold text-primary">
                    <Clock className="h-4 w-4" />
                    {STATUS_CONFIG[activeRequest.status]?.label}
                  </span>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${STATUS_CONFIG[activeRequest.status]?.badge}`}>
                    {activeRequest.status}
                  </span>
                </div>
                <CardContent className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div>
                      <Label className="text-xs text-gray-400 uppercase tracking-wider">Vehicle</Label>
                      <p className="font-bold text-primary mb-4 mt-1">{activeRequest.vehicleDetails}</p>

                      <Label className="text-xs text-gray-400 uppercase tracking-wider">Problem</Label>
                      <p className="text-gray-600 mb-4 mt-1 bg-gray-50 p-3 rounded-lg border border-gray-100 text-sm">
                        {activeRequest.problemDescription}
                      </p>

                      <Label className="text-xs text-gray-400 uppercase tracking-wider">Location</Label>
                      <p className="text-gray-600 flex items-center gap-1 mt-1">
                        <MapPin className="h-3 w-3" /> {activeRequest.location?.address}
                      </p>
                    </div>

                    {activeRequest.mechanicId ? (
                      <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                        <Label className="text-xs text-gray-400 uppercase tracking-wider">Assigned Mechanic</Label>
                        <div className="flex items-center gap-4 mt-3">
                          <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center text-white font-bold text-xl shadow-md">
                            {activeRequest.mechanicName?.charAt(0)}
                          </div>
                          <div>
                            <p className="font-bold text-gray-800">{activeRequest.mechanicName}</p>
                            <p className="text-sm text-green-600 flex items-center gap-1">
                              <span className="w-2 h-2 bg-green-500 rounded-full inline-block animate-pulse" />
                              Verified Professional
                            </p>
                          </div>
                        </div>
                        <Button className="w-full mt-4 bg-primary/10 hover:bg-primary/20 text-primary border-none shadow-none">
                          <Phone className="mr-2 h-4 w-4" /> Contact Mechanic
                        </Button>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center bg-amber-50 rounded-xl border border-amber-100 p-6 text-center">
                        <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center mb-3">
                          <Clock className="h-6 w-6 text-amber-500 animate-spin" style={{ animationDuration: "3s" }} />
                        </div>
                        <p className="text-sm font-semibold text-amber-800">Searching for mechanics...</p>
                        <p className="text-xs text-amber-600 mt-1">This usually takes 1–3 minutes</p>
                      </div>
                    )}
                  </div>

                  {/* Real-time Chat — shown when mechanic is assigned */}
                  {activeRequest.mechanicId && activeRequest.id && (
                    <div className="mt-6 border-t border-gray-100 pt-6">
                      <button
                        onClick={() => setShowChat((v) => !v)}
                        className="flex items-center gap-2 text-sm font-semibold text-primary mb-3 hover:text-accent transition-colors"
                      >
                        <MessageCircle className="h-4 w-4" />
                        Chat with {activeRequest.mechanicName}
                        {showChat ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                      </button>
                      {showChat && user && (
                        <ChatBox
                          requestId={activeRequest.id}
                          userId={user.uid}
                          userName={profile?.name ?? "Driver"}
                          recipientName={activeRequest.mechanicName ?? "Mechanic"}
                        />
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            ) : (
              <Card className="border-dashed border-2 bg-transparent">
                <CardContent className="p-12 flex flex-col items-center text-center">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                    <AlertCircle className="h-8 w-8 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-bold mb-2">No Active Requests</h3>
                  <p className="text-gray-500 max-w-sm">
                    When you request help, it will appear here so you can track your mechanic in real time.
                  </p>
                  <Button
                    className="mt-6 bg-accent hover:bg-accent/90 text-accent-foreground font-bold"
                    onClick={() => setIsModalOpen(true)}
                  >
                    <Wrench className="mr-2 h-4 w-4" /> Request Help Now
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* History */}
            <div className="flex items-center gap-2 mt-10">
              <div className="w-1 h-6 bg-gray-300 rounded-full" />
              <h2 className="text-xl font-bold">Request History</h2>
            </div>
            <div className="space-y-3">
              {pastRequests.map((req) => (
                <Card key={req.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center ${req.status === "completed" ? "bg-green-100 text-green-600" : "bg-red-100 text-red-600"}`}
                      >
                        {req.status === "completed" ? (
                          <CheckCircle2 className="h-5 w-5" />
                        ) : (
                          <AlertCircle className="h-5 w-5" />
                        )}
                      </div>
                      <div>
                        <p className="font-bold text-sm">{req.vehicleDetails}</p>
                        <p className="text-xs text-gray-400">
                          {req.createdAt?.toDate
                            ? new Date(req.createdAt.toDate()).toLocaleDateString("en-IN", {
                                day: "2-digit", month: "short", year: "numeric",
                              })
                            : "Unknown date"}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`text-sm font-semibold ${req.status === "completed" ? "text-green-600" : "text-red-500"}`}>
                        {req.status === "completed" ? "Rescue Successful" : "Cancelled"}
                      </p>
                      <p className="text-xs text-gray-400">{req.mechanicName || "No mechanic assigned"}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {pastRequests.length === 0 && (
                <p className="text-center text-gray-400 py-8 text-sm">
                  Your rescue history will appear here.
                </p>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card className="overflow-hidden">
              <div className="bg-amber-50 border-b border-amber-100 px-6 py-4">
                <CardTitle className="text-base flex items-center gap-2">
                  <BadgeAlert className="h-5 w-5 text-amber-500" />
                  Safety Tips
                </CardTitle>
                <CardDescription className="text-amber-700 text-xs mt-1">Stay safe while waiting for your mechanic</CardDescription>
              </div>
              <CardContent className="space-y-4 pt-4 text-sm">
                {[
                  "Move your vehicle to the road shoulder if possible.",
                  "Turn on your hazard lights (emergency blinkers).",
                  "Stay inside your vehicle with doors locked.",
                  "Keep emergency contacts accessible.",
                ].map((tip, i) => (
                  <div key={i} className="flex gap-3 items-start">
                    <div className="w-6 h-6 rounded-full bg-accent/20 flex-shrink-0 flex items-center justify-center text-xs font-bold text-primary mt-0.5">
                      {i + 1}
                    </div>
                    <p className="text-gray-600">{tip}</p>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="bg-primary text-white border-none shadow-xl">
              <CardHeader>
                <CardTitle className="text-base">Need Immediate Help?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-white/70 text-sm mb-4">
                  If this is a life-threatening emergency, please call emergency services immediately.
                </p>
                <a href="tel:112">
                  <Button
                    variant="outline"
                    className="w-full border-white text-white hover:bg-white/10 uppercase font-black tracking-widest py-6"
                  >
                    📞 Call 112 / Emergency
                  </Button>
                </a>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">How It Works</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm text-gray-600">
                {[
                  { step: "1", text: "Submit a rescue request with your location" },
                  { step: "2", text: "Nearby mechanics see your request in real time" },
                  { step: "3", text: "A mechanic accepts and heads to you" },
                  { step: "4", text: "Track the status and chat with your mechanic" },
                ].map(({ step, text }) => (
                  <div key={step} className="flex gap-3 items-start">
                    <div className="w-6 h-6 rounded-full bg-primary flex-shrink-0 flex items-center justify-center text-xs font-bold text-white mt-0.5">
                      {step}
                    </div>
                    <p>{text}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
