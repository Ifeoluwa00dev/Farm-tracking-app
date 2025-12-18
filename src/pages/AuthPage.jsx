import React from "react";
import PublicLayout from "../layouts/PublicLayout";
import AuthCard from "../components/AuthCard"; // your existing AuthCard

export default function AuthPage() {
  return (
    <PublicLayout>
      <section className="bg-gray-50 px-4 sm:px-6 lg:px-8 py-16">
        <div className="min-h-[70vh] flex items-center justify-center px-4 py-14 bg-gray-50">
  <AuthCard />
</div>
      </section>
    </PublicLayout>
  );
}
