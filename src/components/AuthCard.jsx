import React, { useMemo, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { db } from "../lib/firebase";
import { collection, getDocs, query, where } from "firebase/firestore";

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile,
} from "firebase/auth";
import {auth}  from "../lib/firebase";

export default function AuthCard() {

  const navigate = useNavigate();
const [loading, setLoading] = useState(false);
const [error, setError] = useState("");

  const [tab, setTab] = useState("login"); // login | signup

  // login state
  const [login, setLogin] = useState({ email: "", password: "", remember: false });
  const [showLoginPass, setShowLoginPass] = useState(false);

  // signup state
  const [signup, setSignup] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [showSignupPass, setShowSignupPass] = useState(false);
  const [showSignupPass2, setShowSignupPass2] = useState(false);

  const hasPendingInvite = async (email) => {
  const emailLower = (email || "").trim().toLowerCase();
  if (!emailLower) return false;

  const q = query(
    collection(db, "farmInvites"),
    where("emailLower", "==", emailLower),
    where("status", "==", "pending")
  );

  const snap = await getDocs(q);
  return !snap.empty;
};


 const handleLogin = async (e) => {
  e.preventDefault();
  setError("");
  setLoading(true);

  try {
    await signInWithEmailAndPassword(auth, login.email, login.password);

    const invited = await hasPendingInvite(login.email);
    navigate(invited ? "/accept-invite" : "/dashboard");
  } catch (err) {
    setError(err?.message || "Login failed");
  } finally {
    setLoading(false);
  }
};


const handleSignup = async (e) => {
  e.preventDefault();
  setError("");
  setLoading(true);

  try {
    const cred = await createUserWithEmailAndPassword(auth, signup.email, signup.password);

    if (signup.fullName?.trim()) {
      await updateProfile(cred.user, { displayName: signup.fullName.trim() });
    }

    const invited = await hasPendingInvite(signup.email);
    navigate(invited ? "/accept-invite" : "/onboarding");
  } catch (err) {
    const code = err?.code || "";
  let msg = "Signup failed. Try again.";

  if (code === "auth/email-already-in-use") msg = "This email already has an account. Please log in.";
  if (code === "auth/invalid-email") msg = "Please enter a valid email address.";
  if (code === "auth/weak-password") msg = "Password must be at least 6 characters.";
  if (code === "auth/operation-not-allowed") msg = "Email/password sign-in is disabled in Firebase.";

    setError(msg);
  } finally {
    setLoading(false);
  }
};


const handleGoogle = async () => {
  setError("");
  setLoading(true);
  try {
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
    navigate("/onboarding");
  } catch (err) {
    setError(err?.message || "Google sign-in failed");
  } finally {
    setLoading(false);
  }
};

  


  const loginDisabled = useMemo(() => !login.email.trim() || !login.password.trim(), [login]);
  const signupDisabled = useMemo(() => {
    if (!signup.fullName.trim()) return true;
    if (!signup.email.trim()) return true;
    if (!signup.password.trim()) return true;
    if (signup.password !== signup.confirmPassword) return true;
    return false;
  }, [signup]);

  return (
    <div className="w-full max-w-md bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
      {/* Tabs */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setTab("login")}
          className={`flex-1 text-center font-semibold pb-3 transition ${
            tab === "login" ? "text-green-600" : "text-gray-500 hover:text-gray-700"
          }`}
        >
          Log In
        </button>
        <button
          type="button"
          onClick={() => setTab("signup")}
          className={`flex-1 text-center font-semibold pb-3 transition ${
            tab === "signup" ? "text-green-600" : "text-gray-500 hover:text-gray-700"
          }`}
        >
          Sign Up
        </button>
      </div>

      {/* Underline */}
      <div className="relative border-b border-gray-200">
        <div
          className={`absolute bottom-0 h-[2px] bg-green-600 transition-all duration-200 ${
            tab === "login" ? "left-0 w-1/2" : "left-1/2 w-1/2"
          }`}
        />
      </div>

      {/* Forms */}
      {tab === "login" ? (
        <form
          className="mt-6"
          onSubmit={async (e) => {
  e.preventDefault();
  setError("");
  setLoading(true);
  try {
    await signInWithEmailAndPassword(auth, login.email, login.password);
    navigate("/dashboard"); // or "/onboarding" if you want
  } catch (err) {
    setError(err?.message || "Login failed");
  } finally {
    setLoading(false);
  }
}}
        >
          <Label>Email <Req /></Label>
          <Input
            type="email"
            placeholder="you@example.com"
            value={login.email}
            onChange={(e) => setLogin((p) => ({ ...p, email: e.target.value }))}
            required
          />

          <div className="mt-5">
            <Label>Password <Req /></Label>
            <PasswordInput
              placeholder="Enter your password"
              value={login.password}
              onChange={(e) => setLogin((p) => ({ ...p, password: e.target.value }))}
              show={showLoginPass}
              onToggle={() => setShowLoginPass((v) => !v)}
              required
            />
          </div>

          <div className="mt-4 flex items-center justify-between">
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                className="w-4 h-4 rounded border-gray-300"
                checked={login.remember}
                onChange={(e) => setLogin((p) => ({ ...p, remember: e.target.checked }))}
              />
              Remember me
            </label>

            <button type="button" className="text-sm text-green-600 hover:text-green-700 font-medium">
              Forgot password?
            </button>
          </div>

          <button
            type="submit"
            disabled={loginDisabled}
            className={`mt-5 w-full h-12 rounded-lg font-semibold transition ${
              loginDisabled
                ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                : "bg-green-600 text-white hover:bg-green-700"
            }`}
          >
            Log In
          </button>

          <Divider text="or" />

          <GoogleButton onClick={handleGoogle} />
        </form>
      ) : (
        <form
          className="mt-6"
          onSubmit={async (e) => {
  e.preventDefault();
  setError("");
  setLoading(true);
  try {
    const cred = await createUserWithEmailAndPassword(auth, signup.email, signup.password);

    // Save display name (optional but nice)
    if (signup.fullName?.trim()) {
      await updateProfile(cred.user, { displayName: signup.fullName.trim() });
    }

    navigate("/onboarding");
  } catch (err) {
    setError(err?.message || "Signup failed");
  } finally {
    setLoading(false);
  }
}}

        >
          <Label>Full Name <Req /></Label>
          <Input
            placeholder="John Doe"
            value={signup.fullName}
            onChange={(e) => setSignup((p) => ({ ...p, fullName: e.target.value }))}
            required
          />

          <div className="mt-5">
            <Label>Email <Req /></Label>
            <Input
              type="email"
              placeholder="you@example.com"
              value={signup.email}
              onChange={(e) => setSignup((p) => ({ ...p, email: e.target.value }))}
              required
            />
          </div>

          <div className="mt-5">
            <Label>Password <Req /></Label>
            <PasswordInput
              placeholder="Create a password"
              value={signup.password}
              onChange={(e) => setSignup((p) => ({ ...p, password: e.target.value }))}
              show={showSignupPass}
              onToggle={() => setShowSignupPass((v) => !v)}
              required
            />
          </div>

          <div className="mt-5">
            <Label>Confirm Password <Req /></Label>
            <PasswordInput
              placeholder="Confirm your password"
              value={signup.confirmPassword}
              onChange={(e) => setSignup((p) => ({ ...p, confirmPassword: e.target.value }))}
              show={showSignupPass2}
              onToggle={() => setShowSignupPass2((v) => !v)}
              required
            />
          </div>

          {signup.password && signup.confirmPassword && signup.password !== signup.confirmPassword && (
            <p className="mt-3 text-sm text-red-600">Passwords do not match.</p>
          )}

          <button
            type="submit"
            disabled={signupDisabled}
            className={`mt-5 w-full h-12 rounded-lg font-semibold transition ${
              signupDisabled
                ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                : "bg-green-600 text-white hover:bg-green-700"
            }`}
          >
            Create Account
          </button>

          <Divider text="or" />

          <GoogleButton onClick={() => console.log("Google signup")} />
        </form>
      )}
    </div>
  );
}

