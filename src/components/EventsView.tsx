import React, { useState } from "react";
import { ZooEvent, Feedback } from "../types";
import { Calendar, Clock, MapPin, Plus, Star, MessageSquare, Megaphone, CheckCircle2 } from "lucide-react";

interface EventsProps {
  events: ZooEvent[];
  feedback: Feedback[];
  userRole: string;
  userName: string;
  onAddEvent: (event: Partial<ZooEvent>) => void;
  onAddFeedback: (feedback: Partial<Feedback>) => void;
}

export default function EventsView({
  events,
  feedback,
  userRole,
  userName,
  onAddEvent,
  onAddFeedback
}: EventsProps) {
  const [showAddEventModal, setShowAddEventModal] = useState(false);
  const [submitFeedbackSuccess, setSubmitFeedbackSuccess] = useState(false);

  // Event form
  const [newEvent, setNewEvent] = useState({
    title: "",
    description: "",
    date: "",
    time: "",
    location: "",
    image: "https://images.unsplash.com/photo-1544027993-37dbfe43562a?w=600&auto=format&fit=crop&q=80"
  });

  // Feedback form
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [customName, setCustomName] = useState(userName || "");

  const isManagement = userRole === "ADMIN" || userRole === "EMPLOYEE";

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEvent.title || !newEvent.description || !newEvent.date || !newEvent.time || !newEvent.location) {
      alert("All fields are required!");
      return;
    }
    onAddEvent(newEvent);
    setShowAddEventModal(false);
    setNewEvent({
      title: "",
      description: "",
      date: "",
      time: "",
      location: "",
      image: "https://images.unsplash.com/photo-1544027993-37dbfe43562a?w=600&auto=format&fit=crop&q=80"
    });
  };

  const handleSendFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment) {
      alert("Comment cannot be blank!");
      return;
    }
    onAddFeedback({
      visitorName: customName || "Anonymous Visitor",
      rating,
      comment
    });

    setSubmitFeedbackSuccess(true);
    setTimeout(() => setSubmitFeedbackSuccess(false), 4000);

    setComment("");
    setRating(5);
  };

  return (
    <div id="events-view" className="space-y-8 max-w-7xl mx-auto">
      {/* SECTION 1: EVENTS */}
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 uppercase">Events &amp; News Bulletin</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Check out upcoming conservancy tours, eco-seminars, and community days hosted in our main conference venues.
            </p>
          </div>
          {isManagement && (
            <button
              onClick={() => setShowAddEventModal(true)}
              className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors shadow-sm self-start cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Schedule Event
            </button>
          )}
        </div>

        {/* Events Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((evt) => (
            <div key={evt.id} className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs hover:shadow-sm transition-shadow flex flex-col justify-between">
              <div>
                <div className="relative h-44 bg-slate-100">
                  <img
                    src={evt.image || "https://images.unsplash.com/photo-1544027993-37dbfe43562a?w=600&auto=format&fit=crop&q=80"}
                    alt={evt.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 left-3 bg-blue-600 text-white text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded">
                    Enviro Bulletin
                  </div>
                </div>
                <div className="p-5 space-y-3">
                  <h4 className="text-sm font-bold text-slate-900 leading-snug line-clamp-1">{evt.title}</h4>
                  <p className="text-xs text-slate-500 font-medium line-clamp-3 leading-relaxed">{evt.description}</p>
                </div>
              </div>

              <div className="p-5 pt-0">
                <div className="grid grid-cols-2 gap-2 text-[9px] font-bold text-slate-500 border-t border-slate-100 pt-4 uppercase font-mono">
                  <div className="flex items-center gap-1.5 truncate">
                    <Calendar className="h-3.5 w-3.5 text-blue-600" />
                    <span>{evt.date}</span>
                  </div>
                  <div className="flex items-center gap-1.5 truncate justify-end">
                    <Clock className="h-3.5 w-3.5 text-blue-600" />
                    <span>{evt.time}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-[9px] font-bold text-slate-700 mt-2 truncate bg-slate-50 p-2 rounded">
                  <MapPin className="h-3.5 w-3.5 text-rose-500 shrink-0" />
                  <span className="truncate">{evt.location}</span>
                </div>
              </div>
            </div>
          ))}
          {events.length === 0 && (
            <div className="col-span-full text-center py-12 text-slate-400 text-xs font-medium">
              No bulletins scheduled yet.
            </div>
          )}
        </div>
      </div>

      {/* SECTION 2: FEEDBACK & REVIEWS */}
      <div className="space-y-5 pt-4 border-t border-slate-200">
        <div>
          <h3 className="text-base font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-blue-600" />
            Visitor Feedback &amp; Reviews
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Read experience logs and recommendations from local/international tourists or submit your own.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Form left */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 lg:col-span-5 space-y-4">
            <h4 className="font-bold text-xs text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-2 flex items-center gap-1">
              <Megaphone className="h-4 w-4 text-blue-600" />
              Leave a Review
            </h4>

            <form onSubmit={handleSendFeedback} className="space-y-4 text-xs font-semibold">
              <div>
                <label className="text-[9px] font-bold text-slate-400 uppercase">Your Name</label>
                <input
                  type="text"
                  placeholder="e.g. Neil Kibet"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  className="w-full border border-slate-200 px-3 py-2 rounded-lg text-xs bg-white mt-1 focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-700"
                />
              </div>

              <div>
                <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Star Rating (1 - 5)</label>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className={`p-1 transition-all cursor-pointer ${star <= rating ? "text-amber-400 scale-110" : "text-slate-200 hover:text-slate-400"}`}
                    >
                      <Star className="h-6 w-6 fill-current" />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-[9px] font-bold text-slate-400 uppercase">Comments *</label>
                <textarea
                  required
                  placeholder="Tell us about animal conditions, tour guides, ticketing system..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="w-full border border-slate-200 px-3 py-2 rounded-lg text-xs bg-white mt-1 focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-700 h-24 resize-none leading-relaxed"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider shadow-sm transition-colors mt-2 cursor-pointer"
              >
                Submit Feedback Review
              </button>
            </form>

            {submitFeedbackSuccess && (
              <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex items-center gap-3 text-xs text-blue-800 font-semibold animate-in slide-in-from-top-4 duration-300">
                <CheckCircle2 className="h-5 w-5 text-blue-500 shrink-0" />
                <div>
                  <p className="text-blue-900 font-bold uppercase tracking-wider text-[9px]">Review Submitted</p>
                  <p className="text-blue-700 font-normal mt-0.5">Your comments are saved and synced with administrative audit ledgers.</p>
                </div>
              </div>
            )}
          </div>

          {/* Feedback Board Right */}
          <div className="bg-white border border-slate-200 rounded-xl shadow-xs lg:col-span-7 divide-y divide-slate-100 max-h-[460px] overflow-y-auto">
            {feedback.map((item) => (
              <div key={item.id} className="p-5 space-y-2 hover:bg-slate-50/50 transition-colors">
                <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                  <span className="font-bold text-slate-400">{item.id}</span>
                  <span>{item.submittedAt}</span>
                </div>
                <div className="flex items-center gap-1 font-bold text-slate-800 text-xs">
                  <span>{item.visitorName}</span>
                  <span className="text-slate-300">•</span>
                  <div className="flex items-center text-amber-400">
                    {Array.from({ length: item.rating }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </div>
                </div>
                <p className="text-xs text-slate-600 font-medium leading-relaxed font-sans">{item.comment}</p>
              </div>
            ))}
            {feedback.length === 0 && (
              <div className="text-center py-12 text-slate-400 text-xs font-medium">
                No visitor feedback reviews submitted yet.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Schedule Event Modal */}
      {showAddEventModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 w-full max-w-md shadow-xl animate-in fade-in zoom-in-95 duration-200">
            <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3 uppercase tracking-wider flex items-center gap-2">
              <Megaphone className="h-5 w-5 text-blue-600" />
              Schedule Zoo Bulletin
            </h3>
            <form onSubmit={handleCreateEvent} className="space-y-4 mt-4 text-xs font-semibold">
              <div>
                <label className="text-[9px] font-bold text-slate-400 uppercase">Bulletin Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. World Giraffe Day Preservation Festival"
                  value={newEvent.title}
                  onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                  className="w-full border border-slate-200 px-3 py-2 rounded-lg text-xs bg-white mt-1 focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-700"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[9px] font-bold text-slate-400 uppercase">Scheduled Date *</label>
                  <input
                    type="date"
                    required
                    min={new Date().toISOString().split("T")[0]}
                    value={newEvent.date}
                    onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })}
                    className="w-full border border-slate-200 px-3 py-2 rounded-lg text-xs bg-white mt-1 focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-700 font-mono"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-bold text-slate-400 uppercase">Scheduled Time *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 10:00 AM"
                    value={newEvent.time}
                    onChange={(e) => setNewEvent({ ...newEvent, time: e.target.value })}
                    className="w-full border border-slate-200 px-3 py-2 rounded-lg text-xs bg-white mt-1 focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-700"
                />
                </div>
              </div>

              <div>
                <label className="text-[9px] font-bold text-slate-400 uppercase">Bulletin Venue / Location *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Enclosure Entrance, Seminar Hall"
                  value={newEvent.location}
                  onChange={(e) => setNewEvent({ ...newEvent, location: e.target.value })}
                  className="w-full border border-slate-200 px-3 py-2 rounded-lg text-xs bg-white mt-1 focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-700"
                />
              </div>

              <div>
                <label className="text-[9px] font-bold text-slate-400 uppercase">Detailed Description *</label>
                <textarea
                  required
                  placeholder="Describe bulletin details, speaker details, tickets information..."
                  value={newEvent.description}
                  onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
                  className="w-full border border-slate-200 px-3 py-2 rounded-lg text-xs bg-white mt-1 focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-700 h-24 resize-none leading-relaxed"
                />
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4 mt-6">
                <button
                  type="button"
                  onClick={() => setShowAddEventModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg font-bold text-xs uppercase tracking-wider cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold shadow-sm text-xs uppercase tracking-wider cursor-pointer"
                >
                  Schedule Event
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
