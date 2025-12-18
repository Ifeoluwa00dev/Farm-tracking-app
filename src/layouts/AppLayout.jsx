import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  BarChart3,
  LayoutDashboard,
  ClipboardList,
  FileText,
  Users,
  Settings,
  LogOut,
  Menu,
  X,
} from "lucide-react";

export default function AppLayout({ children, title = "Dashboard" }) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const navItems = [
    { to: "/dashboard", label: "Dashboard", icon: <LayoutDashboard className="w-5 h-5" /> },
    { to: "/logs", label: "Daily Logs", icon: <ClipboardList className="w-5 h-5" /> },
    { to: "/units", label: "Units", icon: <ClipboardList className="w-5 h-5" /> },

    { to: "/reports", label: "Reports", icon: <FileText className="w-5 h-5" /> },
    { to: "/team", label: "Team", icon: <Users className="w-5 h-5" /> },
    { to: "/settings", label: "Settings", icon: <Settings className="w-5 h-5" /> },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Topbar */}
      <header className="sticky top-0 z-40 bg-white border-b border-gray-200">
        <div className="h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="lg:hidden p-2 rounded-lg hover:bg-gray-100"
              aria-label="Open sidebar"
            >
              <Menu className="w-6 h-6" />
            </button>

            <button
              type="button"
              onClick={() => navigate("/dashboard")}
              className="flex items-center gap-2"
            >
              <div className="w-9 h-9 bg-green-600 rounded-lg flex items-center justify-center">
                <BarChart3 className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-bold text-gray-900">FarmTrack</span>
            </button>

            <div className="hidden sm:block h-6 w-px bg-gray-200 mx-3" />
            <h1 className="hidden sm:block text-gray-900 font-semibold">{title}</h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate("/logs/new")}
              className="hidden sm:inline-flex h-10 px-4 rounded-lg bg-green-600 text-white font-semibold hover:bg-green-700 transition"
            >
              Create Daily Log
            </button>

            <button
              type="button"
              className="h-10 px-3 rounded-lg border border-gray-300 text-gray-700 hover:border-gray-400 transition inline-flex items-center gap-2"
              onClick={() => alert("Logout next step")}
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Layout */}
      <div className="lg:flex">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-72 bg-white border-r border-gray-200 min-h-[calc(100vh-64px)]">
          <div className="p-4">
            <NavList items={navItems} />
          </div>
        </aside>

        {/* Mobile Sidebar */}
        {open && (
          <div className="lg:hidden fixed inset-0 z-50">
            <div
              className="absolute inset-0 bg-black/40"
              onClick={() => setOpen(false)}
            />
            <div className="absolute left-0 top-0 h-full w-80 bg-white shadow-xl">
              <div className="h-16 px-4 flex items-center justify-between border-b">
                <span className="font-bold">Menu</span>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="p-2 rounded-lg hover:bg-gray-100"
                  aria-label="Close sidebar"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div className="p-4">
                <NavList items={navItems} onNavigate={() => setOpen(false)} />
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    navigate("/logs/new");
                  }}
                  className="mt-6 w-full h-12 rounded-lg bg-green-600 text-white font-semibold hover:bg-green-700 transition"
                >
                  Create Daily Log
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Main content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}

function NavList({ items, onNavigate }) {
  return (
    <nav className="space-y-1">
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          onClick={onNavigate}
          className={({ isActive }) =>
            [
              "flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition",
              isActive
                ? "bg-green-50 text-green-700"
                : "text-gray-700 hover:bg-gray-50",
            ].join(" ")
          }
        >
          <span className="text-gray-500">{item.icon}</span>
          {item.label}
        </NavLink>
      ))}
    </nav>
  );
}
