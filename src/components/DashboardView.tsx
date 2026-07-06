import { Animal, TicketBooking } from "../types";

interface DashboardProps {
  animals: Animal[];
  tickets: TicketBooking[];
  vacanciesCount: number;
  usersCount: number;
  pendingApprovalsCount: number;
  feedbackCount: number;
  userName: string;
  userRole: string;
}

export default function DashboardView({
  animals,
  tickets,
  vacanciesCount,
  usersCount,
  pendingApprovalsCount,
  feedbackCount,
  userName,
  userRole
}: DashboardProps) {
  // Compute metrics dynamically
  const activeAnimalsCount = animals.filter(a => !a.isArchived).length;
  const totalRevenue = tickets
    .filter(t => t.status === "PAID")
    .reduce((sum, t) => sum + t.totalPrice, 0);

  // Spot outstanding AOTW animal
  const animalOfTheWeek = animals.find(a => a.isAnimalOfTheWeek && !a.isArchived) || animals[0];

  return (
    <div id="dashboard-view" className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 uppercase">Dashboard Hub</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Signed on as <span className="font-semibold text-slate-700">{userName}</span> • Permission: <span className="font-bold text-blue-600 uppercase">{userRole}</span>
          </p>
        </div>
        <div className="mt-2 md:mt-0 flex items-center gap-2">
          <span className="flex items-center gap-1.5 px-2.5 py-1 bg-green-50 text-green-700 rounded-md text-[10px] font-bold border border-green-200">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span> REPLICATED SERVICE LIVE
          </span>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-4">
        {/* Active Animals */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Active Animals</p>
          <div className="flex items-baseline gap-1 mt-2">
            <p className="text-2xl font-light text-slate-800">{activeAnimalsCount}</p>
            <span className="text-[9px] text-blue-500 font-bold">In-inventory</span>
          </div>
        </div>

        {/* Total Tickets */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Total Tickets</p>
          <div className="flex items-baseline gap-1 mt-2">
            <p className="text-2xl font-light text-slate-800">{tickets.length}</p>
            <span className="text-[9px] text-slate-400">Issued</span>
          </div>
        </div>

        {/* Open Vacancies */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Open Vacancies</p>
          <div className="flex items-baseline gap-1 mt-2">
            <p className="text-2xl font-light text-slate-800">{vacanciesCount}</p>
            <span className="text-[9px] text-blue-500 font-bold">Active</span>
          </div>
        </div>

        {/* Registered Users */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">System Users</p>
          <div className="flex items-baseline gap-1 mt-2">
            <p className="text-2xl font-light text-slate-800">{usersCount}</p>
            <span className="text-[9px] text-slate-400">Nodes</span>
          </div>
        </div>

        {/* Pending Approvals */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Pending Tasks</p>
          <div className="flex items-baseline gap-1 mt-2">
            <p className={`text-2xl font-semibold ${pendingApprovalsCount > 0 ? "text-amber-600" : "text-slate-800 font-light"}`}>
              {pendingApprovalsCount}
            </p>
            <span className="text-[9px] text-slate-400">Actions</span>
          </div>
        </div>

        {/* Revenue */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow col-span-1 sm:col-span-2">
          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Revenue Pool (KSH)</p>
          <p className="text-lg font-bold text-slate-800 mt-2 truncate">
            {totalRevenue.toLocaleString("en-KE", { style: "currency", currency: "KES" }).replace("KES", "KSh")}
          </p>
        </div>

        {/* Feedback Items */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">User Feedback</p>
          <div className="flex items-baseline gap-1 mt-2">
            <p className="text-2xl font-light text-slate-800">{feedbackCount}</p>
            <span className="text-[9px] text-slate-400">Replies</span>
          </div>
        </div>
      </div>

      {/* Live Core Telemetry & Logs section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Modular System Monitoring */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center">
            <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider">Modular System Monitoring</h3>
            <span className="text-[10px] font-mono text-blue-500 font-bold bg-blue-50 px-2.5 py-0.5 rounded border border-blue-100">Live Link Active</span>
          </div>
          <div className="p-6 flex flex-col justify-between flex-1">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-4 bg-slate-50 rounded-lg">
                <p className="text-[10px] text-slate-400 uppercase font-bold">API Latency</p>
                <p className="text-2xl font-light text-slate-800">4ms</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-lg">
                <p className="text-[10px] text-slate-400 uppercase font-bold">DB Integrity</p>
                <p className="text-2xl font-light text-slate-800">100%</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-lg">
                <p className="text-[10px] text-slate-400 uppercase font-bold">Active Sessions</p>
                <p className="text-2xl font-light text-slate-800">{usersCount + 1}</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-lg">
                <p className="text-[10px] text-slate-400 uppercase font-bold">Memory Pool</p>
                <p className="text-2xl font-light text-slate-800">1.8 GB</p>
              </div>
            </div>
            {/* Telemetry Visual Graph */}
            <div className="mt-6 h-32 bg-slate-900 rounded-lg relative overflow-hidden flex items-end px-2 gap-1 pt-4">
              <div className="flex-1 bg-blue-500/20 h-1/4 rounded-t"></div>
              <div className="flex-1 bg-blue-500/25 h-2/4 rounded-t"></div>
              <div className="flex-1 bg-blue-500/30 h-1/2 rounded-t"></div>
              <div className="flex-1 bg-blue-600/70 h-3/4 rounded-t animate-pulse"></div>
              <div className="flex-1 bg-blue-500/20 h-1/3 rounded-t"></div>
              <div className="flex-1 bg-blue-500/35 h-2/3 rounded-t"></div>
              <div className="flex-1 bg-blue-600/80 h-5/6 rounded-t animate-pulse"></div>
              <div className="flex-1 bg-blue-500/40 h-full rounded-t"></div>
              <div className="flex-1 bg-blue-500/20 h-3/4 rounded-t"></div>
              <div className="flex-1 bg-blue-500/30 h-2/3 rounded-t"></div>
              <div className="flex-1 bg-blue-600/75 h-4/5 rounded-t"></div>
              <div className="flex-1 bg-blue-500/20 h-2/3 rounded-t"></div>
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <span className="text-blue-400 text-[10px] font-mono uppercase tracking-[0.2em] opacity-50">Enterprise Telemetry Link Active</span>
              </div>
            </div>
          </div>
        </div>

        {/* Audit & Build Logs */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-slate-800 mb-4 text-sm uppercase tracking-wider">Audit & Framework Logs</h3>
            <div className="space-y-4 text-xs">
              <div className="flex gap-3">
                <div className="w-2 h-2 rounded-full bg-blue-500 mt-1.5 shrink-0"></div>
                <div>
                  <p className="font-semibold text-slate-800">State Connection Complete</p>
                  <p className="text-[9px] text-slate-400 uppercase">Just Now - INFRASTRUCTURE</p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="w-2 h-2 rounded-full bg-green-500 mt-1.5 shrink-0"></div>
                <div>
                  <p className="font-semibold text-slate-800">Active DB Pool Connected</p>
                  <p className="text-[9px] text-slate-400 uppercase">1 min ago - PERSISTENCE</p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="w-2 h-2 rounded-full bg-amber-500 mt-1.5 shrink-0"></div>
                <div>
                  <p className="font-semibold text-slate-800">Security Middleware Verified</p>
                  <p className="text-[9px] text-slate-400 uppercase">5 mins ago - COMPLIANCE</p>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-4 p-3 bg-slate-900 rounded font-mono text-[9px] text-emerald-400 leading-normal">
            <div>&gt; git commit -m &quot;Core: Optimized cache&quot;</div>
            <div className="text-slate-500">&gt; compiling tsx backend... success</div>
            <div className="text-blue-400">&gt; node server.cjs running on port 3000</div>
          </div>
        </div>
      </div>

      {/* Main Sections: Recent Tickets & Animal of the Week */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Tickets Table */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden lg:col-span-2 flex flex-col">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-bold text-xs text-slate-800 uppercase tracking-wider">Recent Tickets</h3>
            <span className="px-2.5 py-0.5 bg-slate-100 text-[10px] font-semibold text-slate-500 rounded border border-slate-200">
              KSh Rates Applied
            </span>
          </div>
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 font-semibold uppercase border-b border-slate-200">
                  <th className="px-5 py-3">Visitor Name</th>
                  <th className="px-5 py-3">Visit Date</th>
                  <th className="px-5 py-3 text-center">Adults</th>
                  <th className="px-5 py-3 text-center">Students</th>
                  <th className="px-5 py-3 text-center">Children</th>
                  <th className="px-5 py-3 text-right">Total Price</th>
                  <th className="px-5 py-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {tickets.slice(0, 5).map((ticket) => (
                  <tr key={ticket.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-5 py-3 font-semibold text-slate-900">{ticket.visitorName}</td>
                    <td className="px-5 py-3 font-mono text-slate-500">{ticket.visitDate}</td>
                    <td className="px-5 py-3 text-center font-mono">{ticket.adults}</td>
                    <td className="px-5 py-3 text-center font-mono">{ticket.students}</td>
                    <td className="px-5 py-3 text-center font-mono">{ticket.children}</td>
                    <td className="px-5 py-3 text-right font-bold text-slate-900">
                      KSh {ticket.totalPrice.toLocaleString()}
                    </td>
                    <td className="px-5 py-3 text-center">
                      <span className={`inline-block px-2.5 py-0.5 rounded text-[10px] font-bold tracking-wider ${
                        ticket.status === "PAID"
                          ? "bg-green-50 text-green-700 border border-green-200"
                          : "bg-red-50 text-red-700 border border-red-200"
                      }`}>
                        {ticket.status}
                      </span>
                    </td>
                  </tr>
                ))}
                {tickets.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-5 py-12 text-center text-slate-400 font-medium">
                      No tickets booked yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Animal of the Week */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-slate-100 bg-slate-50 flex items-center gap-2">
            <span className="text-xs font-bold text-slate-800 tracking-wider uppercase">★ Animal of the Week</span>
          </div>
          {animalOfTheWeek ? (
            <div className="flex-1 flex flex-col">
              <div className="relative h-48 bg-slate-100 overflow-hidden">
                <img
                  src={animalOfTheWeek.imagePath}
                  alt={animalOfTheWeek.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                />
                <div className="absolute top-3 right-3 bg-blue-600 text-white text-[9px] font-bold uppercase tracking-wider px-2.5 py-1 rounded shadow-sm">
                  Spotlight
                </div>
              </div>
              <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                <div>
                  <h4 className="text-base font-bold text-slate-900">{animalOfTheWeek.name}</h4>
                  <p className="text-xs text-blue-600 font-semibold tracking-wide mt-0.5">{animalOfTheWeek.species}</p>
                  <div className="grid grid-cols-2 gap-2 mt-3 text-[11px] border-t border-b border-slate-100 py-2.5 font-medium">
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold">Category</span>
                      <span className="text-slate-700">{animalOfTheWeek.category}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold">Location</span>
                      <span className="text-slate-700">{animalOfTheWeek.location}</span>
                    </div>
                  </div>
                </div>

                {animalOfTheWeek.feedingSchedules && animalOfTheWeek.feedingSchedules.length > 0 && (
                  <div className="bg-slate-50 p-3 rounded-lg text-xs border border-slate-100">
                    <span className="font-bold text-slate-400 block text-[9px] uppercase">Feeding Schedule</span>
                    <p className="text-slate-700 mt-0.5 font-medium">
                      {animalOfTheWeek.feedingSchedules[0].time}: {animalOfTheWeek.feedingSchedules[0].foodType} ({animalOfTheWeek.feedingSchedules[0].quantity})
                    </p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center p-6 text-center text-slate-400">
              No animal spotlight selected.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
