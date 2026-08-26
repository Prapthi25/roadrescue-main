// import { useState } from "react";
// import { Link, useLocation } from "wouter";
// import { auth, db } from "@/lib/firebase";
// import { createUserWithEmailAndPassword } from "firebase/auth";
// import { doc, setDoc } from "firebase/firestore";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
// import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
// import { toast } from "sonner";
// import { Wrench } from "lucide-react";

// export default function Register() {
//   const [name, setName] = useState("");
//   const [phone, setPhone] = useState("");
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [role, setRole] = useState<"driver" | "mechanic">("driver");
//   const [loading, setLoading] = useState(false);
//   const [, setLocation] = useLocation();

//   const handleRegister = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setLoading(true);
    
//     try {
//       // 1. Create user in Firebase Auth
//       const userCredential = await createUserWithEmailAndPassword(auth, email, password);
//       const user = userCredential.user;

//       // 2. Save additional user data in Firestore
//       await setDoc(doc(db, "users", user.uid), {
//         name,
//         email,
//         phone,
//         role,
//         createdAt: new Date().toISOString()
//       });

//       toast.success("Account created successfully!");
//       setLocation("/dashboard");
//     } catch (error: any) {
//       toast.error(error.message || "Failed to create account");
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 p-4 relative overflow-hidden">
//       <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-teal-500/10 via-transparent to-transparent pointer-events-none" />
//       <div className="absolute top-0 right-0 -mr-32 -mt-32 w-96 h-96 rounded-full bg-teal-500/5 blur-3xl" />
//       <div className="absolute bottom-0 left-0 -ml-32 -mb-32 w-96 h-96 rounded-full bg-indigo-500/5 blur-3xl" />

//       <Card className="w-full max-w-md shadow-xl border-white/10 bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl relative z-10 mt-10">
//         <CardHeader className="space-y-3 text-center">
//           <div className="flex justify-center mb-4">
//             <div className="w-12 h-12 rounded-xl bg-teal-500/10 flex items-center justify-center ring-1 ring-teal-500/20">
//               <Wrench className="w-6 h-6 text-teal-500" />
//             </div>
//           </div>
//           <CardTitle className="text-2xl font-bold font-sora">Create Account</CardTitle>
//           <CardDescription>
//             Join RoadRescue as a driver or mechanic
//           </CardDescription>
//         </CardHeader>
//         <CardContent>
//           <form onSubmit={handleRegister} className="space-y-4">
            
//             <div className="space-y-3 mb-6">
//               <Label>I am a...</Label>
//               <RadioGroup defaultValue="driver" onValueChange={(v) => setRole(v as any)} className="flex space-x-4">
//                 <div className="flex items-center space-x-2">
//                   <RadioGroupItem value="driver" id="driver" />
//                   <Label htmlFor="driver" className="cursor-pointer">Driver (Need Help)</Label>
//                 </div>
//                 <div className="flex items-center space-x-2">
//                   <RadioGroupItem value="mechanic" id="mechanic" />
//                   <Label htmlFor="mechanic" className="cursor-pointer">Mechanic (Provide Help)</Label>
//                 </div>
//               </RadioGroup>
//             </div>

//             <div className="space-y-2">
//               <Label htmlFor="name">Full Name</Label>
//               <Input id="name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="John Doe" />
//             </div>

//             <div className="space-y-2">
//               <Label htmlFor="phone">Phone Number</Label>
//               <Input id="phone" type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+1 234 567 890" />
//             </div>

//             <div className="space-y-2">
//               <Label htmlFor="email">Email</Label>
//               <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="m@example.com" />
//             </div>

//             <div className="space-y-2">
//               <Label htmlFor="password">Password</Label>
//               <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
//             </div>

//             <Button type="submit" className="w-full bg-teal-500 hover:bg-teal-600 text-white" disabled={loading}>
//               {loading ? "Creating Account..." : "Create Account"}
//             </Button>
//           </form>
//         </CardContent>
//         <CardFooter className="flex justify-center border-t border-gray-100 dark:border-gray-800 pt-6">
//           <p className="text-sm text-gray-500">
//             Already have an account?{" "}
//             <Link href="/login" className="text-indigo-600 hover:text-indigo-500 font-medium">
//               Sign in
//             </Link>
//           </p>
//         </CardFooter>
//       </Card>
//     </div>
//   );
// }


import { useState } from "react";
import { Link, useLocation } from "wouter";
import { auth, db } from "@/lib/firebase";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Wrench } from "lucide-react";

