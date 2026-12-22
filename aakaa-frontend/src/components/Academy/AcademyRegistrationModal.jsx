import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  CheckCircle,
  MessageCircle,
  User,
  Mail,
  Phone,
  Award
} from "lucide-react";
import { API_BASE_URL } from "../../config";

export default function AcademyRegistrationModal({
  program,
  onClose,
  onBooked
}) {
  const [regForm, setRegForm] = useState({
    userName: "",
    userEmail: "",
    userPhone: "",
    role: "Psychology / Therapy Student"
  });
  const [regLoading, setRegLoading] = useState(false);
  const [regError, setRegError] = useState("");
  const [regSuccess, setRegSuccess] = useState(null);

  useEffect(() => {
    if (program) {
      setRegError("");
      setRegSuccess(null);
      setRegLoading(false);
    }
  }, [program]);

  if (!program) return null;

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (!regForm.userName.trim() || !regForm.userEmail.trim() || !regForm.userPhone.trim()) {
      setRegError("Please fill in your name, email, and WhatsApp/phone number.");
      return;
    }

    setRegLoading(true);
    setRegError("");

    try {
      const res = await fetch(`${API_BASE_URL}/api/academy/bookings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userName: regForm.userName.trim(),
          userEmail: regForm.userEmail.trim(),
          userPhone: regForm.userPhone.trim(),
          role: regForm.role,
          programId: program._id
        })
      });

      const data = await res.json();
      if (res.ok) {
        setRegSuccess(data);
        if (onBooked) onBooked(program._id);
      } else {
        setRegError(data.msg || "Could not complete registration. Please try again.");
      }
    } catch (err) {
      console.error("Academy registration error:", err);
      setRegError("Unable to connect to registration service. Please try again.");
    } finally {
      setRegLoading(false);
    }
  };

  const handleBookingWhatsApp = () => {
    const priceLabel = program.price > 0 ? `₹${program.price}` : "Free";
    const text = encodeURIComponent(
      `Hi AakaA Academy Team! I just registered for "${program.title}" (${program.category}).\n\n` +
        `• Name: ${regForm.userName}\n` +
        `• Email: ${regForm.userEmail}\n` +
        `• Phone: ${regForm.userPhone}\n` +
        `• Background: ${regForm.role}\n` +
        `• Schedule: ${program.date}${program.time ? ` (${program.time})` : ""}\n` +
        `• Fee: ${priceLabel}\n` +
        (regSuccess?._id ? `• Booking Ref: ${regSuccess._id}\n` : "") +
        `\nPlease confirm my seat and share the joining details. Thank you!`
    );
    window.open(`https://wa.me/918075009937?text=${text}`, "_blank");
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-lg bg-[#FAF8F5] rounded-[2.5rem] shadow-2xl border border-white overflow-hidden z-10 my-8"
        >
          <div className="bg-aakaa-green text-white p-7 relative">
            <button
              onClick={onClose}
              className="absolute top-6 right-6 p-2 bg-white/10 hover:bg-white/20 rounded-full transition cursor-pointer"
            >
              <X size={18} />
            </button>
            <span className="text-[10px] font-black uppercase tracking-[0.25em] text-aakaa-gold block mb-1">
              {program.category} Registration
            </span>
            <h3 className="text-2xl font-bold font-josefin pr-8">{program.title}</h3>
            <p className="text-xs text-white/75 mt-1">
              {program.date} {program.time ? `• ${program.time}` : ""} •{" "}
              {program.price > 0 ? `₹${program.price}` : "Free"}
            </p>
          </div>

          <div className="p-7">
            {regSuccess ? (
              <div className="text-center space-y-5 py-2">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                  <CheckCircle size={32} />
                </div>
                <div>
                  <h4 className="text-xl font-bold text-aakaa-green font-josefin">
                    Seat Reserved!
                  </h4>
                  <p className="text-xs text-gray-600 mt-1.5 leading-relaxed">
                    We've saved your registration for <strong>{program.title}</strong>. Tap below to message our Academy team on WhatsApp for joining instructions
                    {program.price > 0 ? " & fee confirmation." : "."}
                  </p>
                </div>
                <button
                  onClick={handleBookingWhatsApp}
                  className="w-full py-4 bg-[#25D366] hover:bg-[#20bd5a] text-white rounded-2xl font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition cursor-pointer"
                >
                  <MessageCircle size={17} />
                  <span>Confirm on WhatsApp</span>
                </button>
                <button
                  onClick={onClose}
                  className="text-xs font-bold text-gray-500 hover:text-gray-800 cursor-pointer"
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="space-y-4">
                {regError && (
                  <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-600 text-xs font-bold rounded-xl">
                    {regError}
                  </div>
                )}

                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-gray-500 font-bold mb-1.5">
                    Full Name <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                    <input
                      type="text"
                      required
                      value={regForm.userName}
                      onChange={(e) => setRegForm({ ...regForm, userName: e.target.value })}
                      placeholder="Your full name"
                      className="w-full pl-11 pr-4 py-3 bg-white border border-gray-200 rounded-2xl text-sm font-medium outline-none focus:border-aakaa-green"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-gray-500 font-bold mb-1.5">
                    Email Address <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                    <input
                      type="email"
                      required
                      value={regForm.userEmail}
                      onChange={(e) => setRegForm({ ...regForm, userEmail: e.target.value })}
                      placeholder="you@example.com"
                      className="w-full pl-11 pr-4 py-3 bg-white border border-gray-200 rounded-2xl text-sm font-medium outline-none focus:border-aakaa-green"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-gray-500 font-bold mb-1.5">
                    WhatsApp / Phone <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                    <input
                      type="tel"
                      required
                      value={regForm.userPhone}
                      onChange={(e) => setRegForm({ ...regForm, userPhone: e.target.value })}
                      placeholder="+91 98765 43210"
                      className="w-full pl-11 pr-4 py-3 bg-white border border-gray-200 rounded-2xl text-sm font-medium outline-none focus:border-aakaa-green"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-gray-500 font-bold mb-1.5">
                    Current Background
                  </label>
                  <div className="relative">
                    <Award className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                    <select
                      value={regForm.role}
                      onChange={(e) => setRegForm({ ...regForm, role: e.target.value })}
                      className="w-full pl-11 pr-4 py-3 bg-white border border-gray-200 rounded-2xl text-sm font-medium outline-none focus:border-aakaa-green"
                    >
                      <option value="Psychology / Therapy Student">Psychology / Therapy Student</option>
                      <option value="Practicing Therapist / Counselor">Practicing Therapist / Counselor</option>
                      <option value="Working Professional / Wellness Seeker">Working Professional / Wellness Seeker</option>
                      <option value="Educator / Caregiver">Educator / Caregiver</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={regLoading}
                  className="w-full py-4 bg-aakaa-green hover:bg-aakaa-green/90 text-white rounded-2xl font-bold text-xs uppercase tracking-widest shadow-lg shadow-aakaa-green/20 transition cursor-pointer disabled:opacity-50"
                >
                  {regLoading
                    ? "Reserving Seat..."
                    : program.price > 0
                    ? `Confirm Seat (₹${program.price})`
                    : "Complete Free Registration"}
                </button>
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
