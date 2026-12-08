import React, { useState, useEffect } from 'react';

interface ProfileProps {
  userEmail: string;
  lang?: string;
  onClose: () => void;
}

export default function AiravatProfileView({ userEmail, lang = 'mr', onClose }: ProfileProps) {
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [gender, setGender] = useState('Male');
  const [category, setCategory] = useState('Open / General');
  const [city, setCity] = useState('');
  const [avatar, setAvatar] = useState<string>('');
  const [isSaved, setIsSaved] = useState(false);

  // LocalStorage madhun user details load karne
  useEffect(() => {
    if (!userEmail) return;
    try {
      const saved = localStorage.getItem(`airavat_profile_${userEmail.trim().toLowerCase()}`);
      if (saved) {
        const data = JSON.parse(saved);
        if (data.fullName) setFullName(data.fullName);
        if (data.mobile) setMobile(data.mobile);
        if (data.gender) setGender(data.gender);
        if (data.category) setCategory(data.category);
        if (data.city) setCity(data.city);
        if (data.avatar) setAvatar(data.avatar);
      }
    } catch (e) {
      console.error(e);
    }
  }, [userEmail]);

  // Photo select kelyavar base64 convert karun store karne
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      alert(lang === 'mr' ? 'फोटोची साईझ 2MB पेक्षा कमी असावी!' : 'Photo size should be under 2MB!');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setAvatar(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  // Profile Data Save karne
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userEmail) return;

    const payload = {
      fullName,
      mobile,
      gender,
      category,
      city,
      avatar,
      updatedAt: new Date().toISOString()
    };

    try {
      localStorage.setItem(`airavat_profile_${userEmail.trim().toLowerCase()}`, JSON.stringify(payload));
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2500);
    } catch (err) {
      alert('Storage full kiva error aala!');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-md flex flex-col justify-between overflow-y-auto">
      {/* Top Header */}
      <div className="sticky top-0 z-10 bg-slate-900/90 border-b border-slate-800 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 text-slate-300 hover:text-white flex items-center justify-center text-sm font-bold cursor-pointer"
          >
            ←
          </button>
          <h2 className="text-sm sm:text-base font-black text-white tracking-wide">
            {lang === 'mr' ? 'माझे प्रोफाइल डॅशबोर्ड' : 'Member Profile Dashboard'}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="text-xs px-2.5 py-1 rounded-lg bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
        >
          ✕
        </button>
      </div>

      {/* Main Content Form */}
      <div className="flex-1 max-w-md w-full mx-auto p-4 space-y-5 pb-24">
        {/* User Card with Avatar Upload */}
        <div className="p-4 rounded-2xl bg-gradient-to-b from-slate-900 to-slate-900/60 border border-slate-800 shadow-xl flex items-center gap-4">
          <div className="relative group">
            <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-cyan-500/50 bg-slate-950 flex items-center justify-center">
              {avatar ? (
                <img src={avatar} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <span className="text-2xl text-cyan-400 font-bold">
                  {fullName ? fullName.charAt(0).toUpperCase() : '👤'}
                </span>
              )}
            </div>
            {/* Upload Camera Button */}
            <label className="absolute -bottom-1 -right-1 bg-cyan-500 hover:bg-cyan-400 text-slate-950 p-1.5 rounded-full cursor-pointer shadow-md transition-all">
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </label>
          </div>

          <div className="overflow-hidden">
            <h3 className="text-base font-bold text-white truncate">
              {fullName || (lang === 'mr' ? 'नागरिक / विद्यार्थी' : 'Airavat Member')}
            </h3>
            <p className="text-xs text-slate-400 font-mono truncate">{userEmail}</p>
            <span className="inline-block mt-1 px-2 py-0.5 rounded-md text-[10px] font-mono bg-cyan-950 text-cyan-300 border border-cyan-800">
              Verified Citizen Profile
            </span>
          </div>
        </div>

        {/* Input Details */}
        <form onSubmit={handleSave} className="space-y-4">
          <div className="space-y-3 bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
            <span className="text-[11px] font-bold text-cyan-400 uppercase tracking-wider block">
              1. {lang === 'mr' ? 'वैयक्तिक माहिती' : 'Personal Details'}
            </span>

            <div>
              <label className="block text-xs text-slate-300 mb-1 font-semibold">
                {lang === 'mr' ? 'पूर्ण नाव (आधार/मार्कशीट प्रमाणे):' : 'Full Name:'}
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="उदा. Sarthak Nikam"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-300 mb-1 font-semibold">
                  {lang === 'mr' ? 'मोबाईल नंबर:' : 'Mobile Number:'}
                </label>
                <input
                  type="tel"
                  maxLength={10}
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value.replace(/[^0-9]/g, ''))}
                  placeholder="10-अंकी मोबाईल"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1 font-semibold">
                  {lang === 'mr' ? 'लिंग (Gender):' : 'Gender:'}
                </label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-2 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400"
                >
                  <option value="Male">{lang === 'mr' ? 'पुरुष (Male)' : 'Male'}</option>
                  <option value="Female">{lang === 'mr' ? 'स्त्री (Female)' : 'Female'}</option>
                  <option value="Other">{lang === 'mr' ? 'इतर (Other)' : 'Other'}</option>
                </select>
              </div>
            </div>
          </div>

          <div className="space-y-3 bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
            <span className="text-[11px] font-bold text-cyan-400 uppercase tracking-wider block">
              2. {lang === 'mr' ? 'प्रवर्ग व पत्ता' : 'Category & Address'}
            </span>

            <div>
              <label className="block text-xs text-slate-300 mb-1 font-semibold">
                {lang === 'mr' ? 'प्रवर्ग (Category):' : 'Category:'}
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-2 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400"
              >
                <option value="Open / General">Open / General</option>
                <option value="OBC">OBC</option>
                <option value="EWS">EWS</option>
                <option value="SC">SC</option>
                <option value="ST">ST</option>
                <option value="VJNT">VJNT / NT</option>
              </select>
            </div>

            <div>
              <label className="block text-xs text-slate-300 mb-1 font-semibold">
                {lang === 'mr' ? 'जिल्हा / तालुका:' : 'City / District:'}
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="उदा. Chhatrapati Sambhajinagar"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold cursor-pointer transition-all"
            >
              {lang === 'mr' ? 'बंद करा' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="flex-2 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-cyan-500/20 cursor-pointer transition-all flex items-center justify-center gap-1.5"
            >
              <span>{isSaved ? '✓ जतन झाले (Saved!)' : (lang === 'mr' ? 'माहिती सेव्ह करा' : 'Save Profile')}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}