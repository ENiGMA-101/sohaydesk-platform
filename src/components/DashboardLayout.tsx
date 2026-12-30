"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { SohayLogo } from "./SohayLogo";
import { CreatePostModal } from "./CreatePostModal";
import {
  Home,
  HelpCircle,
  MessageSquare,
  Award,
  Users,
  UsersRound,
  UserPlus,
  FileText,
  CheckSquare,
  Calendar,
  GraduationCap,
  Trophy,
  SearchCheck,
  Bell,
  User,
  Settings,
  ShieldCheck,
  Search,
  PlusCircle,
  LogOut,
  Moon,
  Sun,
  Globe,
  ChevronDown,
  Menu,
  X,
  Coins,
  Flame,
} from "lucide-react";

interface DashboardLayoutProps {
  children: React.ReactNode;
  rightSidebar?: React.ReactNode;
}

export function DashboardLayout({ children, rightSidebar }: DashboardLayoutProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, unreadCount, language, isDarkMode, toggleLanguage, toggleDarkMode, switchDemoRole, logout } = useAuth();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCreatePostOpen, setIsCreatePostOpen] = useState(false);
  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState("");

  const handleGlobalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (globalSearch.trim()) {
      router.push(`/ai-match?q=${encodeURIComponent(globalSearch.trim())}`);
    }
  };

  const navLinks = [
    { href: "/dashboard", label: language === "bn" ? "হোম ফিড" : "Home Feed", icon: Home },
    { href: "/help-requests", label: language === "bn" ? "সহায়তা অনুরোধ" : "Explore Help Requests", icon: HelpCircle },
    { href: "/forum", label: language === "bn" ? "ফোরাম ও আলোচনা" : "Forum", icon: MessageSquare },
    { href: "/achievements", label: language === "bn" ? "অর্জন ও সম্মাননা" : "Achievements", icon: Award },
    { href: "/people", label: language === "bn" ? "মানুষ খুঁজুন" : "Discover People", icon: Users },
    { href: "/teams", label: language === "bn" ? "টিম খুঁজুন" : "Discover Teams", icon: UsersRound },
    { href: "/teams/create", label: language === "bn" ? "টিম তৈরি করুন" : "Create Team", icon: UserPlus },
    { href: "/my-applications", label: language === "bn" ? "আমার আবেদন" : "My Applications", icon: FileText },
    { href: "/tasks", label: language === "bn" ? "আমার টাস্ক" : "My Tasks", icon: CheckSquare },
    { href: "/events", label: language === "bn" ? "বিশ্ববিদ্যালয় ইভেন্ট" : "University Events", icon: Calendar },
    { href: "/skills-hub", label: language === "bn" ? "দক্ষতা ও সার্টিফিকেট" : "Skill Programs", icon: GraduationCap },
    { href: "/leaderboard", label: language === "bn" ? "লিডারবোর্ড" : "Leaderboard", icon: Trophy },
    { href: "/ai-match", label: language === "bn" ? "এআই সহায়ক ও ম্যাচিং" : "AI Assistant & Match", icon: SearchCheck, highlight: true },
    { href: "/notifications", label: language === "bn" ? "নোটিফিকেশন" : "Notifications", icon: Bell, badge: unreadCount },
    { href: "/profile", label: language === "bn" ? "আমার প্রোফাইল" : "My Profile", icon: User },
    ...(user?.role === "admin"
      ? [{ href: "/admin", label: language === "bn" ? "এডমিন ড্যাশবোর্ড" : "Admin Dashboard", icon: ShieldCheck, admin: true }]
      : []),
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex flex-col font-sans transition-colors">
      {/* Top Banner: Quick Demo Account Switcher */}
      <div className="bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-200 px-4 py-2 text-xs flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 z-40">
        <div className="flex items-center gap-2">
          <span className="text-slate-600 dark:text-slate-300 font-medium px-1 py-0.5 rounded text-xs">
            Demo mode
          </span>
          <span className="hidden sm:inline">
            Signed in as: <strong className="text-slate-900 dark:text-white">{user?.fullName || "Guest"}</strong> (
            <span className="capitalize">{user?.role?.replace("_", " ") || "Student"}</span>)
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 hidden md:inline">Switch demo account:</span>
          <div className="flex flex-wrap items-center gap-1">
            <button
              onClick={() => switchDemoRole("student")}
              className={`px-2 py-0.5 rounded transition ${
                user?.email?.includes("tanvir") ? "bg-indigo-700 text-white font-medium" : "bg-white dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200"
              }`}
            >
              BUET student
            </button>
            <button
              onClick={() => switchDemoRole("admin")}
              className={`px-2 py-0.5 rounded transition ${
                user?.role === "admin" ? "bg-indigo-700 text-white font-medium" : "bg-white dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200"
              }`}
            >
              Admin
            </button>
            <button
              onClick={() => switchDemoRole("professional")}
              className={`px-2 py-0.5 rounded transition ${
                user?.email?.includes("dr.sadia") ? "bg-indigo-700 text-white font-medium" : "bg-white dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200"
              }`}
            >
              Mentor
            </button>
            <button
              onClick={() => switchDemoRole("general_user")}
              className={`px-2 py-0.5 rounded transition ${
                user?.email?.includes("rahim") ? "bg-indigo-700 text-white font-medium" : "bg-white dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200"
              }`}
            >
              Shop owner
            </button>
          </div>
        </div>
      </div>

      {/* Main Top Navigation */}
      <header className="sticky top-0 z-30 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 h-16 flex items-center justify-between gap-1 px-3 lg:px-6">
        <div className="flex items-center gap-1 sm:gap-4 shrink-0">
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle navigation" aria-expanded={isMobileMenuOpen}
            className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <SohayLogo size="md" showTagline={false} />
        </div>

        {/* Global Search Bar with Natural Language / Semantic Prompt */}
        <form onSubmit={handleGlobalSearch} className="hidden md:flex items-center flex-1 max-w-md mx-6">
          <div className="relative w-full">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder={language === "bn" ? "প্রাকৃতিক ভাষায় খুঁজুন (e.g. দোকান ইনভেন্টরি, BUET টিম...)" : "Search in English or বাংলা"}
              className="w-full pl-9 pr-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 border-none text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </form>

        {/* Action Controls */}
        <div className="flex items-center gap-1 sm:gap-3 shrink-0">
          {/* Create Post Button */}
          <button
            onClick={() => setIsCreatePostOpen(true)}
            className="hidden sm:flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold transition"
          >
            <PlusCircle className="w-4 h-4" />
            <span className="hidden sm:inline">{language === "bn" ? "পোস্ট তৈরি করুন" : "Create Post"}</span>
          </button>

          {/* Language Toggle */}
          <button
            onClick={toggleLanguage}
            title="Toggle English / বাংলা" aria-label="Toggle language"
            className="p-1 sm:p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition flex items-center gap-1 text-xs font-semibold"
          >
            <Globe className="w-4 h-4 text-indigo-600" />
            <span>{language === "en" ? "EN" : "বাংলা"}</span>
          </button>

          {/* Dark Mode Toggle */}
          <button
            onClick={toggleDarkMode}
            title="Toggle Dark / Light Mode" aria-label="Toggle dark mode"
            className="p-1 sm:p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Notifications Bell */}
          <Link
            href="/notifications"
            aria-label="Notifications"
            className="relative p-1 sm:p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-rose-500 text-white text-xs font-semibold flex items-center justify-center">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </Link>

          {/* Profile Dropdown */}
          {user ? (
            <div className="relative">
              <button
                onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                <img
                  src={user.avatarUrl || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100"}
                  alt={user.fullName}
                  className="w-8 h-8 rounded-full object-cover border border-indigo-200 dark:border-indigo-800"
                />
                <div className="hidden xl:flex flex-col text-left leading-none">
                  <span className="text-xs font-semibold text-slate-900 dark:text-white truncate max-w-[120px]">
                    {user.fullName}
                  </span>
                  <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                    {user.rank}
                  </span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {isProfileDropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl py-2 z-50">
                  <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800">
                    <p className="text-xs font-semibold text-slate-900 dark:text-white">{user.fullName}</p>
                    <p className="text-xs text-slate-500 truncate">{user.email}</p>
                    <div className="mt-2 flex items-center gap-3 text-xs font-semibold">
                      <span className="flex items-center gap-1 text-amber-600 dark:text-amber-400">
                        <Coins className="w-3.5 h-3.5" />
                        {user.meritCoins} Coins
                      </span>
                      <span className="flex items-center gap-1 text-indigo-600 dark:text-indigo-400">
                        <Flame className="w-3.5 h-3.5" />
                        {user.xp} XP
                      </span>
                    </div>
                  </div>

                  <Link
                    href="/profile"
                    onClick={() => setIsProfileDropdownOpen(false)}
                    className="flex items-center gap-2 px-4 py-2 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    <User className="w-4 h-4 text-indigo-600" />
                    My Profile
                  </Link>

                  <Link
                    href="/my-applications"
                    onClick={() => setIsProfileDropdownOpen(false)}
                    className="flex items-center gap-2 px-4 py-2 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    <FileText className="w-4 h-4 text-emerald-600" />
                    My Applications
                  </Link>

                  <Link
                    href="/tasks"
                    onClick={() => setIsProfileDropdownOpen(false)}
                    className="flex items-center gap-2 px-4 py-2 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    <CheckSquare className="w-4 h-4 text-blue-600" />
                    My Tasks
                  </Link>

                  {user.role === "admin" && (
                    <Link
                      href="/admin"
                      onClick={() => setIsProfileDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-xs text-amber-600 dark:text-amber-400 font-semibold hover:bg-amber-50 dark:hover:bg-amber-950/30"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      Admin Dashboard
                    </Link>
                  )}

                  <button
                    onClick={() => {
                      setIsProfileDropdownOpen(false);
                      logout();
                    }}
                    className="w-full flex items-center gap-2 px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-left border-t border-slate-100 dark:border-slate-800 mt-1"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/login"
              className="px-2 sm:px-3 py-2 whitespace-nowrap rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-200"
            >
              Log in
            </Link>
          )}
        </div>
      </header>

      {/* Main Container: Sidebar + Content + Optional Right Sidebar */}
      <div className="flex-1 flex max-w-[1600px] w-full mx-auto px-4 lg:px-8 pt-6 pb-20 lg:pb-6 gap-6">
        {/* Left Sidebar (Desktop) */}
        <aside className="hidden lg:flex flex-col w-64 shrink-0">
          <div className="sticky top-24 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-3 space-y-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center justify-between px-3 py-2 min-h-9 rounded-lg text-sm font-medium transition ${
                    isActive
                      ? "bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-200 font-semibold "
                      : link.admin
                      ? "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                      : link.highlight
                      ? "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                      : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Icon className={`w-4 h-4 ${isActive ? "text-indigo-700 dark:text-indigo-300" : link.highlight ? "text-indigo-600" : ""}`} />
                    <span>{link.label}</span>
                  </div>
                  {link.badge !== undefined && link.badge > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-rose-500 text-white text-xs font-semibold">
                      {link.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>

          {/* Community Philosophy Card */}
          <div className="mt-4 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs">
            <span className="font-semibold text-indigo-950 dark:text-indigo-300 block mb-1">
              How SohayDesk works
            </span>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Real Problems → Collaborative Solutions → Verified Contributions → Professional Recognition.
            </p>
          </div>
        </aside>

        {/* Mobile Navigation Drawer */}
        {isMobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-slate-900/60"
              onClick={() => setIsMobileMenuOpen(false)}
            />
            <div className="relative w-72 bg-white dark:bg-slate-900 h-full p-4 overflow-y-auto shadow-2xl flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-4">
                  <SohayLogo size="sm" />
                  <button onClick={() => setIsMobileMenuOpen(false)}>
                    <X className="w-5 h-5 text-slate-500" />
                  </button>
                </div>
                <div className="space-y-1">
                  {navLinks.map((link) => {
                    const Icon = link.icon;
                    const isActive = pathname === link.href;
                    return (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={`flex items-center justify-between px-3 py-2 min-h-9 rounded-lg text-sm font-medium ${
                          isActive
                            ? "bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-200 font-semibold"
                            : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <Icon className="w-4 h-4" />
                          <span>{link.label}</span>
                        </div>
                        {link.badge !== undefined && link.badge > 0 && (
                          <span className="px-2 py-0.5 rounded-full bg-rose-500 text-white text-xs font-semibold">
                            {link.badge}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Center Content Area */}
        <main className="flex-1 min-w-0">{children}</main>

        {/* Optional Right Sidebar (Desktop) */}
        {rightSidebar && (
          <aside className="hidden xl:flex flex-col w-72 shrink-0 space-y-4">{rightSidebar}</aside>
        )}
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 dark:bg-slate-900/95 border-t border-slate-200 dark:border-slate-800 px-3 py-2 flex items-center justify-around text-xs text-slate-600 dark:text-slate-400">
        <Link href="/dashboard" className={`flex flex-col items-center gap-0.5 ${pathname === "/dashboard" ? "text-indigo-600 font-semibold" : ""}`}>
          <Home className="w-4 h-4" />
          <span>Home</span>
        </Link>
        <Link href="/help-requests" className={`flex flex-col items-center gap-0.5 ${pathname === "/help-requests" ? "text-indigo-600 font-semibold" : ""}`}>
          <HelpCircle className="w-4 h-4" />
          <span>Help</span>
        </Link>
        <button onClick={() => setIsCreatePostOpen(true)} className="flex flex-col items-center gap-0.5 text-indigo-600">
          <PlusCircle className="w-6 h-6" />
          <span className="font-semibold">Post</span>
        </button>
        <Link href="/tasks" className={`flex flex-col items-center gap-0.5 ${pathname === "/tasks" ? "text-indigo-600 font-semibold" : ""}`}>
          <CheckSquare className="w-4 h-4" />
          <span>Tasks</span>
        </Link>
        <Link href="/profile" className={`flex flex-col items-center gap-0.5 ${pathname === "/profile" ? "text-indigo-600 font-semibold" : ""}`}>
          <User className="w-4 h-4" />
          <span>Profile</span>
        </Link>
      </nav>

      {/* Global Create Post Modal */}
      <CreatePostModal
        isOpen={isCreatePostOpen}
        onClose={() => setIsCreatePostOpen(false)}
        onPostCreated={() => {
          if (pathname === "/dashboard" || pathname === "/help-requests") {
            window.location.reload();
          }
        }}
      />
    </div>
  );
}
