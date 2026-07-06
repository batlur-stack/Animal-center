import React, { useState, useEffect, useRef } from "react";
import { User } from "../types";
import { 
  Camera, 
  Sparkles, 
  User as UserIcon, 
  Mail, 
  Save, 
  RefreshCw, 
  Palette, 
  Check, 
  Video, 
  VideoOff, 
  Trash2, 
  BadgeInfo,
  PawPrint,
  Star,
  Heart,
  Crown,
  Shield,
  Upload,
  UserCog
} from "lucide-react";

interface ProfileViewProps {
  currentUser: User;
  onUpdateProfile: (updatedUser: User) => void;
}

const GRADIENTS = [
  { name: "Sunset Gold", from: "#f59e0b", to: "#ec4899" },
  { name: "Ocean Breeze", from: "#3b82f6", to: "#06b6d4" },
  { name: "Emerald Mint", from: "#10b981", to: "#059669" },
  { name: "Purple Twilight", from: "#6366f1", to: "#a855f7" },
  { name: "Midnight Charcoal", from: "#1e293b", to: "#0f172a" },
  { name: "Coral Rose", from: "#f43f5e", to: "#fb7185" },
];

const ICONS = [
  { name: "None", value: "" },
  { name: "Animal Paw", value: "paw", icon: PawPrint },
  { name: "Sparkles", value: "sparkles", icon: Sparkles },
  { name: "Honor Star", value: "star", icon: Star },
  { name: "Sponsor Heart", value: "heart", icon: Heart },
  { name: "Royal Crown", value: "crown", icon: Crown },
  { name: "Shield Guardian", value: "shield", icon: Shield },
];

