import React, { useState } from "react";
import { BarChart3, Menu, X } from "lucide-react";

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="fixed top-0 w-full bg-white/95 backdrop-blur-sm border-b border-gray-200 z-50">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          
          {/* Logo */}
          <a href="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
              <BarChart3 className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900">FarmTrack</span>
          </a>

          {/* Desktop menu */}
          <div className="hidden md:flex items-center space-x-8">
            <a href="/#features" className="text-gray-600 hover:text-gray-900 transition">
              Features
            </a>
            <a href="/#how-it-works" className="text-gray-600 hover:text-gray-900 transition">
              How It Works
            </a>
            <a href="/#pricing" className="text-gray-600 hover:text-gray-900 transition">
              Pricing
            </a>
            <a href="/auth" className="text-gray-600 hover:text-gray-900 transition">
              Login
            </a>
            <a
              href="/auth"
              className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition"
            >
              Get Started
            </a>
          </div>

          {/* Mobile toggle */}
          <button
            type="button"
            aria-label="Toggle menu"
            className="md:hidden"
            onClick={() => setMobileMenuOpen((v) => !v)}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-200">
          <div className="px-4 py-4 space-y-3">
            <a onClick={() => setMobileMenuOpen(false)} href="/#features" className="block text-gray-600 hover:text-gray-900">
              Features
            </a>
            <a onClick={() => setMobileMenuOpen(false)} href="/#how-it-works" className="block text-gray-600 hover:text-gray-900">
              How It Works
            </a>
            <a onClick={() => setMobileMenuOpen(false)} href="/#pricing" className="block text-gray-600 hover:text-gray-900">
              Pricing
            </a>
            <a onClick={() => setMobileMenuOpen(false)} href="/auth" className="block text-gray-600 hover:text-gray-900">
              Login
            </a>
            <a
              onClick={() => setMobileMenuOpen(false)}
              href="/auth"
              className="block bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700"
            >
              Get Started
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
