// src/pages/HealthIDCard.jsx
import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { QRCodeCanvas } from "qrcode.react";
import { API_BASE } from "../lib/api";

export default function HealthIDCard() {
  const cardRef = useRef();
  const location = useLocation();
  const navigate = useNavigate();
  const initial = location.state?.userData || null;

  const [userData, setUserData] = useState(initial);
  const [loading, setLoading] = useState(!initial);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!userData) {
      const params = new URLSearchParams(location.search);
      const id = params.get("id");
      if (!id) { setError("No id or userData provided"); setLoading(false); return; }

      (async () => {
        try {
          setLoading(true);
          const res = await fetch(`${API_BASE}/api/healthids/${id}`);
          if (!res.ok) { throw new Error(`Failed to fetch (status ${res.status})`); }
          const data = await res.json();
          setUserData(data);
          setError(null);
        } catch (err) {
          console.error(err);
          setError(err.message || "Failed to load record");
        } finally { setLoading(false); }
      })();
    }
  }, [location.search, userData]);

  const downloadAsPDF = async () => {
    if (!cardRef.current) return;
    try {
      const canvas = await html2canvas(cardRef.current, { useCORS: true, scale: 2 });
      const img = canvas.toDataURL("image/png");
      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      const pdfW = pdf.internal.pageSize.getWidth();
      const pdfH = (canvas.height * pdfW) / canvas.width;
      pdf.addImage(img, "PNG", 0, 0, pdfW, pdfH);
      pdf.save(`${(userData?.fullName || "HealthID").replace(/[^a-z0-9_\-\.]/gi, "_")}_HealthID.pdf`);
    } catch (err) {
      console.error("PDF error", err);
      alert("Failed to generate PDF");
    }
  };

  if (loading) return <div className="p-6">Loading...</div>;
  if (error) return <div className="p-6 text-red-600">Error: {error}<br/><button onClick={() => navigate(-1)} className="mt-2 bg-gray-200 p-2 rounded">Back</button></div>;
  if (!userData) return <div className="p-6">No data</div>;

  return (
    <div className="flex flex-col items-center mt-10">
      <div ref={cardRef} className="relative w-96 md:w-[28rem] bg-white shadow-2xl rounded-2xl p-8 border border-gray-200">
        <div className="absolute top-6 right-6">
          {userData.aadhar && <QRCodeCanvas value={String(userData.aadhar)} size={60} />}
        </div>

        <div className="flex items-center space-x-6 mb-6">
          {userData.photoURL && (
            <img src={userData.photoURL} alt="profile" className="w-24 h-24 rounded-lg border-2 border-blue-500 object-cover" />
          )}
          <div>
            <h2 className="text-2xl font-bold text-gray-800">{userData.fullName}</h2>
            <p className="text-sm text-gray-500 mt-1">Health ID: {userData.aadhar}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6 text-gray-700 text-base mt-4">
          <p><span className="font-semibold">DOB:</span> {userData.dob}</p>
          <p><span className="font-semibold">Gender:</span> {userData.gender}</p>
          <p><span className="font-semibold">Phone:</span> {userData.phone}</p>
          <p><span className="font-semibold">Occupation:</span> {userData.occupation}</p>
        </div>

        {userData.address && (
          <div className="mt-4 text-gray-600 text-sm">
            <p className="font-semibold">Address</p>
            <p>{userData.address}</p>
          </div>
        )}
      </div>

      <div className="mt-8 flex space-x-4">
        <button onClick={downloadAsPDF} className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 text-lg font-medium">Download as PDF</button>
        <button onClick={() => navigate(-1)} className="bg-gray-200 px-4 py-2 rounded">Back</button>
      </div>
    </div>
  );
}