export default function ProfileView({ currentUser, onUpdateProfile }: ProfileViewProps) {
  // Profile form state
  const [fullName, setFullName] = useState(currentUser.fullName);
  const [email, setEmail] = useState(currentUser.email);
  const [avatar, setAvatar] = useState(currentUser.avatar || "");
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Avatar tabs: 'upload' | 'camera' | 'generator'
  const [avatarMethod, setAvatarMethod] = useState<"upload" | "camera" | "generator">("generator");

  // Camera state
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Generator state
  const [genInitials, setGenInitials] = useState(
    currentUser.fullName
      ? currentUser.fullName
          .split(" ")
          .map((n) => n[0])
          .join("")
          .slice(0, 3)
          .toUpperCase()
      : "ZOO"
  );
  const [selectedGradient, setSelectedGradient] = useState(GRADIENTS[0]);
  const [selectedIcon, setSelectedIcon] = useState("");

  // Refs for drawing custom generated avatar
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Auto-generate preview on canvas whenever parameters change
  useEffect(() => {
    if (avatarMethod === "generator") {
      drawGeneratedAvatar();
    }
  }, [genInitials, selectedGradient, selectedIcon, avatarMethod]);

  // Cleanup camera stream on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  // Stop camera helper
  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
    setCameraActive(false);
  };

  // Start camera helper
  const startCamera = async () => {
    setCameraError(null);
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { width: 320, height: 320, facingMode: "user" },
        audio: false,
      });
      setStream(mediaStream);
      setCameraActive(true);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err: any) {
      console.error("Camera access error:", err);
      setCameraError(
        "Could not access video camera. Please verify permission settings or try the placeholder generator."
      );
    }
  };

  // Capture image from camera feed
  const captureCamera = () => {
    if (!videoRef.current) return;
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 320;
      canvas.height = 320;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        // Draw the current video frame centered onto square canvas
        ctx.drawImage(videoRef.current, 0, 0, 320, 320);
        const dataUrl = canvas.toDataURL("image/png");
        setAvatar(dataUrl);
        setSuccessMsg("Snapshot captured successfully!");
        stopCamera();
      }
    } catch (err) {
      console.error(err);
      setCameraError("Failed to freeze video snapshot.");
    }
  };

  // Draw initials + gradient + decorative icon overlay on canvas
  const drawGeneratedAvatar = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const width = 320;
    const height = 320;
    canvas.width = width;
    canvas.height = height;

    // 1. Draw Gradient Background
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, selectedGradient.from);
    grad.addColorStop(1, selectedGradient.to);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // 2. Draw Subtle Concentric Geometrics
    ctx.strokeStyle = "rgba(255, 255, 255, 0.15)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(width / 2, height / 2, 130, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
    ctx.beginPath();
    ctx.arc(width / 2, height / 2, 90, 0, Math.PI * 2);
    ctx.stroke();

    // 3. Draw Selected Decorative Icon stamp (drawn in background / top)
    if (selectedIcon) {
      ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
      ctx.font = "bold 96px Arial";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      // Choose Unicode representations or standard emojis for custom symbols
      let iconChar = "🐾";
      if (selectedIcon === "paw") iconChar = "🐾";
      else if (selectedIcon === "sparkles") iconChar = "✨";
      else if (selectedIcon === "star") iconChar = "⭐";
      else if (selectedIcon === "heart") iconChar = "💖";
      else if (selectedIcon === "crown") iconChar = "👑";
      else if (selectedIcon === "shield") iconChar = "🛡️";

      ctx.fillText(iconChar, width / 2, height / 2 - 35);
    }

    // 4. Draw Initials
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    
    // Position text dynamically depending on whether icon is present
    const textY = selectedIcon ? height / 2 + 50 : height / 2;
    const fontSize = selectedIcon ? "bold 44px sans-serif" : "bold 64px sans-serif";
    
    ctx.font = fontSize;
    // Shadow effect
    ctx.shadowColor = "rgba(0, 0, 0, 0.25)";
    ctx.shadowBlur = 8;
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 3;
    
    ctx.fillText(genInitials, width / 2, textY);
  };

  // Convert canvas drawing to base64 image and set as avatar
  const applyGeneratedAvatar = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL("image/png");
    setAvatar(dataUrl);
    setSuccessMsg("Custom placeholder avatar applied!");
  };

  // Handle standard manual image upload
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg("Image size exceeds 5MB limit.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setAvatar(reader.result as string);
      setSuccessMsg("Uploaded image applied successfully!");
    };
    reader.onerror = () => {
      setErrorMsg("Error reading uploaded image file.");
    };
    reader.readAsDataURL(file);
  };

  // Save changes to mock backend API
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const response = await fetch(`/api/users/profile/${currentUser.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          avatar
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setErrorMsg(data.message || "Failed to save profile updates.");
        return;
      }

      onUpdateProfile(data);
      setSuccessMsg("Your profile information has been securely updated!");
    } catch (err) {
      console.error(err);
      setErrorMsg("Network or database connection issue. Profile not saved.");
    } finally {
      setIsSaving(false);
    }
  };

  // Helper to trigger hidden file inputs
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <div id="profile-settings-view" className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="border-b border-slate-200 pb-4 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 flex items-center gap-2 uppercase">
            <UserCog className="h-5 w-5 text-blue-600" />
            My Profile Information
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage your account security, alter display credentials, and capture or generate customized avatars.
          </p>
        </div>
      </div>

      {/* Alert panels */}
      {errorMsg && (
        <div className="bg-rose-50 border border-rose-200 rounded-lg p-3.5 text-xs text-rose-700 font-semibold flex items-start gap-2.5">
          <Shield className="h-4.5 w-4.5 text-rose-500 shrink-0 mt-0.5" />
          <p>{errorMsg}</p>
        </div>
      )}

      {successMsg && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-3.5 text-xs text-green-700 font-semibold flex items-start gap-2.5">
          <span className="w-2 h-2 bg-green-500 rounded-full mt-1.5 shrink-0 animate-pulse" />
          <p>{successMsg}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left column: Avatar Selector / Generator panel */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <h3 className="font-bold text-xs text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <Camera className="h-4 w-4 text-blue-600" />
                Profile Photo &amp; Avatar
              </h3>
              <span className="px-2 py-0.5 bg-slate-100 border border-slate-200 text-[9px] font-bold text-slate-500 rounded uppercase">
                Interactive
              </span>
            </div>

            <div className="p-6 flex flex-col items-center justify-center space-y-6">
              {/* Main Avatar Preview */}
              <div className="relative group">
                {avatar ? (
                  <img
                    src={avatar}
                    alt={fullName}
                    referrerPolicy="no-referrer"
                    className="w-36 h-36 rounded-full border-4 border-white shadow-md object-cover bg-slate-100"
                  />
                ) : (
                  <div className="w-36 h-36 rounded-full border-4 border-white shadow-md bg-slate-800 flex items-center justify-center text-white font-bold text-3xl uppercase">
                    {fullName ? fullName.slice(0, 2).toUpperCase() : "NK"}
                  </div>
                )}
                
                {/* Trash/Remove Avatar */}
                {avatar && (
                  <button
                    type="button"
                    onClick={() => {
                      setAvatar("");
                      setSuccessMsg("Avatar cleared. Your standard initials will be used.");
                    }}
                    className="absolute -bottom-1 -right-1 bg-rose-100 border border-rose-200 text-rose-600 hover:bg-rose-600 hover:text-white p-2 rounded-full shadow-md transition-colors cursor-pointer"
                    title="Remove Profile Image"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* Sub-tabs for selecting update method */}
              <div className="w-full grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-lg">
                <button
                  type="button"
                  onClick={() => {
                    setAvatarMethod("generator");
                    stopCamera();
                  }}
                  className={`py-1.5 text-[10px] font-bold uppercase rounded transition-colors cursor-pointer ${
                    avatarMethod === "generator"
                      ? "bg-white text-slate-900 shadow-3xs"
                      : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  Generator
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAvatarMethod("camera");
                    startCamera();
                  }}
                  className={`py-1.5 text-[10px] font-bold uppercase rounded transition-colors cursor-pointer ${
                    avatarMethod === "camera"
                      ? "bg-white text-slate-900 shadow-3xs"
                      : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  Live Camera
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAvatarMethod("upload");
                    stopCamera();
                  }}
                  className={`py-1.5 text-[10px] font-bold uppercase rounded transition-colors cursor-pointer ${
                    avatarMethod === "upload"
                      ? "bg-white text-slate-900 shadow-3xs"
                      : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  Upload
                </button>
              </div>

              {/* Method panel: Upload */}
              {avatarMethod === "upload" && (
                <div className="w-full text-center space-y-4">
                  <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 hover:border-blue-400 transition-colors bg-slate-50/50 flex flex-col items-center justify-center space-y-2">
                    <Upload className="h-8 w-8 text-slate-400" />
                    <p className="text-xs font-semibold text-slate-600">Select file from local system</p>
                    <p className="text-[10px] text-slate-400">Supports PNG, JPG, or WEBP (Max 5MB)</p>
                    
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleImageUpload}
                      accept="image/*"
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="mt-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold px-4 py-2 rounded shadow-3xs transition-all cursor-pointer"
                    >
                      Browse Images
                    </button>
                  </div>
                </div>
              )}

              {/* Method panel: Camera capture */}
              {avatarMethod === "camera" && (
                <div className="w-full text-center space-y-4">
                  {cameraError && (
                    <div className="bg-rose-50 border border-rose-100 rounded-lg p-3 text-[11px] text-rose-600 font-medium">
                      {cameraError}
                    </div>
                  )}

                  <div className="relative bg-slate-900 rounded-xl overflow-hidden aspect-square max-w-[240px] mx-auto border border-slate-800 flex items-center justify-center shadow-inner">
                    {cameraActive ? (
                      <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        muted
                        className="w-full h-full object-cover transform -scale-x-100"
                      />
                    ) : (
                      <div className="p-4 text-center space-y-2">
                        <VideoOff className="h-8 w-8 text-slate-600 mx-auto" />
                        <p className="text-xs font-semibold text-slate-400">Camera is offline</p>
                        <button
                          type="button"
                          onClick={startCamera}
                          className="text-[10px] bg-blue-600 text-white font-bold uppercase tracking-wider px-3 py-1.5 rounded cursor-pointer"
                        >
                          Enable Video Feed
                        </button>
                      </div>
                    )}

                    {cameraActive && (
                      <span className="absolute top-2.5 right-2.5 flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
                      </span>
                    )}
                  </div>

                  {cameraActive && (
                    <div className="flex gap-2 justify-center">
                      <button
                        type="button"
                        onClick={captureCamera}
                        className="flex items-center gap-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold uppercase tracking-wider rounded transition-colors cursor-pointer shadow-xs"
                      >
                        <Camera className="h-4 w-4" />
                        Capture Frame
                      </button>
                      <button
                        type="button"
                        onClick={stopCamera}
                        className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold uppercase tracking-wider rounded transition-colors cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Method panel: Placeholder customizer */}
              {avatarMethod === "generator" && (
                <div className="w-full space-y-4">
                  <div className="flex flex-col items-center">
                    {/* Real-time generator canvas preview */}
                    <div className="border border-slate-200 rounded-lg overflow-hidden bg-white shadow-xs p-1">
                      <canvas 
                        ref={canvasRef} 
                        className="w-40 h-40 rounded-md object-cover" 
                      />
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono mt-1">320x320 PNG Vector Canvas</span>
                  </div>

                  {/* Settings fields */}
                  <div className="space-y-3.5 text-xs font-semibold text-slate-600">
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                        Initials (Max 3 chars)
                      </label>
                      <input
                        type="text"
                        maxLength={3}
                        value={genInitials}
                        onChange={(e) => setGenInitials(e.target.value.toUpperCase())}
                        placeholder="NK"
                        className="w-full border border-slate-200 px-3 py-1.5 rounded bg-slate-50 focus:bg-white text-xs text-slate-700 font-semibold uppercase font-mono"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                        Background Palette Gradient
                      </label>
                      <div className="grid grid-cols-6 gap-2">
                        {GRADIENTS.map((grad, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() => setSelectedGradient(grad)}
                            title={grad.name}
                            style={{ background: `linear-gradient(135deg, ${grad.from}, ${grad.to})` }}
                            className={`w-8 h-8 rounded-full border-2 transition-transform cursor-pointer hover:scale-110 ${
                              selectedGradient.name === grad.name ? "border-slate-800 scale-105" : "border-transparent"
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                        Overlay Brand Stamp
                      </label>
                      <div className="flex flex-wrap gap-1.5">
                        {ICONS.map((ic) => {
                          const IconComp = ic.icon;
                          const isSelected = selectedIcon === ic.value;
                          return (
                            <button
                              key={ic.name}
                              type="button"
                              onClick={() => setSelectedIcon(ic.value)}
                              className={`px-2.5 py-1.5 border rounded text-[10px] font-bold transition-all flex items-center gap-1 cursor-pointer ${
                                isSelected
                                  ? "bg-slate-900 border-slate-900 text-white"
                                  : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                              }`}
                            >
                              {IconComp && <IconComp className="h-3 w-3" />}
                              <span>{ic.name}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={applyGeneratedAvatar}
                      className="w-full mt-2 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded text-xs font-bold uppercase tracking-wider shadow-2xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Check className="h-4 w-4" />
                      Apply Custom Placeholder
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right column: Main Profile Fields form */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/50">
            <h3 className="font-bold text-xs text-slate-800 uppercase tracking-wider">
              Profile &amp; Credentials Form
            </h3>
          </div>

          <form onSubmit={handleSaveProfile} className="p-6 space-y-4 text-xs font-semibold text-slate-600">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase">Account Identifier</label>
                <div className="mt-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono font-bold text-slate-400">
                  {currentUser.id}
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase">System Clearance Role</label>
                <div className="mt-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-500 font-bold uppercase">
                  {currentUser.role}
                </div>
              </div>
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase block">Full Legal Name *</label>
              <div className="relative mt-1">
                <UserIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Neil Kibet"
                  className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all shadow-3xs"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase block">Registered Email Address *</label>
              <div className="relative mt-1">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="neil@gmail.com"
                  className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all shadow-3xs"
                />
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-100 rounded-lg p-3.5 flex items-start gap-2.5 leading-relaxed text-[11px] text-slate-500">
              <BadgeInfo className="h-4.5 w-4.5 text-blue-500 shrink-0 mt-0.5" />
              <p>
                Updating your legal name or registered email address updates all existing records on your tickets, sponsorships, and system logs automatically. Be sure to double check before storing.
              </p>
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <button
                type="submit"
                disabled={isSaving}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-6 py-2.5 rounded text-xs font-bold uppercase tracking-wider transition-colors shadow-sm cursor-pointer"
              >
                {isSaving ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    Saving Changes...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    Save Profile Information
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