export default function Register() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"driver" | "mechanic">("driver");
  const [dob, setDob] = useState("");
  const [licenseNumber, setLicenseNumber] = useState("");
  const [licenseExpiry, setLicenseExpiry] = useState("");
  const [loading, setLoading] = useState(false);
  const [, setLocation] = useLocation();

  // Basic age check (must be at least 18)
  const isAdult = (dobValue: string) => {
    if (!dobValue) return false;
    const birthDate = new Date(dobValue);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age >= 18;
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isAdult(dob)) {
      toast.error("You must be at least 18 years old to register");
      return;
    }

    if (role === "driver" && (!licenseNumber || !licenseExpiry)) {
      toast.error("Please provide your driving license details");
      return;
    }

    if (role === "driver" && new Date(licenseExpiry) < new Date()) {
      toast.error("Your driving license appears to be expired");
      return;
    }

    setLoading(true);

    try {
      // 1. Create user in Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // 2. Save additional user data in Firestore
      await setDoc(doc(db, "users", user.uid), {
        name,
        email,
        phone,
        role,
        dateOfBirth: dob,
        ...(role === "driver" && {
          drivingLicense: {
            number: licenseNumber,
            expiryDate: licenseExpiry,
          },
        }),
        createdAt: new Date().toISOString()
      });

      toast.success("Account created successfully!");
      setLocation("/dashboard");
    } catch (error: any) {
      toast.error(error.message || "Failed to create account");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 p-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-teal-500/10 via-transparent to-transparent pointer-events-none" />
      <div className="absolute top-0 right-0 -mr-32 -mt-32 w-96 h-96 rounded-full bg-teal-500/5 blur-3xl" />
      <div className="absolute bottom-0 left-0 -ml-32 -mb-32 w-96 h-96 rounded-full bg-indigo-500/5 blur-3xl" />

      <Card className="w-full max-w-md shadow-xl border-white/10 bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl relative z-10 mt-10">
        <CardHeader className="space-y-3 text-center">
          <div className="flex justify-center mb-4">
            <div className="w-12 h-12 rounded-xl bg-teal-500/10 flex items-center justify-center ring-1 ring-teal-500/20">
              <Wrench className="w-6 h-6 text-teal-500" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold font-sora">Create Account</CardTitle>
          <CardDescription>
            Join RoadRescue as a driver or mechanic
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleRegister} className="space-y-4">

            <div className="space-y-3 mb-6">
              <Label>I am a...</Label>
              <RadioGroup defaultValue="driver" onValueChange={(v) => setRole(v as any)} className="flex space-x-4">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="driver" id="driver" />
                  <Label htmlFor="driver" className="cursor-pointer">Driver (Need Help)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="mechanic" id="mechanic" />
                  <Label htmlFor="mechanic" className="cursor-pointer">Mechanic (Provide Help)</Label>
                </div>
              </RadioGroup>
            </div>

            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input id="name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="John Doe" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="dob">Date of Birth</Label>
              <Input
                id="dob"
                type="date"
                required
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                max={new Date().toISOString().split("T")[0]}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <Input id="phone" type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+1 234 567 890" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="m@example.com" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>

            {role === "driver" && (
              <div className="space-y-4 rounded-lg border border-teal-500/20 bg-teal-500/5 p-4">
                <p className="text-sm font-medium text-teal-700 dark:text-teal-400">
                  Driving License Details
                </p>

                <div className="space-y-2">
                  <Label htmlFor="licenseNumber">License Number</Label>
                  <Input
                    id="licenseNumber"
                    required
                    value={licenseNumber}
                    onChange={(e) => setLicenseNumber(e.target.value.toUpperCase())}
                    placeholder="e.g. KA0320230012345"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="licenseExpiry">License Expiry Date</Label>
                  <Input
                    id="licenseExpiry"
                    type="date"
                    required
                    value={licenseExpiry}
                    onChange={(e) => setLicenseExpiry(e.target.value)}
                    min={new Date().toISOString().split("T")[0]}
                  />
                </div>
              </div>
            )}

            <Button type="submit" className="w-full bg-teal-500 hover:bg-teal-600 text-white" disabled={loading}>
              {loading ? "Creating Account..." : "Create Account"}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex justify-center border-t border-gray-100 dark:border-gray-800 pt-6">
          <p className="text-sm text-gray-500">
            Already have an account?{" "}
            <Link href="/login" className="text-indigo-600 hover:text-indigo-500 font-medium">
              Sign in
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
