import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createHealthId } from "../lib/api"; // axios helper from api.js

// image resize helper
const fileToResizedDataUrl = (file, maxWidth = 300, maxHeight = 300) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    const reader = new FileReader();
    reader.onload = (e) => (img.src = e.target.result);
    reader.onerror = (err) => reject(err);
    img.onload = () => {
      let { width, height } = img;
      const aspect = width / height;
      if (width > maxWidth) {
        width = maxWidth;
        height = Math.round(width / aspect);
      }
      if (height > maxHeight) {
        height = maxHeight;
        width = Math.round(height * aspect);
      }
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });

export default function HealthIDForm() {
  const navigate = useNavigate();
  const [familyCount, setFamilyCount] = useState(0);
  const [familyMembers, setFamilyMembers] = useState([]);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleFamilyCountChange = (e) => {
    const count = parseInt(e.target.value || "0", 10);
    setFamilyCount(count);
    setFamilyMembers(
      Array.from({ length: count }, () => ({ name: "", age: "", relation: "" }))
    );
  };

  const handleFamilyChange = (index, field, value) => {
    const updated = [...familyMembers];
    updated[index] = { ...updated[index], [field]: value };
    setFamilyMembers(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const formData = new FormData(e.target);

    const data = {
      fullName: formData.get("fullName"),
      gender: formData.get("gender"),
      dob: formData.get("dob"),
      aadhar: formData.get("aadhar"),
      phone: formData.get("phone"),
      photoURL: photoPreview || "", // send base64 string or empty
      address: formData.get("address"),
      occupation: formData.get("occupation"),
      familyCount,
      familyMembers,
      language: formData.get("language"),
    };

    try {
      const res = await createHealthId(data); // axios POST
      const saved = res.data; // axios response payload

      // navigate with state (fast) and query id (linkable)
      navigate(`/health-id/card?id=${saved._id}`, {
        state: { userData: saved },
      });
    } catch (err) {
      console.error("Network/Save error:", err);
      const msg =
        err?.response?.data?.message || err.message || "Save failed";

      if (err?.response?.status === 409) {
        alert("Duplicate Aadhar: " + msg);
      } else {
        alert(msg);
      }
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white shadow-lg rounded-2xl">
      <h2 className="text-2xl font-bold mb-4 text-center">
        Migrant Worker Registration
      </h2>
      <form
        onSubmit={handleSubmit}
        className="space-y-4"
        autoComplete="off"
      >
        {/* Full Name */}
        <div>
          <label className="block font-medium">Full Name</label>
          <input
            type="text"
            name="fullName"
            required
            className="w-full p-2 border rounded"
          />
        </div>

        {/* Gender */}
        <div>
          <label className="block font-medium">Gender</label>
          <select name="gender" required className="w-full p-2 border rounded">
            <option value="">Select</option>
            <option>Male</option>
            <option>Female</option>
            <option>Other</option>
          </select>
        </div>

        {/* DOB */}
        <div>
          <label className="block font-medium">Date of Birth</label>
          <input
            type="date"
            name="dob"
            required
            className="w-full p-2 border rounded"
          />
        </div>

        {/* Aadhar */}
        <div>
          <label className="block font-medium">Aadhar Number</label>
          <input
            type="text"
            name="aadhar"
            required
            className="w-full p-2 border rounded"
          />
        </div>

        {/* Phone */}
        <div>
          <label className="block font-medium">Phone</label>
          <input
            type="tel"
            name="phone"
            required
            className="w-full p-2 border rounded"
          />
        </div>

        {/* Photo upload */}
        <div>
          <label className="block font-medium">Upload Photo</label>
          <input
            type="file"
            name="photo"
            accept="image/*"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (f) {
                try {
                  const resized = await fileToResizedDataUrl(f, 300, 300);
                  setPhotoPreview(resized);
                } catch (err) {
                  console.error("Image resize error", err);
                  alert("Image processing failed");
                }
              } else {
                setPhotoPreview(null);
              }
            }}
          />
          {photoPreview && (
            <img
              src={photoPreview}
              alt="preview"
              className="mt-2 w-24 h-24 object-cover rounded border mx-auto"
            />
          )}
        </div>

        {/* Family members */}
        <div>
          <label className="block font-medium">Number of Family Members</label>
          <input
            type="number"
            value={familyCount}
            onChange={handleFamilyCountChange}
            min="0"
            max="10"
            className="w-full p-2 border rounded"
          />
        </div>

        {Array.from({ length: familyCount }).map((_, i) => (
          <div
            key={i}
            className="p-3 border rounded bg-gray-50 mt-2"
          >
            <h4 className="font-semibold">Family Member {i + 1}</h4>
            <input
              placeholder="Name"
              value={familyMembers[i]?.name || ""}
              onChange={(e) =>
                handleFamilyChange(i, "name", e.target.value)
              }
              className="w-full p-2 border rounded mb-2"
            />
            <input
              placeholder="Age"
              value={familyMembers[i]?.age || ""}
              onChange={(e) =>
                handleFamilyChange(i, "age", e.target.value)
              }
              className="w-full p-2 border rounded mb-2"
            />
            <select
              value={familyMembers[i]?.relation || ""}
              onChange={(e) =>
                handleFamilyChange(i, "relation", e.target.value)
              }
              className="w-full p-2 border rounded"
            >
              <option value="">Relation</option>
              <option>Spouse</option>
              <option>Child</option>
              <option>Parent</option>
              <option>Other</option>
            </select>
          </div>
        ))}

        {/* Address */}
        <div>
          <label className="block font-medium">Address</label>
          <textarea
            name="address"
            required
            className="w-full p-2 border rounded"
          ></textarea>
        </div>

        {/* Occupation */}
        <div>
          <label className="block font-medium">Occupation</label>
          <input
            type="text"
            name="occupation"
            required
            className="w-full p-2 border rounded"
          />
        </div>

        {/* Language */}
        <div>
          <label className="block font-medium">Preferred Language</label>
          <select name="language" required className="w-full p-2 border rounded">
            <option value="">Select</option>
            <option>Hindi</option>
            <option>English</option>
            <option>Malayalam</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className={`w-full p-2 rounded ${
            submitting
              ? "bg-gray-400"
              : "bg-blue-600 hover:bg-blue-700"
          } text-white`}
        >
          {submitting ? "Saving..." : "Submit & Generate ID"}
        </button>
      </form>
    </div>
  );
}
