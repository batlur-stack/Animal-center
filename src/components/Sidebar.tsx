import { UserRole } from "../types";
import {
  LayoutDashboard,
  PawPrint,
  Ticket,
  Briefcase,
  Gift,
  Calendar,
  MessageSquare,
  Users,
  Code2,
  LogOut,
  Sparkles,
  ShieldCheck,
  UserCog
} from "lucide-react";

interface SidebarProps {
  activeView: string;
  onSelectView: (view: string) => void;
  userRole: string;
  userName: string;
  userAvatar?: string;
  onLogout: () => void;
}

export default function Sidebar({ activeView, onSelectView, userRole, userName, userAvatar, onLogout }: SidebarProps) {
  const isManagement = userRole === "ADMIN" || userRole === "EMPLOYEE";
  const isAdmin = userRole === "ADMIN";

  // Build menu items list
  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ["ADMIN", "EMPLOYEE", "VISITOR", "SPONSOR"] },
    { id: "profile", label: "My Profile", icon: UserCog, roles: ["ADMIN", "EMPLOYEE", "VISITOR", "SPONSOR"] },
    { id: "animals", label: "Animals", icon: PawPrint, roles: ["ADMIN", "EMPLOYEE", "VISITOR", "SPONSOR"] },
    { id: "tickets", label: "Tickets", icon: Ticket, roles: ["ADMIN", "EMPLOYEE", "VISITOR"] },
    { id: "vacancies", label: "Vacancies", icon: Briefcase, roles: ["ADMIN", "EMPLOYEE", "VISITOR"] },
    { id: "sponsorships", label: "Sponsorships", icon: Gift, roles: ["ADMIN", "EMPLOYEE", "SPONSOR"] },
    { id: "events", label: "Events", icon: Calendar, roles: ["ADMIN", "EMPLOYEE", "VISITOR", "SPONSOR"] },
    { id: "feedback", label: "Feedback", icon: MessageSquare, roles: ["ADMIN", "EMPLOYEE", "VISITOR", "SPONSOR"] },
    { id: "user-registry", label: "User Registry", icon: Users, roles: ["ADMIN"] },
    { id: "audit-logs", label: "Audit Logs", icon: ShieldCheck, roles: ["ADMIN"] },
    { id: "chatbot", label: "AI Assistant", icon: Sparkles, roles: ["ADMIN", "EMPLOYEE", "VISITOR", "SPONSOR"] },
    { id: "developer-hub", label: "VB.NET Source Library", icon: Code2, roles: ["ADMIN", "EMPLOYEE", "VISITOR", "SPONSOR"] }
  ];

  const filteredItems = menuItems.filter(item => item.roles.includes(userRole));

  return (
    <div id="sidebar-panel" className="bg-slate-900 text-slate-400 w-72 min-h-screen flex flex-col justify-between shrink-0 font-sans border-r border-slate-800">
      <div className="flex flex-col flex-1">
        {/* Brand header */}
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center shadow-sm">
              <PawPrint className="h-5 w-5 text-white" />
            </div>
            <h1 className="text-white font-bold tracking-tight text-sm uppercase">Wildlife Central</h1>
          </div>
          <p className="text-slate-500 text-[10px] mt-2 uppercase tracking-widest font-semibold">ZOO MANAGEMENT SYSTEM</p>
        </div>

        {/* Navigation directory links */}
        <div className="px-6 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Architecture Modules</div>
        <nav className="flex-1 overflow-y-auto scrollbar-none space-y-px">
          {filteredItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectView(item.id)}
                className={`w-full flex items-center px-6 py-2.5 text-xs transition-colors cursor-pointer text-left ${
                  isActive
                    ? "bg-blue-600/10 border-l-4 border-blue-600 text-blue-400 font-medium"
                    : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                }`}
              >
                <Icon className={`h-4 w-4 mr-3 ${isActive ? "text-blue-400" : "text-slate-500"}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* User profile spotlight at the bottom */}
      <div className="p-6 bg-slate-950 border-t border-slate-800">
        <div className="flex items-center gap-3">
          {userAvatar ? (
            <img
              src={userAvatar}
              alt={userName}
              referrerPolicy="no-referrer"
              className="w-10 h-10 rounded-full object-cover border border-slate-700 bg-slate-800 shrink-0"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-white font-semibold text-xs shrink-0">
              {userName ? userName.slice(0, 2).toUpperCase() : "G"}
            </div>
          )}
          <div className="truncate flex-1">
            <p className="text-sm font-semibold text-white truncate">{userName || "Guest Account"}</p>
            <p className="text-[10px] text-slate-500 uppercase tracking-wider flex items-center gap-1.5 mt-0.5">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
              {userRole}
            </p>
          </div>
        </div>
        <button
          onClick={onLogout}
          className="w-full mt-4 flex items-center justify-center gap-2 px-3 py-2 border border-slate-800 rounded text-[10px] font-bold text-rose-400 hover:text-white hover:bg-rose-950/20 transition-colors"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Exit Account</span>
        </button>
      </div>
    </div>
  );
}
