import React, { useEffect, useMemo, useState } from "react";
import AppLayout from "../layouts/AppLayout";
import { auth, db } from "../lib/firebase";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { Plus, Trash2, Pencil, X, Check } from "lucide-react";

export default function UnitsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [units, setUnits] = useState([]);

  const [newUnitName, setNewUnitName] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState("");

  const farmId = useMemo(() => localStorage.getItem("farmId"), []);

  const loadUnits = async () => {
    setError("");

    const user = auth.currentUser;
    if (!user) {
      setError("You must be logged in.");
      setLoading(false);
      return;
    }
    if (!farmId) {
      setError("No farm found. Please complete onboarding first.");
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const snap = await getDocs(collection(db, "farms", farmId, "units"));
      const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      data.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
      setUnits(data);
    } catch (err) {
      setError(err?.message || "Failed to load units.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUnits();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addUnit = async () => {
    setError("");
    const name = newUnitName.trim();
    if (!name) {
      setError("Please enter a unit name.");
      return;
    }

    const user = auth.currentUser;
    if (!user) {
      setError("You must be logged in.");
      return;
    }
    if (!farmId) {
      setError("No farm found. Please complete onboarding first.");
      return;
    }

    setSaving(true);
    try {
      await addDoc(collection(db, "farms", farmId, "units"), {
        name,
        createdAt: serverTimestamp(),
      });
      setNewUnitName("");
      await loadUnits();
    } catch (err) {
      setError(err?.message || "Failed to add unit.");
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (u) => {
    setEditingId(u.id);
    setEditingName(u.name || "");
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditingName("");
  };

  const saveEdit = async () => {
    setError("");
    const name = editingName.trim();
    if (!name) {
      setError("Unit name cannot be empty.");
      return;
    }

    const user = auth.currentUser;
    if (!user) {
      setError("You must be logged in.");
      return;
    }
    if (!farmId) {
      setError("No farm found. Please complete onboarding first.");
      return;
    }

    setSaving(true);
    try {
      await updateDoc(doc(db, "farms", farmId, "units", editingId), {
        name,
        updatedAt: serverTimestamp(),
      });
      cancelEdit();
      await loadUnits();
    } catch (err) {
      setError(err?.message || "Failed to update unit.");
    } finally {
      setSaving(false);
    }
  };

  const removeUnit = async (unitId) => {
    setError("");

    const user = auth.currentUser;
    if (!user) {
      setError("You must be logged in.");
      return;
    }
    if (!farmId) {
      setError("No farm found. Please complete onboarding first.");
      return;
    }

    const ok = window.confirm("Delete this unit? This cannot be undone.");
    if (!ok) return;

    setSaving(true);
    try {
      await deleteDoc(doc(db, "farms", farmId, "units", unitId));
      await loadUnits();
    } catch (err) {
      setError(err?.message || "Failed to delete unit.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppLayout title="Units">
      <div className="max-w-4xl">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Farm Units</h2>
          <p className="text-gray-600 mt-1">
            Add and manage your farm areas like fields, pens, ponds, or sections.
          </p>
        </div>

        {error && (
          <div className="mb-5 bg-white border border-red-200 rounded-2xl p-4">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        {/* Add Unit */}
        <div className="bg-white rounded-2xl border border-gray-200 p-5">
          <p className="font-bold text-gray-900">Add new unit</p>

          <div className="mt-3 flex flex-col sm:flex-row gap-3">
            <input
              value={newUnitName}
              onChange={(e) => setNewUnitName(e.target.value)}
              placeholder='e.g. "Crop Field B" or "Poultry Pen 2"'
              className="flex-1 h-12 px-4 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
            <button
              type="button"
              onClick={addUnit}
              disabled={saving || !newUnitName.trim()}
              className={`h-12 px-5 rounded-lg font-semibold inline-flex items-center justify-center gap-2 transition ${
                saving || !newUnitName.trim()
                  ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                  : "bg-green-600 text-white hover:bg-green-700"
              }`}
            >
              <Plus className="w-5 h-5" />
              Add
            </button>
          </div>
        </div>

        {/* Units List */}
        <div className="mt-6 bg-white rounded-2xl border border-gray-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
            <p className="font-bold text-gray-900">Your units</p>
            <p className="text-sm text-gray-600">
              {loading ? "Loading..." : `${units.length} unit(s)`}
            </p>
          </div>

          {loading ? (
            <div className="p-6 text-gray-600">Loading units…</div>
          ) : units.length === 0 ? (
            <div className="p-6 text-gray-600">
              No units yet. Add your first unit above.
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {units.map((u) => (
                <div key={u.id} className="p-5 flex items-center justify-between gap-3">
                  {/* Left */}
                  <div className="flex-1">
                    {editingId === u.id ? (
                      <input
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        className="w-full h-11 px-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      />
                    ) : (
                      <p className="font-semibold text-gray-900">{u.name}</p>
                    )}
                  </div>

                  {/* Right actions */}
                  <div className="flex items-center gap-2">
                    {editingId === u.id ? (
                      <>
                        <button
                          type="button"
                          onClick={saveEdit}
                          disabled={saving || !editingName.trim()}
                          className="h-10 px-3 rounded-lg bg-green-600 text-white hover:bg-green-700 transition inline-flex items-center gap-2 font-semibold"
                        >
                          <Check className="w-4 h-4" />
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={cancelEdit}
                          className="h-10 px-3 rounded-lg border border-gray-300 text-gray-700 hover:border-gray-400 transition inline-flex items-center gap-2 font-semibold"
                        >
                          <X className="w-4 h-4" />
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => startEdit(u)}
                          className="h-10 px-3 rounded-lg border border-gray-300 text-gray-700 hover:border-gray-400 transition inline-flex items-center gap-2 font-semibold"
                        >
                          <Pencil className="w-4 h-4" />
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => removeUnit(u.id)}
                          className="h-10 px-3 rounded-lg border border-red-200 text-red-700 hover:border-red-300 transition inline-flex items-center gap-2 font-semibold"
                        >
                          <Trash2 className="w-4 h-4" />
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
