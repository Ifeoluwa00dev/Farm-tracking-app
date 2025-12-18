import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AppLayout from "../layouts/AppLayout";
import { auth, db } from "../lib/firebase";
import {
  collection,
  doc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";

export default function AcceptInvitePage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [invite, setInvite] = useState(null);

  useEffect(() => {
    const loadInvite = async () => {
      setError("");
      const user = auth.currentUser;
      if (!user) {
        setError("You must be logged in.");
        setLoading(false);
        return;
      }

      const emailLower = (user.email || "").toLowerCase();
      if (!emailLower) {
        setError("No email found on your account.");
        setLoading(false);
        return;
      }

      try {
        const q = query(
          collection(db, "farmInvites"),
          where("emailLower", "==", emailLower),
          where("status", "==", "pending")
        );
        const snap = await getDocs(q);
        if (snap.empty) {
          setInvite(null);
          setLoading(false);
          return;
        }

        const doc0 = snap.docs[0];
        setInvite({ id: doc0.id, ...doc0.data() });
      } catch (err) {
        setError(err?.message || "Failed to check invites.");
      } finally {
        setLoading(false);
      }
    };

    loadInvite();
  }, []);

  const accept = async () => {
    setError("");
    const user = auth.currentUser;
    if (!user || !invite) return;

    try {
      // add member
      await setDoc(doc(db, "farms", invite.farmId, "members", user.uid), {
        uid: user.uid,
        email: (user.email || "").toLowerCase(),
        role: invite.role || "worker",
        joinedAt: serverTimestamp(),
      });

      // mark invite accepted
      await updateDoc(doc(db, "farmInvites", invite.id), {
        status: "accepted",
        acceptedAt: serverTimestamp(),
        acceptedBy: user.uid,
      });

      // set this farm as active for the member
      localStorage.setItem("farmId", invite.farmId);

      navigate("/dashboard");
    } catch (err) {
      setError(err?.message || "Failed to accept invite.");
    }
  };

  return (
    <AppLayout title="Accept Invite">
      <div className="max-w-xl">
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          {loading ? (
            <p className="text-gray-600">Checking invites…</p>
          ) : error ? (
            <p className="text-red-600">{error}</p>
          ) : !invite ? (
            <>
              <h2 className="text-xl font-bold text-gray-900">No invite found</h2>
              <p className="text-gray-600 mt-2">
                If the owner invited you, confirm you signed up with the same email.
              </p>
            </>
          ) : (
            <>
              <h2 className="text-xl font-bold text-gray-900">You’ve been invited</h2>
              <p className="text-gray-600 mt-2">
                Role: <b>{invite.role}</b>
              </p>
              <button
                onClick={accept}
                className="mt-5 h-12 px-5 rounded-lg bg-green-600 text-white font-semibold hover:bg-green-700 transition"
              >
                Accept and Join Farm
              </button>
            </>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
