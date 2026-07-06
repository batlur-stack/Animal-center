import express from "express";
import path from "path";
import fs from "fs";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import crypto from "crypto";

dotenv.config();

const app = express();
app.use(express.json({ limit: "20mb" }));

const PORT = 3000;

// Initialize Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// SHA-256 password hashing helper
function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password).digest("hex");
}

// Memory-based state store with initial bootstrap data
let users = [
  {
    id: "u1",
    email: "admin@wildlife.co",
    fullName: "Neil Kibet Ngetich",
    passwordHash: hashPassword("admin123"),
    role: "ADMIN",
    status: "ACTIVE",
    failedAttempts: 0,
    avatar: ""
  },
  {
    id: "u2",
    email: "keeper@wildlife.co",
    fullName: "Muriki Zookeeper",
    passwordHash: hashPassword("keeper123"),
    role: "EMPLOYEE",
    status: "ACTIVE",
    failedAttempts: 0,
    avatar: ""
  },
  {
    id: "u3",
    email: "sponsor@gmail.com",
    fullName: "Safcom Foundation",
    passwordHash: hashPassword("sponsor123"),
    role: "SPONSOR",
    status: "ACTIVE",
    failedAttempts: 0,
    avatar: ""
  },
  {
    id: "u4",
    email: "visitor@gmail.com",
    fullName: "Jane Doe",
    passwordHash: hashPassword("visitor123"),
    role: "VISITOR",
    status: "ACTIVE",
    failedAttempts: 0,
    avatar: ""
  },
  {
    id: "u5",
    email: "pending_visitor@gmail.com",
    fullName: "Bob Kipkorir",
    passwordHash: hashPassword("bob123"),
    role: "VISITOR",
    status: "PENDING",
    failedAttempts: 0,
    avatar: ""
  }
];

let animals = [
  {
    id: "4",
    name: "Chui",
    species: "Leopard",
    category: "Mammals",
    location: "Jungle Exhibit",
    imagePath: "https://images.unsplash.com/photo-1575550959106-5a7defe28b56?w=600&auto=format&fit=crop&q=80",
    isWatchlist: true,
    isAnimalOfTheWeek: true,
    isArchived: false,
    healthRecords: [
      { id: "h1", date: "2026-06-15", recordNote: "Annual physical. Teeth cleaned, ears checked. Healthy weight.", veterinarian: "Dr. K. Ruto" }
    ],
    feedingSchedules: [
      { time: "09:00 AM", foodType: "Raw Goat Meat", quantity: "3 kg" },
      { time: "05:00 PM", foodType: "Enrichment Bone", quantity: "1.5 kg" }
    ]
  },
  {
    id: "1",
    name: "Simba",
    species: "African Lion",
    category: "Mammals",
    location: "Savanna Zone",
    imagePath: "https://images.unsplash.com/photo-1546182990-dffeafbe841d?w=600&auto=format&fit=crop&q=80",
    isWatchlist: false,
    isAnimalOfTheWeek: false,
    isArchived: false,
    healthRecords: [
      { id: "h2", date: "2026-05-20", recordNote: "Treated minor scratch on left shoulder. Antibiotics ointment applied.", veterinarian: "Dr. L. Murugi" }
    ],
    feedingSchedules: [
      { time: "10:30 AM", foodType: "Beef Quarters", quantity: "6 kg" }
    ]
  },
  {
    id: "2",
    name: "Tembo",
    species: "African Elephant",
    category: "Mammals",
    location: "Elephant Plains",
    imagePath: "https://images.unsplash.com/photo-1557050543-4d5f4e07ef46?w=600&auto=format&fit=crop&q=80",
    isWatchlist: false,
    isAnimalOfTheWeek: false,
    isArchived: false,
    healthRecords: [
      { id: "h3", date: "2026-04-10", recordNote: "Tusk trimming and skin hydration oiling.", veterinarian: "Dr. K. Ruto" }
    ],
    feedingSchedules: [
      { time: "08:00 AM", foodType: "Hay bales & Acacia browse", quantity: "150 kg" },
      { time: "02:00 PM", foodType: "Watermelon enrichment", quantity: "20 kg" }
    ]
  },
  {
    id: "3",
    name: "Twiga",
    species: "Giraffe",
    category: "Mammals",
    location: "Giraffe Heights",
    imagePath: "https://images.unsplash.com/photo-1547721064-da6cfb341d50?w=600&auto=format&fit=crop&q=80",
    isWatchlist: false,
    isAnimalOfTheWeek: false,
    isArchived: false,
    healthRecords: [],
    feedingSchedules: [
      { time: "07:30 AM", foodType: "Acacia leaves & pellets", quantity: "35 kg" }
    ]
  }
];

