import { useState } from "react";
import { Code2, Database, Copy, Check, Search, Cpu } from "lucide-react";

interface CodeSnippet {
  title: string;
  category: "VB_Classes" | "DAL_Modules" | "SQL_Schema" | "AI_Zuri";
  filename: string;
  description: string;
  code: string;
}

export default function DeveloperHub() {
  const [activeTab, setActiveTab] = useState<"all" | "VB_Classes" | "DAL_Modules" | "SQL_Schema" | "AI_Zuri">("all");
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const handleCopy = (code: string, index: number) => {
    navigator.clipboard.writeText(code);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const snippets: CodeSnippet[] = [
    {
      title: "MS Access Database Schema (DDL)",
      category: "SQL_Schema",
      filename: "schema.sql",
      description: "Complete SQL DDL script to generate tables, primary keys, foreign keys, and indexes for MS Access (.accdb) or MS SQL Server.",
      code: `-- -------------------------------------------------------------
-- ZOO MANAGEMENT SYSTEM - MS ACCESS SCHEMA DEFINITION
-- -------------------------------------------------------------

-- Table: tblUsers
CREATE TABLE tblUsers (
    UserID VARCHAR(50) NOT NULL PRIMARY KEY,
    Email VARCHAR(100) NOT NULL UNIQUE,
    FullName VARCHAR(100) NOT NULL,
    PasswordHash VARCHAR(64) NOT NULL, -- SHA-256 Hash
    UserRole VARCHAR(20) NOT NULL, -- ADMIN, EMPLOYEE, VISITOR, SPONSOR
    AccountStatus VARCHAR(20) NOT NULL DEFAULT 'PENDING', -- PENDING, ACTIVE, DEACTIVATED
    FailedAttempts INT NOT NULL DEFAULT 0
);

-- Table: tblAnimals
CREATE TABLE tblAnimals (
    AnimalID VARCHAR(50) NOT NULL PRIMARY KEY,
    Name VARCHAR(100) NOT NULL,
    Species VARCHAR(100) NOT NULL,
    Category VARCHAR(50) NOT NULL, -- Mammals, Birds, Reptiles, etc.
    Location VARCHAR(100) NOT NULL, -- Jungle Exhibit, Savanna Zone, etc.
    ImagePath VARCHAR(255) NULL,
    IsWatchlist BIT NOT NULL DEFAULT 0,
    IsAnimalOfTheWeek BIT NOT NULL DEFAULT 0,
    IsArchived BIT NOT NULL DEFAULT 0
);

-- Table: tblHealthRecords
CREATE TABLE tblHealthRecords (
    RecordID VARCHAR(50) NOT NULL PRIMARY KEY,
    AnimalID VARCHAR(50) NOT NULL,
    RecordDate DATE NOT NULL,
    RecordNote TEXT NOT NULL,
    Veterinarian VARCHAR(100) NOT NULL,
    FOREIGN KEY (AnimalID) REFERENCES tblAnimals(AnimalID) ON DELETE CASCADE
);

-- Table: tblFeedingSchedules
CREATE TABLE tblFeedingSchedules (
    ScheduleID VARCHAR(50) NOT NULL PRIMARY KEY,
    AnimalID VARCHAR(50) NOT NULL,
    FeedingTime VARCHAR(20) NOT NULL, -- e.g. "09:00 AM"
    FoodType VARCHAR(100) NOT NULL,
    Quantity VARCHAR(50) NOT NULL,
    FOREIGN KEY (AnimalID) REFERENCES tblAnimals(AnimalID) ON DELETE CASCADE
);

-- Table: tblTickets
CREATE TABLE tblTickets (
    TicketID VARCHAR(50) NOT NULL PRIMARY KEY,
    VisitorName VARCHAR(100) NOT NULL,
    VisitorEmail VARCHAR(100) NOT NULL,
    VisitDate DATE NOT NULL,
    AdultsCount INT NOT NULL DEFAULT 0,
    StudentsCount INT NOT NULL DEFAULT 0,
    ChildrenCount INT NOT NULL DEFAULT 0,
    TotalPrice DECIMAL(18,2) NOT NULL,
    BookingStatus VARCHAR(20) NOT NULL DEFAULT 'PAID' -- PAID, CANCELLED
);

-- Table: tblSponsorships
CREATE TABLE tblSponsorships (
    SponsorshipID VARCHAR(50) NOT NULL PRIMARY KEY,
    SponsorName VARCHAR(100) NOT NULL,
    SponsorEmail VARCHAR(100) NOT NULL,
    AnimalID VARCHAR(50) NOT NULL,
    Tier VARCHAR(20) NOT NULL, -- Gold, Silver, Bronze
    Amount DECIMAL(18,2) NOT NULL,
    SponsorshipStatus VARCHAR(50) NOT NULL DEFAULT 'Pending Approval', -- Draft, Pending Approval, Approved, Rejected, Expired
    SubmittedAt DATE NOT NULL,
    FOREIGN KEY (AnimalID) REFERENCES tblAnimals(AnimalID)
);

-- Table: tblVacancies
CREATE TABLE tblVacancies (
    VacancyID VARCHAR(50) NOT NULL PRIMARY KEY,
    Title VARCHAR(100) NOT NULL,
    Description TEXT NOT NULL,
    VacancyType VARCHAR(50) NOT NULL, -- Full-Time, Part-Time, Contract
    Deadline DATE NOT NULL,
    IsArchived BIT NOT NULL DEFAULT 0
);

-- Table: tblJobApplications
CREATE TABLE tblJobApplications (
    ApplicationID VARCHAR(50) NOT NULL PRIMARY KEY,
    VacancyID VARCHAR(50) NOT NULL,
    ApplicantName VARCHAR(100) NOT NULL,
    ApplicantEmail VARCHAR(100) NOT NULL,
    CVFileName VARCHAR(255) NOT NULL,
    SubmittedAt DATE NOT NULL,
    FOREIGN KEY (VacancyID) REFERENCES tblVacancies(VacancyID) ON DELETE CASCADE
);

-- Table: tblFeedback
CREATE TABLE tblFeedback (
    FeedbackID VARCHAR(50) NOT NULL PRIMARY KEY,
    VisitorName VARCHAR(100) NOT NULL,
    Rating INT NOT NULL, -- 1 to 5
    Comment TEXT NOT NULL,
    SubmittedAt DATE NOT NULL
);

-- Table: tblAuditLogs
CREATE TABLE tblAuditLogs (
    LogID VARCHAR(50) NOT NULL PRIMARY KEY,
    TimestampStamp DATETIME NOT NULL,
    Email VARCHAR(100) NOT NULL,
    ActionTaken VARCHAR(255) NOT NULL,
    IPAddress VARCHAR(50) NOT NULL
);`
    },
    {
      title: "Security & SHA-256 Encryption Class",
      category: "VB_Classes",
      filename: "SecurityHelper.vb",
      description: "Generates secure SHA-256 hashes to encrypt user passwords in compliance with the Data Protection ACT.",
      code: `Imports System.Security.Cryptography
Imports System.Text

Public Class SecurityHelper
    ''' <summary>
    ''' Encrypts a plain text password using SHA-256 cryptography.
    ''' </summary>
    Public Shared Function HashPassword(password As String) As String
        If String.IsNullOrEmpty(password) Then Return String.Empty
        
        Using sha256Hash As SHA256 = SHA256.Create()
            ' Convert the input string to a byte array and compute the hash.
            Dim bytes As Byte() = sha256Hash.ComputeHash(Encoding.UTF8.GetBytes(password))
            
            ' Convert byte array to a hexadecimal string.
            Dim builder As New StringBuilder()
            For i As Integer = 0 To bytes.Length - 1
                builder.Append(bytes(i).ToString("x2"))
            Next
            Return builder.ToString()
        End Using
    End Function
End Class`
    },
    {
      title: "User Authenticator & Session Manager DAL",
      category: "DAL_Modules",
      filename: "UserDAL.vb",
      description: "Manages MS Access user queries, handles login audits, incremental lockout tracking, and secure role checking.",
      code: `Imports System.Data.OleDb

Public Class UserDAL
    Private Const ConnString As String = "Provider=Microsoft.ACE.OLEDB.12.0;Data Source=|DataDirectory|\\dbWildlife.accdb;Persist Security Info=False;"

    ''' <summary>
    ''' Attempts login. Standard lockouts after 3 consecutive failed login attempts.
    ''' </summary>
    Public Shared Function AttemptLogin(email As String, rawPassword As String, ByRef errorMessage As String) As UserSession
        Dim session As UserSession = Nothing
        Dim hashedPassword As String = SecurityHelper.HashPassword(rawPassword)

        Using conn As New OleDbConnection(ConnString)
            Dim query As String = "SELECT UserID, FullName, PasswordHash, UserRole, AccountStatus, FailedAttempts FROM tblUsers WHERE Email = ?"
            Using cmd As New OleDbCommand(query, conn)
                cmd.Parameters.AddWithValue("?", email)
                
                Try
                    conn.Open()
                    Using reader As OleDbDataReader = cmd.ExecuteReader()
                        If reader.Read() Then
                            Dim userId As String = reader("UserID").ToString()
                            Dim fullName As String = reader("FullName").ToString()
                            Dim dbHash As String = reader("PasswordHash").ToString()
                            Dim role As String = reader("UserRole").ToString()
                            Dim status As String = reader("AccountStatus").ToString()
                            Dim failedCount As Integer = Convert.ToInt32(reader("FailedAttempts"))

                            ' Check deactivation
                            If status = "DEACTIVATED" Then
                                errorMessage = "Your account has been locked or deactivated. Please contact administrator."
                                LogAudit(email, "LOGIN_BLOCKED_DEACTIVATED")
                                Return Nothing
                            End If

                            ' Check pending
                            If status = "PENDING" Then
                                errorMessage = "Your account is pending registration approval."
                                Return Nothing
                            End If

                            ' Password match validation
                            If dbHash = hashedPassword Then
                                ' Reset failed attempts
                                ResetFailedAttempts(userId)
                                LogAudit(email, "LOGIN_SUCCESS")
                                session = New UserSession() With {
                                    .UserID = userId,
                                    .Email = email,
                                    .FullName = fullName,
                                    .Role = role,
                                    .Status = status
                                }
                            Else
                                ' Increment failed count
                                failedCount += 1
                                UpdateFailedAttempts(userId, failedCount)
                                
                                If failedCount >= 3 Then
                                    LockoutUser(userId)
                                    errorMessage = "Account locked out due to 3 consecutive failed attempts!"
                                    LogAudit(email, "ACCOUNT_LOCKOUT_MAX_ATTEMPTS")
                                Else
                                    errorMessage = "Incorrect password! Attempt " & failedCount & " of 3."
                                    LogAudit(email, "LOGIN_FAILED_INCORRECT_PASSWORD")
                                End If
                            End If
                        Else
                            errorMessage = "Email not found."
                            LogAudit(email, "LOGIN_FAILED_EMAIL_NOT_FOUND")
                        End If
                    End Using
                Catch ex As Exception
                    errorMessage = "Database Error: " & ex.Message
                End Try
            End Using
        End Using

        Return session
    End Function

    Private Shared Sub UpdateFailedAttempts(userId As String, count As Integer)
        Using conn As New OleDbConnection(ConnString)
            Dim sql As String = "UPDATE tblUsers SET FailedAttempts = ? WHERE UserID = ?"
            Using cmd As New OleDbCommand(sql, conn)
                cmd.Parameters.AddWithValue("?", count)
                cmd.Parameters.AddWithValue("?", userId)
                conn.Open()
                cmd.ExecuteNonQuery()
            End Using
        End Using
    End Sub

    Private Shared Sub ResetFailedAttempts(userId As String)
        UpdateFailedAttempts(userId, 0)
    End Sub

    Private Shared Sub LockoutUser(userId As String)
        Using conn As New OleDbConnection(ConnString)
            Dim sql As String = "UPDATE tblUsers SET AccountStatus = 'DEACTIVATED', FailedAttempts = 3 WHERE UserID = ?"
            Using cmd As New OleDbCommand(sql, conn)
                cmd.Parameters.AddWithValue("?", userId)
                conn.Open()
                cmd.ExecuteNonQuery()
            End Using
        End Using
    End Sub

    Public Shared Sub LogAudit(email As String, action As String)
        Using conn As New OleDbConnection(ConnString)
            Dim sql As String = "INSERT INTO tblAuditLogs (LogID, TimestampStamp, Email, ActionTaken, IPAddress) VALUES (?, ?, ?, ?, ?)"
            Using cmd As New OleDbCommand(sql, conn)
                cmd.Parameters.AddWithValue("?", "AUD" & Guid.NewGuid().ToString().Substring(0, 8))
                cmd.Parameters.AddWithValue("?", DateTime.Now)
                cmd.Parameters.AddWithValue("?", email)
                cmd.Parameters.AddWithValue("?", action)
                cmd.Parameters.AddWithValue("?", "127.0.0.1")
                Try
                    conn.Open()
                    cmd.ExecuteNonQuery()
                Catch ex As Exception
                    ' Fail silently or log
                End Try
            End Using
        End Using
    End Sub
End Class

Public Class UserSession
    Public Property UserID As String
    Public Property Email As String
    Public Property FullName As String
    Public Property Role As String
    Public Property Status As String
End Class`
    },
    {
      title: "Animal Tracking & Medical Ledger DAL",
      category: "DAL_Modules",
      filename: "AnimalDAL.vb",
      description: "Implements basic CRUD actions for tracking animals, managing health observations, feeding plans, and archiving.",
      code: `Imports System.Data.OleDb

Public Class AnimalDAL
    Private Const ConnString As String = "Provider=Microsoft.ACE.OLEDB.12.0;Data Source=|DataDirectory|\\dbWildlife.accdb;Persist Security Info=False;"

    Public Shared Function AddAnimal(name As String, species As String, category As String, location As String, imagePath As String) As Boolean
        Using conn As New OleDbConnection(ConnString)
            Dim sql As String = "INSERT INTO tblAnimals (AnimalID, Name, Species, Category, Location, ImagePath, IsWatchlist, IsAnimalOfTheWeek, IsArchived) VALUES (?, ?, ?, ?, ?, ?, 0, 0, 0)"
            Using cmd As New OleDbCommand(sql, conn)
                cmd.Parameters.AddWithValue("?", "ANM" & Guid.NewGuid().ToString().Substring(0, 8))
                cmd.Parameters.AddWithValue("?", name)
                cmd.Parameters.AddWithValue("?", species)
                cmd.Parameters.AddWithValue("?", category)
                cmd.Parameters.AddWithValue("?", location)
                cmd.Parameters.AddWithValue("?", imagePath)
                
                conn.Open()
                Return cmd.ExecuteNonQuery() > 0
            End Using
        End Using
    End Function

    Public Shared Function AddHealthRecord(animalId As String, note As String, vet As String) As Boolean
        Using conn As New OleDbConnection(ConnString)
            Dim sql As String = "INSERT INTO tblHealthRecords (RecordID, AnimalID, RecordDate, RecordNote, Veterinarian) VALUES (?, ?, ?, ?, ?)"
            Using cmd As New OleDbCommand(sql, conn)
                cmd.Parameters.AddWithValue("?", "HLT" & Guid.NewGuid().ToString().Substring(0, 8))
                cmd.Parameters.AddWithValue("?", animalId)
                cmd.Parameters.AddWithValue("?", DateTime.Today)
                cmd.Parameters.AddWithValue("?", note)
                cmd.Parameters.AddWithValue("?", vet)
                
                conn.Open()
                Return cmd.ExecuteNonQuery() > 0
            End Using
        End Using
    End Function

    Public Shared Function ArchiveAnimal(animalId As String) As Boolean
        Using conn As New OleDbConnection(ConnString)
            Dim sql As String = "UPDATE tblAnimals SET IsArchived = 1 WHERE AnimalID = ?"
            Using cmd As New OleDbCommand(sql, conn)
                cmd.Parameters.AddWithValue("?", animalId)
                conn.Open()
                Return cmd.ExecuteNonQuery() > 0
            End Using
        End Using
    End Function
End Class`
    },
    {
      title: "Ticket Booking pricing module (KSh)",
      category: "DAL_Modules",
      filename: "TicketDAL.vb",
      description: "Calculates age-based tickets dynamically (Adult=KSh 1,500, Student=KSh 1,000, Child=KSh 800) and commits to Access.",
      code: `Imports System.Data.OleDb

Public Class TicketDAL
    Private Const ConnString As String = "Provider=Microsoft.ACE.OLEDB.12.0;Data Source=|DataDirectory|\\dbWildlife.accdb;Persist Security Info=False;"

    Public Shared Function CalculateTotalPrice(adults As Integer, students As Integer, children As Integer) As Decimal
        Return (adults * 1500) + (students * 1000) + (children * 800)
    End Function

    Public Shared Function SaveBooking(visitorName As String, email As String, visitDate As DateTime, adults As Integer, students As Integer, children As Integer) As String
        Dim totalPrice As Decimal = CalculateTotalPrice(adults, students, children)
        Dim ticketId As String = "TKB" & Math.Floor(1000 + Rnd() * 9000).ToString()

        Using conn As New OleDbConnection(ConnString)
            Dim sql As String = "INSERT INTO tblTickets (TicketID, VisitorName, VisitorEmail, VisitDate, AdultsCount, StudentsCount, ChildrenCount, TotalPrice, BookingStatus) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'PAID')"
            Using cmd As New OleDbCommand(sql, conn)
                cmd.Parameters.AddWithValue("?", ticketId)
                cmd.Parameters.AddWithValue("?", visitorName)
                cmd.Parameters.AddWithValue("?", email)
                cmd.Parameters.AddWithValue("?", visitDate)
                cmd.Parameters.AddWithValue("?", adults)
                cmd.Parameters.AddWithValue("?", students)
                cmd.Parameters.AddWithValue("?", children)
                cmd.Parameters.AddWithValue("?", totalPrice)

                conn.Open()
                cmd.ExecuteNonQuery()
            End Using
        End Using
        Return ticketId
    End Function
End Class`
    },
    {
      title: "Sponsorship State-Machine & Approval Module",
      category: "DAL_Modules",
      filename: "SponsorshipDAL.vb",
      description: "Manages sponsorship lifecycle transitions (Draft -> Pending Approval -> Approved/Rejected -> Active -> Expired).",
      code: `Imports System.Data.OleDb

Public Class SponsorshipDAL
    Private Const ConnString As String = "Provider=Microsoft.ACE.OLEDB.12.0;Data Source=|DataDirectory|\\dbWildlife.accdb;Persist Security Info=False;"

    Public Shared Function SubmitSponsorship(name As String, email As String, animalId As String, tier As String, amount As Decimal) As Boolean
        Using conn As New OleDbConnection(ConnString)
            Dim sql As String = "INSERT INTO tblSponsorships (SponsorshipID, SponsorName, SponsorEmail, AnimalID, Tier, Amount, SponsorshipStatus, SubmittedAt) VALUES (?, ?, ?, ?, ?, ?, 'Pending Approval', ?)"
            Using cmd As New OleDbCommand(sql, conn)
                cmd.Parameters.AddWithValue("?", "SPO" & Guid.NewGuid().ToString().Substring(0, 8))
                cmd.Parameters.AddWithValue("?", name)
                cmd.Parameters.AddWithValue("?", email)
                cmd.Parameters.AddWithValue("?", animalId)
                cmd.Parameters.AddWithValue("?", tier)
                cmd.Parameters.AddWithValue("?", amount)
                cmd.Parameters.AddWithValue("?", DateTime.Today)

                conn.Open()
                Return cmd.ExecuteNonQuery() > 0
            End Using
        End Using
    End Function

    Public Shared Function UpdateStatus(sponsorshipId As String, newStatus As String) As Boolean
        Using conn As New OleDbConnection(ConnString)
            Dim sql As String = "UPDATE tblSponsorships SET SponsorshipStatus = ? WHERE SponsorshipID = ?"
            Using cmd As New OleDbCommand(sql, conn)
                cmd.Parameters.AddWithValue("?", newStatus)
                cmd.Parameters.AddWithValue("?", sponsorshipId)

                conn.Open()
                Return cmd.ExecuteNonQuery() > 0
            End Using
        End Using
    End Function
End Class`
    },
    {
      title: "Zuri AI Chatbot Integration Client",
      category: "AI_Zuri",
      filename: "ZuriEngine.vb",
      description: "VB.NET class to fetch conversational AI recommendations from our custom Express API proxy server.",
      code: `Imports System.Net.Http
Imports System.Text
Imports System.Web.Script.Serialization ' Requires Reference System.Web.Extensions

Public Class ZuriEngine
    Private Shared ReadOnly client As New HttpClient()
    Private Const ApiUrl As String = "https://ais-dev-j55bmoidn4meyjd3tqhqya-472844185191.europe-west2.run.app/api/chatbot"

    Public Async Function GetZuriResponse(userMessage As String) As Threading.Tasks.Task(Of String)
        Try
            ' Create JSON request payload
            Dim serializer As New JavaScriptSerializer()
            Dim payload As New Dictionary(Of String, Object)() From {
                {"message", userMessage}
            }
            Dim jsonPayload As String = serializer.Serialize(payload)
            Dim content As New StringContent(jsonPayload, Encoding.UTF8, "application/json")

            ' Dispatch request to full-stack secure API proxy
            Dim response As HttpResponseMessage = Await client.PostAsync(ApiUrl, content)
            If response.IsSuccessStatusCode Then
                Dim jsonResponse As String = Await response.Content.ReadAsStringAsync()
                Dim result As Dictionary(Of String, Object) = serializer.Deserialize(Of Dictionary(Of String, Object))(jsonResponse)
                If result.ContainsKey("text") Then
                    Return result("text").ToString()
                End If
            End If
            Return "Samahani, Zuri chatbot engine returned a connectivity issue. Please try again."
        Catch ex As Exception
            Return "Error communicating with Zuri Engine: " & ex.Message
        End Try
    End Function
End Class`
    }
  ];

  const filteredSnippets = snippets.filter(s => {
    const matchesTab = activeTab === "all" || s.category === activeTab;
    const matchesSearch = s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          s.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          s.filename.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  return (
    <div id="developer-hub" className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 flex items-center gap-2 uppercase">
            <Code2 className="h-5 w-5 text-blue-600" />
            Enterprise VB.NET &amp; MS Access Library
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Production-grade Visual Basic classes, database tables (OleDB DAL), and SQL schemas meticulously compiled for Neil's Final Year Project.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-full">
          <Cpu className="h-4 w-4 text-slate-600" />
          <span className="text-xs font-semibold text-slate-700">KCA University • Tech Stack Verified</span>
        </div>
      </div>

      {/* Filter and Search Controls */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search filenames, tables, or VB.NET functions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all shadow-sm"
          />
        </div>

        <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {(["all", "SQL_Schema", "VB_Classes", "DAL_Modules", "AI_Zuri"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === tab
                  ? "bg-slate-900 text-white"
                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              {tab === "all" && "All Code"}
              {tab === "SQL_Schema" && "Access DDL"}
              {tab === "VB_Classes" && "VB Classes"}
              {tab === "DAL_Modules" && "DAL / OleDB"}
              {tab === "AI_Zuri" && "Zuri Engine"}
            </button>
          ))}
        </div>
      </div>

      {/* Snippets list */}
      <div className="grid grid-cols-1 gap-6">
        {filteredSnippets.map((snippet, idx) => (
          <div key={idx} className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm flex flex-col">
            <div className="bg-slate-50 px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider border ${
                    snippet.category === "SQL_Schema" ? "bg-purple-50 text-purple-700 border-purple-200" :
                    snippet.category === "VB_Classes" ? "bg-blue-50 text-blue-700 border-blue-200" :
                    snippet.category === "DAL_Modules" ? "bg-cyan-50 text-cyan-700 border-cyan-200" :
                    "bg-amber-50 text-amber-700 border-amber-200"
                  }`}>
                    {snippet.category.replace("_", " ")}
                  </span>
                  <span className="font-mono text-xs font-semibold text-slate-600 bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded">{snippet.filename}</span>
                </div>
                <h3 className="text-sm font-semibold text-slate-900 mt-1">{snippet.title}</h3>
                <p className="text-xs text-slate-500 mt-0.5">{snippet.description}</p>
              </div>

              <button
                onClick={() => handleCopy(snippet.code, idx)}
                className="self-start sm:self-center flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg text-xs font-medium text-slate-600 transition-colors shadow-sm cursor-pointer"
              >
                {copiedIndex === idx ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-green-500" />
                    <span className="text-green-600 font-semibold text-xs">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span className="text-xs">Copy Code</span>
                  </>
                )}
              </button>
            </div>

            <div className="relative flex-1">
              <pre className="p-5 overflow-auto text-xs font-mono text-slate-300 bg-slate-950 max-h-[400px] leading-relaxed select-all border-t border-slate-200">
                <code>{snippet.code}</code>
              </pre>
            </div>
          </div>
        ))}

        {filteredSnippets.length === 0 && (
          <div className="text-center py-12 bg-white border border-slate-200 rounded-xl">
            <p className="text-xs text-slate-500">No source code files match your query.</p>
          </div>
        )}
      </div>
    </div>
  );
}
