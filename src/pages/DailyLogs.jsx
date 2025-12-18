import React, { useMemo, useState } from "react";
import { auth, db } from "../lib/firebase";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { getDoc, doc as docRef } from "firebase/firestore";


import { useNavigate } from "react-router-dom";
import AppLayout from "../layouts/AppLayout";

export default function DailyLogs() {
  const navigate = useNavigate();
  const today = new Date().toISOString().slice(0, 10);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // TEMP: units list (later we’ll fetch from Firestore)
  const units = [
    { id: "field-a", name: "Crop Field A" },
    { id: "pen-1", name: "Poultry Pen 1" },
    { id: "pond-1", name: "Fish Pond 1" },
  ];

  const [form, setForm] = useState({
    date: today,
    unitId: units[0]?.id || "",
    activities: "",
    outputQty: "",
    outputUnit: "kg", // kg | bags | crates | liters | units
    issues: "",
  });

  const disabled = useMemo(() => {
    if (!form.date) return true;
    if (!form.unitId) return true;
    if (!form.activities.trim()) return true;
    return false;
  }, [form]);

 const handleSubmit = async (e) => {
  e.preventDefault();
  setError("");

  const user = auth.currentUser;
  if (!user) {
    setError("You must be logged in.");
    return;
  }

  const farmId = localStorage.getItem("farmId");
  if (!farmId) {
    setError("No farm found. Please complete onboarding first.");
    return;
  }

  if (!form.activities.trim()) {
    setError("Please enter the activities done today.");
    return;
  }

  setLoading(true);
  try {
    const memberSnap = await getDoc(docRef(db, "farms", farmId, "members", user.uid));
if (!memberSnap.exists()) {
  setError("You are not a member of this farm. Ask the owner to invite you.");
  setLoading(false);
  return;
}
    await addDoc(collection(db, "farms", farmId, "logs"), {
      createdBy: user.uid,
      date: form.date,
      unitId: form.unitId,
      activities: form.activities.trim(),
      outputQty: form.outputQty ? Number(form.outputQty) : null,
      outputUnit: form.outputQty ? form.outputUnit : null,
      issues: form.issues.trim() || "",
      createdAt: serverTimestamp(),
    });

    navigate("/logs");
  } catch (err) {
    setError(err?.message || "Failed to save log.");
  } finally {
    setLoading(false);
  }
};


  return (
    <AppLayout title="Create Daily Log">
      <div className="max-w-3xl">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Create Daily Log</h2>
          <p className="text-gray-600 mt-1">
            Record today’s work so you can track productivity even when you’re not on the farm.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 sm:p-8">
          {error && <p className="mb-5 text-sm text-red-600">{error}</p>}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Date + Unit */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
                  className="w-full h-12 px-4 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Farm Unit <span className="text-red-500">*</span>
                </label>
                <select
                  value={form.unitId}
                  onChange={(e) => setForm((p) => ({ ...p, unitId: e.target.value }))}
                  className="w-full h-12 px-4 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white"
                >
                  {units.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name}
                    </option>
                  ))}
                </select>
                <p className="mt-2 text-xs text-gray-500">
                  We’ll connect this to your real farm units after Firestore setup.
                </p>
              </div>
            </div>

            {/* Activities */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Activities Done <span className="text-red-500">*</span>
              </label>
              <textarea
                rows={5}
                value={form.activities}
                onChange={(e) => setForm((p) => ({ ...p, activities: e.target.value }))}
                placeholder="e.g. Weeding, fertilizer application, feeding, vaccination, water change..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none"
              />
            </div>

            {/* Output */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Output / Production (optional)
                </label>
                <input
                  type="number"
                  min="0"
                  value={form.outputQty}
                  onChange={(e) => setForm((p) => ({ ...p, outputQty: e.target.value }))}
                  placeholder="e.g. 25"
                  className="w-full h-12 px-4 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Output Unit
                </label>
                <select
                  value={form.outputUnit}
                  onChange={(e) => setForm((p) => ({ ...p, outputUnit: e.target.value }))}
                  className="w-full h-12 px-4 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white"
                >
                  <option value="kg">kg</option>
                  <option value="bags">bags</option>
                  <option value="crates">crates</option>
                  <option value="liters">liters</option>
                  <option value="units">units</option>
                </select>
              </div>
            </div>

            {/* Issues */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Issues / Notes (optional)
              </label>
              <textarea
                rows={4}
                value={form.issues}
                onChange={(e) => setForm((p) => ({ ...p, issues: e.target.value }))}
                placeholder="e.g. pest noticed, broken pipe, sick birds, low feed stock..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none"
              />
            </div>

            {/* Actions */}
            <div className="pt-2 flex flex-col sm:flex-row gap-3">
              <button
                type="submit"
                disabled={loading || disabled}
                className={`flex-1 h-12 rounded-lg font-semibold transition ${
                  loading || disabled
                    ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                    : "bg-green-600 text-white hover:bg-green-700"
                }`}
              >
                {loading ? "Saving..." : "Save Log"}
              </button>

              <button
                type="button"
                onClick={() => navigate("/dashboard")}
                className="flex-1 h-12 rounded-lg font-semibold border border-gray-300 text-gray-700 hover:border-gray-400 transition"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </AppLayout>
  );
}
