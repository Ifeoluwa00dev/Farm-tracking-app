import React, { useEffect, useMemo, useState } from "react";
import AppLayout from "../layouts/AppLayout";
import { auth, db } from "../lib/firebase";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { Users, Trash2, Send } from "lucide-react";

const ROLES = ["owner", "manager", "worker"];

export default function TeamPage() {
  const farmId = useMemo(() => localStorage.getItem("farmId"), []);
  const currentUser = auth.currentUser;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [members, setMembers] = useState([]);
  const [invites, setInvites] = useState([]);

  const [inviteForm, setInviteForm] = useState({ email: "", role: "worker" });
  const [sending, setSending] = useState(false);

  const loadAll = async () => {
    setError("");
    if (!currentUser) {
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
      // Members
      const membersSnap = await getDocs(collection(db, "farms", farmId, "members"));
      const membersData = membersSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setMembers(membersData);

      // Pending invites for this farm
      const invitesQ = query(
        collection(db, "farmInvites"),
        where("farmId", "==", farmId),
        where("status", "==", "pending")
      );
      const invitesSnap = await getDocs(invitesQ);
      const invitesData = invitesSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setInvites(invitesData);
    } catch (err) {
      setError(err?.message || "Failed to load team.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isOwner = members.find((m) => m.id === currentUser?.uid)?.role === "owner";

  const sendInvite = async () => {
    setError("");
    const email = inviteForm.email.trim().toLowerCase();

    if (!email.includes("@")) {
      setError("Enter a valid email address.");
      return;
    }
    if (!farmId) {
      setError("No farm found.");
      return;
    }
    if (!currentUser) {
      setError("You must be logged in.");
      return;
    }
    if (!isOwner) {
      setError("Only owners can invite members.");
      return;
    }

    // prevent duplicate pending invite
    const exists = invites.some((i) => (i.emailLower || "") === email);
    if (exists) {
      setError("This email already has a pending invite.");
      return;
    }

    setSending(true);
    try {
      await addDoc(collection(db, "farmInvites"), {
        farmId,
        emailLower: email,
        role: inviteForm.role,
        status: "pending",
        invitedBy: currentUser.uid,
        createdAt: serverTimestamp(),
      });

      setInviteForm({ email: "", role: "worker" });
      await loadAll();
    } catch (err) {
      setError(err?.message || "Failed to send invite.");
    } finally {
      setSending(false);
    }
  };

  const cancelInvite = async (inviteId) => {
    if (!isOwner) return;
    const ok = window.confirm("Cancel this invite?");
    if (!ok) return;

    setError("");
    try {
      await deleteDoc(doc(db, "farmInvites", inviteId));
      await loadAll();
    } catch (err) {
      setError(err?.message || "Failed to cancel invite.");
    }
  };

  const changeRole = async (uid, role) => {
    if (!isOwner) return;
    if (uid === currentUser.uid) return; // don’t edit self here (simple rule)

    setError("");
    try {
      await updateDoc(doc(db, "farms", farmId, "members", uid), { role });
      await loadAll();
    } catch (err) {
      setError(err?.message || "Failed to update role.");
    }
  };

  const removeMember = async (uid) => {
    if (!isOwner) return;
    if (uid === currentUser.uid) return;

    const ok = window.confirm("Remove this member?");
    if (!ok) return;

    setError("");
    try {
      await deleteDoc(doc(db, "farms", farmId, "members", uid));
      await loadAll();
    } catch (err) {
      setError(err?.message || "Failed to remove member.");
    }
  };

  return (
    <AppLayout title="Team">
      <div className="max-w-5xl">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Team</h2>
          <p className="text-gray-600 mt-1">
            Invite members so they can submit daily farm activity logs.
          </p>
        </div>

        {error && (
          <div className="mb-5 bg-white border border-red-200 rounded-2xl p-4">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        {/* Invite box */}
        <div className="bg-white rounded-2xl border border-gray-200 p-5">
          <p className="font-bold text-gray-900">Invite a member</p>
          <p className="text-sm text-gray-600 mt-1">
            They must sign up/login with this email, then accept the invite.
          </p>

          <div className="mt-4 grid sm:grid-cols-3 gap-3">
            <input
              value={inviteForm.email}
              onChange={(e) => setInviteForm((p) => ({ ...p, email: e.target.value }))}
              placeholder="member@email.com"
              className="sm:col-span-2 h-12 px-4 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              disabled={!isOwner}
            />

            <select
              value={inviteForm.role}
              onChange={(e) => setInviteForm((p) => ({ ...p, role: e.target.value }))}
              className="h-12 px-4 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white"
              disabled={!isOwner}
            >
              <option value="manager">manager</option>
              <option value="worker">worker</option>
            </select>
          </div>

          <button
            type="button"
            onClick={sendInvite}
            disabled={!isOwner || sending || !inviteForm.email.trim()}
            className={`mt-4 h-12 px-5 rounded-lg font-semibold inline-flex items-center gap-2 transition ${
              !isOwner || sending || !inviteForm.email.trim()
                ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                : "bg-green-600 text-white hover:bg-green-700"
            }`}
          >
            <Send className="w-5 h-5" />
            {sending ? "Sending..." : "Send invite"}
          </button>

          {!isOwner && (
            <p className="mt-3 text-xs text-gray-500">
              Only the farm owner can invite members.
            </p>
          )}
        </div>

        {/* Pending invites */}
        <div className="mt-6 bg-white rounded-2xl border border-gray-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
            <p className="font-bold text-gray-900">Pending invites</p>
            <p className="text-sm text-gray-600">{loading ? "Loading..." : `${invites.length}`}</p>
          </div>

          {loading ? (
            <div className="p-6 text-gray-600">Loading…</div>
          ) : invites.length === 0 ? (
            <div className="p-6 text-gray-600">No pending invites.</div>
          ) : (
            <div className="divide-y divide-gray-200">
              {invites.map((inv) => (
                <div key={inv.id} className="p-5 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-gray-900">{inv.emailLower}</p>
                    <p className="text-sm text-gray-600">Role: {inv.role}</p>
                  </div>

                  {isOwner && (
                    <button
                      onClick={() => cancelInvite(inv.id)}
                      className="h-10 px-3 rounded-lg border border-red-200 text-red-700 hover:border-red-300 transition inline-flex items-center gap-2 font-semibold"
                    >
                      <Trash2 className="w-4 h-4" />
                      Cancel
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Members */}
        <div className="mt-6 bg-white rounded-2xl border border-gray-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold text-gray-900">
              <Users className="w-5 h-5" />
              Members
            </div>
            <p className="text-sm text-gray-600">{loading ? "Loading..." : `${members.length}`}</p>
          </div>

          {loading ? (
            <div className="p-6 text-gray-600">Loading…</div>
          ) : members.length === 0 ? (
            <div className="p-6 text-gray-600">No members yet.</div>
          ) : (
            <div className="divide-y divide-gray-200">
              {members.map((m) => {
                const isSelf = m.id === currentUser.uid;

                return (
                  <div key={m.id} className="p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                      <p className="font-semibold text-gray-900">
                        {m.email || "Unknown"}
                        {isSelf && (
                          <span className="ml-2 text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
                            You
                          </span>
                        )}
                      </p>
                      <p className="text-sm text-gray-600">Role: {m.role}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        value={m.role}
                        disabled={!isOwner || isSelf}
                        onChange={(e) => changeRole(m.id, e.target.value)}
                        className="h-10 px-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white"
                      >
                        {ROLES.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>

                      {isOwner && !isSelf && (
                        <button
                          onClick={() => removeMember(m.id)}
                          className="h-10 px-3 rounded-lg border border-red-200 text-red-700 hover:border-red-300 transition inline-flex items-center gap-2 font-semibold"
                        >
                          <Trash2 className="w-4 h-4" />
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