let tickets = [
  {
    id: "TKB-101",
    visitorName: "Neil Kibet",
    visitorEmail: "visitor@gmail.com",
    visitDate: "2026-07-09",
    adults: 100,
    students: 0,
    children: 0,
    totalPrice: 150000,
    status: "PAID"
  }
];

let sponsorships = [
  {
    id: "SPO-201",
    sponsorName: "Safcom Foundation",
    sponsorEmail: "sponsor@gmail.com",
    animalId: "4",
    animalName: "Chui (Leopard)",
    tier: "Gold",
    amount: 500000,
    status: "Active",
    submittedAt: "2026-06-10"
  }
];

let vacancies = [
  {
    id: "VAC-301",
    title: "Senior Wildlife Veterinarian",
    description: "Responsible for medical treatment, diagnostics, dietary planning, and rehabilitation of large mammals. Candidates require a BSc. in Veterinary Medicine and 5+ years field experience with KWS/WRTI guidelines.",
    type: "Full-Time",
    deadline: "2026-08-31",
    isArchived: false
  },
  {
    id: "VAC-302",
    title: "Eco-Education Tour Lead",
    description: "Guide school and tourist groups through conservation tours, deliver engaging educational lectures, and manage visitor safety in the Savanna Exhibits.",
    type: "Part-Time",
    deadline: "2026-07-30",
    isArchived: false
  }
];

let jobApplications = [
  {
    id: "APP-401",
    vacancyId: "VAC-301",
    vacancyTitle: "Senior Wildlife Veterinarian",
    applicantName: "Amos Kiprop",
    applicantEmail: "kipropvet@gmail.com",
    cvName: "Amos_Kiprop_CV.pdf",
    submittedAt: "2026-07-01"
  }
];

let events = [
  {
    id: "EVT-501",
    title: "Nairobi Wildlife Preservation Seminar",
    description: "Join experts from WRTI and KWS for a deep-dive seminar on anti-poaching and habitat restoration in Kenya's parks.",
    date: "2026-07-15",
    time: "10:00 AM",
    location: "Main Sanctuary Conference Hall",
    image: "https://images.unsplash.com/photo-1544027993-37dbfe43562a?w=600&auto=format&fit=crop&q=80"
  }
];

let feedbackList = [
  {
    id: "FDB-601",
    visitorName: "Neil Kibet",
    rating: 5,
    comment: "Excellent animal care and incredible guided tour. Zuri AI Assistant was very helpful with booking tickets!",
    submittedAt: "2026-07-04"
  }
];

let auditLogs = [
  {
    id: "AUD-001",
    timestamp: "2026-07-05T23:10:00-07:00",
    email: "admin@wildlife.co",
    action: "ADMIN_LOGIN_SUCCESS",
    ipAddress: "192.168.1.10"
  }
];

// Helper to log audit actions
function logAudit(email: string, action: string, ip: string = "127.0.0.1") {
  const log = {
    id: "AUD-" + Math.floor(1000 + Math.random() * 9000),
    timestamp: new Date().toISOString(),
    email,
    action,
    ipAddress: ip
  };
  auditLogs.unshift(log);
}

