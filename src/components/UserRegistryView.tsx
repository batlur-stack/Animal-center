import { User, UserRole, UserStatus } from "../types";
import { Users, CheckCircle, Ban, ShieldCheck, UserCheck2, ShieldAlert } from "lucide-react";

interface UserRegistryProps {
  users: User[];
  onUpdateUserStatus: (id: string, status: UserStatus) => void;
}

export default function UserRegistryView({ users, onUpdateUserStatus }: UserRegistryProps) {
  return (
    <div id="user-registry-view" className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="border-b border-slate-200 pb-4">
        <h2 className="text-xl font-bold tracking-tight text-slate-900 uppercase">User Registry</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Review visitor registrants, authorize zookeeper accounts, approve new sponsors, and manage deactivations/locks.
        </p>
      </div>

      {/* Users directory list */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-bold text-xs text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
            <Users className="h-4 w-4 text-blue-600" />
            Registered Accounts
          </h3>
          <span className="px-2 py-0.5 bg-slate-100 border border-slate-200 text-[10px] font-bold text-slate-500 rounded font-mono">
            {users.length} total
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse font-semibold">
            <thead>
              <tr className="bg-slate-50 text-slate-400 font-bold uppercase border-b border-slate-200 text-[10px] tracking-wider">
                <th className="px-5 py-3">Account ID</th>
                <th className="px-5 py-3">Full Name</th>
                <th className="px-5 py-3">Email Address</th>
                <th className="px-5 py-3 text-center">System Role</th>
                <th className="px-5 py-3 text-center">Verification Status</th>
                <th className="px-5 py-3 text-right">Administrative Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700 font-medium">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-5 py-3.5 font-mono text-slate-400 font-bold">{user.id}</td>
                  <td className="px-5 py-3.5 font-bold text-slate-900">{user.fullName}</td>
                  <td className="px-5 py-3.5 font-semibold text-slate-500">{user.email}</td>
                  <td className="px-5 py-3.5 text-center">
                    <span className={`inline-block px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider border ${
                      user.role === "ADMIN" ? "bg-purple-50 text-purple-700 border-purple-200" :
                      user.role === "EMPLOYEE" ? "bg-blue-50 text-blue-700 border-blue-200" :
                      user.role === "SPONSOR" ? "bg-amber-50 text-amber-700 border-amber-200" :
                      "bg-slate-50 text-slate-700 border-slate-200"
                    }`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-center">
                    <span className={`inline-block px-2.5 py-0.5 rounded text-[9px] font-bold tracking-wider uppercase border ${
                      user.status === "ACTIVE" ? "bg-green-50 text-green-700 border-green-200" :
                      user.status === "PENDING" ? "bg-amber-50 text-amber-600 border-amber-200 animate-pulse" :
                      "bg-rose-50 text-rose-700 border-rose-200"
                    }`}>
                      {user.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      {/* Approve pending account */}
                      {user.status === "PENDING" && (
                        <button
                          onClick={() => onUpdateUserStatus(user.id, "ACTIVE" as any)}
                          className="flex items-center gap-1 px-2.5 py-1.5 bg-green-50 border border-green-200 hover:bg-green-600 hover:text-white text-green-700 text-[9px] font-bold uppercase tracking-wider rounded transition-all cursor-pointer shadow-2xs"
                        >
                          <UserCheck2 className="h-3.5 w-3.5" />
                          Approve
                        </button>
                      )}

                      {/* Deactivate active account */}
                      {user.status === "ACTIVE" && user.role !== "ADMIN" && (
                        <button
                          onClick={() => onUpdateUserStatus(user.id, "DEACTIVATED" as any)}
                          className="flex items-center gap-1 px-2.5 py-1.5 bg-rose-50 border border-rose-200 hover:bg-rose-600 hover:text-white text-rose-700 text-[9px] font-bold uppercase tracking-wider rounded transition-all cursor-pointer shadow-2xs"
                        >
                          <Ban className="h-3.5 w-3.5" />
                          Deactivate
                        </button>
                      )}

                      {/* Re-activate locked/deactivated account */}
                      {user.status === "DEACTIVATED" && (
                        <button
                          onClick={() => onUpdateUserStatus(user.id, "ACTIVE" as any)}
                          className="flex items-center gap-1 px-2.5 py-1.5 bg-green-50 border border-green-200 hover:bg-green-600 hover:text-white text-green-700 text-[9px] font-bold uppercase tracking-wider rounded transition-all cursor-pointer shadow-2xs"
                        >
                          <ShieldCheck className="h-3.5 w-3.5" />
                          Activate
                        </button>
                      )}

                      {user.role === "ADMIN" && (
                        <span className="text-slate-400 text-xs italic font-medium flex items-center gap-1 pr-2">
                          <ShieldAlert className="h-3.5 w-3.5 text-purple-400" />
                          Protected Root
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
