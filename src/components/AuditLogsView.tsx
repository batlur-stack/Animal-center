import { useState } from "react";
import { AuditLog } from "../types";
import { ListCollapse, Search, ShieldCheck } from "lucide-react";

interface AuditProps {
  logs: AuditLog[];
}

export default function AuditLogsView({ logs }: AuditProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredLogs = logs.filter((log) => {
    return (
      log.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.ipAddress.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.id.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  return (
    <div id="audit-logs-view" className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="border-b border-slate-200 pb-4">
        <h2 className="text-xl font-bold tracking-tight text-slate-900 uppercase">System Audit Ledgers</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Inspect security checkpoints, record user logins, track administrative approval transitions, and log IP identifiers.
        </p>
      </div>

      {/* Control Bar */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <input
          type="text"
          placeholder="Filter audit logs by email, action description, or IP address..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all shadow-sm"
        />
      </div>

      {/* Logs Directory Table */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-bold text-xs text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
            <ListCollapse className="h-4 w-4 text-blue-600" />
            Audit Checkpoints Trail
          </h3>
          <span className="px-2 py-0.5 bg-slate-100 border border-slate-200 text-[10px] font-bold text-slate-500 rounded font-mono">
            {filteredLogs.length} logs matching
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-400 font-bold uppercase border-b border-slate-200 text-[10px] tracking-wider">
                <th className="px-5 py-3">Log ID</th>
                <th className="px-5 py-3">Timestamp Stamp</th>
                <th className="px-5 py-3">User Index</th>
                <th className="px-5 py-3">Action Description</th>
                <th className="px-5 py-3 text-right">IP Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/50 transition-colors font-mono">
                  <td className="px-5 py-3 text-slate-400 font-bold text-[10px]">{log.id}</td>
                  <td className="px-5 py-3 text-slate-500 text-[11px]">{new Date(log.timestamp).toLocaleString()}</td>
                  <td className="px-5 py-3 font-semibold text-slate-800 font-sans">{log.email}</td>
                  <td className="px-5 py-3">
                    <span className={`inline-block px-2.5 py-0.5 rounded text-[9px] font-bold tracking-wider uppercase border ${
                      log.action.includes("SUCCESS") || log.action.includes("APPROVED")
                        ? "bg-green-50 text-green-700 border-green-200"
                        : log.action.includes("FAILED") || log.action.includes("LOCKOUT") || log.action.includes("BLOCKED")
                        ? "bg-rose-50 text-rose-700 border-rose-200"
                        : "bg-blue-50 text-blue-700 border-blue-200"
                    }`}>
                      {log.action}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right text-slate-400 text-[11px]">{log.ipAddress}</td>
                </tr>
              ))}
              {filteredLogs.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center text-slate-400 font-medium font-sans text-xs">
                    No matching audit check logs found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