/* ---- Small UI helpers ---- */

function Label({ children }) {
  return <label className="block text-sm font-semibold text-gray-900 mb-2">{children}</label>;
}

function Req() {
  return <span className="text-red-500">*</span>;
}

function Input({ className = "", ...props }) {
  return (
    <input
      {...props}
      className={`w-full h-12 px-4 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent placeholder:text-gray-400 ${className}`}
    />
  );
}

function PasswordInput({ show, onToggle, ...props }) {
  return (
    <div className="relative">
      <input
        {...props}
        type={show ? "text" : "password"}
        className="w-full h-12 px-4 pr-12 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent placeholder:text-gray-400"
      />
      <button
        type="button"
        onClick={onToggle}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
        aria-label={show ? "Hide password" : "Show password"}
      >
        {show ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
      </button>
    </div>
  );
}

function Divider({ text }) {
  return (
    <div className="mt-6 flex items-center gap-3">
      <div className="flex-1 h-px bg-gray-200" />
      <span className="text-sm text-gray-500">{text}</span>
      <div className="flex-1 h-px bg-gray-200" />
    </div>
  );
}

function GoogleButton({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mt-6 w-full h-12 rounded-lg border border-gray-300 hover:border-gray-400 transition font-semibold text-gray-700 flex items-center justify-center gap-3"
    >
      <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
      </svg>
      Continue with Google
    </button>
  );
}
