import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import AppLayout from "../layouts/AppLayout";
import { auth, db } from "../lib/firebase";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  where,
} from "firebase/firestore";
import { ClipboardList, Plus, Calendar, Filter } from "lucide-react";

export default function LogsListPage() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [logs, setLogs] = useState([]);
  const [units, setUnits] = useState([]); // Firestore units
  const [filters, setFilters] = useState({
    unitId: "all",
    dateFrom: "",
    dateTo: "",
  });

  const unitsMap = useMemo(() => {
    const m = new Map();
    units.forEach((u) => m.set(u.id, u.name));
    return m;
  }, [units]);

  const filteredLogs = useMemo(() => {
    return logs.filter((l) => {
      if (filters.unitId !== "all" && l.unitId !== filters.unitId) return false;
      if (filters.dateFrom && l.date < filters.dateFrom) return false;
      if (filters.dateTo && l.date > filters.dateTo) return false;
      return true;
    });
  }, [logs, filters]);

  useEffect(() => {
    const load = async () => {
      setError("");
      setLoading(true);

      const user = auth.currentUser;
      const farmId = localStorage.getItem("farmId");

      if (!user) {
        setError("You must be logged in.");
        setLoading(false);
        return;
      }

      if (!farmId) {
        setError("No farm found. Please complete onboarding or accept invite.");
        setLoading(false);
        return;
      }

      try {
        // 0) Get my role
        const memberSnap = await getDoc(doc(db, "farms", farmId, "members", user.uid));
        if (!memberSnap.exists()) {
          setError("You are not a member of this farm. Please accept your invite.");
          setLoading(false);
          return;
        }
        const role = memberSnap.data().role;

        // 1) Fetch units
        const unitsRef = collection(db, "farms", farmId, "units");
        const unitsSnap = await getDocs(unitsRef);
        const unitsData = unitsSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setUnits(unitsData);

        // 2) Fetch logs (latest first)
        const logsRef = collection(db, "farms", farmId, "logs");

        const logsQuery =
          role === "worker"
            ? query(logsRef, where("createdBy", "==", user.uid), orderBy("date", "desc"))
            : query(logsRef, orderBy("date", "desc"));

        const logsSnap = await getDocs(logsQuery);
        const logsData = logsSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setLogs(logsData);
      } catch (err) {
        setError(err?.message || "Failed to load logs.");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  return (
    <AppLayout title="Daily Logs">
      <div className="max-w-6xl">
        {/* Header row */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Daily Logs</h2>
            <p className="text-gray-600 mt-1">
              View, filter, and track daily productivity reports.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/logs/new")}
            className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-lg bg-green-600 text-white font-semibold hover:bg-green-700 transition"
          >
            <Plus className="w-5 h-5" />
            Create Daily Log
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="mt-5 bg-white border border-red-200 rounded-2xl p-4">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        {/* Filters */}
        <div className="mt-6 bg-white rounded-2xl border border-gray-200 p-4 sm:p-5">
          <div className="flex items-center gap-2 text-gray-900 font-bold">
            <Filter className="w-5 h-5" />
            Filters
          </div>

          <div className="mt-4 grid sm:grid-cols-3 gap-4">
            {/* Unit */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Farm Unit
              </label>
              <select
                value={filters.unitId}
                onChange={(e) => setFilters((p) => ({ ...p, unitId: e.target.value }))}
                className="w-full h-11 px-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white"
              >
                <option value="all">All units</option>
                {units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>

              {units.length === 0 && (
                <p className="mt-2 text-xs text-gray-500">
                  No units found. Add a unit during onboarding (or we’ll add a Units page next).
                </p>
              )}
            </div>

            {/* Date from */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Date From
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={filters.dateFrom}
                  onChange={(e) => setFilters((p) => ({ ...p, dateFrom: e.target.value }))}
                  className="w-full h-11 px-3 pr-10 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
                <Calendar className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            {/* Date to */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Date To
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={filters.dateTo}
                  onChange={(e) => setFilters((p) => ({ ...p, dateTo: e.target.value }))}
                  className="w-full h-11 px-3 pr-10 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
                <Calendar className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => setFilters({ unitId: "all", dateFrom: "", dateTo: "" })}
              className="h-11 px-4 rounded-lg border border-gray-300 text-gray-700 font-semibold hover:border-gray-400 transition"
            >
              Clear filters
            </button>

            <button
              type="button"
              onClick={() => navigate("/dashboard")}
              className="h-11 px-4 rounded-lg bg-gray-100 text-gray-900 font-semibold hover:bg-gray-200 transition"
            >
              Back to Dashboard
            </button>
          </div>
        </div>

        {/* Logs list */}
        <div className="mt-6 bg-white rounded-2xl border border-gray-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold text-gray-900">
              <ClipboardList className="w-5 h-5" />
              Logs
            </div>

            <p className="text-sm text-gray-600">
              {loading ? "Loading..." : `${filteredLogs.length} log(s)`}
            </p>
          </div>

          {loading ? (
            <div className="p-6 text-gray-600">Loading logs…</div>
          ) : filteredLogs.length === 0 ? (
            <div className="p-6 text-gray-600">
              No logs found. Create your first daily log to see it here.
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {filteredLogs.map((log) => {
                const unitName = unitsMap.get(log.unitId) || log.unitId || "Unknown unit";

                return (
                  <button
                    key={log.id}
                    type="button"
                    onClick={() => navigate(`/logs/${log.id}`)}
                    className="w-full text-left p-5 hover:bg-gray-50 transition"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                      <div>
                        <p className="font-bold text-gray-900">
                          {log.date} • {unitName}
                        </p>
                        <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                          {log.activities || "—"}
                        </p>
                      </div>

                      <div className="text-sm text-gray-600">
                        {log.outputQty ? (
                          <span className="inline-flex items-center rounded-full bg-green-50 text-green-700 px-3 py-1 font-semibold">
                            Output: {log.outputQty} {log.outputUnit || ""}
                          </span>
                        ) : (
                          <span className="text-gray-400">No output recorded</span>
                        )}
                      </div>
                    </div>

                    {log.issues ? (
                      <p className="mt-3 text-sm text-red-700 bg-red-50 border border-red-100 rounded-xl p-3">
                        Issues: {log.issues}
                      </p>
                    ) : null}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="mt-4 text-xs text-gray-500">
          Note: If your log “unitId” values were temporary strings (like <b>field-a</b>) but your
          Firestore units use auto IDs, the unit name may show as the ID.
          Next we’ll fix this by saving logs with the real unit document ID.
        </div>
      </div>
    </AppLayout>
  );
}
