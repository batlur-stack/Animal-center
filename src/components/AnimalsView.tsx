import React, { useState } from "react";
import { Animal, AnimalCategory, HealthRecord, FeedingSchedule } from "../types";
import { Plus, Search, Archive, AlertCircle, Sparkles, PlusCircle, Activity, Coffee, Heart, Eye } from "lucide-react";

interface AnimalsProps {
  animals: Animal[];
  userRole: string;
  onAddAnimal: (animal: Partial<Animal>) => void;
  onUpdateAnimal: (id: string, updates: Partial<Animal>) => void;
  onAddHealthRecord: (id: string, record: Partial<HealthRecord>) => void;
  onAddFeedingSchedule: (id: string, schedule: FeedingSchedule) => void;
}

export default function AnimalsView({
  animals,
  userRole,
  onAddAnimal,
  onUpdateAnimal,
  onAddHealthRecord,
  onAddFeedingSchedule
}: AnimalsProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedAnimal, setSelectedAnimal] = useState<Animal | null>(animals[0] || null);

  // Forms states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showHealthForm, setShowHealthForm] = useState(false);
  const [showFeedingForm, setShowFeedingForm] = useState(false);

  // Add Animal form state
  const [newAnimal, setNewAnimal] = useState({
    name: "",
    species: "",
    category: AnimalCategory.MAMMALS,
    location: "",
    imagePath: "https://images.unsplash.com/photo-1534447677768-be436bb09401?w=600&auto=format&fit=crop&q=80"
  });

  // Health Record state
  const [newHealth, setNewHealth] = useState({
    recordNote: "",
    veterinarian: ""
  });

  // Feeding Schedule state
  const [newFeeding, setNewFeeding] = useState({
    time: "",
    foodType: "",
    quantity: ""
  });

  const isStaff = userRole === "ADMIN" || userRole === "EMPLOYEE";

  // Filter animals based on search query, category, and archive status
  const filteredAnimals = animals.filter(a => {
    const matchesSearch =
      a.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.species.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.location.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = selectedCategory === "All" || a.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  const handleAddAnimal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAnimal.name || !newAnimal.species || !newAnimal.location) {
      alert("Please fill in all required fields!");
      return;
    }
    onAddAnimal(newAnimal);
    setShowAddModal(false);
    setNewAnimal({
      name: "",
      species: "",
      category: AnimalCategory.MAMMALS,
      location: "",
      imagePath: "https://images.unsplash.com/photo-1534447677768-be436bb09401?w=600&auto=format&fit=crop&q=80"
    });
  };

  const handleAddHealth = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAnimal || !newHealth.recordNote || !newHealth.veterinarian) {
      alert("All fields are required!");
      return;
    }
    onAddHealthRecord(selectedAnimal.id, newHealth);
    setShowHealthForm(false);
    setNewHealth({ recordNote: "", veterinarian: "" });
    // Update active details view
    const updated = animals.find(a => a.id === selectedAnimal.id);
    if (updated) setSelectedAnimal(updated);
  };

  const handleAddFeeding = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAnimal || !newFeeding.time || !newFeeding.foodType || !newFeeding.quantity) {
      alert("All fields are required!");
      return;
    }
    onAddFeedingSchedule(selectedAnimal.id, newFeeding);
    setShowFeedingForm(false);
    setNewFeeding({ time: "", foodType: "", quantity: "" });
    // Update active details view
    const updated = animals.find(a => a.id === selectedAnimal.id);
    if (updated) setSelectedAnimal(updated);
  };

  return (
    <div id="animals-view" className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 uppercase">Animal Classification Directory</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Browse taxonomic groups, log nutritional diets, and manage clinical diaries.
          </p>
        </div>
        {isStaff && (
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-colors shadow-sm self-start uppercase tracking-wider"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Animal Node
          </button>
        )}
      </div>

      {/* Interactive Controls */}
      <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Filter by name, species, zone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all text-slate-700"
          />
        </div>

        {/* Categories filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-1 md:pb-0">
          {["All", ...Object.values(AnimalCategory)].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? "bg-slate-900 text-white shadow-xs border border-slate-900"
                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Double Pane Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Pane: Animals Table */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden lg:col-span-7">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 font-semibold uppercase border-b border-slate-200">
                  <th className="px-5 py-3 text-[10px]">ID</th>
                  <th className="px-5 py-3 text-[10px]">Name</th>
                  <th className="px-5 py-3 text-[10px]">Species</th>
                  <th className="px-5 py-3 text-[10px]">Zone/Location</th>
                  <th className="px-5 py-3 text-[10px] text-center">Badges</th>
                  <th className="px-5 py-3 text-[10px] text-center">Status</th>
                  {isStaff && <th className="px-5 py-3 text-[10px] text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredAnimals.map((animal) => (
                  <tr
                    key={animal.id}
                    onClick={() => setSelectedAnimal(animal)}
                    className={`cursor-pointer transition-colors ${
                      selectedAnimal?.id === animal.id ? "bg-blue-50/50" : "hover:bg-slate-50/50"
                    }`}
                  >
                    <td className="px-5 py-3.5 font-mono text-slate-400 font-semibold">{animal.id}</td>
                    <td className="px-5 py-3.5">
                      <div className="font-bold text-slate-900">{animal.name}</div>
                      <div className="text-[9px] text-slate-400 uppercase font-bold tracking-wide">{animal.category}</div>
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-blue-600">{animal.species}</td>
                    <td className="px-5 py-3.5 text-slate-500 font-medium">{animal.location}</td>
                    <td className="px-5 py-3.5 text-center">
                      <div className="flex items-center justify-center gap-1">
                        {animal.isWatchlist && (
                          <span className="px-1.5 py-0.5 bg-rose-50 border border-rose-100 text-rose-600 text-[9px] font-bold rounded-sm uppercase tracking-wide">
                            Watchlist
                          </span>
                        )}
                        {animal.isAnimalOfTheWeek && (
                          <span className="px-1.5 py-0.5 bg-amber-50 border border-amber-100 text-amber-600 text-[9px] font-bold rounded-sm uppercase tracking-wide flex items-center gap-0.5">
                            ★ AOTW
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <span className={`inline-block px-2.5 py-0.5 text-[9px] font-bold tracking-wider rounded uppercase ${
                        animal.isArchived
                          ? "bg-slate-100 text-slate-500 border border-slate-200"
                          : "bg-green-50 text-green-700 border border-green-200"
                      }`}>
                        {animal.isArchived ? "Archived" : "Active"}
                      </span>
                    </td>
                    {isStaff && (
                      <td className="px-5 py-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Toggle AOTW */}
                          <button
                            onClick={() => onUpdateAnimal(animal.id, { isAnimalOfTheWeek: !animal.isAnimalOfTheWeek })}
                            title="Set Animal of the Week"
                            className={`p-1 rounded hover:bg-slate-100 transition-colors ${
                              animal.isAnimalOfTheWeek ? "text-amber-500" : "text-slate-300 hover:text-slate-600"
                            }`}
                          >
                            <Sparkles className="h-3.5 w-3.5" />
                          </button>
                          {/* Toggle Watchlist */}
                          <button
                            onClick={() => onUpdateAnimal(animal.id, { isWatchlist: !animal.isWatchlist })}
                            title="Toggle Watchlist"
                            className={`p-1 rounded hover:bg-slate-100 transition-colors ${
                              animal.isWatchlist ? "text-rose-500" : "text-slate-300 hover:text-slate-600"
                            }`}
                          >
                            <AlertCircle className="h-3.5 w-3.5" />
                          </button>
                          {/* Archive / Restore */}
                          <button
                            onClick={() => onUpdateAnimal(animal.id, { isArchived: !animal.isArchived })}
                            title={animal.isArchived ? "Unarchive Animal" : "Archive Animal"}
                            className={`p-1 rounded hover:bg-slate-100 transition-colors ${
                              animal.isArchived ? "text-green-600" : "text-slate-400 hover:text-red-500"
                            }`}
                          >
                            <Archive className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
                {filteredAnimals.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-5 py-12 text-center text-slate-400 font-medium">
                      No animal profiles match your filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Pane: Animal Detailed View */}
        <div className="lg:col-span-5">
          {selectedAnimal ? (
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
              {/* Photo Banner */}
              <div className="relative h-56 bg-slate-100">
                <img
                  src={selectedAnimal.imagePath}
                  alt={selectedAnimal.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent"></div>
                <div className="absolute bottom-4 left-4 text-white">
                  <span className="px-2 py-0.5 bg-blue-600 text-[8px] font-bold uppercase rounded tracking-widest">
                    {selectedAnimal.category}
                  </span>
                  <h3 className="text-xl font-bold mt-1">{selectedAnimal.name}</h3>
                  <p className="text-xs font-semibold opacity-95">{selectedAnimal.species}</p>
                </div>
              </div>

              {/* Bio Details */}
              <div className="p-5 space-y-6">
                <div className="grid grid-cols-2 gap-4 text-xs border-b border-slate-100 pb-4">
                  <div>
                    <span className="text-slate-400 uppercase text-[9px] font-bold">Exhibit Location</span>
                    <span className="text-slate-800 font-bold mt-1 block">{selectedAnimal.location}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 uppercase text-[9px] font-bold">Sanctuary Status</span>
                    <span className="mt-1 block font-bold">
                      {selectedAnimal.isArchived ? (
                        <span className="text-slate-500">Archived</span>
                      ) : (
                        <span className="text-green-600 uppercase text-[10px]">Active Care</span>
                      )}
                    </span>
                  </div>
                </div>

                {/* Feeding Schedules */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                      <Coffee className="h-4 w-4 text-blue-600" />
                      Dietary &amp; Feeding Schedules
                    </h4>
                    {isStaff && (
                      <button
                        onClick={() => setShowFeedingForm(true)}
                        className="text-[9px] font-bold text-blue-600 hover:text-blue-700 flex items-center gap-0.5 uppercase tracking-wider"
                      >
                        <PlusCircle className="h-3 w-3" />
                        Log Diet
                      </button>
                    )}
                  </div>

                  {showFeedingForm && (
                    <form onSubmit={handleAddFeeding} className="bg-slate-50 p-4 border border-slate-150 rounded-lg space-y-3">
                      <div className="grid grid-cols-3 gap-2">
                        <div>
                          <label className="text-[9px] font-bold text-slate-400 uppercase">Time</label>
                          <input
                            type="text"
                            placeholder="e.g. 09:00 AM"
                            value={newFeeding.time}
                            onChange={(e) => setNewFeeding({ ...newFeeding, time: e.target.value })}
                            className="w-full text-xs bg-white border border-slate-200 px-2 py-1.5 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                          />
                        </div>
                        <div>
                          <label className="text-[9px] font-bold text-slate-400 uppercase">Food Type</label>
                          <input
                            type="text"
                            placeholder="e.g. Raw Meat"
                            value={newFeeding.foodType}
                            onChange={(e) => setNewFeeding({ ...newFeeding, foodType: e.target.value })}
                            className="w-full text-xs bg-white border border-slate-200 px-2 py-1.5 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                          />
                        </div>
                        <div>
                          <label className="text-[9px] font-bold text-slate-400 uppercase">Quantity</label>
                          <input
                            type="text"
                            placeholder="e.g. 3 kg"
                            value={newFeeding.quantity}
                            onChange={(e) => setNewFeeding({ ...newFeeding, quantity: e.target.value })}
                            className="w-full text-xs bg-white border border-slate-200 px-2 py-1.5 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                          />
                        </div>
                      </div>
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setShowFeedingForm(false)}
                          className="px-2 py-1 bg-slate-200 text-[9px] font-bold uppercase rounded text-slate-600 hover:bg-slate-300"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-2 py-1 bg-blue-600 text-white text-[9px] font-bold uppercase rounded hover:bg-blue-700"
                        >
                          Save
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="space-y-2">
                    {selectedAnimal.feedingSchedules && selectedAnimal.feedingSchedules.length > 0 ? (
                      selectedAnimal.feedingSchedules.map((feed, idx) => (
                        <div key={idx} className="bg-slate-50 border border-slate-100 p-3 rounded-lg flex justify-between text-xs">
                          <div>
                            <span className="font-bold text-slate-800">{feed.foodType}</span>
                            <span className="text-slate-400 block text-[9px] uppercase mt-0.5">Mouth Load Weight</span>
                          </div>
                          <div className="text-right">
                            <span className="font-mono bg-blue-50 border border-blue-100 text-blue-700 px-2 py-0.5 rounded font-bold">
                              {feed.time}
                            </span>
                            <span className="text-slate-500 font-semibold block text-[11px] mt-1">{feed.quantity}</span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-slate-400 py-1 font-medium">No feeding schedules logged.</p>
                    )}
                  </div>
                </div>

                {/* Health and Clinical Ledger */}
                <div className="space-y-3 pt-3 border-t border-slate-100">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                      <Heart className="h-4 w-4 text-rose-500" />
                      Clinical &amp; Health Records
                    </h4>
                    {isStaff && (
                      <button
                        onClick={() => setShowHealthForm(true)}
                        className="text-[9px] font-bold text-rose-600 hover:text-rose-700 flex items-center gap-0.5 uppercase tracking-wider"
                      >
                        <PlusCircle className="h-3 w-3" />
                        Log Checkup
                      </button>
                    )}
                  </div>

                  {showHealthForm && (
                    <form onSubmit={handleAddHealth} className="bg-slate-50 p-4 border border-slate-150 rounded-lg space-y-3">
                      <div>
                        <label className="text-[9px] font-bold text-slate-400 uppercase">Clinician/Vet Name</label>
                        <input
                          type="text"
                          placeholder="e.g. Dr. K. Ruto"
                          value={newHealth.veterinarian}
                          onChange={(e) => setNewHealth({ ...newHealth, veterinarian: e.target.value })}
                          className="w-full text-xs bg-white border border-slate-200 px-3 py-2 rounded focus:outline-none focus:ring-1 focus:ring-rose-500"
                        />
                      </div>
                      <div>
                        <label className="text-[9px] font-bold text-slate-400 uppercase">Diagnosis Note</label>
                        <textarea
                          placeholder="Describe checkup note, treatment or diet modifications..."
                          value={newHealth.recordNote}
                          onChange={(e) => setNewHealth({ ...newHealth, recordNote: e.target.value })}
                          className="w-full text-xs bg-white border border-slate-200 px-3 py-2 rounded focus:outline-none focus:ring-1 focus:ring-rose-500 h-16 resize-none"
                        />
                      </div>
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setShowHealthForm(false)}
                          className="px-2 py-1 bg-slate-200 text-[9px] font-bold uppercase rounded text-slate-600 hover:bg-slate-300"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-2 py-1 bg-rose-600 text-white text-[9px] font-bold uppercase rounded hover:bg-rose-700"
                        >
                          Log Checkup
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="space-y-3 max-h-[220px] overflow-y-auto">
                    {selectedAnimal.healthRecords && selectedAnimal.healthRecords.length > 0 ? (
                      selectedAnimal.healthRecords.map((record) => (
                        <div key={record.id} className="bg-slate-50/50 border border-slate-100 p-3 rounded-lg text-xs space-y-1">
                          <div className="flex items-center justify-between text-[10px] text-slate-400">
                            <span className="font-bold text-slate-500 uppercase">{record.id}</span>
                            <span className="font-mono">{record.date}</span>
                          </div>
                          <p className="text-slate-700 font-medium leading-relaxed">{record.recordNote}</p>
                          <div className="text-[9px] text-rose-600 font-bold uppercase pt-1">
                            Attending Vet: {record.veterinarian}
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-slate-400 py-1 font-medium">No clinical checkups logged yet.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-slate-400 font-medium shadow-sm">
              Select an animal from the directory to view clinical history and taxonomic properties.
            </div>
          )}
        </div>
      </div>

      {/* Add Animal Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 w-full max-w-md shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3 uppercase tracking-wider flex items-center gap-2">
              <Activity className="h-5 w-5 text-blue-600" />
              Add Animal Profile Node
            </h3>
            <form onSubmit={handleAddAnimal} className="space-y-4 mt-4 text-xs font-semibold">
              <div>
                <label className="text-[9px] font-bold text-slate-400 uppercase">Animal Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Simba, Chui, Twiga"
                  value={newAnimal.name}
                  onChange={(e) => setNewAnimal({ ...newAnimal, name: e.target.value })}
                  className="w-full border border-slate-200 px-3 py-2 rounded-lg text-xs bg-white mt-1 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="text-[9px] font-bold text-slate-400 uppercase">Species *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. African Lion, Leopard"
                  value={newAnimal.species}
                  onChange={(e) => setNewAnimal({ ...newAnimal, species: e.target.value })}
                  className="w-full border border-slate-200 px-3 py-2 rounded-lg text-xs bg-white mt-1 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[9px] font-bold text-slate-400 uppercase">Taxonomic Category *</label>
                  <select
                    value={newAnimal.category}
                    onChange={(e) => setNewAnimal({ ...newAnimal, category: e.target.value as AnimalCategory })}
                    className="w-full border border-slate-200 px-3 py-2 rounded-lg text-xs bg-white mt-1 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  >
                    {Object.values(AnimalCategory).map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[9px] font-bold text-slate-400 uppercase">Exhibit Location *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Savanna Zone, Jungle"
                    value={newAnimal.location}
                    onChange={(e) => setNewAnimal({ ...newAnimal, location: e.target.value })}
                    className="w-full border border-slate-200 px-3 py-2 rounded-lg text-xs bg-white mt-1 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-[9px] font-bold text-slate-400 uppercase">Image URL (Unsplash direct)</label>
                <input
                  type="text"
                  placeholder="Paste direct URL or leave default"
                  value={newAnimal.imagePath}
                  onChange={(e) => setNewAnimal({ ...newAnimal, imagePath: e.target.value })}
                  className="w-full border border-slate-200 px-3 py-2 rounded-lg text-xs bg-white mt-1 focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono"
                />
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4 mt-6">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg font-bold uppercase text-[10px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold shadow-sm uppercase text-[10px]"
                >
                  Save Animal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
