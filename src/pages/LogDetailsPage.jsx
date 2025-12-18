import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AppLayout from "../layouts/AppLayout";
import { auth, db } from "../lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import { ArrowLeft, Calendar, ClipboardList, AlertTriangle } from "lucide-react";

export default function LogDetailsPage() {
  const { id } = useParams(); // logId
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [log, setLog] = useState(null);
  const [unitName, setUnitName] = useState("");

  useEffect(() => {
    const loadLog = async () => {
      setError("");

      const user = auth.currentUser;
      const farmId = localStorage.getItem("farmId");

      if (!user) {
        setError("You must be logged in.");
        setLoading(false);
        return;
      }

      if (!farmId) {
        setError("No farm found.");
        setLoading(false);
        return;
      }

      try {
        // fetch log
        const logRef = doc(db, "farms", farmId, "logs", id);
        const logSnap = await getDoc(logRef);

        if (!logSnap.exists()) {
          setError("Log not found.");
          setLoading(false);
          return;
        }

        const logData = { id: logSnap.id, ...logSnap.data() };
        setLog(logData);

        // fetch unit name
        if (logData.unitId) {
          const unitRef = doc(db, "farms", farmId, "units", logData.unitId);
          const unitSnap = await getDoc(unitRef);
          if (unitSnap.exists()) {
            setUnitName(unitSnap.data().name);
          }
        }
      } catch (err) {
        setError(err?.message || "Failed to load log.");
      } finally {
        setLoading(false);
      }
    };

    loadLog();
  }, [id]);

  return (
    <AppLayout title="Log Details">
      <div className="max-w-3xl">
        <button
          onClick={() => navigate("/logs")}
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-gray-700 hover:text-gray-900"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Logs
        </button>

        {loading ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-6">
            Loading log…
          </div>
        ) : error ? (
          <div className="bg-white rounded-2xl border border-red-200 p-6 text-red-600">
            {error}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 space-y-6">
            {/* Header */}
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                {log.date} • {unitName || "Unknown unit"}
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                Logged by: {log.createdBy}
              </p>
            </div>

            {/* Activities */}
            <div>
              <div className="flex items-center gap-2 font-semibold text-gray-900 mb-2">
                <ClipboardList className="w-5 h-5" />
                Activities
              </div>
              <p className="text-gray-700 whitespace-pre-line">
                {log.activities}
              </p>
            </div>

            {/* Output */}
            <div>
              <div className="flex items-center gap-2 font-semibold text-gray-900 mb-2">
                <Calendar className="w-5 h-5" />
                Output
              </div>
              {log.outputQty ? (
                <p className="text-gray-700">
                  {log.outputQty} {log.outputUnit}
                </p>
              ) : (
                <p className="text-gray-500">No output recorded</p>
              )}
            </div>

            {/* Issues */}
            {log.issues && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                <div className="flex items-center gap-2 font-semibold text-red-800 mb-2">
                  <AlertTriangle className="w-5 h-5" />
                  Issues / Notes
                </div>
                <p className="text-red-700 whitespace-pre-line">
                  {log.issues}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
