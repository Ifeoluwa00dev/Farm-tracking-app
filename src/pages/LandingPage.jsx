import React from "react";
import PublicLayout from "../layouts/PublicLayout";
import {
  Calendar,
  Eye,
  FileText,
  BarChart3,
  Users,
  CheckCircle,
  ArrowRight
} from "lucide-react";

export default function LandingPage() {
  return (
    <PublicLayout>
      {/* Hero */}
      <section className="pt-20 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-gray-900 mb-6 leading-tight">
            Track your farm's daily productivity{" "}
            <span className="text-green-600">without being there</span>
          </h1>

          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Monitor your farm operations remotely with daily logs, automated reports,
            and real-time insights.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="/auth"
              className="bg-green-600 text-white px-8 py-4 rounded-lg hover:bg-green-700 transition text-lg font-semibold flex items-center justify-center"
            >
              Start Free Trial
              <ArrowRight className="ml-2 w-5 h-5" />
            </a>

            <button className="border-2 border-gray-300 text-gray-700 px-8 py-4 rounded-lg hover:border-gray-400 transition text-lg font-semibold">
              Watch Demo
            </button>
          </div>
        </div>
      </section>

      {/* Key Benefits */}
      <section id="features" className="scroll-mt-24 py-20 bg-gray-50 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid md:grid-cols-3 gap-8">
          <Benefit
            icon={<Calendar className="w-6 h-6 text-green-600" />}
            title="Daily Logs Made Simple"
            text="Capture every activity, harvest, and observation in minutes."
          />
          <Benefit
            icon={<Eye className="w-6 h-6 text-green-600" />}
            title="Remote Visibility"
            text="Stay informed about your farm from anywhere in the world."
          />
          <Benefit
            icon={<FileText className="w-6 h-6 text-green-600" />}
            title="Simple Reports"
            text="Generate clear reports to guide smarter decisions."
          />
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="scroll-mt-24 py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">How It Works</h2>
          <p className="text-xl text-gray-600">Get started in three simple steps</p>
        </div>

        <div className="max-w-7xl mx-auto grid md:grid-cols-3 gap-12 text-center">
          <Step number="1" title="Create Account" text="Sign up and set up your farm profile." />
          <Step number="2" title="Add Team" text="Invite workers to log daily activities." />
          <Step number="3" title="Track & Analyze" text="View insights and reports instantly." />
        </div>
      </section>
    </PublicLayout>
  );
}

function Benefit({ icon, title, text }) {
  return (
    <div className="bg-white p-8 rounded-xl shadow-sm hover:shadow-md transition">
      <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
        {icon}
      </div>
      <h3 className="text-xl font-bold text-gray-900 mb-3">{title}</h3>
      <p className="text-gray-600">{text}</p>
    </div>
  );
}

function Step({ number, title, text }) {
  return (
    <div>
      <div className="w-16 h-16 bg-green-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
        {number}
      </div>
      <h3 className="text-xl font-bold text-gray-900 mb-3">{title}</h3>
      <p className="text-gray-600">{text}</p>
    </div>
  );
}