// REST endpoints
app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  const user = users.find(u => u.email === email);

  if (!user) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  if (user.status === "DEACTIVATED") {
    logAudit(email, "LOGIN_FAILED_DEACTIVATED");
    return res.status(403).json({ message: "Your account is deactivated. Please contact the administrator." });
  }

  if (user.status === "PENDING") {
    logAudit(email, "LOGIN_FAILED_PENDING");
    return res.status(403).json({ message: "Your registration is pending administrator approval." });
  }

  const hash = hashPassword(password);
  if (user.passwordHash === hash) {
    user.failedAttempts = 0; // reset
    logAudit(email, "LOGIN_SUCCESS");
    res.json({
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      status: user.status,
      avatar: user.avatar || ""
    });
  } else {
    user.failedAttempts += 1;
    if (user.failedAttempts >= 3) {
      user.status = "DEACTIVATED"; // lock out
      logAudit(email, "ACCOUNT_LOCKOUT_MAX_ATTEMPTS");
      return res.status(401).json({ message: "Account locked out! Too many failed attempts. Please contact admin." });
    }
    logAudit(email, `LOGIN_FAILED_INCORRECT_PASSWORD (Attempt ${user.failedAttempts}/3)`);
    res.status(401).json({ message: `Incorrect password. Attempt ${user.failedAttempts} of 3.` });
  }
});

app.post("/api/auth/register", (req, res) => {
  const { email, password, fullName, role } = req.body;
  
  if (users.some(u => u.email === email)) {
    return res.status(400).json({ message: "Email already exists" });
  }

  const newUser = {
    id: "u" + (users.length + 1),
    email,
    fullName,
    passwordHash: hashPassword(password),
    role: role || "VISITOR",
    status: "PENDING", // Starts as pending
    failedAttempts: 0,
    avatar: ""
  };

  users.push(newUser);
  logAudit(email, "REGISTRATION_SUBMITTED_PENDING");
  res.status(201).json({ message: "Registration successful! Pending Admin approval." });
});

// Users management (Admin approval)
app.get("/api/users", (req, res) => {
  res.json(users.map(u => ({ id: u.id, email: u.email, fullName: u.fullName, role: u.role, status: u.status, avatar: u.avatar || "" })));
});

app.put("/api/users/profile/:id", (req, res) => {
  const { id } = req.params;
  const { fullName, email, avatar } = req.body;
  const user = users.find(u => u.id === id);
  if (!user) return res.status(404).json({ message: "User not found" });

  if (fullName) user.fullName = fullName;
  if (email) {
    if (email !== user.email && users.some(u => u.email === email)) {
      return res.status(400).json({ message: "Email address is already in use." });
    }
    user.email = email;
  }
  if (avatar !== undefined) user.avatar = avatar;

  logAudit(user.email, "PROFILE_UPDATED");
  res.json({
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
    status: user.status,
    avatar: user.avatar || ""
  });
});

app.put("/api/users/:id", (req, res) => {
  const { id } = req.params;
  const { status, role } = req.body;
  const user = users.find(u => u.id === id);
  if (!user) return res.status(404).json({ message: "User not found" });

  if (status) user.status = status;
  if (role) user.role = role;

  logAudit("ADMIN", `UPDATED_USER_${id}_STATUS_TO_${status || role}`);
  res.json({ message: "User updated successfully" });
});

// Animals Endpoints
app.get("/api/animals", (req, res) => {
  res.json(animals);
});

app.post("/api/animals", (req, res) => {
  const newAnimal = {
    id: String(animals.length + 100),
    healthRecords: [],
    feedingSchedules: [],
    isWatchlist: false,
    isAnimalOfTheWeek: false,
    isArchived: false,
    ...req.body
  };
  animals.push(newAnimal);
  logAudit("STAFF", `ADDED_ANIMAL_${newAnimal.name}`);
  res.status(201).json(newAnimal);
});

app.put("/api/animals/:id", (req, res) => {
  const { id } = req.params;
  const idx = animals.findIndex(a => a.id === id);
  if (idx === -1) return res.status(404).json({ message: "Animal not found" });

  animals[idx] = { ...animals[idx], ...req.body };
  logAudit("STAFF", `EDITED_ANIMAL_${animals[idx].name}`);
  res.json(animals[idx]);
});

