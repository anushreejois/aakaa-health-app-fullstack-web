import React, { useState, useEffect, useMemo } from 'react';
import {
  BookOpen,
  Users,
  Clock,
  Calendar,
  CheckCircle,
  GraduationCap,
  X,
  Mail,
  Phone,
  MessageSquare,
  Search,
  Filter,
  Download,
  Trash2,
  ArrowRight,
  Plus,
  Edit2,
  Video,
  ExternalLink,
  Send
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { API_BASE_URL } from '../../config';
import { exportToCSV } from '../../utils/csvUtils';

const EMPTY_FORM = {
  title: '',
  category: 'Workshop',
  instructorName: '',
  instructorTitle: 'AakaA Faculty & Clinical Guide',
  date: '',
  time: '06:00 PM IST',
  duration: '90 mins',
  format: 'Live Online',
  price: 0,
  capacity: 50,
  level: 'All Levels',
  description: '',
  highlightsText: '',
  image: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=2920&auto=format&fit=crop',
  meetLink: '',
  isActive: true
};

const AcademyCMS = () => {
  const [activeSubTab, setActiveSubTab] = useState('programs'); // 'programs' | 'registrations' | 'waitlist'
  const [programs, setPrograms] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [waitlist, setWaitlist] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProgramFilter, setSelectedProgramFilter] = useState('All');
  const [notification, setNotification] = useState(null);

  // Program Create/Edit Modal
  const [showProgramModal, setShowProgramModal] = useState(false);
  const [editingProgramId, setEditingProgramId] = useState(null);
  const [programForm, setProgramForm] = useState(EMPTY_FORM);
  const [savingProgram, setSavingProgram] = useState(false);

  const { token } = useAuth();

  const programTrackNames = [
    'Mentorship Program',
    'Self-Paced Courses',
    'Interactive Workshops',
    'Expert Webinars',
    'Psychology Career Guidance'
  ];

  const fetchAllAcademyData = async () => {
    try {
      setLoading(true);
      const [progRes, regRes, waitRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/academy/programs?all=true`),
        fetch(`${API_BASE_URL}/api/academy/bookings`, {
          headers: { 'x-auth-token': token }
        }),
        fetch(`${API_BASE_URL}/api/waitlist`, {
          headers: { 'x-auth-token': token }
        })
      ]);

      if (progRes.ok) {
        const progData = await progRes.json();
        setPrograms(Array.isArray(progData) ? progData : []);
      }
      if (regRes.ok) {
        const regData = await regRes.json();
        setRegistrations(Array.isArray(regData) ? regData : []);
      }
      if (waitRes.ok) {
        const waitData = await waitRes.json();
        setWaitlist(Array.isArray(waitData) ? waitData : []);
      }
    } catch (err) {
      console.error('Error fetching Academy CMS data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchAllAcademyData();
    }
  }, [token]);

  const showNotification = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  // --- Program CRUD ---
  const openCreateModal = (defaultCategory = 'Workshop') => {
    setEditingProgramId(null);
    setProgramForm({ ...EMPTY_FORM, category: defaultCategory });
    setShowProgramModal(true);
  };

  const openEditModal = (prog) => {
    setEditingProgramId(prog._id);
    setProgramForm({
      title: prog.title || '',
      category: prog.category || 'Workshop',
      instructorName: prog.instructorName || '',
      instructorTitle: prog.instructorTitle || '',
      date: prog.date || '',
      time: prog.time || '',
      duration: prog.duration || '',
      format: prog.format || 'Live Online',
      price: prog.price ?? 0,
      capacity: prog.capacity ?? 50,
      level: prog.level || 'All Levels',
      description: prog.description || '',
      highlightsText: Array.isArray(prog.highlights) ? prog.highlights.join('\n') : '',
      image: prog.image || EMPTY_FORM.image,
      meetLink: prog.meetLink || '',
      isActive: prog.isActive !== undefined ? prog.isActive : true
    });
    setShowProgramModal(true);
  };

  const handleSaveProgram = async (e) => {
    e.preventDefault();
    setSavingProgram(true);
    try {
      const payload = {
        ...programForm,
        price: Number(programForm.price) || 0,
        capacity: Number(programForm.capacity) || 50,
        highlights: programForm.highlightsText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean)
      };

      const url = editingProgramId
        ? `${API_BASE_URL}/api/academy/programs/${editingProgramId}`
        : `${API_BASE_URL}/api/academy/programs`;
      const method = editingProgramId ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'x-auth-token': token
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const saved = await res.json();
        if (editingProgramId) {
          setPrograms((prev) => prev.map((p) => (p._id === saved._id ? saved : p)));
          showNotification(`Updated "${saved.title}"`);
        } else {
          setPrograms((prev) => [saved, ...prev]);
          showNotification(`Published "${saved.title}"`);
        }
        setShowProgramModal(false);
      }
    } catch (err) {
      console.error('Error saving program:', err);
    } finally {
      setSavingProgram(false);
    }
  };

  const handleDeleteProgram = async (id, title) => {
    if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/academy/programs/${id}`, {
        method: 'DELETE',
        headers: { 'x-auth-token': token }
      });
      if (res.ok) {
        setPrograms((prev) => prev.filter((p) => p._id !== id));
        showNotification(`Removed "${title}"`);
      }
    } catch (err) {
      console.error('Error deleting program:', err);
    }
  };

  // --- Registration Actions ---
  const handleRegistrationStatus = async (id, status) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/academy/bookings/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-auth-token': token
        },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        const updated = await res.json();
        setRegistrations((prev) => prev.map((r) => (r._id === id ? updated : r)));
        showNotification(`Registration marked as ${status}`);
      }
    } catch (err) {
      console.error('Error updating registration:', err);
    }
  };

  const handleDispatchRegWhatsApp = (reg) => {
    const phone = (reg.userPhone || '').replace(/[^0-9]/g, '');
    const progTitle = reg.programId?.title || 'AakaA Academy Program';
    const meet = reg.meetLink || reg.programId?.meetLink || '';
    const schedule = reg.programId?.date
      ? `\n• Schedule: ${reg.programId.date}${reg.programId.time ? ` @ ${reg.programId.time}` : ''}`
      : '';

    let msg = `Hi ${reg.userName}! Reaching out from AakaA Academy.\n\n`;
    msg += `Your seat for "${progTitle}" is confirmed!${schedule}\n`;
    if (meet.trim()) {
      msg += `\n🔗 Joining Link: ${meet.trim()}\n`;
    }
    msg += `\nLooking forward to having you with us!`;

    const target = phone ? (phone.startsWith('91') ? phone : `91${phone}`) : '918075009937';
    window.open(`https://wa.me/${target}?text=${encodeURIComponent(msg)}`, '_blank');
  };

  // --- Waitlist Helpers ---
  const academyEntries = useMemo(() => {
    return waitlist.filter((item) => {
      const concern = (item.concern || '').toLowerCase();
      return (
        concern.includes('academy') ||
        programTrackNames.some((t) => concern.includes(t.toLowerCase()))
      );
    });
  }, [waitlist]);

  const filteredWaitlist = useMemo(() => {
    return academyEntries.filter((item) => {
      const nameMatch = (item.name || '').toLowerCase().includes(searchQuery.toLowerCase());
      const emailMatch = (item.email || '').toLowerCase().includes(searchQuery.toLowerCase());
      const phoneMatch = (item.phone || '').toLowerCase().includes(searchQuery.toLowerCase());
      const programMatch =
        selectedProgramFilter === 'All' ||
        (item.concern || '').toLowerCase().includes(selectedProgramFilter.toLowerCase());
      return (nameMatch || emailMatch || phoneMatch) && programMatch;
    });
  }, [academyEntries, searchQuery, selectedProgramFilter]);

  const handleExport = () => {
    if (activeSubTab === 'registrations') {
      exportToCSV(
        registrations.map((r) => ({
          Name: r.userName,
          Email: r.userEmail,
          Phone: r.userPhone,
          Role: r.role,
          Program: r.programId?.title || '',
          Category: r.programId?.category || '',
          Amount: r.amount,
          Status: r.status
        })),
        'academy_registrations.csv'
      );
    } else {
      exportToCSV(academyEntries, 'academy_waitlist_signups.csv');
    }
  };

  const handleRemoveWaitlist = async (id, name) => {
    if (!window.confirm(`Remove ${name} from the Academy waitlist?`)) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/waitlist/${id}`, {
        method: 'DELETE',
        headers: { 'x-auth-token': token }
      });
      if (res.ok) {
        setWaitlist((prev) => prev.filter((w) => w._id !== id));
        showNotification(`Removed ${name} from waitlist.`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleContactWhatsApp = (item) => {
    const phone = (item.phone || '').replace(/[^0-9]/g, '');
    const text = encodeURIComponent(
      `Hi ${item.name}! Reaching out from AakaA Academy regarding your interest in our programs (${item.concern}). ` +
        `We'd love to share upcoming cohort details and reserve your priority seat!`
    );
    if (phone) {
      window.open(`https://wa.me/${phone.startsWith('91') ? phone : '91' + phone}?text=${text}`, '_blank');
    } else {
      window.open(`https://wa.me/918075009937?text=${text}`, '_blank');
    }
  };

  return (
    <div className="w-full pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-aakaa-green tracking-tight font-josefin">
            Aakaa Academy CMS
          </h1>
          <p className="text-aakaa-gold text-sm font-bold mt-1 uppercase tracking-widest">
            Manage Webinars, Workshops, Courses & Enrollments
          </p>
        </div>

        <div className="flex items-center gap-3">
          {activeSubTab === 'programs' ? (
            <button
              onClick={() => openCreateModal('Workshop')}
              className="flex items-center gap-2 bg-aakaa-green text-white px-5 py-2.5 rounded-2xl text-sm font-bold hover:bg-aakaa-green/90 transition-all shadow-md cursor-pointer"
            >
              <Plus size={16} />
              <span>Add Webinar / Workshop / Course</span>
            </button>
          ) : (
            <button
              onClick={handleExport}
              className="flex items-center gap-2 bg-white text-aakaa-green border border-aakaa-green/10 px-5 py-2.5 rounded-2xl text-sm font-bold hover:bg-aakaa-green hover:text-white transition-all shadow-sm cursor-pointer"
            >
              <Download size={16} />
              <span>Export CSV</span>
            </button>
          )}
        </div>
      </div>

      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: -20, x: 20 }}
            animate={{ opacity: 1, y: 0, x: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed top-24 right-8 bg-aakaa-green text-white px-8 py-4 rounded-[1.5rem] shadow-2xl z-50 flex items-center gap-3 font-bold text-sm border border-white/10"
          >
            <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
              <CheckCircle size={18} />
            </div>
            {notification}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sub Tabs */}
      <div className="flex flex-wrap gap-6 border-b border-aakaa-green/10 mb-8">
        <button
          onClick={() => setActiveSubTab('programs')}
          className={`pb-4 px-2 text-sm font-bold transition-all relative flex items-center gap-2 cursor-pointer ${
            activeSubTab === 'programs' ? 'text-aakaa-green' : 'text-gray-400 hover:text-aakaa-gold'
          }`}
        >
          <span>Live Programs</span>
          <span className="px-2 py-0.5 bg-aakaa-green/10 text-aakaa-green text-xs font-black rounded-full">
            {programs.length}
          </span>
          {activeSubTab === 'programs' && (
            <motion.div layoutId="academyTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-aakaa-green" />
          )}
        </button>

        <button
          onClick={() => setActiveSubTab('registrations')}
          className={`pb-4 px-2 text-sm font-bold transition-all relative flex items-center gap-2 cursor-pointer ${
            activeSubTab === 'registrations' ? 'text-aakaa-green' : 'text-gray-400 hover:text-aakaa-gold'
          }`}
        >
          <span>Registrations</span>
          {registrations.length > 0 && (
            <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-xs font-black rounded-full">
              {registrations.length}
            </span>
          )}
          {activeSubTab === 'registrations' && (
            <motion.div layoutId="academyTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-aakaa-green" />
          )}
        </button>

        <button
          onClick={() => setActiveSubTab('waitlist')}
          className={`pb-4 px-2 text-sm font-bold transition-all relative flex items-center gap-2 cursor-pointer ${
            activeSubTab === 'waitlist' ? 'text-aakaa-green' : 'text-gray-400 hover:text-aakaa-gold'
          }`}
        >
          <span>Priority Waitlist</span>
          {academyEntries.length > 0 && (
            <span className="px-2 py-0.5 bg-aakaa-gold text-aakaa-green text-xs font-black rounded-full">
              {academyEntries.length}
            </span>
          )}
          {activeSubTab === 'waitlist' && (
            <motion.div layoutId="academyTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-aakaa-green" />
          )}
        </button>
      </div>

      {/* TAB 1: LIVE PROGRAMS */}
      {activeSubTab === 'programs' && (
        <div>
          {loading ? (
            <div className="py-16 text-center text-gray-400 font-bold">Loading Academy programs...</div>
          ) : programs.length === 0 ? (
            <div className="bg-white rounded-[2rem] p-12 text-center border border-gray-100 shadow-sm">
              <GraduationCap className="mx-auto text-aakaa-gold mb-4" size={40} />
              <h3 className="text-xl font-bold text-aakaa-green mb-2">No Live Webinars, Workshops, or Courses Yet</h3>
              <p className="text-sm text-gray-500 mb-6 max-w-md mx-auto">
                Publish your first Webinar, Workshop, or Course here so visitors can view schedules and register directly on `/academy`, `/webinars`, and `/workshops`.
              </p>
              <button
                onClick={() => openCreateModal('Webinar')}
                className="inline-flex items-center gap-2 px-6 py-3 bg-aakaa-green text-white font-bold text-xs uppercase tracking-widest rounded-2xl hover:bg-aakaa-green/90 transition cursor-pointer"
              >
                <Plus size={16} /> Create First Program
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {programs.map((prog) => (
                <div
                  key={prog._id}
                  className="bg-white rounded-[2rem] p-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-gray-100 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex justify-between items-start mb-4">
                      <span className="px-3 py-1 bg-aakaa-green/10 text-aakaa-green rounded-full text-[10px] font-black uppercase tracking-wider">
                        {prog.category} • {prog.format}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          prog.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'
                        }`}
                      >
                        {prog.isActive ? 'Live' : 'Hidden'}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-aakaa-green mb-1">{prog.title}</h3>
                    <p className="text-xs font-semibold text-aakaa-gold mb-3">
                      {prog.instructorName}
                    </p>

                    <div className="text-xs text-gray-600 space-y-1.5 bg-gray-50 p-3 rounded-xl mb-4">
                      <div className="flex items-center gap-2">
                        <Calendar size={13} className="text-aakaa-green" />
                        <span>{prog.date}</span>
                        {prog.time && <span>• {prog.time}</span>}
                      </div>
                      <div className="flex items-center justify-between pt-1">
                        <span className="font-bold text-aakaa-green">
                          {prog.price > 0 ? `₹${prog.price}` : 'Free'}
                        </span>
                        <span className="font-bold text-gray-700">
                          {prog.bookedSpots || 0} / {prog.capacity} enrolled
                        </span>
                      </div>
                    </div>

                    {prog.meetLink && (
                      <div className="flex items-center gap-2 text-[11px] text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg mb-4 truncate">
                        <Video size={13} className="shrink-0" />
                        <span className="truncate">{prog.meetLink}</span>
                      </div>
                    )}
                  </div>

                  <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
                    <button
                      onClick={() => openEditModal(prog)}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-aakaa-green hover:text-aakaa-gold cursor-pointer"
                    >
                      <Edit2 size={14} /> Edit
                    </button>
                    <button
                      onClick={() => handleDeleteProgram(prog._id, prog.title)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-rose-500 hover:text-rose-700 cursor-pointer"
                    >
                      <Trash2 size={14} /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: REGISTRATIONS */}
      {activeSubTab === 'registrations' && (
        <div className="bg-white rounded-[2rem] shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-gray-100 overflow-hidden">
          {registrations.length === 0 ? (
            <div className="p-14 text-center text-gray-400 font-bold">
              No enrollments yet. Once visitors register for a webinar, workshop, or course, they will appear here.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50/70 border-b border-gray-100 text-[10px] font-black uppercase tracking-widest text-gray-400">
                    <th className="py-4 px-6">Participant</th>
                    <th className="py-4 px-6">Program</th>
                    <th className="py-4 px-6">Fee</th>
                    <th className="py-4 px-6">Status</th>
                    <th className="py-4 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {registrations.map((reg) => (
                    <tr key={reg._id} className="hover:bg-gray-50/50 transition">
                      <td className="py-4 px-6">
                        <p className="font-bold text-sm text-aakaa-green">{reg.userName}</p>
                        <p className="text-xs text-gray-500">{reg.userEmail}</p>
                        {reg.userPhone && (
                          <p className="text-xs font-bold text-emerald-700">{reg.userPhone}</p>
                        )}
                      </td>
                      <td className="py-4 px-6">
                        <p className="font-bold text-sm text-gray-800">
                          {reg.programId?.title || 'Program'}
                        </p>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-aakaa-gold">
                          {reg.programId?.category || ''}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-sm font-bold text-gray-800">
                        {reg.amount > 0 ? `₹${reg.amount}` : 'Free'}
                      </td>
                      <td className="py-4 px-6">
                        <span
                          className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                            reg.status === 'confirmed'
                              ? 'bg-emerald-50 text-emerald-700'
                              : reg.status === 'cancelled'
                              ? 'bg-rose-50 text-rose-600'
                              : 'bg-amber-50 text-amber-700'
                          }`}
                        >
                          {reg.status}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right space-x-2">
                        <button
                          onClick={() => handleDispatchRegWhatsApp(reg)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#25D366] text-white rounded-xl text-xs font-bold hover:opacity-90 cursor-pointer"
                        >
                          <Send size={12} /> WhatsApp
                        </button>
                        {reg.status !== 'confirmed' && (
                          <button
                            onClick={() => handleRegistrationStatus(reg._id, 'confirmed')}
                            className="inline-flex items-center gap-1 px-3 py-1.5 bg-aakaa-green text-white rounded-xl text-xs font-bold hover:opacity-90 cursor-pointer"
                          >
                            Confirm
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: WAITLIST SIGNUPS */}
      {activeSubTab === 'waitlist' && (
        <div className="bg-white rounded-[2rem] shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-gray-100 overflow-hidden">
          <div className="p-6 border-b border-gray-100 flex flex-col md:flex-row gap-4 justify-between items-center bg-gray-50/50">
            <div className="relative w-full md:w-80">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="text"
                placeholder="Search name, email or phone..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm outline-none focus:border-aakaa-green transition"
              />
            </div>

            <div className="flex items-center gap-3 w-full md:w-auto">
              <Filter size={16} className="text-gray-400 shrink-0" />
              <select
                value={selectedProgramFilter}
                onChange={(e) => setSelectedProgramFilter(e.target.value)}
                className="w-full md:w-auto px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-bold text-aakaa-green outline-none focus:border-aakaa-green"
              >
                <option value="All">All Academy Tracks</option>
                {programTrackNames.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {filteredWaitlist.length === 0 ? (
            <div className="p-16 text-center text-gray-400 font-bold">
              No matching priority waitlist entries found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50/70 border-b border-gray-100 text-[10px] font-black uppercase tracking-widest text-gray-400">
                    <th className="py-4 px-6">Applicant</th>
                    <th className="py-4 px-6">Track</th>
                    <th className="py-4 px-6">Background</th>
                    <th className="py-4 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filteredWaitlist.map((item) => (
                    <tr key={item._id} className="hover:bg-gray-50/50 transition">
                      <td className="py-4 px-6">
                        <p className="font-bold text-sm text-aakaa-green">{item.name}</p>
                        <p className="text-xs text-gray-500">{item.email}</p>
                        {item.phone && <p className="text-xs font-bold text-emerald-700">{item.phone}</p>}
                      </td>
                      <td className="py-4 px-6 text-xs font-bold text-gray-700">{item.concern}</td>
                      <td className="py-4 px-6 text-xs text-gray-600">{item.role || '—'}</td>
                      <td className="py-4 px-6 text-right space-x-2">
                        <button
                          onClick={() => handleContactWhatsApp(item)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-xl text-xs font-bold hover:bg-emerald-100 cursor-pointer"
                        >
                          <MessageSquare size={13} /> WhatsApp
                        </button>
                        <button
                          onClick={() => handleRemoveWaitlist(item._id, item.name)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-rose-50 text-rose-600 rounded-xl text-xs font-bold hover:bg-rose-100 cursor-pointer"
                        >
                          <Trash2 size={13} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Create / Edit Program Modal */}
      <AnimatePresence>
        {showProgramModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowProgramModal(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-2xl bg-white rounded-[2rem] shadow-2xl p-8 z-10 my-8 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-aakaa-green font-josefin">
                  {editingProgramId ? 'Edit Academy Program' : 'Publish Webinar / Workshop / Course'}
                </h2>
                <button
                  onClick={() => setShowProgramModal(false)}
                  className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSaveProgram} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-1">
                      Title *
                    </label>
                    <input
                      type="text"
                      required
                      value={programForm.title}
                      onChange={(e) => setProgramForm({ ...programForm, title: e.target.value })}
                      placeholder="e.g. Somatic Trauma Release Workshop"
                      className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium outline-none focus:border-aakaa-green"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-1">
                      Category *
                    </label>
                    <select
                      value={programForm.category}
                      onChange={(e) => setProgramForm({ ...programForm, category: e.target.value })}
                      className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-bold text-aakaa-green outline-none focus:border-aakaa-green"
                    >
                      <option value="Webinar">Webinar</option>
                      <option value="Workshop">Workshop</option>
                      <option value="Course">Course</option>
                      <option value="Mentorship">Mentorship</option>
                      <option value="Career Guidance">Career Guidance</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-1">
                      Instructor / Speaker *
                    </label>
                    <input
                      type="text"
                      required
                      value={programForm.instructorName}
                      onChange={(e) => setProgramForm({ ...programForm, instructorName: e.target.value })}
                      placeholder="e.g. Dr. Sarah Jenkins"
                      className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium outline-none focus:border-aakaa-green"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-1">
                      Format
                    </label>
                    <select
                      value={programForm.format}
                      onChange={(e) => setProgramForm({ ...programForm, format: e.target.value })}
                      className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium outline-none focus:border-aakaa-green"
                    >
                      <option value="Live Online">Live Online</option>
                      <option value="Self-Paced">Self-Paced</option>
                      <option value="1-on-1 Cohort">1-on-1 Cohort</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-1">
                      Date / Schedule *
                    </label>
                    <input
                      type="text"
                      required
                      value={programForm.date}
                      onChange={(e) => setProgramForm({ ...programForm, date: e.target.value })}
                      placeholder="e.g. Jan 18, 2027"
                      className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium outline-none focus:border-aakaa-green"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-1">
                      Time
                    </label>
                    <input
                      type="text"
                      value={programForm.time}
                      onChange={(e) => setProgramForm({ ...programForm, time: e.target.value })}
                      placeholder="06:00 PM IST"
                      className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium outline-none focus:border-aakaa-green"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-1">
                      Duration
                    </label>
                    <input
                      type="text"
                      value={programForm.duration}
                      onChange={(e) => setProgramForm({ ...programForm, duration: e.target.value })}
                      placeholder="90 mins"
                      className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium outline-none focus:border-aakaa-green"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-1">
                      Price (₹, 0 for Free)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={programForm.price}
                      onChange={(e) => setProgramForm({ ...programForm, price: e.target.value })}
                      className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium outline-none focus:border-aakaa-green"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-1">
                      Capacity (Seats)
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={programForm.capacity}
                      onChange={(e) => setProgramForm({ ...programForm, capacity: e.target.value })}
                      className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium outline-none focus:border-aakaa-green"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500">
                      Google Meet / Joining Link
                    </label>
                    <a
                      href="https://meet.google.com/new"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 hover:underline"
                    >
                      <ExternalLink size={12} /> Create link in Google Meet
                    </a>
                  </div>
                  <input
                    type="url"
                    value={programForm.meetLink}
                    onChange={(e) => setProgramForm({ ...programForm, meetLink: e.target.value })}
                    placeholder="https://meet.google.com/xxx-yyyy-zzz"
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-mono outline-none focus:border-aakaa-green"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-1">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={programForm.description}
                    onChange={(e) => setProgramForm({ ...programForm, description: e.target.value })}
                    placeholder="What participants will learn and experience..."
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium outline-none focus:border-aakaa-green"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-1">
                    Key Highlights (one per line)
                  </label>
                  <textarea
                    rows={3}
                    value={programForm.highlightsText}
                    onChange={(e) => setProgramForm({ ...programForm, highlightsText: e.target.value })}
                    placeholder={"Live Q&A with faculty\nDownloadable workbook\nCertificate of completion"}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium outline-none focus:border-aakaa-green"
                  />
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <input
                    id="progActive"
                    type="checkbox"
                    checked={programForm.isActive}
                    onChange={(e) => setProgramForm({ ...programForm, isActive: e.target.checked })}
                    className="w-4 h-4 accent-aakaa-green"
                  />
                  <label htmlFor="progActive" className="text-xs font-bold text-gray-700">
                    Visible on public Academy, Webinars & Workshops pages
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={savingProgram}
                  className="w-full py-3.5 bg-aakaa-green text-white font-bold text-xs uppercase tracking-widest rounded-2xl hover:bg-aakaa-green/90 transition shadow-lg cursor-pointer disabled:opacity-50"
                >
                  {savingProgram ? 'Saving...' : editingProgramId ? 'Save Changes' : 'Publish Program'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AcademyCMS;
