import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AppLayout from "../layouts/AppLayout";
import { ClipboardList, FileText, Users, TrendingUp } from "lucide-react";

import { auth, db } from "../lib/firebase";
import {
  collection,
  doc,
  getDoc,
  query,
  where,
} from "firebase/firestore";
import { getCountFromServer } from "firebase/firestore";

function toYMD(d) {
  return d.toISOString().slice(0, 10);
}

function startOfWeekMonday(date = new Date()) {
  const d = new Date(date);
  const day = d.getDay(); // 0 Sun ... 6 Sat
  const diff = day === 0 ? -6 : 1 - day; // move to Monday
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

export default function DashboardPage() {
  const navigate = useNavigate();

  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState("");

  const [todayCount, setTodayCount] = useState(0);
  const [weekCount, setWeekCount] = useState(0);

  useEffect(() => {
    const loadCounts = async () => {
      setStatsError("");
      setStatsLoading(true);

      const user = auth.currentUser;
      const farmId = localStorage.getItem("farmId");

      if (!user) {
        setStatsError("Not logged in.");
        setStatsLoading(false);
        return;
      }
      if (!farmId) {
        setStatsError("No farm found. Complete onboarding or accept invite.");
        setStatsLoading(false);
        return;
      }

      try {
        // role check
        const memberSnap = await getDoc(doc(db, "farms", farmId, "members", user.uid));
        if (!memberSnap.exists()) throw new Error("You are not a member of this farm.");
        const role = memberSnap.data().role;

        const logsRef = collection(db, "farms", farmId, "logs");
        const today = toYMD(new Date());
        const weekStart = toYMD(startOfWeekMonday(new Date()));

        // Queries
        let todayQ;
        let weekQ;

        if (role === "worker") {
          todayQ = query(
            logsRef,
            where("createdBy", "==", user.uid),
            where("date", "==", today)
          );

          weekQ = query(
            logsRef,
            where("createdBy", "==", user.uid),
            where("date", ">=", weekStart),
            where("date", "<=", today)
          );
        } else {
          todayQ = query(logsRef, where("date", "==", today));
          weekQ = query(
            logsRef,
            where("date", ">=", weekStart),
            where("date", "<=", today)
          );
        }

        const todaySnap = await getCountFromServer(todayQ);
        const weekSnap = await getCountFromServer(weekQ);

        setTodayCount(todaySnap.data().count);
        setWeekCount(weekSnap.data().count);
      } catch (err) {
        setStatsError(err?.message || "Failed to load dashboard stats.");
      } finally {
        setStatsLoading(false);
      }
    };

    loadCounts();
  }, []);

  return (
    <AppLayout title="Dashboard">
      {/* Quick stats */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Today’s Logs"
          value={statsLoading ? "…" : String(todayCount)}
          icon={<ClipboardList className="w-5 h-5" />}
        />

        <StatCard
          title="This Week"
          value={statsLoading ? "…" : String(weekCount)}
          icon={<TrendingUp className="w-5 h-5" />}
        />

        <StatCard
          title="Reports"
          value="0"
          icon={<FileText className="w-5 h-5" />}
        />

        <StatCard
          title="Team Members"
          value="1"
          icon={<Users className="w-5 h-5" />}
        />
      </div>

      {statsError && (
        <div className="mt-4 bg-white border border-red-200 rounded-2xl p-4">
          <p className="text-sm text-red-600">{statsError}</p>
        </div>
      )}

      {/* Main grid */}
      <div className="mt-6 grid lg:grid-cols-3 gap-6">
        {/* Left: Quick actions */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200 p-6">
          <h2 className="text-lg font-bold text-gray-900">Quick actions</h2>
          <p className="text-gray-600 mt-1">
            Start logging activity or review what happened on the farm.
          </p>

          <div className="mt-5 grid sm:grid-cols-2 gap-4">
            <ActionCard
              title="Create Daily Log"
              desc="Record tasks, harvest, feeding, issues, and notes."
              onClick={() => navigate("/logs/new")}
            />
            <ActionCard
              title="View Daily Logs"
              desc="See all logs submitted by you or your team."
              onClick={() => navigate("/logs")}
            />
            <ActionCard
              title="Generate Report"
              desc="Get a summary for a date range."
              onClick={() => navigate("/reports")}
            />
            <ActionCard
              title="Invite Team"
              desc="Add workers and managers to submit logs."
              onClick={() => navigate("/team")}
            />
          </div>
        </div>

        {/* Right: Activity placeholder */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h2 className="text-lg font-bold text-gray-900">Recent activity</h2>
          <p className="text-gray-600 mt-1">No activity yet.</p>

          <div className="mt-4 rounded-xl border border-dashed border-gray-300 p-4 text-sm text-gray-600">
            When you create your first daily log, you’ll see it here.
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

function StatCard({ title, value, icon }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-600">{title}</p>
        <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-600">
          {icon}
        </div>
      </div>
      <p className="mt-2 text-2xl font-bold text-gray-900">{value}</p>
    </div>
  );
}

function ActionCard({ title, desc, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="text-left bg-gray-50 hover:bg-gray-100 transition rounded-2xl p-5 border border-gray-200"
    >
      <p className="font-bold text-gray-900">{title}</p>
      <p className="mt-1 text-sm text-gray-600">{desc}</p>
      <p className="mt-3 text-sm font-semibold text-green-700">Open →</p>
    </button>
  );
}