// Health records & Feed schedules nested adding
app.post("/api/animals/:id/health", (req, res) => {
  const { id } = req.params;
  const animal = animals.find(a => a.id === id);
  if (!animal) return res.status(404).json({ message: "Animal not found" });

  const record = {
    id: "h" + (animal.healthRecords.length + 100),
    date: new Date().toISOString().split('T')[0],
    ...req.body
  };
  animal.healthRecords.unshift(record);
  logAudit("STAFF", `ADDED_HEALTH_RECORD_FOR_ANIMAL_${animal.name}`);
  res.status(201).json(record);
});

app.post("/api/animals/:id/feeding", (req, res) => {
  const { id } = req.params;
  const animal = animals.find(a => a.id === id);
  if (!animal) return res.status(404).json({ message: "Animal not found" });

  const schedule = req.body;
  animal.feedingSchedules.push(schedule);
  logAudit("STAFF", `ADDED_FEEDING_SCHEDULE_FOR_ANIMAL_${animal.name}`);
  res.status(201).json(schedule);
});

// Tickets Endpoints
app.get("/api/tickets", (req, res) => {
  res.json(tickets);
});

app.post("/api/tickets", (req, res) => {
  const { visitorName, visitorEmail, visitDate, adults, students, children } = req.body;
  const price = (adults * 1500) + (students * 1000) + (children * 800);
  
  const booking = {
    id: "TKB-" + Math.floor(100 + Math.random() * 900),
    visitorName,
    visitorEmail,
    visitDate,
    adults,
    students,
    children,
    totalPrice: price,
    status: "PAID" as const
  };

  tickets.unshift(booking);
  logAudit(visitorEmail, `BOOKED_TICKET_${booking.id}_AMOUNT_${price}`);
  res.status(201).json(booking);
});

app.put("/api/tickets/:id/cancel", (req, res) => {
  const { id } = req.params;
  const booking = tickets.find(t => t.id === id);
  if (!booking) return res.status(404).json({ message: "Booking not found" });

  booking.status = "CANCELLED";
  logAudit(booking.visitorEmail, `CANCELLED_BOOKING_${id}`);
  res.json(booking);
});

// Sponsorships
app.get("/api/sponsorships", (req, res) => {
  res.json(sponsorships);
});

app.post("/api/sponsorships", (req, res) => {
  const { sponsorName, sponsorEmail, animalId, animalName, tier, amount } = req.body;
  const newSponsorship = {
    id: "SPO-" + Math.floor(100 + Math.random() * 900),
    sponsorName,
    sponsorEmail,
    animalId,
    animalName,
    tier,
    amount,
    status: "Pending Approval" as any,
    submittedAt: new Date().toISOString().split('T')[0]
  };

  sponsorships.push(newSponsorship);
  logAudit(sponsorEmail, `SUBMITTED_SPONSORSHIP_${newSponsorship.id}`);
  res.status(201).json(newSponsorship);
});

app.put("/api/sponsorships/:id", (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const sponsorship = sponsorships.find(s => s.id === id);
  if (!sponsorship) return res.status(404).json({ message: "Sponsorship not found" });

  sponsorship.status = status;
  logAudit("ADMIN", `UPDATED_SPONSORSHIP_${id}_STATUS_TO_${status}`);
  res.json(sponsorship);
});

// Vacancies & Applications
app.get("/api/vacancies", (req, res) => {
  res.json(vacancies);
});

app.post("/api/vacancies", (req, res) => {
  const newVacancy = {
    id: "VAC-" + Math.floor(100 + Math.random() * 900),
    isArchived: false,
    ...req.body
  };
  vacancies.push(newVacancy);
  logAudit("ADMIN", `POSTED_VACANCY_${newVacancy.title}`);
  res.status(201).json(newVacancy);
});

app.get("/api/applications", (req, res) => {
  res.json(jobApplications);
});

