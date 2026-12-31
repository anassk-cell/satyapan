"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Camera, CheckCircle2, Clock, MapPin, Upload } from "lucide-react";
import { DEPARTMENTS, getDepartmentForCategory } from "@/lib/seed-data";
import { useStore } from "@/lib/store";
import { CATEGORIES, type Complaint, type ComplaintCategory, type PriorityLevel } from "@/lib/types";
import { PortalShell } from "@/components/PortalShell";
import { LeafletMap } from "@/components/LeafletMap";
import { getSamplePhotosForCategory } from "@/lib/utils";

const WARDS = [
  "Shivajinagar",
  "Deccan Gymkhana",
  "FC Road",
  "Kothrud",
  "Hadapsar",
  "Aundh",
  "Viman Nagar",
  "Baner",
  "Swargate",
  "Koregaon Park",
  "Bibwewadi",
  "Camp",
  "Wakad",
  "Yerawada",
  "Katraj",
];

export default function FileComplaintPage() {
  const { fileComplaint } = useStore();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<ComplaintCategory>("Roads and potholes");
  const [departmentId, setDepartmentId] = useState("DEPT-ROADS");
  const [priority, setPriority] = useState<PriorityLevel>("High");
  const [ward, setWard] = useState("Shivajinagar");
  const [description, setDescription] = useState("");
  const [locationAddress, setLocationAddress] = useState(
    "Near College Road Gate, Shivajinagar, Pune"
  );
  const [picked, setPicked] = useState({ lat: 18.5308, lng: 73.8475 });
  const [photoUrl, setPhotoUrl] = useState("/images/pothole-before.jpg");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState<Complaint | null>(null);

  const selectedDept =
    DEPARTMENTS.find((d) => d.id === departmentId) ?? getDepartmentForCategory(category);

  const handleCategoryChange = (next: ComplaintCategory) => {
    setCategory(next);
    const dept = getDepartmentForCategory(next);
    setDepartmentId(dept.id);
    setPhotoUrl(getSamplePhotosForCategory(next).before);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPhotoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !locationAddress.trim()) {
      setError("Please fill in complaint title, description, and location.");
      return;
    }
    setError("");
    const created = fileComplaint({
      title,
      category,
      departmentId,
      description,
      locationAddress,
      ward,
      lat: picked.lat,
      lng: picked.lng,
      photoUrl,
      priority,
    });
    setSubmitted(created);
  };

  if (submitted) {
    return (
      <PortalShell portal="citizen">
        <div className="mx-auto max-w-2xl py-8">
          <div className="rounded-md border border-[#B7D7C1] bg-white p-8 shadow-sm text-center space-y-5">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-[#166534]">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#9A3412]">
                Grievance Registered Successfully
              </p>
              <h1 className="mt-1 text-3xl font-semibold font-display text-[#1C1917] font-mono">
                {submitted.id}
              </h1>
              <p className="mt-2 text-sm font-semibold text-[#292524]">{submitted.title}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left rounded-md bg-[#F6F4EF] border border-[#DDD7CB] p-4 text-xs">
              <div>
                <p className="text-slate-400 font-semibold uppercase">Assigned Department</p>
                <p className="mt-0.5 font-bold text-[#1C1917]">{submitted.departmentName}</p>
              </div>
              <div>
                <p className="text-slate-400 font-semibold uppercase">Expected SLA Window</p>
                <p className="mt-0.5 font-bold text-[#9A3412] flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" /> {selectedDept.slaHours} hours
                </p>
              </div>
              <div>
                <p className="text-slate-400 font-semibold uppercase">Current Status</p>
                <p className="mt-0.5 font-bold text-[#1C1917]">{submitted.status}</p>
              </div>
              <div>
                <p className="text-slate-400 font-semibold uppercase">Verification Policy</p>
                <p className="mt-0.5 font-bold text-[#9A3412]">Citizen confirmation required</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <Link
                href={`/citizen/complaints/${submitted.id}`}
                className="inline-flex items-center justify-center gap-2 rounded-md bg-[#1C1917] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#292524]"
              >
                Track {submitted.id} <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href={`/officer/complaints/${submitted.id}`}
                className="inline-flex items-center justify-center gap-2 rounded-md border border-[#DDD7CB] bg-white px-5 py-2.5 text-sm font-bold text-[#1C1917] hover:bg-[#F6F4EF]"
              >
                Open in Officer Portal
              </Link>
            </div>
          </div>
        </div>
      </PortalShell>
    );
  }

  return (
    <PortalShell portal="citizen">
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold font-display text-[#1C1917]">
            File a New Complaint
          </h1>
          <p className="mt-1 text-sm text-[#44403C]">
            Include an original site photograph and pin the exact location so repair proof can be
            verified against it later.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-xs font-bold text-red-700">
              {error}
            </div>
          )}

          <div className="rounded-md border border-[#DDD7CB] bg-white p-6 shadow-xs space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-[#292524] mb-1.5">
                  Complaint Title *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Pothole near college road bus stop"
                  className="w-full rounded-md border border-[#C4BCB0] px-3.5 py-2.5 text-sm focus:border-[#9A3412] focus:ring-2 focus:ring-blue-100 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#292524] mb-1.5">
                  Category *
                </label>
                <select
                  value={category}
                  onChange={(e) => handleCategoryChange(e.target.value as ComplaintCategory)}
                  className="w-full rounded-md border border-[#C4BCB0] px-3.5 py-2.5 text-sm bg-white focus:border-[#9A3412] outline-none"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#292524] mb-1.5">
                  Assigned Department (Auto-routed)
                </label>
                <select
                  value={departmentId}
                  onChange={(e) => setDepartmentId(e.target.value)}
                  className="w-full rounded-md border border-[#C4BCB0] px-3.5 py-2.5 text-sm bg-white focus:border-[#9A3412] outline-none"
                >
                  {DEPARTMENTS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} (SLA: {d.slaHours}h)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#292524] mb-1.5">
                  Ward / Locality *
                </label>
                <select
                  value={ward}
                  onChange={(e) => setWard(e.target.value)}
                  className="w-full rounded-md border border-[#C4BCB0] px-3.5 py-2.5 text-sm bg-white focus:border-[#9A3412] outline-none"
                >
                  {WARDS.map((w) => (
                    <option key={w} value={w}>
                      {w}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#292524] mb-1.5">
                  Urgency / Priority
                </label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as PriorityLevel)}
                  className="w-full rounded-md border border-[#C4BCB0] px-3.5 py-2.5 text-sm bg-white focus:border-[#9A3412] outline-none"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical (Safety Hazard)</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-[#292524] mb-1.5">
                  Description of the Issue *
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe size, severity, duration, and any safety risk to citizens..."
                  className="w-full rounded-md border border-[#C4BCB0] px-3.5 py-2.5 text-sm focus:border-[#9A3412] focus:ring-2 focus:ring-blue-100 outline-none"
                />
              </div>
            </div>
          </div>

          {/* Location Picker */}
          <div className="rounded-md border border-[#DDD7CB] bg-white p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-[#9A3412]" />
                <h2 className="text-base font-semibold font-display text-[#1C1917]">
                  Pin Exact Location on Map
                </h2>
              </div>
              <span className="font-mono text-xs font-semibold text-[#57534E] bg-[#EFECE5] px-2.5 py-1 rounded-md">
                {picked.lat.toFixed(4)}, {picked.lng.toFixed(4)}
              </span>
            </div>
            <input
              type="text"
              value={locationAddress}
              onChange={(e) => setLocationAddress(e.target.value)}
              placeholder="Landmark / street address"
              className="w-full rounded-md border border-[#C4BCB0] px-3.5 py-2.5 text-sm focus:border-[#9A3412] outline-none"
            />
            <LeafletMap
              mode="picker"
              center={[picked.lat, picked.lng]}
              zoom={13}
              pickedLocation={picked}
              onPickLocation={(lat, lng) => setPicked({ lat, lng })}
              height="300px"
            />
            <p className="text-[11px] text-[#57534E]">
              Click anywhere on the map to adjust the complaint pin. Your exact street address is
              never shown on the Public Dashboard.
            </p>
          </div>

          {/* Evidence Photo Upload */}
          <div className="rounded-md border border-[#DDD7CB] bg-white p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2">
              <Camera className="h-5 w-5 text-[#9A3412]" />
              <h2 className="text-base font-semibold font-display text-[#1C1917]">
                Upload Original Photograph (&ldquo;Before&rdquo; Baseline)
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              <div className="aspect-[16/10] rounded-md overflow-hidden border border-[#DDD7CB] bg-[#EFECE5]">
                <img
                  src={photoUrl}
                  alt="Complaint baseline preview"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="space-y-3">
                <label className="flex flex-col items-center justify-center rounded-md border-2 border-dashed border-[#C4BCB0] bg-[#F6F4EF] p-5 text-center cursor-pointer hover:border-[#9A3412] hover:bg-[#EFECE5]/40 transition">
                  <Upload className="h-6 w-6 text-slate-400" />
                  <span className="mt-2 text-xs font-bold text-[#1C1917]">
                    Choose photo from device
                  </span>
                  <span className="text-[11px] text-[#57534E]">JPG, PNG, or WEBP</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="sr-only"
                  />
                </label>
                <div className="text-[11px] text-[#57534E]">
                  <p className="font-semibold text-[#292524] mb-1">Or quick-fill sample photo:</p>
                  <div className="flex flex-wrap gap-1.5">
                    {["Roads and potholes", "Streetlights", "Garbage and sanitation", "Water supply", "Drainage"].map(
                      (cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setPhotoUrl(getSamplePhotosForCategory(cat).before)}
                          className="rounded-md border border-[#DDD7CB] bg-white px-2 py-1 text-[10px] font-semibold hover:bg-[#F6F4EF] cursor-pointer"
                        >
                          {cat.split(" ")[0]}
                        </button>
                      )
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 pt-2 flex-wrap">
            <p className="text-xs text-[#57534E]">
              Expected SLA response: <strong>{selectedDept.slaHours} hours</strong> • Verification
              remains in your hands.
            </p>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-md bg-[#9A3412] px-7 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#7C2D12] transition cursor-pointer"
            >
              Submit Complaint &amp; Generate ID <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </form>
      </div>
    </PortalShell>
  );
}
