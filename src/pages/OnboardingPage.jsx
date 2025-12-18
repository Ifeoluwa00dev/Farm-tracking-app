import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../lib/firebase";
import { addDoc, collection, doc, setDoc, serverTimestamp } from "firebase/firestore";

import PublicLayout from "../layouts/PublicLayout";

export default function OnboardingPage() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    farmName: "",
    location: "",
    farmType: "crop", // crop | poultry | fish | mixed
    firstUnitName: "",
  });

  const disabled = useMemo(() => {
    if (!form.farmName.trim()) return true;
    if (!form.location.trim()) return true;
    if (!form.farmType) return true;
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

  if (!form.farmName.trim() || !form.location.trim()) {
    setError("Please fill in Farm name and Location.");
    return;
  }

  setLoading(true);
  try {
    // (Optional) Create/update user profile doc
    await setDoc(
      doc(db, "users", user.uid),
      {
        uid: user.uid,
        email: user.email || "",
        name: user.displayName || "",
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );

    // Create farm
    const farmRef = await addDoc(collection(db, "farms"), {
      ownerId: user.uid,
      farmName: form.farmName.trim(),
      location: form.location.trim(),
      farmType: form.farmType,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await setDoc(doc(db, "farms", farmRef.id, "members", user.uid), {
  uid: user.uid,
  email: (user.email || "").toLowerCase(),
  role: "owner",
  joinedAt: serverTimestamp(),
});

    // Create first unit (if provided)
    const unitName = form.firstUnitName.trim();
    if (unitName) {
      await addDoc(collection(db, "farms", farmRef.id, "units"), {
        name: unitName,
        createdAt: serverTimestamp(),
      });
    }

    // Store farmId locally so other pages know where to save logs
    localStorage.setItem("farmId", farmRef.id);

    navigate("/dashboard");
  } catch (err) {
    setError(err?.message || "Failed to save farm.");
  } finally {
    setLoading(false);
  }
};


  return (
    <PublicLayout>
      <section className="bg-gray-50 px-4 sm:px-6 lg:px-8 py-14">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900">
              Let’s set up your farm
            </h1>
            <p className="mt-2 text-gray-600">
              This helps FarmTrack organize your logs, reports, and team activity.
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
            {/* Error */}
            {error && (
              <p className="mb-5 text-sm text-red-600">
                {error}
              </p>
            )}

            <form onSubmit={handleSubmit}>
              {/* Farm Name */}
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Farm Name <span className="text-red-500">*</span>
              </label>
              <input
                className="w-full h-12 px-4 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent placeholder:text-gray-400"
                placeholder="e.g. Green Valley Farm"
                value={form.farmName}
                onChange={(e) => setForm((p) => ({ ...p, farmName: e.target.value }))}
              />

              {/* Location */}
              <div className="mt-5">
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Location <span className="text-red-500">*</span>
                </label>
                <input
                  className="w-full h-12 px-4 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent placeholder:text-gray-400"
                  placeholder="e.g. Lagos, Nigeria"
                  value={form.location}
                  onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
                />
              </div>

              {/* Farm Type */}
              <div className="mt-5">
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Farm Type <span className="text-red-500">*</span>
                </label>
                <select
                  className="w-full h-12 px-4 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white"
                  value={form.farmType}
                  onChange={(e) => setForm((p) => ({ ...p, farmType: e.target.value }))}
                >
                  <option value="crop">Crop</option>
                  <option value="poultry">Poultry</option>
                  <option value="fish">Fish</option>
                  <option value="mixed">Mixed</option>
                </select>

                <p className="mt-2 text-sm text-gray-500">
                  You can add more farm units later (fields, pens, ponds, etc.).
                </p>
              </div>

              {/* First Unit */}
              <div className="mt-5">
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  First Unit Name <span className="text-gray-400 font-normal">(optional)</span>
                </label>
                <input
                  className="w-full h-12 px-4 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent placeholder:text-gray-400"
                  placeholder="e.g. Crop Field A / Poultry Pen 1 / Pond 1"
                  value={form.firstUnitName}
                  onChange={(e) => setForm((p) => ({ ...p, firstUnitName: e.target.value }))}
                />
              </div>

              {/* Actions */}
              <div className="mt-7 flex flex-col sm:flex-row gap-3">
                <button
                  type="submit"
                  disabled={loading || disabled}
                  className={`flex-1 h-12 rounded-lg font-semibold transition ${
                    loading || disabled
                      ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                      : "bg-green-600 text-white hover:bg-green-700"
                  }`}
                >
                  {loading ? "Saving..." : "Continue to Dashboard"}
                </button>

                <button
                  type="button"
                  onClick={() => navigate("/dashboard")}
                  className="flex-1 h-12 rounded-lg font-semibold border border-gray-300 text-gray-700 hover:border-gray-400 transition"
                >
                  Skip for now
                </button>
              </div>
            </form>
          </div>

          {/* Small helper */}
          <p className="text-center text-xs text-gray-500 mt-5">
            You can edit farm details anytime in Settings.
          </p>
        </div>
      </section>
    </PublicLayout>
  );
}
