import React, { useEffect, useState } from "react";
import AppLayout from "../layouts/AppLayout";
import { auth, db } from "../lib/firebase";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { LogOut, Settings } from "lucide-react";

export default function SettingsPage() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [role, setRole] = useState(null);
  const [farm, setFarm] = useState({
    name: "",
    location: "",
  });

  const farmId = localStorage.getItem("farmId");
  const user = auth.currentUser;

  useEffect(() => {
    const load = async () => {
      if (!user || !farmId) {
        setError("Missing user or farm.");
        setLoading(false);
        return;
      }

      try {
        const memberSnap = await getDoc(
          doc(db, "farms", farmId, "members", user.uid)
        );

        if (!memberSnap.exists()) {
          setError("You are not a member of this farm.");
          setLoading(false);
          return;
        }

        setRole(memberSnap.data().role);

        const farmSnap = await getDoc(doc(db, "farms", farmId));
        if (farmSnap.exists()) {
          setFarm({
            name: farmSnap.data().name || "",
            location: farmSnap.data().location || "",
          });
        }
      } catch (err) {
        setError(err?.message || "Failed to load settings.");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [farmId, user]);

  const canEdit = role === "owner" || role === "manager";

  const handleSave = async () => {
    setError("");
    setSaving(true);

    try {
      await updateDoc(doc(db, "farms", farmId), {
        name: farm.name.trim(),
        location: farm.location.trim(),
      });
    } catch (err) {
      setError(err?.message || "Failed to save changes.");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await auth.signOut();
    localStorage.removeItem("farmId");
    navigate("/auth");
  };

  return (
    <AppLayout title="Settings">
      <div className="max-w-3xl">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Settings</h2>
          <p className="text-gray-600 mt-1">
            Manage farm information and your account.
          </p>
        </div>

        {error && (
          <div className="mb-5 bg-white border border-red-200 rounded-xl p-4">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        {loading ? (
          <div className="text-gray-600">Loading settings…</div>
        ) : (
          <div className="space-y-6">
            {/* Farm Info */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6">
              <div className="flex items-center gap-2 mb-4 font-bold text-gray-900">
                <Settings className="w-5 h-5" />
                Farm Information
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold mb-1">
                    Farm Name
                  </label>
                  <input
                    disabled={!canEdit}
                    value={farm.name}
                    onChange={(e) =>
                      setFarm((p) => ({ ...p, name: e.target.value }))
                    }
                    className={`w-full h-11 px-4 border rounded-lg outline-none ${
                      canEdit
                        ? "border-gray-300 focus:ring-2 focus:ring-green-500"
                        : "bg-gray-100 border-gray-200 text-gray-600"
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-1">
                    Location
                  </label>
                  <input
                    disabled={!canEdit}
                    value={farm.location}
                    onChange={(e) =>
                      setFarm((p) => ({ ...p, location: e.target.value }))
                    }
                    className={`w-full h-11 px-4 border rounded-lg outline-none ${
                      canEdit
                        ? "border-gray-300 focus:ring-2 focus:ring-green-500"
                        : "bg-gray-100 border-gray-200 text-gray-600"
                    }`}
                  />
                </div>

                {canEdit && (
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className={`h-11 px-6 rounded-lg font-semibold transition ${
                      saving
                        ? "bg-gray-200 text-gray-500"
                        : "bg-green-600 text-white hover:bg-green-700"
                    }`}
                  >
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                )}
              </div>
            </div>

            {/* Account */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6">
              <h3 className="font-bold text-gray-900 mb-3">Your Account</h3>

              <p className="text-sm text-gray-600 mb-4">
                Signed in as <strong>{user.email}</strong>
                <br />
                Role: <strong className="capitalize">{role}</strong>
              </p>

              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-2 h-11 px-5 rounded-lg border border-red-200 text-red-700 font-semibold hover:border-red-300 transition"
              >
                <LogOut className="w-4 h-4" />
                Log out
              </button>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
