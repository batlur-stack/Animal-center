import React, { useState } from "react";
import { Animal, Sponsorship, SponsorshipStatus } from "../types";
import { ShieldAlert, Award, ArrowUpRight, HelpCircle, Check, X, FileEdit, CheckCircle } from "lucide-react";

interface SponsorshipProps {
  sponsorships: Sponsorship[];
  animals: Animal[];
  userEmail: string;
  userRole: string;
  onApplySponsorship: (sponsorship: {
    sponsorName: string;
    sponsorEmail: string;
    animalId: string;
    animalName: string;
    tier: "Gold" | "Silver" | "Bronze";
    amount: number;
  }) => void;
  onUpdateSponsorshipStatus: (id: string, status: SponsorshipStatus) => void;
  sponsorName: string;
}

export default function SponsorshipsView({
  sponsorships,
  animals,
  userEmail,
  userRole,
  onApplySponsorship,
  onUpdateSponsorshipStatus,
  sponsorName
}: SponsorshipProps) {
  const [selectedAnimal, setSelectedAnimal] = useState<Animal | null>(null);
  const [tier, setTier] = useState<"Gold" | "Silver" | "Bronze">("Gold");
  const [customAmount, setCustomAmount] = useState<number>(500000);
  const [customSponsorName, setCustomSponsorName] = useState(sponsorName || "");

  const [applySuccess, setApplySuccess] = useState(false);

  const isManagement = userRole === "ADMIN" || userRole === "EMPLOYEE";
  const displayedSponsorships = isManagement
    ? sponsorships
    : sponsorships.filter(s => s.sponsorEmail === userEmail);

  // Adoptable animals (non archived)
  const adoptableAnimals = animals.filter(a => !a.isArchived);

  // Handle tier preset updates
  const handleTierChange = (selectedTier: "Gold" | "Silver" | "Bronze") => {
    setTier(selectedTier);
    if (selectedTier === "Gold") setCustomAmount(500000);
    else if (selectedTier === "Silver") setCustomAmount(250000);
    else setCustomAmount(100000);
  };

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAnimal) {
      alert("Please select an animal to sponsor!");
      return;
    }

    onApplySponsorship({
      sponsorName: isManagement ? customSponsorName || "Anonymous Donor" : sponsorName || customSponsorName || "Sponsor Guest",
      sponsorEmail: isManagement ? "partner@wildlife.co" : userEmail,
      animalId: selectedAnimal.id,
      animalName: `${selectedAnimal.name} (${selectedAnimal.species})`,
      tier,
      amount: Number(customAmount)
    });

    setApplySuccess(true);
    setTimeout(() => setApplySuccess(false), 4000);

    // reset
    setSelectedAnimal(null);
  };

  return (
    <div id="sponsorships-view" className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="border-b border-slate-200 pb-4">
        <h2 className="text-xl font-bold tracking-tight text-slate-900 uppercase">Sponsorships &amp; Donations</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Support preservation efforts, fund clinical diaries, and sponsor individual animals under KWS guidelines.
        </p>
      </div>

      {/* Tiers Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Gold Tier */}
        <div className="bg-white border border-amber-300 p-5 rounded-xl shadow-sm space-y-2 relative overflow-hidden">
          <div className="absolute top-3 right-3 bg-amber-500 text-white font-bold text-[8px] uppercase tracking-widest px-2.5 py-0.5 rounded">
            Gold Pass
          </div>
          <Award className="h-5 w-5 text-amber-500" />
          <h4 className="font-bold text-xs text-slate-900 uppercase tracking-wide">Gold Sponsorship</h4>
          <p className="text-xl font-bold text-amber-600">KSh 500,000<span className="text-[10px] text-slate-400 font-normal lowercase">/yr</span></p>
          <ul className="text-[10px] text-slate-500 space-y-1.5 pt-2 font-medium">
            <li className="flex items-center gap-1.5">
              <span className="w-1 h-1 rounded-full bg-amber-400 shrink-0" />
              Exclusive VIP tour of sanctuary
            </li>
            <li className="flex items-center gap-1.5">
              <span className="w-1 h-1 rounded-full bg-amber-400 shrink-0" />
              Wall of Honor plaque engraving
            </li>
            <li className="flex items-center gap-1.5">
              <span className="w-1 h-1 rounded-full bg-amber-400 shrink-0" />
              Custom plaque on animal enclosure
            </li>
            <li className="flex items-center gap-1.5">
              <span className="w-1 h-1 rounded-full bg-amber-400 shrink-0" />
              Zuri Premium conservation updates
            </li>
          </ul>
        </div>

        {/* Silver Tier */}
        <div className="bg-white border border-slate-300 p-5 rounded-xl shadow-sm space-y-2 relative overflow-hidden">
          <div className="absolute top-3 right-3 bg-slate-500 text-white font-bold text-[8px] uppercase tracking-widest px-2.5 py-0.5 rounded">
            Silver Pass
          </div>
          <Award className="h-5 w-5 text-slate-400" />
          <h4 className="font-bold text-xs text-slate-900 uppercase tracking-wide">Silver Sponsorship</h4>
          <p className="text-xl font-bold text-slate-600">KSh 250,000<span className="text-[10px] text-slate-400 font-normal lowercase">/yr</span></p>
          <ul className="text-[10px] text-slate-500 space-y-1.5 pt-2 font-medium">
            <li className="flex items-center gap-1.5">
              <span className="w-1 h-1 rounded-full bg-slate-400 shrink-0" />
              VIP Guided family tour pass
            </li>
            <li className="flex items-center gap-1.5">
              <span className="w-1 h-1 rounded-full bg-slate-400 shrink-0" />
              Full sponsor profile on client app
            </li>
            <li className="flex items-center gap-1.5">
              <span className="w-1 h-1 rounded-full bg-slate-400 shrink-0" />
              Bi-annual clinical health reports
            </li>
            <li className="flex items-center gap-1.5">
              <span className="w-1 h-1 rounded-full bg-slate-400 shrink-0" />
              Exclusive certificate of adoption
            </li>
          </ul>
        </div>

        {/* Bronze Tier */}
        <div className="bg-white border border-orange-200 p-5 rounded-xl shadow-sm space-y-2 relative overflow-hidden">
          <div className="absolute top-3 right-3 bg-orange-600 text-white font-bold text-[8px] uppercase tracking-widest px-2.5 py-0.5 rounded">
            Bronze Pass
          </div>
          <Award className="h-5 w-5 text-orange-700" />
          <h4 className="font-bold text-xs text-slate-900 uppercase tracking-wide">Bronze Sponsorship</h4>
          <p className="text-xl font-bold text-orange-700">KSh 100,000<span className="text-[10px] text-slate-400 font-normal lowercase">/yr</span></p>
          <ul className="text-[10px] text-slate-500 space-y-1.5 pt-2 font-medium">
            <li className="flex items-center gap-1.5">
              <span className="w-1 h-1 rounded-full bg-orange-400 shrink-0" />
              Free sanctuary entry voucher
            </li>
            <li className="flex items-center gap-1.5">
              <span className="w-1 h-1 rounded-full bg-orange-400 shrink-0" />
              Certificate of preservation support
            </li>
            <li className="flex items-center gap-1.5">
              <span className="w-1 h-1 rounded-full bg-orange-400 shrink-0" />
              Listed in annual WRTI booklet
            </li>
            <li className="flex items-center gap-1.5">
              <span className="w-1 h-1 rounded-full bg-orange-400 shrink-0" />
              Standard chatbot updates via Zuri
            </li>
          </ul>
        </div>
      </div>

      {/* Main adoption pane */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Form panel */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 lg:col-span-5 space-y-4 shadow-sm">
          <h3 className="font-bold text-xs text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-2 flex items-center gap-1.5">
            <ArrowUpRight className="h-4 w-4 text-blue-600" />
            Submit Sponsorship Request
          </h3>

          <form onSubmit={handleApply} className="space-y-4 text-xs font-semibold">
            <div>
              <label className="text-[9px] font-bold text-slate-400 uppercase">Select Animal *</label>
              <select
                required
                value={selectedAnimal?.id || ""}
                onChange={(e) => {
                  const match = adoptableAnimals.find(a => a.id === e.target.value);
                  setSelectedAnimal(match || null);
                }}
                className="w-full border border-slate-200 px-3 py-2 rounded-lg text-xs bg-white mt-1 focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-700 font-medium"
              >
                <option value="">-- Choose Animal --</option>
                {adoptableAnimals.map((animal) => (
                  <option key={animal.id} value={animal.id}>
                    {animal.name} ({animal.species})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4 font-semibold">
              <div>
                <label className="text-[9px] font-bold text-slate-400 uppercase">Sponsorship Tier *</label>
                <select
                  value={tier}
                  onChange={(e) => handleTierChange(e.target.value as any)}
                  className="w-full border border-slate-200 px-3 py-2 rounded-lg text-xs bg-white mt-1 focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-700 font-medium"
                >
                  <option value="Gold">Gold Tier</option>
                  <option value="Silver">Silver Tier</option>
                  <option value="Bronze">Bronze Tier</option>
                </select>
              </div>

              <div>
                <label className="text-[9px] font-bold text-slate-400 uppercase">Commitment (KSh) *</label>
                <input
                  type="number"
                  required
                  value={customAmount}
                  onChange={(e) => setCustomAmount(Number(e.target.value))}
                  className="w-full border border-slate-200 px-3 py-2 rounded-lg text-xs bg-white mt-1 focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-700 font-medium"
                />
              </div>
            </div>

            {isManagement && (
              <div>
                <label className="text-[9px] font-bold text-slate-400 uppercase">Sponsor Organization/Name</label>
                <input
                  type="text"
                  placeholder="e.g. Safcom, KCB, Neil Kibet"
                  value={customSponsorName}
                  onChange={(e) => setCustomSponsorName(e.target.value)}
                  className="w-full border border-slate-200 px-3 py-2 rounded-lg text-xs bg-white mt-1 focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-700 font-medium"
                />
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider shadow-sm transition-colors mt-2"
            >
              Submit Sponsorship Application
            </button>
          </form>

          {applySuccess && (
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex items-center gap-3 text-xs text-blue-800 font-semibold animate-in slide-in-from-top-4 duration-300">
              <CheckCircle className="h-5 w-5 text-blue-500 shrink-0" />
              <div>
                <p className="text-blue-900 font-bold uppercase tracking-wider text-[9px]">Application Submitted</p>
                <p className="text-blue-700 font-normal mt-0.5">Sponsorship saved as 'Pending Approval'. Admin notified.</p>
              </div>
            </div>
          )}
        </div>

        {/* Registry panel */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden lg:col-span-7">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-bold text-xs text-slate-800 uppercase tracking-wider">
              {isManagement ? "Sponsorship Ledger" : "My Sponsorship Portfolio"}
            </h3>
            <span className="px-2 py-0.5 bg-slate-100 border border-slate-200 text-[10px] font-bold text-slate-500 rounded uppercase tracking-wider font-mono">
              {displayedSponsorships.length} applications
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse font-semibold">
              <thead>
                <tr className="bg-slate-50 text-slate-500 font-semibold uppercase border-b border-slate-200">
                  <th className="px-5 py-3 text-[10px]">ID</th>
                  <th className="px-5 py-3 text-[10px]">Sponsor</th>
                  <th className="px-5 py-3 text-[10px]">Adopted Animal</th>
                  <th className="px-5 py-3 text-[10px] text-center">Tier</th>
                  <th className="px-5 py-3 text-[10px] text-right">Contribution</th>
                  <th className="px-5 py-3 text-[10px] text-center">Status</th>
                  {isManagement && <th className="px-5 py-3 text-[10px] text-center">Decision</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 font-medium">
                {displayedSponsorships.map((sponsor) => (
                  <tr key={sponsor.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-5 py-3.5 font-mono text-slate-400 font-bold">{sponsor.id}</td>
                    <td className="px-5 py-3.5">
                      <div className="font-bold text-slate-900">{sponsor.sponsorName}</div>
                      <div className="text-[10px] text-slate-400 font-medium">{sponsor.sponsorEmail}</div>
                    </td>
                    <td className="px-5 py-3.5 text-blue-700">{sponsor.animalName}</td>
                    <td className="px-5 py-3.5 text-center">
                      <span className={`inline-block px-2 py-0.5 rounded text-[9px] font-bold tracking-wider uppercase border ${
                        sponsor.tier === "Gold" ? "bg-amber-50 text-amber-700 border-amber-200" :
                        sponsor.tier === "Silver" ? "bg-slate-50 text-slate-700 border-slate-200" :
                        "bg-orange-50 text-orange-700 border-orange-200"
                      }`}>
                        {sponsor.tier}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right text-slate-900 font-bold">KSh {sponsor.amount.toLocaleString()}</td>
                    <td className="px-5 py-3.5 text-center">
                      <span className={`inline-block px-2.5 py-0.5 rounded text-[9px] font-bold tracking-wider uppercase border ${
                        sponsor.status === "Approved" || sponsor.status === "Active" ? "bg-green-50 text-green-700 border-green-200" :
                        sponsor.status === "Pending Approval" ? "bg-amber-50 text-amber-600 border-amber-200 animate-pulse" :
                        sponsor.status === "Rejected" ? "bg-rose-50 text-rose-600 border-rose-200" :
                        "bg-slate-100 text-slate-500 border-slate-200"
                      }`}>
                        {sponsor.status}
                      </span>
                    </td>
                    {isManagement && (
                      <td className="px-5 py-3.5 text-center">
                        {sponsor.status === "Pending Approval" ? (
                          <div className="flex items-center justify-center gap-1">
                            <button
                              onClick={() => onUpdateSponsorshipStatus(sponsor.id, "Approved" as any)}
                              className="p-1 bg-green-50 border border-green-200 text-green-600 rounded hover:bg-green-600 hover:text-white transition-all cursor-pointer"
                              title="Approve Sponsorship"
                            >
                              <Check className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => onUpdateSponsorshipStatus(sponsor.id, "Rejected" as any)}
                              className="p-1 bg-rose-50 border border-rose-200 text-rose-600 rounded hover:bg-rose-600 hover:text-white transition-all cursor-pointer"
                              title="Reject Sponsorship"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ) : (
                          <span className="text-slate-400 text-xs">Settled</span>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
                {displayedSponsorships.length === 0 && (
                  <tr>
                    <td colSpan={isManagement ? 7 : 6} className="px-5 py-12 text-center text-slate-400">
                      No sponsorships registered yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