app.post("/api/applications", (req, res) => {
  const { vacancyId, vacancyTitle, applicantName, applicantEmail, cvName, cvBase64 } = req.body;
  const appItem = {
    id: "APP-" + Math.floor(100 + Math.random() * 900),
    vacancyId,
    vacancyTitle,
    applicantName,
    applicantEmail,
    cvName,
    cvBase64,
    submittedAt: new Date().toISOString().split('T')[0]
  };
  jobApplications.push(appItem);
  logAudit(applicantEmail, `SUBMITTED_JOB_APPLICATION_FOR_${vacancyTitle}`);
  res.status(201).json(appItem);
});

// Events
app.get("/api/events", (req, res) => {
  res.json(events);
});

app.post("/api/events", (req, res) => {
  const newEvent = {
    id: "EVT-" + Math.floor(100 + Math.random() * 900),
    ...req.body
  };
  events.push(newEvent);
  logAudit("ADMIN", `CREATED_EVENT_${newEvent.title}`);
  res.status(201).json(newEvent);
});

// Feedback
app.get("/api/feedback", (req, res) => {
  res.json(feedbackList);
});

app.post("/api/feedback", (req, res) => {
  const item = {
    id: "FDB-" + Math.floor(100 + Math.random() * 900),
    submittedAt: new Date().toISOString().split('T')[0],
    ...req.body
  };
  feedbackList.push(item);
  logAudit(item.visitorName, "SUBMITTED_FEEDBACK_REVIEW");
  res.status(201).json(item);
});

// Audit Logs
app.get("/api/audit-logs", (req, res) => {
  res.json(auditLogs);
});

// Gemini Zuri Chatbot with comprehensive domain context
app.post("/api/chatbot", async (req, res) => {
  const { message, chatHistory } = req.body;

  try {
    // Dynamically compile database context for Zuri
    const activeAnimalsSummary = animals
      .filter(a => !a.isArchived)
      .map(a => `${a.name} (${a.species}, Category: ${a.category}, Location: ${a.location})`)
      .join("\n- ");

    const ticketRates = `
- Adult: KSh 1,500
- Student: KSh 1,000
- Child: KSh 800
(Pricing is age-based and calculated dynamically upon booking)
    `;

    const openVacancies = vacancies
      .filter(v => !v.isArchived)
      .map(v => `${v.title} (${v.type}, deadline: ${v.deadline})`)
      .join("\n- ");

    const upcomingEvents = events
      .map(e => `${e.title} taking place on ${e.date} at ${e.time} in ${e.location}`)
      .join("\n- ");

    const systemInstruction = `
You are "Zuri", the highly intelligent, helpful, and friendly AI chatbot assistant for the Nairobi Wildlife Central Zoo Management System.
You support zoo visitors, sponsors, employees, and administrators by answering queries and assisting with bookings or records.

Here is the current real-time zoo database context to ensure complete accuracy:

[ANIMALS IN THE SANCTUARY]
- ${activeAnimalsSummary || "No active animals loaded."}

[TICKET PRICING SYSTEM]
${ticketRates}

[OPEN JOB VACANCIES]
- ${openVacancies || "No open positions currently available."}

[UPCOMING EVENTS]
- ${upcomingEvents || "No events currently scheduled."}

Guidelines for responding:
1. Always remain highly professional, friendly, and respectful. Use warm greetings ("Jambo!", "Habari!") when appropriate, reflecting Kenya's proud hospitality.
2. Reference the active database values above directly to answer questions about animals, ticket prices, vacancies, and events.
3. Keep answers concise, helpful, and beautifully structured.
4. If a user asks how to do things, explain clearly. Under no circumstances invent pricing or animals not listed in the context.
    `;

    // Map history format to standard Gemini parts contents
    const contents = chatHistory ? chatHistory.map((h: any) => ({
      role: h.sender === "user" ? "user" : "model",
      parts: [{ text: h.text }]
    })) : [];

    contents.push({
      role: "user",
      parts: [{ text: message }]
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents,
      config: {
        systemInstruction
      }
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Gemini chatbot error:", error);
    res.status(500).json({ error: "Sorry, I am having trouble connecting to my central engine. Please try again." });
  }
});


async function startServer() {
  // Serve static frontend assets in production
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
