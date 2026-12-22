import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  Users,
  Briefcase,
  Calendar,
  Clock,
  CheckCircle,
  ArrowRight,
  ArrowLeft,
  Star
} from "lucide-react";
import Footer from "../components/Home/Footer";
import AcademyInterestModal from "../components/Academy/AcademyInterestModal";
import AcademyRegistrationModal from "../components/Academy/AcademyRegistrationModal";
import { API_BASE_URL } from "../config";

const Mentorship = () => {
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bookingProgram, setBookingProgram] = useState(null);
  const [isWaitlistOpen, setIsWaitlistOpen] = useState(false);
  const [waitlistProgram, setWaitlistProgram] = useState("Mentorship Program");

  useEffect(() => {
    const fetchMentorships = async () => {
      try {
        setLoading(true);
        const res = await fetch(`${API_BASE_URL}/api/academy/programs`);
        if (res.ok) {
          const data = await res.json();
          const filtered = Array.isArray(data)
            ? data.filter(
                (p) => p.category === "Mentorship" || p.category === "Career Guidance"
              )
            : [];
          setPrograms(filtered);
        }
      } catch (err) {
        console.error("Error fetching mentorship programs:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchMentorships();
  }, []);

  const handleBooked = (programId) => {
    setPrograms((prev) =>
      prev.map((p) =>
        p._id === programId ? { ...p, bookedSpots: (p.bookedSpots || 0) + 1 } : p
      )
    );
  };

  return (
    <div className="min-h-screen bg-[#F6F3E6] font-sans selection:bg-aakaa-green selection:text-white pt-32 pb-16">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <Link
          to="/academy"
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-aakaa-green/70 hover:text-aakaa-green mb-8 transition-colors"
        >
          <ArrowLeft size={15} /> Back to Aakaa Academy
        </Link>

        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="text-center max-w-3xl mx-auto mb-16"
        >
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-aakaa-gold/20 text-aakaa-gold text-xs font-black tracking-widest uppercase mb-6">
            <Star size={14} className="fill-aakaa-gold" /> 1-on-1 & Cohort Guidance
          </span>
          <h1 className="text-4xl md:text-6xl font-light text-aakaa-green mb-6 font-josefin tracking-tight">
            Mentorship & <span className="font-bold">Career Guidance</span>
          </h1>
          <p className="text-aakaa-green/70 text-lg leading-relaxed">
            Structured supervision, clinical skill-building, and ethical career roadmaps for psychology students, early-career counselors, and aspiring practitioners.
          </p>
        </motion.div>

        {/* Two Core Tracks */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          <div className="bg-white rounded-[2.2rem] p-8 md:p-10 shadow-sm border border-aakaa-green/5 flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-aakaa-green/10 text-aakaa-green flex items-center justify-center mb-5">
                <Users size={22} />
              </div>
              <h2 className="text-2xl font-bold text-aakaa-green font-josefin mb-3">
                Clinical Mentorship Program
              </h2>
              <p className="text-sm text-aakaa-green/70 leading-relaxed mb-6">
                Work closely with senior therapists on case conceptualization, therapeutic presence, ethical boundaries, and building confidence in real client sessions.
              </p>
            </div>
            <button
              onClick={() => {
                setWaitlistProgram("Mentorship Program");
                setIsWaitlistOpen(true);
              }}
              className="w-fit px-6 py-3 bg-aakaa-green text-white font-bold text-xs uppercase tracking-widest rounded-full hover:bg-aakaa-green/90 transition flex items-center gap-2 cursor-pointer"
            >
              <span>Apply for Mentorship</span>
              <ArrowRight size={14} />
            </button>
          </div>

          <div className="bg-white rounded-[2.2rem] p-8 md:p-10 shadow-sm border border-aakaa-green/5 flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-aakaa-gold/15 text-aakaa-gold flex items-center justify-center mb-5">
                <Briefcase size={22} />
              </div>
              <h2 className="text-2xl font-bold text-aakaa-green font-josefin mb-3">
                Psychology Career Guidance
              </h2>
              <p className="text-sm text-aakaa-green/70 leading-relaxed mb-6">
                Clarity on specializations, masters/M.Phil pathways, internships, private practice setup, and building a sustainable career in mental healthcare in India.
              </p>
            </div>
            <button
              onClick={() => {
                setWaitlistProgram("Psychology Career Guidance");
                setIsWaitlistOpen(true);
              }}
              className="w-fit px-6 py-3 bg-aakaa-green text-white font-bold text-xs uppercase tracking-widest rounded-full hover:bg-aakaa-green/90 transition flex items-center gap-2 cursor-pointer"
            >
              <span>Book Career Session</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>

        {/* Live Mentorship Cohorts (if published in CMS) */}
        {!loading && programs.length > 0 && (
          <div className="mb-20">
            <h2 className="text-2xl md:text-3xl font-bold text-aakaa-green font-josefin mb-8">
              Open Mentorship Cohorts
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {programs.map((prog) => {
                const spotsLeft = Math.max(0, (prog.capacity || 20) - (prog.bookedSpots || 0));
                const isFull = spotsLeft <= 0;
                return (
                  <div
                    key={prog._id}
                    className="bg-white rounded-[2rem] overflow-hidden shadow-[0_10px_40px_rgba(30,77,54,0.05)] border border-aakaa-green/5 flex flex-col justify-between p-6"
                  >
                    <div className="space-y-3">
                      <span className="inline-block px-3 py-1 bg-aakaa-green/10 text-aakaa-green rounded-full text-[10px] font-black uppercase tracking-wider">
                        {prog.category}
                      </span>
                      <h3 className="text-xl font-bold text-aakaa-green font-josefin">
                        {prog.title}
                      </h3>
                      <p className="text-xs font-semibold text-aakaa-gold">
                        Mentor: {prog.instructorName}
                      </p>
                      <div className="flex flex-wrap gap-3 text-xs text-gray-600 bg-aakaa-cream/40 p-3 rounded-2xl">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar size={13} className="text-aakaa-green" /> {prog.date}
                        </span>
                        {prog.time && (
                          <span className="inline-flex items-center gap-1.5">
                            <Clock size={13} className="text-aakaa-green" /> {prog.time}
                          </span>
                        )}
                      </div>
                      {prog.description && (
                        <p className="text-xs text-aakaa-green/70 leading-relaxed">
                          {prog.description}
                        </p>
                      )}
                      {Array.isArray(prog.highlights) && prog.highlights.length > 0 && (
                        <ul className="space-y-1">
                          {prog.highlights.slice(0, 3).map((item, i) => (
                            <li key={i} className="flex items-start gap-2 text-[11px] text-gray-600">
                              <CheckCircle size={13} className="text-emerald-600 shrink-0 mt-0.5" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                    <div className="pt-5 mt-4 border-t border-gray-100 flex items-center justify-between">
                      <span className="text-xs font-black text-aakaa-green">
                        {prog.price > 0 ? `₹${prog.price}` : "Free"}
                      </span>
                      <button
                        disabled={isFull}
                        onClick={() => setBookingProgram(prog)}
                        className="px-5 py-2.5 bg-aakaa-green text-white rounded-full text-xs font-bold uppercase tracking-wider cursor-pointer disabled:opacity-50"
                      >
                        {isFull ? "Full" : "Apply / Enroll"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <AcademyRegistrationModal
        program={bookingProgram}
        onClose={() => setBookingProgram(null)}
        onBooked={handleBooked}
      />

      <AcademyInterestModal
        isOpen={isWaitlistOpen}
        onClose={() => setIsWaitlistOpen(false)}
        initialProgram={waitlistProgram}
      />

      <Footer />
    </div>
  );
};

export default Mentorship;
