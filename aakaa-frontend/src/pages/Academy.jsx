import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BookOpen,
  Users,
  Presentation,
  Video,
  Briefcase,
  ArrowRight,
  Star,
  Sparkles,
  Calendar,
  Clock,
  CheckCircle,
  X,
  MessageCircle,
  User,
  Mail,
  Phone,
  Award
} from "lucide-react";
import Footer from "../components/Home/Footer";
import AcademyInterestModal from "../components/Academy/AcademyInterestModal";
import { API_BASE_URL } from "../config";

const CATEGORY_TABS = [
  { id: "All", label: "All Offerings" },
  { id: "Webinar", label: "Webinars" },
  { id: "Workshop", label: "Workshops" },
  { id: "Course", label: "Courses" },
  { id: "Mentorship", label: "Mentorship & Guidance" }
];

const Academy = ({ initialCategory = "All" }) => {
  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [livePrograms, setLivePrograms] = useState([]);
  const [loadingPrograms, setLoadingPrograms] = useState(true);

  // Waitlist / General Inquiry Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProgramTitle, setSelectedProgramTitle] = useState("Mentorship Program");

  // Live Program Registration Modal
  const [bookingProgram, setBookingProgram] = useState(null);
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
    setActiveCategory(initialCategory || "All");
  }, [initialCategory]);

  useEffect(() => {
    const fetchPrograms = async () => {
      try {
        setLoadingPrograms(true);
        const res = await fetch(`${API_BASE_URL}/api/academy/programs`);
        if (res.ok) {
          const data = await res.json();
          setLivePrograms(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        console.error("Error fetching academy programs:", err);
      } finally {
        setLoadingPrograms(false);
      }
    };
    fetchPrograms();
  }, []);

  const filteredLivePrograms = useMemo(() => {
    if (activeCategory === "All") return livePrograms;
    if (activeCategory === "Mentorship") {
      return livePrograms.filter(
        (p) => p.category === "Mentorship" || p.category === "Career Guidance"
      );
    }
    return livePrograms.filter((p) => p.category === activeCategory);
  }, [livePrograms, activeCategory]);

  const staticTracks = [
    {
      title: "Mentorship Program",
      category: "Mentorship",
      description:
        "A comprehensive mentorship designed to guide budding professionals and individuals seeking profound personal growth through structured, 1-on-1 expert support.",
      icon: Users,
      tag: "Intensive",
      image:
        "https://images.unsplash.com/photo-1517048676732-d65bc937f952?q=80&w=2940&auto=format&fit=crop"
    },
    {
      title: "Self-Paced Courses",
      category: "Course",
      description:
        "Dive deep into mental wellness, somatic healing, and psychological frameworks at your own pace with our premium video modules and worksheets.",
      icon: BookOpen,
      tag: "Flexible",
      image:
        "https://images.unsplash.com/photo-1456406644174-8ddd4cd52a06?q=80&w=2936&auto=format&fit=crop"
    },
    {
      title: "Interactive Workshops",
      category: "Workshop",
      description:
        "Join our intensive weekend workshops focused on specialized topics like trauma release, emotional regulation, and mindfulness practices.",
      icon: Presentation,
      tag: "Live",
      image:
        "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=2920&auto=format&fit=crop"
    },
    {
      title: "Expert Webinars",
      category: "Webinar",
      description:
        "Monthly digital seminars hosted by leading therapists and wellness coaches discussing modern mental health challenges and actionable solutions.",
      icon: Video,
      tag: "Digital",
      image:
        "https://images.unsplash.com/photo-1616469829581-73993eb86b02?q=80&w=2940&auto=format&fit=crop"
    },
    {
      title: "Psychology Career Guidance",
      category: "Career Guidance",
      description:
        "Tailored consulting for students and graduates aiming to build a successful, ethical, and impactful career in the field of psychology and therapy.",
      icon: Briefcase,
      tag: "Professional",
      image:
        "https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=2940&auto=format&fit=crop"
    }
  ];

  const handleOpenModal = (programTitle) => {
    setSelectedProgramTitle(programTitle);
    setIsModalOpen(true);
  };

  const openRegistrationModal = (program) => {
    setBookingProgram(program);
    setRegError("");
    setRegSuccess(null);
    setRegLoading(false);
  };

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
          programId: bookingProgram._id
        })
      });

      const data = await res.json();
      if (res.ok) {
        setRegSuccess(data);
        setLivePrograms((prev) =>
          prev.map((p) =>
            p._id === bookingProgram._id
              ? { ...p, bookedSpots: (p.bookedSpots || 0) + 1 }
              : p
          )
        );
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
    if (!bookingProgram) return;
    const priceLabel = bookingProgram.price > 0 ? `₹${bookingProgram.price}` : "Free";
    const text = encodeURIComponent(
      `Hi AakaA Academy Team! I just registered for "${bookingProgram.title}" (${bookingProgram.category}).\n\n` +
        `• Name: ${regForm.userName}\n` +
        `• Email: ${regForm.userEmail}\n` +
        `• Phone: ${regForm.userPhone}\n` +
        `• Background: ${regForm.role}\n` +
        `• Schedule: ${bookingProgram.date} (${bookingProgram.time})\n` +
        `• Fee: ${priceLabel}\n` +
        (regSuccess?._id ? `• Booking Ref: ${regSuccess._id}\n` : "") +
        `\nPlease confirm my seat and share the joining details. Thank you!`
    );
    window.open(`https://wa.me/918075009937?text=${text}`, "_blank");
  };

  return (
    <div className="min-h-screen bg-[#F6F3E6] font-sans selection:bg-aakaa-green selection:text-white pt-32 pb-16">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        {/* Header Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center max-w-3xl mx-auto mb-12"
        >
          <span className="inline-block px-4 py-1.5 rounded-full bg-aakaa-gold/20 text-aakaa-gold text-sm font-bold tracking-widest uppercase mb-6 shadow-sm">
            Learn & Grow
          </span>
          <h1 className="text-4xl md:text-6xl font-light text-aakaa-green mb-6 font-josefin tracking-tight">
            Aakaa <span className="font-bold">Academy</span>
          </h1>
          <p className="text-aakaa-green/70 text-lg md:text-xl leading-relaxed">
            Live webinars, hands-on workshops, and structured courses designed to deepen clinical mastery, emotional resilience, and holistic mental wellness.
          </p>
        </motion.div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 mb-14">
          {CATEGORY_TABS.map((tab) => {
            const isActive = activeCategory === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveCategory(tab.id)}
                className={`px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  isActive
                    ? "bg-aakaa-green text-white shadow-lg shadow-aakaa-green/20"
                    : "bg-white/80 text-aakaa-green/70 hover:bg-white hover:text-aakaa-green border border-aakaa-green/10"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Live Upcoming Courses, Workshops & Webinars */}
        <div className="mb-24">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-[11px] font-black uppercase tracking-[0.25em] text-aakaa-gold block mb-1">
                Open for Enrollment
              </span>
              <h2 className="text-2xl md:text-3xl font-bold text-aakaa-green font-josefin">
                {activeCategory === "All"
                  ? "Upcoming Webinars, Workshops & Courses"
                  : `Live ${CATEGORY_TABS.find((t) => t.id === activeCategory)?.label || activeCategory}`}
              </h2>
            </div>
            <button
              onClick={() =>
                handleOpenModal(
                  activeCategory === "Webinar"
                    ? "Expert Webinars"
                    : activeCategory === "Workshop"
                    ? "Interactive Workshops"
                    : activeCategory === "Course"
                    ? "Self-Paced Courses"
                    : "Mentorship Program"
                )
              }
              className="text-xs font-bold text-aakaa-green hover:text-aakaa-gold underline underline-offset-4 cursor-pointer self-start sm:self-auto"
            >
              Request custom cohort or notify me →
            </button>
          </div>

          {loadingPrograms ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="bg-white/60 rounded-[2rem] h-96 animate-pulse border border-white"
                />
              ))}
            </div>
          ) : filteredLivePrograms.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredLivePrograms.map((prog, idx) => {
                const spotsLeft = Math.max(0, (prog.capacity || 50) - (prog.bookedSpots || 0));
                const isFull = spotsLeft <= 0;

                return (
                  <motion.div
                    key={prog._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.06 }}
                    className="group bg-white rounded-[2rem] overflow-hidden shadow-[0_10px_40px_rgba(30,77,54,0.05)] hover:shadow-[0_20px_50px_rgba(30,77,54,0.1)] border border-aakaa-green/5 transition-all duration-300 flex flex-col justify-between"
                  >
                    <div>
                      <div className="h-48 relative overflow-hidden">
                        <img
                          src={
                            prog.image ||
                            "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=2920&auto=format&fit=crop"
                          }
                          alt={prog.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                        <div className="absolute top-4 left-4 flex items-center gap-2">
                          <span className="bg-aakaa-green text-white text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full shadow">
                            {prog.category}
                          </span>
                          <span className="bg-white/95 text-aakaa-green text-[10px] font-bold px-2.5 py-1 rounded-full">
                            {prog.format || "Live Online"}
                          </span>
                        </div>
                        <div className="absolute bottom-3 right-4 bg-white/95 backdrop-blur px-3.5 py-1 rounded-full shadow">
                          <span className="text-xs font-black text-aakaa-green">
                            {prog.price > 0 ? `₹${prog.price}` : "Free"}
                          </span>
                        </div>
                      </div>

                      <div className="p-6 space-y-4">
                        <div>
                          <h3 className="text-xl font-bold text-aakaa-green font-josefin leading-snug mb-1 group-hover:text-aakaa-gold transition-colors">
                            {prog.title}
                          </h3>
                          <p className="text-xs font-semibold text-aakaa-gold">
                            With {prog.instructorName}
                            {prog.instructorTitle ? ` • ${prog.instructorTitle}` : ""}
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
                          {prog.duration && (
                            <span className="inline-flex items-center gap-1.5 text-aakaa-gold font-bold">
                              • {prog.duration}
                            </span>
                          )}
                        </div>

                        {prog.description && (
                          <p className="text-xs text-aakaa-green/70 leading-relaxed line-clamp-3">
                            {prog.description}
                          </p>
                        )}

                        {Array.isArray(prog.highlights) && prog.highlights.length > 0 && (
                          <ul className="space-y-1.5 pt-1">
                            {prog.highlights.slice(0, 3).map((item, i) => (
                              <li
                                key={i}
                                className="flex items-start gap-2 text-[11px] text-gray-600 font-medium"
                              >
                                <CheckCircle
                                  size={13}
                                  className="text-emerald-600 shrink-0 mt-0.5"
                                />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>

                    <div className="px-6 pb-6 pt-2 flex items-center justify-between gap-3">
                      <span
                        className={`text-[11px] font-bold ${
                          isFull ? "text-rose-500" : "text-emerald-700"
                        }`}
                      >
                        {isFull ? "Cohort Full" : `${spotsLeft} seats left`}
                      </span>
                      <button
                        disabled={isFull}
                        onClick={() => openRegistrationModal(prog)}
                        className={`px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer ${
                          isFull
                            ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                            : "bg-aakaa-green hover:bg-aakaa-green/90 text-white shadow-md hover:shadow-lg"
                        }`}
                      >
                        <span>{prog.price > 0 ? "Enroll Now" : "Register Free"}</span>
                        <ArrowRight size={14} />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <div className="bg-white/70 backdrop-blur rounded-[2rem] p-10 text-center border border-white shadow-sm">
              <Sparkles className="mx-auto text-aakaa-gold mb-3" size={28} />
              <h3 className="text-xl font-bold text-aakaa-green font-josefin mb-2">
                New {activeCategory === "All" ? "Cohorts" : `${activeCategory}s`} Launching Soon
              </h3>
              <p className="text-sm text-aakaa-green/70 max-w-md mx-auto mb-6">
                Our next batch schedule is being finalized. Join the priority list to get early-bird access and syllabus updates.
              </p>
              <button
                onClick={() =>
                  handleOpenModal(
                    activeCategory === "Webinar"
                      ? "Expert Webinars"
                      : activeCategory === "Workshop"
                      ? "Interactive Workshops"
                      : activeCategory === "Course"
                      ? "Self-Paced Courses"
                      : "Mentorship Program"
                  )
                }
                className="px-7 py-3 bg-aakaa-green text-white font-bold text-xs uppercase tracking-widest rounded-full hover:bg-aakaa-green/90 transition cursor-pointer"
              >
                Join Priority List
              </button>
            </div>
          )}
        </div>

        {/* Featured Program (Mentorship) */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="bg-white rounded-[2.5rem] overflow-hidden shadow-[0_20px_50px_rgba(30,77,54,0.05)] border border-white mb-20 flex flex-col md:flex-row relative"
        >
          <div className="md:w-1/2 p-10 md:p-16 flex flex-col justify-center">
            <div className="flex items-center gap-2 mb-4">
              <Star className="text-aakaa-gold fill-aakaa-gold w-5 h-5" />
              <span className="text-aakaa-gold font-bold uppercase tracking-widest text-xs">
                Flagship Program
              </span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-aakaa-green mb-6 font-josefin">
              {staticTracks[0].title}
            </h2>
            <p className="text-aakaa-green/70 leading-relaxed mb-8 text-lg">
              {staticTracks[0].description}
            </p>
            <div className="flex flex-wrap gap-4">
              <button
                onClick={() => handleOpenModal(staticTracks[0].title)}
                className="px-8 py-3.5 bg-aakaa-green hover:bg-aakaa-green/90 text-white font-bold rounded-full shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all duration-300 flex items-center gap-2 cursor-pointer"
              >
                <span>Join Priority Cohort</span>
                <ArrowRight size={18} />
              </button>
            </div>
          </div>
          <div className="md:w-1/2 min-h-[300px] relative">
            <div className="absolute inset-0 bg-aakaa-green/20 mix-blend-multiply z-10"></div>
            <img
              src={staticTracks[0].image}
              alt={staticTracks[0].title}
              className="absolute inset-0 w-full h-full object-cover"
            />
          </div>
        </motion.div>

        {/* Core Learning Tracks Grid */}
        <div className="mb-10">
          <span className="text-[11px] font-black uppercase tracking-[0.25em] text-aakaa-gold block mb-1">
            Academy Tracks
          </span>
          <h2 className="text-2xl md:text-3xl font-bold text-aakaa-green font-josefin">
            Explore Our Learning Formats
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-24">
          {staticTracks.slice(1).map((program, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="group bg-white/50 backdrop-blur-xl border border-white rounded-[2rem] overflow-hidden shadow-[0_10px_40px_rgba(30,77,54,0.03)] hover:shadow-[0_20px_50px_rgba(30,77,54,0.08)] transition-all duration-500 flex flex-col justify-between"
            >
              <div>
                <div className="h-48 relative overflow-hidden">
                  <div className="absolute inset-0 bg-aakaa-green/10 mix-blend-multiply z-10 transition-opacity duration-300 group-hover:opacity-0"></div>
                  <img
                    src={program.image}
                    alt={program.title}
                    className="w-full h-full object-cover transform transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute top-4 right-4 z-20 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full">
                    <span className="text-[10px] font-black uppercase tracking-widest text-aakaa-green">
                      {program.tag}
                    </span>
                  </div>
                </div>
                <div className="p-8 pb-4">
                  <div className="w-12 h-12 rounded-2xl bg-aakaa-green/5 flex items-center justify-center mb-6">
                    <program.icon className="w-6 h-6 text-aakaa-green" />
                  </div>
                  <h3 className="text-2xl font-bold text-aakaa-green mb-3 font-josefin group-hover:text-aakaa-gold transition-colors duration-300">
                    {program.title}
                  </h3>
                  <p className="text-aakaa-green/60 text-sm leading-relaxed mb-4">
                    {program.description}
                  </p>
                </div>
              </div>
              <div className="p-8 pt-0 flex flex-wrap gap-3">
                <button
                  onClick={() => {
                    setActiveCategory(program.category);
                    window.scrollTo({ top: 260, behavior: "smooth" });
                  }}
                  className="inline-flex items-center gap-2 text-sm font-bold text-aakaa-green bg-aakaa-green/5 hover:bg-aakaa-green hover:text-white px-5 py-2.5 rounded-full transition-all duration-300 cursor-pointer"
                >
                  <span>View Schedule</span>
                  <ArrowRight size={16} />
                </button>
                <button
                  onClick={() => handleOpenModal(program.title)}
                  className="inline-flex items-center gap-2 text-sm font-bold text-aakaa-gold hover:text-aakaa-green px-3 py-2.5 transition-colors cursor-pointer"
                >
                  <span>Express Interest</span>
                </button>
              </div>
            </motion.div>
          ))}
        </div>

        {/* CTA Section */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="bg-aakaa-green rounded-[3rem] p-12 md:p-20 text-center relative overflow-hidden mb-16 shadow-[0_30px_60px_rgba(30,77,54,0.2)]"
        >
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white via-transparent to-transparent"></div>
          <div className="relative z-10 max-w-2xl mx-auto">
            <h2 className="text-3xl md:text-5xl font-light text-white mb-6 font-josefin tracking-tight">
              Ready to <span className="font-bold text-aakaa-gold">transform</span> your journey?
            </h2>
            <p className="text-white/70 text-lg mb-10 leading-relaxed">
              Join thousands of students, professionals, and individuals who have elevated their understanding of mental wellness with Aakaa Academy.
            </p>
            <button
              onClick={() => handleOpenModal("Mentorship Program")}
              className="inline-flex items-center gap-3 px-10 py-5 bg-aakaa-gold hover:bg-[#b59870] text-aakaa-green font-black rounded-full shadow-2xl hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer"
            >
              <Sparkles size={20} />
              <span>Join Priority Waitlist</span>
            </button>
          </div>
        </motion.div>
      </div>

      {/* Live Program Registration Modal */}
      <AnimatePresence>
        {bookingProgram && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setBookingProgram(null)}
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
                  onClick={() => setBookingProgram(null)}
                  className="absolute top-6 right-6 p-2 bg-white/10 hover:bg-white/20 rounded-full transition cursor-pointer"
                >
                  <X size={18} />
                </button>
                <span className="text-[10px] font-black uppercase tracking-[0.25em] text-aakaa-gold block mb-1">
                  {bookingProgram.category} Registration
                </span>
                <h3 className="text-2xl font-bold font-josefin pr-8">{bookingProgram.title}</h3>
                <p className="text-xs text-white/75 mt-1">
                  {bookingProgram.date} {bookingProgram.time ? `• ${bookingProgram.time}` : ""} •{" "}
                  {bookingProgram.price > 0 ? `₹${bookingProgram.price}` : "Free"}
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
                        We've saved your registration for <strong>{bookingProgram.title}</strong>. Tap below to message our Academy team on WhatsApp for joining instructions
                        {bookingProgram.price > 0 ? " & fee confirmation." : "."}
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
                      onClick={() => setBookingProgram(null)}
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
                        : bookingProgram.price > 0
                        ? `Confirm Seat (₹${bookingProgram.price})`
                        : "Complete Free Registration"}
                    </button>
                  </form>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Academy Interest / Priority Waitlist Modal */}
      <AcademyInterestModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialProgram={selectedProgramTitle}
        allPrograms={staticTracks.map((p) => p.title)}
      />

      <Footer />
    </div>
  );
};

export default Academy;
