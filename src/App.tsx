import React, { useState, useEffect, useRef } from "react";
import { User, UserRole, UserStatus, Animal, TicketBooking, Sponsorship, Vacancy, JobApplication, ZooEvent, Feedback, AuditLog, HealthRecord, FeedingSchedule } from "./types";
import Sidebar from "./components/Sidebar";
import DashboardView from "./components/DashboardView";
import AnimalsView from "./components/AnimalsView";
import TicketsView from "./components/TicketsView";
import SponsorshipsView from "./components/SponsorshipsView";
import VacanciesView from "./components/VacanciesView";
import EventsView from "./components/EventsView";
import UserRegistryView from "./components/UserRegistryView";
import AuditLogsView from "./components/AuditLogsView";
import ChatbotView from "./components/ChatbotView";
import DeveloperHub from "./components/DeveloperHub";
import ProfileView from "./components/ProfileView";
import { PawPrint, Lock, LogIn, Sparkles, UserPlus, ShieldAlert, BadgeInfo } from "lucide-react";

export default function App() {
  // Auth state
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeView, setActiveView] = useState("dashboard");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSuccess, setAuthSuccess] = useState<string | null>(null);
  const [isRegistering, setIsRegistering] = useState(false);

  // Login form state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Register form state
  const [regEmail, setRegEmail] = useState("");
  const [regFullName, setRegFullName] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regRole, setRegRole] = useState<UserRole>(UserRole.VISITOR);

  // Core databases
  const [animals, setAnimals] = useState<Animal[]>([]);
  const [tickets, setTickets] = useState<TicketBooking[]>([]);
  const [sponsorships, setSponsorships] = useState<Sponsorship[]>([]);
  const [vacancies, setVacancies] = useState<Vacancy[]>([]);
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [events, setEvents] = useState<ZooEvent[]>([]);
  const [feedback, setFeedback] = useState<Feedback[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);

  // Idle timeout tracking
  const [idleTime, setIdleTime] = useState(0);
  const lastActivityRef = useRef<number>(Date.now());

  // Quick Preset login credentials
  const presets = [
    { label: "Admin: Neil Kibet (FYP Author)", email: "admin@wildlife.co", pass: "admin123", role: "ADMIN" },
    { label: "Staff: Muriki (Supervisor)", email: "keeper@wildlife.co", pass: "keeper123", role: "EMPLOYEE" },
    { label: "Sponsor: Safcom Corp", email: "sponsor@gmail.com", pass: "sponsor123", role: "SPONSOR" },
    { label: "Visitor: Jane Doe (Verified)", email: "visitor@gmail.com", pass: "visitor123", role: "VISITOR" },
    { label: "Pending: Bob Kip (Awaiting Approve)", email: "pending_visitor@gmail.com", pass: "bob123", role: "VISITOR (PENDING)" }
  ];

  // Fetch all databases from Express server
  const fetchDatabases = async () => {
    try {
      const [resAnimals, resTickets, resSponsors, resVacancies, resApps, resEvents, resFeedback, resUsers, resAudits] = await Promise.all([
        fetch("/api/animals").then(r => r.json()),
        fetch("/api/tickets").then(r => r.json()),
        fetch("/api/sponsorships").then(r => r.json()),
        fetch("/api/vacancies").then(r => r.json()),
        fetch("/api/applications").then(r => r.json()),
        fetch("/api/events").then(r => r.json()),
        fetch("/api/feedback").then(r => r.json()),
        fetch("/api/users").then(r => r.json()),
        fetch("/api/audit-logs").then(r => r.json())
      ]);

      setAnimals(resAnimals);
      setTickets(resTickets);
      setSponsorships(resSponsors);
      setVacancies(resVacancies);
      setApplications(resApps);
      setEvents(resEvents);
      setFeedback(resFeedback);
      setUsers(resUsers);
      setAuditLogs(resAudits);
    } catch (err) {
      console.error("DB Fetch Error - Backend launching/connecting:", err);
    }
  };

  useEffect(() => {
    fetchDatabases();
  }, [currentUser]);

  // Idle session tracking loop (autologout after 10 mins)
  useEffect(() => {
    if (!currentUser) return;

    const handleActivity = () => {
      lastActivityRef.current = Date.now();
    };

    window.addEventListener("mousemove", handleActivity);
    window.addEventListener("keypress", handleActivity);
    window.addEventListener("touchstart", handleActivity);

    const interval = setInterval(() => {
      const elapsed = (Date.now() - lastActivityRef.current) / 1000;
      if (elapsed >= 600) { // 10 minutes inactive auto logout
        handleLogout("Session logged out automatically due to 10 minutes of inactivity.");
      }
    }, 5000);

    return () => {
      window.removeEventListener("mousemove", handleActivity);
      window.removeEventListener("keypress", handleActivity);
      window.removeEventListener("touchstart", handleActivity);
      clearInterval(interval);
    };
  }, [currentUser]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSuccess(null);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (!response.ok) {
        setAuthError(data.message || "Invalid authentication credentials.");
        return;
      }

      setCurrentUser(data);
      setAuthSuccess(`Welcome back, ${data.fullName}!`);
      setActiveView("dashboard");
    } catch (err) {
      setAuthError("Database server connectivity issue. Verify backend compilation.");
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSuccess(null);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: regEmail,
          password: regPassword,
          fullName: regFullName,
          role: regRole
        })
      });

      const data = await response.json();

      if (!response.ok) {
        setAuthError(data.message || "Could not register account.");
        return;
      }

      setAuthSuccess(data.message || "Registration submitted successfully! Please wait for Admin approval.");
      setIsRegistering(false);
      
      // Clear fields
      setRegEmail("");
      setRegFullName("");
      setRegPassword("");
    } catch (err) {
      setAuthError("Registration submission timed out.");
    }
  };

  const handleLogout = (customMsg?: string) => {
    setCurrentUser(null);
    setEmail("");
    setPassword("");
    setAuthSuccess(customMsg || "You have exited your session safely.");
    setAuthError(null);
  };

  // Preset quick logon
  const applyPreset = (presetEmail: string, presetPass: string) => {
    setEmail(presetEmail);
    setPassword(presetPass);
  };

  // Central Database update proxies (posting to Express server and fetching latest states)
  const handleAddAnimal = async (animalData: Partial<Animal>) => {
    try {
      await fetch("/api/animals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(animalData)
      });
      fetchDatabases();
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateAnimal = async (id: string, updates: Partial<Animal>) => {
    try {
      await fetch(`/api/animals/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates)
      });
      fetchDatabases();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddHealthRecord = async (id: string, healthData: Partial<HealthRecord>) => {
    try {
      await fetch(`/api/animals/${id}/health`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(healthData)
      });
      fetchDatabases();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddFeedingSchedule = async (id: string, feedingData: FeedingSchedule) => {
    try {
      await fetch(`/api/animals/${id}/feeding`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(feedingData)
      });
      fetchDatabases();
    } catch (err) {
      console.error(err);
    }
  };

  const handleBookTickets = async (bookingData: any) => {
    try {
      await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bookingData)
      });
      fetchDatabases();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCancelBooking = async (id: string) => {
    try {
      await fetch(`/api/tickets/${id}/cancel`, {
        method: "PUT"
      });
      fetchDatabases();
    } catch (err) {
      console.error(err);
    }
  };

  const handleApplySponsorship = async (sponsorData: any) => {
    try {
      await fetch("/api/sponsorships", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(sponsorData)
      });
      fetchDatabases();
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateSponsorshipStatus = async (id: string, status: any) => {
    try {
      await fetch(`/api/sponsorships/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });
      fetchDatabases();
    } catch (err) {
      console.error(err);
    }
  };

  const handlePostVacancy = async (vacancyData: any) => {
    try {
      await fetch("/api/vacancies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(vacancyData)
      });
      fetchDatabases();
    } catch (err) {
      console.error(err);
    }
  };

  const handleApplyJob = async (appData: any) => {
    try {
      await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(appData)
      });
      fetchDatabases();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddEvent = async (eventData: any) => {
    try {
      await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(eventData)
      });
      fetchDatabases();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddFeedback = async (feedbackData: any) => {
    try {
      await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(feedbackData)
      });
      fetchDatabases();
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateUserStatus = async (id: string, status: UserStatus) => {
    try {
      await fetch(`/api/users/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });
      fetchDatabases();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div id="main-container" className="bg-slate-50 min-h-screen font-sans antialiased text-slate-900">
      {!currentUser ? (
        /* Login Terminal Card */
        <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-slate-100">
          <div className="w-full max-w-5xl bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-12">
            
            {/* Left Column: Preset Evaluation tokens */}
            <div className="md:col-span-5 bg-slate-900 text-slate-300 p-6 flex flex-col justify-between space-y-6 border-r border-slate-800">
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded bg-blue-600 flex items-center justify-center shadow-sm">
                    <PawPrint className="h-5 w-5 text-white" />
                  </div>
                  <h1 className="font-bold text-sm text-white uppercase tracking-wider">Wildlife Preserves</h1>
                </div>
                <div>
                  <h3 className="text-white font-bold text-base">Agile Project Framework Evaluator</h3>
                  <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                    Designed as an MVP reproducing Neil Kibet Ngetich's <strong>BIT 04105 Final Year Project</strong>.
                  </p>
                </div>

                <div className="space-y-2 pt-2">
                  <span className="text-[9px] font-bold text-blue-400 tracking-widest uppercase block">
                    Fast Preset Session Tokens
                  </span>
                  <div className="space-y-1.5 max-h-[220px] overflow-y-auto pr-1">
                    {presets.map((preset, idx) => (
                      <button
                        key={idx}
                        onClick={() => applyPreset(preset.email, preset.pass)}
                        className="w-full text-left bg-slate-800/40 hover:bg-slate-800 border border-slate-800 hover:border-blue-500/40 p-2.5 rounded-lg text-[10px] font-semibold text-slate-300 hover:text-white transition-all flex items-center justify-between"
                      >
                        <span className="truncate">{preset.label}</span>
                        <span className="text-[8px] bg-blue-500/10 text-blue-400 border border-blue-500/20 px-1.5 py-0.5 rounded uppercase tracking-wider shrink-0 font-bold">
                          Logon
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="bg-slate-950 p-3 rounded border border-slate-800 flex items-start gap-2.5 text-[10px] leading-relaxed">
                <BadgeInfo className="h-4 w-4 text-blue-400 shrink-0 mt-0.5" />
                <p className="text-slate-400">
                  Select a preset token above to populate fields instantly, then hit "Logon Portal". Registering as new Sponsor/Visitor sets account state to <strong>PENDING</strong> for Admin approval.
                </p>
              </div>
            </div>

            {/* Right Column: Entry terminal forms */}
            <div className="md:col-span-7 p-8 flex flex-col justify-center space-y-6">
              {/* Messages alerts */}
              {authError && (
                <div className="bg-rose-50 border border-rose-200 rounded-lg p-3.5 flex items-start gap-2.5 text-xs text-rose-700 font-semibold">
                  <ShieldAlert className="h-4.5 w-4.5 text-rose-500 shrink-0 mt-0.5" />
                  <p>{authError}</p>
                </div>
              )}

              {authSuccess && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-3.5 flex items-start gap-2.5 text-xs text-green-700 font-semibold">
                  <span className="w-2 h-2 bg-green-500 rounded-full mt-1.5 animate-pulse shrink-0" />
                  <p>{authSuccess}</p>
                </div>
              )}

              {isRegistering ? (
                /* Registration panel */
                <div className="space-y-4">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 uppercase">Register Visitor / Sponsor</h2>
                    <p className="text-xs text-slate-500 mt-0.5">Fill out your profile credentials below.</p>
                  </div>

                  <form onSubmit={handleRegister} className="space-y-3.5 text-xs font-semibold">
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase">Full Legal Name *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Neil Kibet Ngetich"
                        value={regFullName}
                        onChange={(e) => setRegFullName(e.target.value)}
                        className="w-full border border-slate-200 px-3 py-2 rounded-lg text-xs bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none mt-1 text-slate-850 font-medium"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] font-bold text-slate-400 uppercase">System Role Option *</label>
                        <select
                          value={regRole}
                          onChange={(e) => setRegRole(e.target.value as UserRole)}
                          className="w-full border border-slate-200 px-3 py-2 rounded-lg text-xs bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none mt-1 text-slate-850 font-medium"
                        >
                          <option value={UserRole.VISITOR}>Visitor Account</option>
                          <option value={UserRole.SPONSOR}>Sponsor Partner</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Email Address *</label>
                        <input
                          type="email"
                          required
                          placeholder="e.g. neil@gmail.com"
                          value={regEmail}
                          onChange={(e) => setRegEmail(e.target.value)}
                          className="w-full border border-slate-200 px-3 py-2 rounded-lg text-xs bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none mt-1 text-slate-850 font-medium"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase">Password *</label>
                      <input
                        type="password"
                        required
                        placeholder="••••••••"
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        className="w-full border border-slate-200 px-3 py-2 rounded-lg text-xs bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none mt-1 text-slate-850 font-medium"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded text-xs font-bold shadow-sm transition-colors mt-2 uppercase tracking-wide cursor-pointer"
                    >
                      Submit Registration Request
                    </button>
                  </form>

                  <div className="text-center pt-2">
                    <button
                      onClick={() => {
                        setIsRegistering(false);
                        setAuthError(null);
                        setAuthSuccess(null);
                      }}
                      className="text-xs font-bold text-slate-500 hover:text-blue-600"
                    >
                      &larr; Return to Sign On
                    </button>
                  </div>
                </div>
              ) : (
                /* Login panel */
                <div className="space-y-4">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 uppercase">Sign In Portal</h2>
                    <p className="text-xs text-slate-500 mt-0.5">Please sign on to access animal track modules.</p>
                  </div>

                  <form onSubmit={handleLogin} className="space-y-3.5 text-xs font-semibold">
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase">Email Address</label>
                      <input
                        type="email"
                        required
                        placeholder="e.g. admin@wildlife.co"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full border border-slate-200 px-3 py-2 rounded-lg text-xs bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none mt-1 text-slate-850 font-medium"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase">Password</label>
                      <input
                        type="password"
                        required
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full border border-slate-200 px-3 py-2 rounded-lg text-xs bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none mt-1 text-slate-850 font-medium"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded text-xs font-bold shadow-sm transition-colors mt-2 uppercase tracking-wide flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <LogIn className="h-4 w-4" />
                      Logon Portal
                    </button>
                  </form>

                  <div className="text-center pt-2 flex items-center justify-center gap-1.5 text-xs font-bold text-slate-400">
                    <span>Don't have an account?</span>
                    <button
                      onClick={() => {
                        setIsRegistering(true);
                        setAuthError(null);
                        setAuthSuccess(null);
                      }}
                      className="text-blue-600 hover:underline cursor-pointer"
                    >
                      Register Profile
                    </button>
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>
      ) : (
        /* Authenticated Application shell with full responsive double panes and left drawer */
        <div className="flex h-screen w-full overflow-hidden bg-slate-50 font-sans text-slate-900">
          <Sidebar
            activeView={activeView}
            onSelectView={setActiveView}
            userRole={currentUser.role}
            userName={currentUser.fullName}
            userAvatar={currentUser.avatar}
            onLogout={handleLogout}
          />

          {/* Core subview pane container */}
          <main className="flex-1 flex flex-col h-full overflow-hidden bg-slate-50">
            {/* Top Header */}
            <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0">
              <div className="flex items-center gap-4 text-xs md:text-sm text-slate-500 font-medium">
                <span>Enterprise Explorer</span>
                <span className="text-slate-300">/</span>
                <span className="text-slate-900 font-semibold capitalize">{activeView.replace("-", " ")}</span>
              </div>
              <div className="flex items-center gap-4">
                <span className="hidden md:flex items-center gap-2 px-3 py-1 bg-green-50 text-green-700 rounded-full text-xs font-bold border border-green-200">
                  <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span> BUILD SUCCESSFUL
                </span>
                <div className="h-8 w-px bg-slate-200 mx-2 hidden md:block"></div>
                <div className="text-xs bg-slate-100 border border-slate-200 rounded px-2.5 py-1 text-slate-600 font-mono font-semibold uppercase tracking-wider">
                  Region: US-EAST-1
                </div>
              </div>
            </header>

            {/* Scrollable subview region */}
            <div className="flex-1 overflow-y-auto p-4 md:p-8">
              {activeView === "dashboard" && (
                <DashboardView
                  animals={animals}
                  tickets={tickets}
                  vacanciesCount={vacancies.filter(v => !v.isArchived).length}
                  usersCount={users.length}
                  pendingApprovalsCount={users.filter(u => u.status === "PENDING").length + sponsorships.filter(s => s.status === "Pending Approval").length}
                  feedbackCount={feedback.length}
                  userName={currentUser.fullName}
                  userRole={currentUser.role}
                />
              )}

              {activeView === "animals" && (
                <AnimalsView
                  animals={animals}
                  userRole={currentUser.role}
                  onAddAnimal={handleAddAnimal}
                  onUpdateAnimal={handleUpdateAnimal}
                  onAddHealthRecord={handleAddHealthRecord}
                  onAddFeedingSchedule={handleAddFeedingSchedule}
                />
              )}

              {activeView === "tickets" && (
                <TicketsView
                  tickets={tickets}
                  userEmail={currentUser.email}
                  userRole={currentUser.role}
                  onBookTickets={handleBookTickets}
                  onCancelBooking={handleCancelBooking}
                  visitorName={currentUser.fullName}
                />
              )}

              {activeView === "sponsorships" && (
                <SponsorshipsView
                  sponsorships={sponsorships}
                  animals={animals}
                  userEmail={currentUser.email}
                  userRole={currentUser.role}
                  onApplySponsorship={handleApplySponsorship}
                  onUpdateSponsorshipStatus={handleUpdateSponsorshipStatus}
                  sponsorName={currentUser.fullName}
                />
              )}

              {activeView === "vacancies" && (
                <VacanciesView
                  vacancies={vacancies}
                  applications={applications}
                  userRole={currentUser.role}
                  onPostVacancy={handlePostVacancy}
                  onApplyJob={handleApplyJob}
                  userEmail={currentUser.email}
                  userName={currentUser.fullName}
                />
              )}

              {activeView === "events" && (
                <EventsView
                  events={events}
                  feedback={feedback}
                  userRole={currentUser.role}
                  userName={currentUser.fullName}
                  onAddEvent={handleAddEvent}
                  onAddFeedback={handleAddFeedback}
                />
              )}

              {activeView === "profile" && (
                <ProfileView
                  currentUser={currentUser}
                  onUpdateProfile={(updatedUser) => setCurrentUser(updatedUser)}
                />
              )}

              {activeView === "user-registry" && (
                <UserRegistryView
                  users={users}
                  onUpdateUserStatus={handleUpdateUserStatus}
                />
              )}

              {activeView === "audit-logs" && (
                <AuditLogsView
                  logs={auditLogs}
                />
              )}

              {activeView === "chatbot" && (
                <ChatbotView />
              )}

              {activeView === "developer-hub" && (
                <DeveloperHub />
              )}
            </div>

            {/* Status Bar */}
            <footer className="h-8 bg-slate-100 border-t border-slate-200 px-6 flex items-center justify-between text-[10px] text-slate-500 font-medium shrink-0">
              <div className="flex items-center gap-6">
                <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-blue-500"></span> Ready</span>
                <span className="hidden sm:inline">User: {currentUser.email}</span>
                <span>Env: Production</span>
              </div>
              <div className="flex items-center gap-6 uppercase tracking-wider">
                <span className="hidden sm:inline">v5.0.12-stable</span>
                <span className="text-slate-900">Agile framework mvp</span>
              </div>
            </footer>
          </main>
        </div>
      )}
    </div>
  );
}
