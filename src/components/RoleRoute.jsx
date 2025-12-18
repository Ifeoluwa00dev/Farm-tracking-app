import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { auth, db } from "../lib/firebase";
import { doc, getDoc } from "firebase/firestore";

export default function RoleRoute({ allow = [], children }) {
  const [state, setState] = useState({ loading: true, role: null });

  useEffect(() => {
    const run = async () => {
      const user = auth.currentUser;
      const farmId = localStorage.getItem("farmId");

      if (!user || !farmId) {
        setState({ loading: false, role: null });
        return;
      }

      try {
        const snap = await getDoc(doc(db, "farms", farmId, "members", user.uid));
        const role = snap.exists() ? snap.data().role : null;
        setState({ loading: false, role });
      } catch {
        setState({ loading: false, role: null });
      }
    };

    run();
  }, []);

  if (state.loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-600">
        Checking access…
      </div>
    );
  }

  // Not logged in or not a member
  if (!state.role) return <Navigate to="/accept-invite" replace />;

  // Role not allowed
  if (allow.length && !allow.includes(state.role)) {
    return <Navigate to="/logs/new" replace />;
  }

  return children;
}
