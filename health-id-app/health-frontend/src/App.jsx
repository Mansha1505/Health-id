// src/App.jsx
import React from "react";
import { Routes, Route, Link } from "react-router-dom";
import HealthIDForm from "./pages/HealthIDForm";
import HealthIDCard from "./pages/HealthIDCard";

export default function App() {
  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-xl font-bold">Migrant Health ID</h1>
          <nav className="space-x-3">
            <Link to="/" className="text-sm text-blue-600">Form</Link>
            <Link to="/health-id/card" className="text-sm text-blue-600">Card</Link>
          </nav>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4">
        <Routes>
          <Route path="/" element={<HealthIDForm />} />
          <Route path="/health-id/form" element={<HealthIDForm />} />
          <Route path="/health-id/card" element={<HealthIDCard />} />
        </Routes>
      </main>
    </div>
  );
}
