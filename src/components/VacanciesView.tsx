import React, { useState, useRef } from "react";
import { Vacancy, JobApplication } from "../types";
import { Briefcase, Calendar, User, FileText, Upload, CheckCircle2, ChevronRight, Eye } from "lucide-react";

interface VacanciesProps {
  vacancies: Vacancy[];
  applications: JobApplication[];
  userRole: string;
  onPostVacancy: (vacancy: Partial<Vacancy>) => void;
  onApplyJob: (application: {
    vacancyId: string;
    vacancyTitle: string;
    applicantName: string;
    applicantEmail: string;
    cvName: string;
    cvBase64?: string;
  }) => void;
  userEmail: string;
  userName: string;
}

export default function VacanciesView({
  vacancies,
  applications,
  userRole,
  onPostVacancy,
  onApplyJob,
  userEmail,
  userName
}: VacanciesProps) {
  const [selectedVacancy, setSelectedAnimalVacancy] = useState<Vacancy | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form states
  const [newVacancy, setNewVacancy] = useState({
    title: "",
    description: "",
    type: "Full-Time" as const,
    deadline: ""
  });

  const [applicantName, setApplicantName] = useState(userName || "");
  const [applicantEmail, setApplicantEmail] = useState(userEmail || "");
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [cvBase64, setCvBase64] = useState<string>("");
  const [applySuccess, setApplySuccess] = useState(false);

  const isManagement = userRole === "ADMIN" || userRole === "EMPLOYEE";
  const activeVacancies = vacancies.filter(v => !v.isArchived);

  // File handling helpers
  const processFile = (file: File) => {
    if (file.type !== "application/pdf" && !file.name.endsWith(".pdf") && !file.name.endsWith(".doc") && !file.name.endsWith(".docx")) {
      alert("Only PDF or DOC/DOCX files are supported!");
      return;
    }
    setCvFile(file);

    // Convert file to base64 for simulated persistence
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setCvBase64(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const handlePostVacancy = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVacancy.title || !newVacancy.description || !newVacancy.deadline) {
      alert("All fields are required!");
      return;
    }
    onPostVacancy(newVacancy);
    setShowAddModal(false);
    setNewVacancy({ title: "", description: "", type: "Full-Time", deadline: "" });
  };

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVacancy) return;
    if (!applicantName || !applicantEmail || !cvFile) {
      alert("All fields including CV upload are required!");
      return;
    }

    onApplyJob({
      vacancyId: selectedVacancy.id,
      vacancyTitle: selectedVacancy.title,
      applicantName,
      applicantEmail,
      cvName: cvFile.name,
      cvBase64
    });

    setApplySuccess(true);
    setTimeout(() => {
      setApplySuccess(false);
      setSelectedAnimalVacancy(null);
    }, 4000);

    // Clear
    setCvFile(null);
    setCvBase64("");
  };

  // Determine if a deadline is expired
  const isExpired = (deadlineStr: string): boolean => {
    const today = new Date();
    const deadline = new Date(deadlineStr);
    return today > deadline;
  };

  return (
    <div id="vacancies-view" className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 uppercase">Careers &amp; Vacancies</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Publish recruitment notifications, track candidate CV profiles, and process talent acquisitions.
          </p>
        </div>
        {isManagement && (
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors shadow-sm self-start cursor-pointer"
          >
            <Briefcase className="h-4 w-4" />
            Post Vacancy
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left list: active jobs */}
        <div className="space-y-4 lg:col-span-7">
          <h3 className="font-bold text-xs text-slate-800 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-100 pb-2">
            <ChevronRight className="h-4 w-4 text-blue-600" />
            Active Opportunities
          </h3>

          <div className="grid grid-cols-1 gap-4">
            {activeVacancies.map((job) => {
              const deadlinePassed = isExpired(job.deadline);
              return (
                <div
                  key={job.id}
                  onClick={() => setSelectedAnimalVacancy(job)}
                  className={`bg-white border rounded-xl p-5 cursor-pointer transition-all ${
                    selectedVacancy?.id === job.id
                      ? "border-blue-500 shadow-sm ring-1 ring-blue-500/20"
                      : "border-slate-200 hover:border-slate-300 shadow-xs"
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <span className={`inline-block px-2.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider border ${
                        job.type === "Full-Time" ? "bg-green-50 text-green-700 border-green-200" :
                        job.type === "Part-Time" ? "bg-blue-50 text-blue-700 border-blue-200" :
                        "bg-orange-50 text-orange-700 border-orange-200"
                      }`}>
                        {job.type}
                      </span>
                      <h4 className="text-sm font-bold text-slate-900 mt-1.5">{job.title}</h4>
                    </div>

                    <div className="text-right self-start sm:self-center">
                      <span className="text-slate-400 text-[9px] uppercase block font-bold">Deadline</span>
                      <span className={`font-mono text-xs font-bold flex items-center gap-1 ${
                        deadlinePassed ? "text-rose-600" : "text-slate-600"
                      }`}>
                        <Calendar className="h-3 w-3" />
                        {job.deadline}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-500 mt-2.5 font-medium line-clamp-2 leading-relaxed">
                    {job.description}
                  </p>

                  <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-100">
                    <span className="text-[9px] font-bold text-slate-400 tracking-wider uppercase">ID: {job.id}</span>
                    <span className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-0.5">
                      {deadlinePassed ? "Closed for Applications" : "Apply Details →"}
                    </span>
                  </div>
                </div>
              );
            })}
            {activeVacancies.length === 0 && (
              <div className="text-center py-12 bg-white border border-slate-200 rounded-xl text-slate-400 text-xs">
                No active vacancies currently posted.
              </div>
            )}
          </div>
        </div>

        {/* Right column: application form or list of applications */}
        <div className="lg:col-span-5">
          {isManagement ? (
            /* Admin view: applications list */
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                <h3 className="font-bold text-xs text-slate-800 uppercase tracking-wider">Submitted Applications</h3>
                <span className="px-2 py-0.5 bg-slate-100 border border-slate-200 text-[10px] font-bold text-slate-500 rounded font-mono">
                  {applications.length}
                </span>
              </div>
              <div className="divide-y divide-slate-100 max-h-[500px] overflow-y-auto">
                {applications.map((app) => (
                  <div key={app.id} className="p-5 hover:bg-slate-50/50 transition-colors space-y-3">
                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <span className="font-bold font-mono text-blue-600">{app.id}</span>
                      <span className="font-mono">{app.submittedAt}</span>
                    </div>
                    <div>
                      <h4 className="font-bold text-[9px] text-slate-400 uppercase tracking-wide">Position</h4>
                      <p className="font-bold text-sm text-slate-900">{app.vacancyTitle}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-slate-400 block text-[9px] uppercase font-bold">Candidate</span>
                        <span className="text-slate-800 font-bold">{app.applicantName}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[9px] uppercase font-bold">Email</span>
                        <span className="text-slate-600 font-semibold truncate block">{app.applicantEmail}</span>
                      </div>
                    </div>
                    <div className="bg-slate-50 p-2.5 rounded border border-slate-100 flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-1.5 text-slate-600 font-semibold">
                        <FileText className="h-4 w-4 text-blue-500" />
                        <span className="truncate max-w-[200px]">{app.cvName}</span>
                      </div>
                      <button
                        onClick={() => {
                          if (app.cvBase64) {
                            const link = document.createElement("a");
                            link.href = app.cvBase64;
                            link.download = app.cvName;
                            link.click();
                          } else {
                            alert("This application was submitted without simulated binary streams.");
                          }
                        }}
                        className="text-[10px] font-bold text-blue-600 hover:text-blue-700 flex items-center gap-0.5 border border-blue-100 bg-white px-2 py-1 rounded cursor-pointer"
                      >
                        <Eye className="h-3 w-3" />
                        CV Link
                      </button>
                    </div>
                  </div>
                ))}
                {applications.length === 0 && (
                  <div className="p-8 text-center text-slate-400 font-medium text-xs">
                    No job applications submitted yet.
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* Visitor view: Job application submission */
            selectedVacancy ? (
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
                <div className="border-b border-slate-100 pb-3">
                  <span className="text-blue-600 font-bold text-[9px] uppercase tracking-wider block">Apply for Position</span>
                  <h3 className="text-base font-bold text-slate-900 mt-1">{selectedVacancy.title}</h3>
                  <p className="text-[10px] text-slate-400 mt-0.5">Deadline: {selectedVacancy.deadline}</p>
                </div>

                <div className="text-xs text-slate-600 leading-relaxed font-semibold">
                  <span className="text-[9px] font-bold text-slate-400 uppercase block tracking-wider mb-1">Job Description</span>
                  <p className="bg-slate-50 p-3 rounded-lg border border-slate-100 max-h-[160px] overflow-y-auto whitespace-pre-wrap font-medium text-slate-600 leading-relaxed">
                    {selectedVacancy.description}
                  </p>
                </div>

                {isExpired(selectedVacancy.deadline) ? (
                  <div className="bg-rose-50 border border-rose-100 text-rose-700 text-xs font-semibold p-4 rounded-xl">
                    This vacancy has expired and is no longer accepting new CV applications.
                  </div>
                ) : (
                  <form onSubmit={handleApply} className="space-y-4 text-xs font-semibold">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-[9px] font-bold text-slate-400 uppercase">Your Name *</label>
                        <input
                          type="text"
                          required
                          value={applicantName}
                          onChange={(e) => setApplicantName(e.target.value)}
                          className="w-full border border-slate-200 px-3 py-2 rounded-lg text-xs bg-white mt-1 focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-700"
                        />
                      </div>
                      <div>
                        <label className="text-[9px] font-bold text-slate-400 uppercase">Email Address *</label>
                        <input
                          type="email"
                          required
                          value={applicantEmail}
                          onChange={(e) => setApplicantEmail(e.target.value)}
                          className="w-full border border-slate-200 px-3 py-2 rounded-lg text-xs bg-white mt-1 focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-700"
                        />
                      </div>
                    </div>

                    {/* CV Drag and Drop Selection */}
                    <div>
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Upload CV (PDF or DOCX) *</span>
                      <div
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        onClick={() => fileInputRef.current?.click()}
                        className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
                          isDragOver ? "border-blue-500 bg-blue-500/5" : "border-slate-300 hover:border-blue-400 bg-slate-50/50"
                        }`}
                      >
                        <input
                          type="file"
                          ref={fileInputRef}
                          onChange={handleFileSelect}
                          accept=".pdf,.doc,.docx"
                          className="hidden"
                        />
                        {cvFile ? (
                          <div className="flex flex-col items-center gap-1">
                            <FileText className="h-8 w-8 text-blue-600" />
                            <span className="text-xs font-bold text-slate-700">{cvFile.name}</span>
                            <span className="text-[9px] text-slate-400 font-medium">Click to replace file</span>
                          </div>
                        ) : (
                          <div className="space-y-1.5 text-center text-slate-500">
                            <UploadIcon className="mx-auto h-8 w-8 text-slate-400" />
                            <p className="text-xs font-semibold">Drag and drop your CV file, or click to browse</p>
                            <p className="text-[9px] text-slate-400 font-medium">Supports PDF, DOC, DOCX files up to 10MB</p>
                          </div>
                        )}
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider shadow-sm transition-colors mt-2"
                    >
                      Submit CV &amp; Apply
                    </button>
                  </form>
                )}

                {applySuccess && (
                  <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex items-center gap-3 text-xs text-blue-800 font-semibold">
                    <CheckCircle2 className="h-5 w-5 text-blue-500 shrink-0" />
                    <div>
                      <p className="text-blue-900 font-bold uppercase tracking-wider text-[9px]">Application Transmitted</p>
                      <p className="text-blue-700 font-normal mt-0.5">Your CV has been committed to database. Admin notified.</p>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-slate-400 font-medium shadow-sm text-xs leading-relaxed">
                Select an open vacancy from the active opportunity list to submit your application details and upload CV documents.
              </div>
            )
          )}
        </div>
      </div>

      {/* Post vacancy Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 w-full max-w-md shadow-xl animate-in fade-in zoom-in-95 duration-200">
            <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3 uppercase tracking-wider flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-blue-600" />
              Publish Job Notice
            </h3>
            <form onSubmit={handlePostVacancy} className="space-y-4 mt-4 text-xs font-semibold">
              <div>
                <label className="text-[9px] font-bold text-slate-400 uppercase">Vacancy Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Wildlife Conservator, Gate Teller"
                  value={newVacancy.title}
                  onChange={(e) => setNewVacancy({ ...newVacancy, title: e.target.value })}
                  className="w-full border border-slate-200 px-3 py-2 rounded-lg text-xs bg-white mt-1 focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-700"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[9px] font-bold text-slate-400 uppercase">Employment Type *</label>
                  <select
                    value={newVacancy.type}
                    onChange={(e) => setNewVacancy({ ...newVacancy, type: e.target.value as any })}
                    className="w-full border border-slate-200 px-3 py-2 rounded-lg text-xs bg-white mt-1 focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-700 font-medium"
                  >
                    <option value="Full-Time">Full-Time</option>
                    <option value="Part-Time">Part-Time</option>
                    <option value="Contract">Contract</option>
                    <option value="Internship">Internship</option>
                  </select>
                </div>
                <div>
                  <label className="text-[9px] font-bold text-slate-400 uppercase">Deadline *</label>
                  <input
                    type="date"
                    required
                    min={new Date().toISOString().split("T")[0]}
                    value={newVacancy.deadline}
                    onChange={(e) => setNewVacancy({ ...newVacancy, deadline: e.target.value })}
                    className="w-full border border-slate-200 px-3 py-2 rounded-lg text-xs bg-white mt-1 focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-700 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="text-[9px] font-bold text-slate-400 uppercase">Detailed Description *</label>
                <textarea
                  required
                  placeholder="Describe roles, qualifications, work hours and benefits..."
                  value={newVacancy.description}
                  onChange={(e) => setNewVacancy({ ...newVacancy, description: e.target.value })}
                  className="w-full border border-slate-200 px-3 py-2 rounded-lg text-xs bg-white mt-1 focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-700 h-32 resize-none leading-relaxed"
                />
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4 mt-6">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg font-bold text-xs uppercase tracking-wider cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold shadow-sm text-xs uppercase tracking-wider cursor-pointer"
                >
                  Post Notice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// Inline fallback Upload Icon
function UploadIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" x2="12" y1="3" y2="15" />
    </svg>
  );
}
