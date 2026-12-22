import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  Video,
  Calendar,
  Clock,
  CheckCircle,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Users
} from "lucide-react";
import Footer from "../components/Home/Footer";
import AcademyInterestModal from "../components/Academy/AcademyInterestModal";
import AcademyRegistrationModal from "../components/Academy/AcademyRegistrationModal";
import { API_BASE_URL } from "../config";

const Webinars = () => {
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bookingProgram, setBookingProgram] = useState(null);
  const [isWaitlistOpen, setIsWaitlistOpen] = useState(false);

  useEffect(() => {
    const fetchWebinars = async () => {
      try {
        setLoading(true);
        const res = await fetch(`${API_BASE_URL}/api/academy/programs?category=Webinar`);
        if (res.ok) {
          const data = await res.json();
          setPrograms(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        console.error("Error fetching webinars:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchWebinars();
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
            <Video size={14} /> Live Digital Seminars
          </span>
          <h1 className="text-4xl md:text-6xl font-light text-aakaa-green mb-6 font-josefin tracking-tight">
            Expert <span className="font-bold">Webinars</span>
          </h1>
          <p className="text-aakaa-green/70 text-lg leading-relaxed">
            Interactive online dialogues hosted by clinical psychologists, somatic guides, and wellness researchers—bringing evidence-based mental health tools directly to you.
          </p>
        </motion.div>

        {/* Key Benefits Strip */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          {[
            {
              icon: Video,
              title: "Live Expert Dialogues",
              desc: "Engage directly with practicing clinicians and educators in real-time Google Meet sessions."
            },
            {
              icon: Users,
              title: "Open Q&A Segments",
              desc: "Bring your real-world clinical or personal questions for thoughtful, grounded discussion."
            },
            {
              icon: Sparkles,
              title: "Actionable Takeaways",
              desc: "Leave every session with practical frameworks you can apply immediately."
            }
          ].map((item, idx) => (
            <div
              key={idx}
              className="bg-white/70 backdrop-blur rounded-[2rem] p-7 border border-white shadow-sm"
            >
              <div className="w-11 h-11 rounded-2xl bg-aakaa-green/10 text-aakaa-green flex items-center justify-center mb-4">
                <item.icon size={20} />
              </div>
              <h3 className="text-lg font-bold text-aakaa-green font-josefin mb-1.5">
                {item.title}
              </h3>
              <p className="text-xs text-aakaa-green/70 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>

        {/* Upcoming Webinars Grid */}
        <div className="mb-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-[11px] font-black uppercase tracking-[0.25em] text-aakaa-gold block mb-1">
                Schedule & Registration
              </span>
              <h2 className="text-2xl md:text-3xl font-bold text-aakaa-green font-josefin">
                Upcoming Webinars
              </h2>
            </div>
            <button
              onClick={() => setIsWaitlistOpen(true)}
              className="text-xs font-bold text-aakaa-green hover:text-aakaa-gold underline underline-offset-4 cursor-pointer self-start sm:self-auto"
            >
              Suggest a webinar topic or notify me →
            </button>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-white/60 rounded-[2rem] h-96 animate-pulse border border-white" />
              ))}
            </div>
          ) : programs.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {programs.map((prog, idx) => {
                const spotsLeft = Math.max(0, (prog.capacity || 50) - (prog.bookedSpots || 0));
                const isFull = spotsLeft <= 0;
                return (
                  <motion.div
                    key={prog._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.06 }}
                    className="group bg-white rounded-[2rem] overflow-hidden shadow-[0_10px_40px_rgba(30,77,54,0.05)] border border-aakaa-green/5 flex flex-col justify-between"
                  >
                    <div>
                      <div className="h-48 relative overflow-hidden">
                        <img
                          src={prog.image}
                          alt={prog.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                        />
                        <div className="absolute top-4 left-4 bg-aakaa-green text-white text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full">
                          Webinar
                        </div>
                        <div className="absolute bottom-3 right-4 bg-white/95 px-3.5 py-1 rounded-full shadow">
                          <span className="text-xs font-black text-aakaa-green">
                            {prog.price > 0 ? `₹${prog.price}` : "Free"}
                          </span>
                        </div>
                      </div>

                      <div className="p-6 space-y-4">
                        <div>
                          <h3 className="text-xl font-bold text-aakaa-green font-josefin mb-1">
                            {prog.title}
                          </h3>
                          <p className="text-xs font-semibold text-aakaa-gold">
                            Speaker: {prog.instructorName}
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-3 text-xs text-gray-600 font-medium bg-aakaa-cream/40 p-3 rounded-2xl">
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar size={13} className="text-aakaa-green" />
                            {prog.date}
                          </span>
                          {prog.time && (
                            <span className="inline-flex items-center gap-1.5">
                              <Clock size={13} className="text-aakaa-green" />
                              {prog.time}
                            </span>
                          )}
                        </div>

                        {prog.description && (
                          <p className="text-xs text-aakaa-green/70 leading-relaxed line-clamp-3">
                            {prog.description}
                          </p>
                        )}

                        {Array.isArray(prog.highlights) && prog.highlights.length > 0 && (
                          <ul className="space-y-1.5">
                            {prog.highlights.slice(0, 3).map((item, i) => (
                              <li key={i} className="flex items-start gap-2 text-[11px] text-gray-600 font-medium">
                                <CheckCircle size={13} className="text-emerald-600 shrink-0 mt-0.5" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>

                    <div className="px-6 pb-6 pt-2 flex items-center justify-between gap-3">
                      <span className={`text-[11px] font-bold ${isFull ? "text-rose-500" : "text-emerald-700"}`}>
                        {isFull ? "Seats Full" : `${spotsLeft} seats left`}
                      </span>
                      <button
                        disabled={isFull}
                        onClick={() => setBookingProgram(prog)}
                        className={`px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer ${
                          isFull
                            ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                            : "bg-aakaa-green hover:bg-aakaa-green/90 text-white shadow-md"
                        }`}
                      >
                        <span>{prog.price > 0 ? "Book Seat" : "Register Free"}</span>
                        <ArrowRight size={14} />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <div className="bg-white/75 rounded-[2rem] p-12 text-center border border-white shadow-sm">
              <Video className="mx-auto text-aakaa-gold mb-3" size={32} />
              <h3 className="text-xl font-bold text-aakaa-green font-josefin mb-2">
                Next Monthly Webinar Schedule Coming Soon
              </h3>
              <p className="text-sm text-aakaa-green/70 max-w-md mx-auto mb-6">
                Join the webinar notification list to receive early invites and free joining links for our upcoming sessions.
              </p>
              <button
                onClick={() => setIsWaitlistOpen(true)}
                className="px-7 py-3 bg-aakaa-green text-white font-bold text-xs uppercase tracking-widest rounded-full hover:bg-aakaa-green/90 transition cursor-pointer"
              >
                Notify Me for Next Webinar
              </button>
            </div>
          )}
        </div>
      </div>

      <AcademyRegistrationModal
        program={bookingProgram}
        onClose={() => setBookingProgram(null)}
        onBooked={handleBooked}
      />

      <AcademyInterestModal
        isOpen={isWaitlistOpen}
        onClose={() => setIsWaitlistOpen(false)}
        initialProgram="Expert Webinars"
      />

      <Footer />
    </div>
  );
};

export default Webinars;
