"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { passwordStrength, suggestPassword, strongPassword } from "@/lib/password";
import { SohayLogo } from "@/components/SohayLogo";
import { campuses } from "@/data/bangladesh";
import { DistrictSelect } from "@/components/BangladeshDirectory";
import { useAuth } from "@/context/AuthContext";
import { GraduationCap, Briefcase, User, ArrowRight, Lock, Mail, MapPin } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const { refreshUser } = useAuth();

  const [role, setRole] = useState<"general_user" | "university_student" | "professional">("university_student");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword,setConfirmPassword]=useState("");
  const [showPassword,setShowPassword]=useState(false);
  const strength=passwordStrength(password);
  const [university, setUniversity] = useState("");
  const [department, setDepartment] = useState("");
  const [batch, setBatch] = useState("");
  const [location, setLocation] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if(!strongPassword(password)){setError("Choose a strong password with at least 12 characters.");return;}
    if(password!==confirmPassword){setError("Passwords do not match.");return;}
    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role,
          fullName,
          email,
          password,
          university: role === "university_student" ? university : undefined,
          department: role === "university_student" ? department : undefined,
          batch: role === "university_student" ? batch : undefined,
          location,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Registration failed");
      }

      await refreshUser();
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-4 py-8">
      <div className="w-full max-w-lg space-y-6">
        <div className="text-center space-y-2">
          <SohayLogo size="lg" className="justify-center" showTagline={true} />
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-white pt-2">
            Join SohayDesk
          </h1>
          <p className="text-xs text-slate-500">
            Select your account category to collaborate across universities and communities in Bangladesh.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-xs">
              {error}
            </div>
          )}

          <form onSubmit={handleRegister} className="space-y-4 text-xs">
            {/* Account Category Selector */}
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5 text-xs">
                Account Category
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setRole("university_student")}
                  className={`p-3 rounded-lg border flex flex-col items-center gap-1 text-center transition ${
                    role === "university_student"
                      ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-700 dark:text-indigo-300 font-semibold"
                      : "border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400"
                  }`}
                >
                  <GraduationCap className="w-4 h-4" />
                  <span className="text-xs">Student</span>
                </button>

                <button
                  type="button"
                  onClick={() => setRole("professional")}
                  className={`p-3 rounded-lg border flex flex-col items-center gap-1 text-center transition ${
                    role === "professional"
                      ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-700 dark:text-indigo-300 font-semibold"
                      : "border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400"
                  }`}
                >
                  <Briefcase className="w-4 h-4" />
                  <span className="text-xs">Professional</span>
                </button>

                <button
                  type="button"
                  onClick={() => setRole("general_user")}
                  className={`p-3 rounded-lg border flex flex-col items-center gap-1 text-center transition ${
                    role === "general_user"
                      ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-700 dark:text-indigo-300 font-semibold"
                      : "border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400"
                  }`}
                >
                  <User className="w-4 h-4" />
                  <span className="text-xs">General User</span>
                </button>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your full name"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@university.edu.bd"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Password
                </label>
                <input
                  type={showPassword?"text":"password"}
                  autoComplete="new-password"
                  minLength={12}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 12 characters"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span aria-live="polite" className={strength==="Strong"?"text-emerald-700 dark:text-emerald-300 font-semibold":strength==="Moderate"?"text-amber-700 dark:text-amber-300 font-semibold":"text-rose-700 dark:text-rose-300 font-semibold"}>Password strength: {strength}</span>
                <button type="button" onClick={()=>{const p=suggestPassword();setPassword(p);setConfirmPassword(p);setShowPassword(true);}} className="text-indigo-700 dark:text-indigo-300 underline">Suggest strong password</button>
              </div>
              <div className="flex gap-1" aria-hidden="true">{[0,1,2].map(i=><span key={i} className={"h-1.5 rounded flex-1 "+(i<({Weak:1,Moderate:2,Strong:3}[strength])?({Weak:"bg-rose-500",Moderate:"bg-amber-500",Strong:"bg-emerald-500"}[strength]):"bg-slate-200 dark:bg-slate-700")}/>)}</div>
              <p className="text-slate-600 dark:text-slate-300">Use 12+ characters, at least three types (uppercase, lowercase, number, symbol), and avoid common passwords. Save your password securely.</p>
              <label className="flex items-center gap-2"><input type="checkbox" checked={showPassword} onChange={e=>setShowPassword(e.target.checked)}/> Show password</label>
              <label className="block">Confirm password<input type={showPassword?"text":"password"} autoComplete="new-password" required value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"/></label>
            </div>
            {/* University Fields */}
            {role === "university_student" && (
              <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    University
                  </label>
                  <input required list="bangladesh-universities" value={university} onChange={e=>setUniversity(e.target.value)} placeholder="Select or enter your Bangladesh institution" className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"/>
                  <datalist id="bangladesh-universities">{campuses.map(c=><option key={c.name} value={c.name}>{c.shortName}</option>)}</datalist>
                  <p className="text-xs text-slate-500 mt-1">University affiliation is self-reported until independently verified.</p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Department
                    </label>
                    <input
                      type="text"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      placeholder="e.g. Computer Science & Engineering"
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Batch / Graduation Year
                    </label>
                    <input
                      type="text"
                      value={batch}
                      onChange={(e) => setBatch(e.target.value)}
                      placeholder="e.g. Batch 22 / 2026"
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
              </div>
            )}

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Current Location
              </label>
              <DistrictSelect value={location} onChange={setLocation} />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold flex items-center justify-center gap-2 transition disabled:opacity-50"
            >
              <span>{loading ? "Creating account..." : "Register & Join Community"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="pt-4 text-center border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-indigo-600 hover:underline">
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
