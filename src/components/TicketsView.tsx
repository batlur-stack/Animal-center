import React, { useState } from "react";
import { TicketBooking } from "../types";
import { Calendar, User, Users, GraduationCap, XCircle, BadgeCheck, CheckCircle2, CreditCard } from "lucide-react";

interface TicketsProps {
  tickets: TicketBooking[];
  userEmail: string;
  userRole: string;
  onBookTickets: (booking: {
    visitorName: string;
    visitorEmail: string;
    visitDate: string;
    adults: number;
    students: number;
    children: number;
  }) => void;
  onCancelBooking: (id: string) => void;
  visitorName: string;
}

export default function TicketsView({
  tickets,
  userEmail,
  userRole,
  onBookTickets,
  onCancelBooking,
  visitorName
}: TicketsProps) {
  const [visitDate, setVisitDate] = useState("");
  const [adults, setAdults] = useState(1);
  const [students, setStudents] = useState(0);
  const [children, setChildren] = useState(0);
  const [customVisitorName, setCustomVisitorName] = useState(visitorName || "");

  const [bookingSuccess, setBookingSuccess] = useState(false);

  // Pricing constants (KSh)
  const ADULT_PRICE = 1500;
  const STUDENT_PRICE = 1000;
  const CHILD_PRICE = 800;

  const totalPrice = (adults * ADULT_PRICE) + (students * STUDENT_PRICE) + (children * CHILD_PRICE);

  // Filter bookings based on user permission (Admin sees all, visitor sees own)
  const isManagement = userRole === "ADMIN" || userRole === "EMPLOYEE";
  const displayedBookings = isManagement
    ? tickets
    : tickets.filter(t => t.visitorEmail === userEmail);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!visitDate) {
      alert("Please select a visit date!");
      return;
    }
    if (adults + students + children <= 0) {
      alert("You must book at least 1 ticket!");
      return;
    }

    onBookTickets({
      visitorName: isManagement ? customVisitorName || "Corporate Group" : visitorName || customVisitorName || "Zoo Guest",
      visitorEmail: isManagement ? "staff@wildlife.co" : userEmail,
      visitDate,
      adults,
      students,
      children
    });

    setBookingSuccess(true);
    setTimeout(() => setBookingSuccess(false), 4000);

    // reset fields
    setVisitDate("");
    setAdults(1);
    setStudents(0);
    setChildren(0);
  };

  return (
    <div id="tickets-view" className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="border-b border-slate-200 pb-4">
        <h2 className="text-xl font-bold tracking-tight text-slate-900 uppercase">Ticket Reservations</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Secure authorized gateway entry passes. Pricing is dynamically structured with concessions for students and children.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Form */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-5 lg:col-span-5 space-y-5">
          <h3 className="font-bold text-xs text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-2 flex items-center gap-1.5">
            <CreditCard className="h-4 w-4 text-blue-600" />
            Gateway Pass Configurator
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4 text-xs font-semibold">
            {/* If Admin booking, let them write arbitrary names */}
            {isManagement && (
              <div>
                <label className="text-[9px] font-bold text-slate-400 uppercase">Visitor Full Name</label>
                <input
                  type="text"
                  placeholder="e.g. Amos Kiprop, Safcom Group"
                  value={customVisitorName}
                  onChange={(e) => setCustomVisitorName(e.target.value)}
                  className="w-full border border-slate-200 px-3 py-2 rounded-lg text-xs bg-white mt-1 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
            )}

            <div>
              <label className="text-[9px] font-bold text-slate-400 uppercase flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                Select Visit Date *
              </label>
              <input
                type="date"
                required
                min={new Date().toISOString().split("T")[0]}
                value={visitDate}
                onChange={(e) => setVisitDate(e.target.value)}
                className="w-full border border-slate-200 px-3 py-2 rounded-lg text-xs bg-white mt-1 focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono text-slate-700"
              />
            </div>

            {/* Ticket categories */}
            <div className="space-y-3 pt-2">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Quantity and Categories</span>
              
              {/* Adults */}
              <div className="flex items-center justify-between bg-slate-50 border border-slate-100 p-3 rounded-lg">
                <div>
                  <div className="font-bold text-slate-800 flex items-center gap-1.5">
                    <User className="h-3.5 w-3.5 text-slate-500" />
                    Adults Pass
                  </div>
                  <span className="text-[9px] text-slate-400">Age 18+ • KSh {ADULT_PRICE.toLocaleString()}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setAdults(Math.max(0, adults - 1))}
                    className="w-7 h-7 bg-white border border-slate-200 text-slate-600 rounded font-bold text-xs flex items-center justify-center hover:bg-slate-50"
                  >
                    -
                  </button>
                  <span className="w-6 text-center font-bold font-mono text-xs text-slate-700">{adults}</span>
                  <button
                    type="button"
                    onClick={() => setAdults(adults + 1)}
                    className="w-7 h-7 bg-white border border-slate-200 text-slate-600 rounded font-bold text-xs flex items-center justify-center hover:bg-slate-50"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Students */}
              <div className="flex items-center justify-between bg-slate-50 border border-slate-100 p-3 rounded-lg">
                <div>
                  <div className="font-bold text-slate-800 flex items-center gap-1.5">
                    <GraduationCap className="h-3.5 w-3.5 text-blue-600" />
                    Students Pass
                  </div>
                  <span className="text-[9px] text-slate-400">Valid ID Required • KSh {STUDENT_PRICE.toLocaleString()}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setStudents(Math.max(0, students - 1))}
                    className="w-7 h-7 bg-white border border-slate-200 text-slate-600 rounded font-bold text-xs flex items-center justify-center hover:bg-slate-50"
                  >
                    -
                  </button>
                  <span className="w-6 text-center font-bold font-mono text-xs text-slate-700">{students}</span>
                  <button
                    type="button"
                    onClick={() => setStudents(students + 1)}
                    className="w-7 h-7 bg-white border border-slate-200 text-slate-600 rounded font-bold text-xs flex items-center justify-center hover:bg-slate-50"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Children */}
              <div className="flex items-center justify-between bg-slate-50 border border-slate-100 p-3 rounded-lg">
                <div>
                  <div className="font-bold text-slate-800 flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 text-slate-500" />
                    Children Pass
                  </div>
                  <span className="text-[9px] text-slate-400">Age 3 - 12 • KSh {CHILD_PRICE.toLocaleString()}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setChildren(Math.max(0, children - 1))}
                    className="w-7 h-7 bg-white border border-slate-200 text-slate-600 rounded font-bold text-xs flex items-center justify-center hover:bg-slate-50"
                  >
                    -
                  </button>
                  <span className="w-6 text-center font-bold font-mono text-xs text-slate-700">{children}</span>
                  <button
                    type="button"
                    onClick={() => setChildren(children + 1)}
                    className="w-7 h-7 bg-white border border-slate-200 text-slate-600 rounded font-bold text-xs flex items-center justify-center hover:bg-slate-50"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider shadow-sm transition-colors mt-2"
            >
              Confirm and Generate Pass
            </button>
          </form>
        </div>

        {/* Right Column: Dynamic Ticket Board / Receipt Summary */}
        <div className="lg:col-span-7 space-y-5">
          {/* Virtual Ticket representation */}
          <div className="bg-slate-900 text-white rounded-2xl overflow-hidden shadow-lg border border-slate-800 relative">
            <div className="p-6 pb-4 border-b-2 border-dashed border-slate-800">
              <span className="px-2.5 py-0.5 bg-blue-600 text-[8px] font-bold uppercase rounded tracking-widest text-white">
                Sanctuary Entry Pass
              </span>
              <h4 className="text-base font-bold mt-2.5 tracking-wider uppercase text-slate-100">Wildlife Central Zoo</h4>
              <p className="text-[10px] text-slate-400 mt-0.5">Official Gate Ticket Voucher</p>
            </div>

            <div className="p-6 grid grid-cols-2 gap-4 text-xs font-medium">
              <div>
                <span className="text-slate-500 uppercase text-[9px] font-bold block">Booking Holder</span>
                <span className="font-bold text-sm block mt-1 text-slate-200">
                  {isManagement ? customVisitorName || "Corporate Client" : visitorName || "Guest User"}
                </span>
              </div>
              <div>
                <span className="text-slate-500 uppercase text-[9px] font-bold block">Scheduled Visit</span>
                <span className="font-mono text-sm font-bold block mt-1 text-blue-400">
                  {visitDate || "Select visit date"}
                </span>
              </div>

              <div>
                <span className="text-slate-500 uppercase text-[9px] font-bold block">Quota Breakdown</span>
                <span className="block mt-1 font-bold text-slate-300">
                  {adults > 0 && `${adults} Adults `}
                  {students > 0 && `${students} Students `}
                  {children > 0 && `${children} Kids`}
                  {adults + students + children === 0 && "0 passes"}
                </span>
              </div>

              <div>
                <span className="text-slate-500 uppercase text-[9px] font-bold block">Booking Status</span>
                <span className="font-bold block mt-1 text-blue-400 flex items-center gap-1 uppercase text-[10px]">
                  <BadgeCheck className="h-4 w-4 text-blue-400" />
                  PRE-PAID
                </span>
              </div>
            </div>

            <div className="bg-slate-950 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <span className="text-slate-400 block text-[9px] uppercase font-bold">Amount Charged</span>
                <span className="text-xl font-bold text-slate-100">KSh {totalPrice.toLocaleString()}</span>
              </div>

              {/* Barcode representation */}
              <div className="bg-white p-2.5 rounded flex flex-col items-center">
                <div className="h-8 w-36 bg-[repeating-linear-gradient(90deg,#111827,#111827_2px,transparent_2px,transparent_6px)]" />
                <span className="text-[8px] font-mono text-gray-500 font-bold tracking-widest mt-1 uppercase">
                  *WLC-{visitDate ? visitDate.replace(/-/g, "") : "ENTRY"}*
                </span>
              </div>
            </div>

            {/* Simulated punch holes on sides of dashed border */}
            <div className="absolute top-[88px] -left-3 w-6 h-6 bg-slate-50 rounded-full" />
            <div className="absolute top-[88px] -right-3 w-6 h-6 bg-slate-50 rounded-full" />
          </div>

          {bookingSuccess && (
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex items-center gap-3 text-xs text-blue-800 font-semibold animate-in slide-in-from-top-4 duration-300">
              <CheckCircle2 className="h-5 w-5 text-blue-500 shrink-0" />
              <div>
                <p className="text-blue-900 font-bold uppercase tracking-wider text-[9px]">Reservation Committed Successfully</p>
                <p className="text-blue-700 font-normal mt-0.5">Voucher generated with digital barcode. Access synchronized.</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Booking list */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-bold text-xs text-slate-800 uppercase tracking-wider">
            {isManagement ? "Central Ticket Logbook" : "My Ticket Reservations"}
          </h3>
          <span className="px-2.5 py-0.5 bg-slate-100 border border-slate-200 text-[10px] font-bold text-slate-500 rounded uppercase tracking-wider">
            {displayedBookings.length} bookings
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 font-semibold uppercase border-b border-slate-200">
                <th className="px-5 py-3 text-[10px]">Ticket ID</th>
                <th className="px-5 py-3 text-[10px]">Visitor Name</th>
                {isManagement && <th className="px-5 py-3 text-[10px]">Visitor Email</th>}
                <th className="px-5 py-3 text-[10px]">Scheduled Date</th>
                <th className="px-5 py-3 text-[10px] text-center">Adults</th>
                <th className="px-5 py-3 text-[10px] text-center">Students</th>
                <th className="px-5 py-3 text-[10px] text-center">Children</th>
                <th className="px-5 py-3 text-[10px] text-right">Total Cost</th>
                <th className="px-5 py-3 text-[10px] text-center">Status</th>
                <th className="px-5 py-3 text-[10px] text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {displayedBookings.map((ticket) => (
                <tr key={ticket.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-5 py-3.5 font-mono text-slate-400 font-bold">{ticket.id}</td>
                  <td className="px-5 py-3.5 font-bold text-slate-900">{ticket.visitorName}</td>
                  {isManagement && <td className="px-5 py-3.5 text-slate-500 font-semibold">{ticket.visitorEmail}</td>}
                  <td className="px-5 py-3.5 font-mono text-slate-500">{ticket.visitDate}</td>
                  <td className="px-5 py-3.5 text-center font-mono">{ticket.adults}</td>
                  <td className="px-5 py-3.5 text-center font-mono">{ticket.students}</td>
                  <td className="px-5 py-3.5 text-center font-mono">{ticket.children}</td>
                  <td className="px-5 py-3.5 text-right text-slate-900 font-bold">KSh {ticket.totalPrice.toLocaleString()}</td>
                  <td className="px-5 py-3.5 text-center">
                    <span className={`inline-block px-2.5 py-0.5 rounded text-[9px] font-bold tracking-wider uppercase border ${
                      ticket.status === "PAID"
                        ? "bg-green-50 text-green-700 border-green-200"
                        : "bg-red-50 text-red-700 border-red-200"
                    }`}>
                      {ticket.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-center">
                    {ticket.status === "PAID" ? (
                      <button
                        onClick={() => {
                          if (confirm("Are you sure you want to cancel this ticket reservation?")) {
                            onCancelBooking(ticket.id);
                          }
                        }}
                        className="text-red-600 hover:text-red-700 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 mx-auto hover:underline"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Cancel
                      </button>
                    ) : (
                      <span className="text-slate-400 text-xs font-semibold">No Actions</span>
                    )}
                  </td>
                </tr>
              ))}
              {displayedBookings.length === 0 && (
                <tr>
                  <td colSpan={isManagement ? 10 : 9} className="px-5 py-12 text-center text-slate-400">
                    No active reservations recorded.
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
