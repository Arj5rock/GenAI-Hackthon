import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { User, Zap, Edit2, Upload, CheckCircle, Briefcase, Star, Flame, Trophy, Target, Sparkles } from 'lucide-react';

const ProfilePage = () => {
  const { profile, getProfile } = useAuth();
  const [localProfile, setLocalProfile] = useState(profile);
  const [displayName, setDisplayName] = useState('');
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [message, setMessage] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [animateStats, setAnimateStats] = useState(false);
  const [particles, setParticles] = useState([]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const p = await getProfile();
      setLocalProfile(p);
      if (p) setDisplayName(p.displayName || '');
      setLoading(false);
      setTimeout(() => setAnimateStats(true), 500);
    };
    load();

    // Generate particles
    const newParticles = Array.from({ length: 50 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 4 + 1,
      duration: Math.random() * 20 + 10,
      delay: Math.random() * 5,
    }));
    setParticles(newParticles);
  }, [getProfile]);

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatarFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append('displayName', displayName);
      if (avatarFile) formData.append('avatar', avatarFile);

      const res = await api.put('/auth/profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setLocalProfile(res.data);
      setAvatarFile(null);
      setAvatarPreview(null);
      setMessage('✓ Profile updated successfully!');
      setIsEditing(false);

      // persist avatar locally (fallback) so next login shows it even if API unavailable
      const username = res.data?.username || localProfile?.username;
      if (username) {
        const avatarKey = `avatar_${username}`;
        if (avatarPreview) {
          try { localStorage.setItem(avatarKey, avatarPreview); } catch (e) { }
        } else if (res.data?.avatarUrl) {
          // API returned an avatar URL (server persistent) - nothing extra to do
        }
      }
    } catch (err) {
      console.error(err);
      setMessage('✗ Update failed');
    }
    setTimeout(() => setMessage(''), 3000);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 relative overflow-hidden">
        <div className="text-center z-10">
          <div className="animate-spin rounded-full h-20 w-20 border-4 border-slate-700 border-t-blue-500 border-r-purple-500 mb-6 mx-auto"></div>
          <p className="text-gray-300 font-semibold text-lg">Loading your profile...</p>
        </div>
      </div>
    );
  }

  if (!localProfile) {
    return (
      <div className="p-8 text-center text-red-400 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 min-h-screen flex items-center justify-center">
        <p>Failed to load profile. Please refresh.</p>
      </div>
    );
  }

  const API_ORIGIN = process.env.REACT_APP_API_URL || 'http://localhost:5000';
  // Prefer an in-memory preview, then locally persisted avatar data URL, then server-provided URL
  const avatarSrc = avatarPreview || localProfile?.localAvatar || (localProfile?.avatarUrl ? `${API_ORIGIN}${localProfile.avatarUrl}` : null);
  
  const totalLabs = 10;
  const labsSolved = localProfile.labsSolved || 0;
  const progressPercent = Math.min((labsSolved / totalLabs) * 100, 100);

  const getAchievementLevel = () => {
    if (labsSolved === 0) return { level: 'Novice', icon: <Target size={24} />, color: 'from-gray-400 to-gray-600', badge: '🟡' };
    if (labsSolved <= 2) return { level: 'Explorer', icon: <Zap size={24} />, color: 'from-blue-400 to-cyan-500', badge: '🔵' };
    if (labsSolved <= 5) return { level: 'Warrior', icon: <Flame size={24} />, color: 'from-orange-400 to-red-500', badge: '🔴' };
    if (labsSolved <= 8) return { level: 'Master', icon: <Trophy size={24} />, color: 'from-yellow-400 to-orange-500', badge: '🟠' };
    return { level: 'Legend', icon: <Star size={24} />, color: 'from-purple-400 to-pink-500', badge: '💜' };
  };

  const achievement = getAchievementLevel();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black p-4 md:p-8 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        {/* Gradient Orbs */}
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-600 rounded-full mix-blend-multiply filter blur-3xl opacity-15 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-purple-600 rounded-full mix-blend-multiply filter blur-3xl opacity-15 animate-pulse" style={{ animationDelay: '2s' }}></div>
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-pink-600 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-pulse" style={{ animationDelay: '4s' }}></div>

        {/* Floating Particles */}
        {particles.map((particle) => (
          <div
            key={particle.id}
            className="absolute rounded-full bg-blue-400 opacity-30 animate-float"
            style={{
              width: `${particle.size}px`,
              height: `${particle.size}px`,
              left: `${particle.x}%`,
              top: `${particle.y}%`,
              animation: `float ${particle.duration}s infinite ease-in-out`,
              animationDelay: `${particle.delay}s`,
            }}
          ></div>
        ))}
      </div>

      {/* Header Message */}
      {message && (
        <div className={`fixed top-24 right-4 p-4 rounded-xl shadow-2xl z-50 text-white font-semibold backdrop-blur-md border animate-slide-down ${
          message.includes('✓') ? 'bg-green-500/90 border-green-400 shadow-green-500/50' : 'bg-red-500/90 border-red-400 shadow-red-500/50'
        }`}>
          {message}
        </div>
      )}

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Hero Section - Profile Card */}
        <div className="bg-gradient-to-br from-slate-800/40 via-blue-900/30 to-purple-900/40 rounded-3xl shadow-2xl p-8 md:p-16 mb-12 backdrop-blur-xl border border-slate-700/60 hover:border-blue-500/60 transition-all duration-500 group overflow-hidden">
          {/* Shine Effect */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 transform -skew-x-12 translate-x-full group-hover:translate-x-0"></div>

          <div className="relative flex flex-col md:flex-row items-center gap-8 md:gap-12">
            {/* Avatar Section with Advanced Glow */}
            <div className="relative group/avatar flex-shrink-0">
              {/* Multi-layer Glow */}
              <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full blur-3xl opacity-0 group-hover/avatar:opacity-75 transition-opacity duration-500 animate-pulse"></div>
              <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full blur-2xl opacity-0 group-hover/avatar:opacity-50 transition-opacity duration-500" style={{ animationDelay: '1s' }}></div>

              <div className="relative w-40 h-40 md:w-56 md:h-56 rounded-full bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 p-2 shadow-2xl transform group-hover/avatar:scale-110 transition-transform duration-500 ring-4 ring-slate-800 group-hover/avatar:ring-blue-500/50">
                {avatarSrc ? (
                  <img
                    src={avatarSrc}
                    alt="avatar"
                    className="w-full h-full rounded-full object-cover ring-4 ring-slate-900 transform group-hover/avatar:scale-95 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full rounded-full bg-gradient-to-br from-slate-700 to-slate-800 flex items-center justify-center">
                    <User size={100} className="text-slate-400" />
                  </div>
                )}

                {/* Status Badge */}
                <div className="absolute bottom-3 right-3 w-8 h-8 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full border-4 border-slate-900 animate-pulse"></div>
              </div>

              {isEditing && (
                <label className="absolute -bottom-2 right-0 bg-gradient-to-r from-blue-500 via-purple-600 to-pink-600 rounded-full p-5 shadow-2xl cursor-pointer hover:from-blue-600 hover:via-purple-700 hover:to-pink-700 transition-all duration-300 transform hover:scale-125 group/btn hover:shadow-blue-500/50 ring-4 ring-slate-800">
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-pink-600 rounded-full blur-lg opacity-0 group-hover/btn:opacity-50 transition-opacity duration-300"></div>
                  <Upload size={28} className="text-white relative z-10" />
                  <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
                </label>
              )}
            </div>

            {/* User Info */}
            <div className="text-white flex-1 text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start gap-3 mb-3 flex-wrap">
                <h1 className="text-6xl md:text-7xl font-black bg-gradient-to-r from-blue-300 via-purple-300 to-pink-300 bg-clip-text text-transparent drop-shadow-lg">
                  {localProfile.username}
                </h1>
                <Sparkles size={40} className="text-yellow-400 animate-bounce" />
                <div className="ml-2 flex items-center gap-2">
                  <div className="text-sm text-gray-200">🔥 Streak:</div>
                  <div className="px-3 py-1 rounded-full bg-gradient-to-r from-orange-500 to-yellow-400 text-black font-bold">{localProfile.streak || 0}d</div>
                </div>
              </div>

              {/* Achievement Badge */}
              <div className={`inline-flex items-center gap-3 bg-gradient-to-r ${achievement.color} bg-clip-text text-transparent mb-6 font-black text-2xl`}>
                <span className="text-4xl">{achievement.badge}</span>
                {achievement.icon}
                <span>{achievement.level}</span>
              </div>

              <p className="text-slate-200 text-2xl mb-6 font-light italic">
                {displayName ? `✨ "${displayName}"` : '🎯 Security Researcher'}
              </p>

              <div className="flex gap-4 justify-center md:justify-start flex-wrap">
                <div className="group/badge relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl blur opacity-0 group-hover/badge:opacity-75 transition-opacity duration-300"></div>
                  <div className="relative bg-gradient-to-r from-blue-500/30 to-cyan-500/30 rounded-xl px-6 py-4 backdrop-blur-lg border border-blue-400/50 hover:border-blue-300 transition-all">
                    <p className="text-xs text-blue-300 font-black tracking-widest">👑 ROLE</p>
                    <p className="text-2xl font-black text-blue-100">{localProfile.role === 'admin' ? 'Admin' : 'User'}</p>
                  </div>
                </div>

                <div className="group/badge relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl blur opacity-0 group-hover/badge:opacity-75 transition-opacity duration-300"></div>
                  <div className="relative bg-gradient-to-r from-purple-500/30 to-pink-500/30 rounded-xl px-6 py-4 backdrop-blur-lg border border-purple-400/50 hover:border-purple-300 transition-all">
                    <p className="text-xs text-purple-300 font-black tracking-widest">⚡ STATUS</p>
                    <p className="text-2xl font-black text-purple-100">Active</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Edit Button */}
            <button
              onClick={() => setIsEditing(!isEditing)}
              className="group/btn relative bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white px-10 py-5 rounded-2xl font-black flex items-center gap-3 hover:from-blue-700 hover:via-purple-700 hover:to-pink-700 transition-all duration-300 transform hover:scale-110 shadow-2xl hover:shadow-blue-500/50 ring-2 ring-slate-800 hover:ring-blue-500/50"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-pink-400 rounded-2xl blur opacity-0 group-hover/btn:opacity-75 transition-opacity duration-300"></div>
              <Edit2 size={22} className="relative z-10" />
              <span className="relative z-10 text-lg">{isEditing ? 'Cancel' : 'Edit'}</span>
            </button>
          </div>
        </div>

        {/* Edit Form */}
        {isEditing && (
          <div className="bg-gradient-to-br from-slate-800/60 to-slate-700/60 rounded-3xl shadow-2xl p-10 mb-12 border border-slate-600/60 backdrop-blur-lg animate-slide-down ring-2 ring-slate-700">
            <h2 className="text-3xl font-black text-white mb-8 flex items-center gap-3">
              <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl p-2">
                <Edit2 className="text-white" />
              </div>
              Customize Your Profile
            </h2>
            <form onSubmit={handleSubmit} className="space-y-8">
              <div>
                <label className="block text-sm font-black text-gray-200 mb-4 tracking-widest">
                  🎭 DISPLAY NAME
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Enter your epic display name..."
                  className="w-full px-6 py-4 bg-slate-700/50 border-2 border-slate-600 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 backdrop-blur-sm font-semibold"
                />
              </div>

              <div>
                <label className="block text-sm font-black text-gray-200 mb-4 tracking-widest">
                  📸 PROFILE PICTURE
                </label>
                <div className="flex gap-4 flex-col md:flex-row items-center">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    className="flex-1 px-6 py-4 bg-slate-700/50 border-2 border-slate-600 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-300 backdrop-blur-sm w-full"
                  />
                  {avatarPreview && (
                    <div className="w-32 h-32 rounded-2xl overflow-hidden border-4 border-blue-400 shadow-2xl transform hover:scale-110 transition-transform ring-2 ring-slate-800">
                      <img src={avatarPreview} alt="preview" className="w-full h-full object-cover" />
                    </div>
                  )}
                </div>
              </div>

              <button
                type="submit"
                className="w-full relative group/save bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500 text-white px-8 py-5 rounded-xl font-black hover:from-green-600 hover:via-emerald-600 hover:to-teal-600 transition-all duration-300 transform hover:scale-105 shadow-2xl hover:shadow-green-500/50 text-lg"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-green-400 to-teal-400 rounded-xl blur opacity-0 group-hover/save:opacity-50 transition-opacity duration-300"></div>
                <span className="relative z-10">✨ Save Changes</span>
              </button>
            </form>
          </div>
        )}

        {/* Stats Section with Animation */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {[
            { title: 'LABS SOLVED', value: labsSolved, icon: CheckCircle, bgColor: 'from-green-500 to-emerald-600', textColor: 'from-green-400 to-emerald-400', delay: '0ms' },
            { title: 'PROGRESS', value: `${Math.round(progressPercent)}%`, icon: Zap, bgColor: 'from-purple-500 to-pink-600', textColor: 'from-purple-400 to-pink-400', delay: '100ms' },
            { title: 'REMAINING', value: Math.max(0, totalLabs - labsSolved), icon: Target, bgColor: 'from-orange-500 to-red-600', textColor: 'from-orange-400 to-red-400', delay: '200ms' },
          ].map((stat, idx) => {
            const IconComponent = stat.icon;
            return (
              <div
                key={idx}
                className={`group/stat relative bg-gradient-to-br from-slate-800/60 to-slate-700/60 rounded-2xl p-8 border border-slate-700/60 shadow-2xl hover:shadow-2xl backdrop-blur-lg transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 ${animateStats ? 'animate-slide-up' : 'opacity-0'}`}
                style={{ animationDelay: stat.delay }}
              >
                <div className="relative flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-xs font-black mb-3 tracking-widest">{stat.title}</p>
                    <p className={`text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r ${stat.textColor}`}>
                      {stat.value}
                    </p>
                  </div>
                  <div className={`bg-gradient-to-br ${stat.bgColor} rounded-2xl p-5 transform group-hover/stat:rotate-12 transition-transform duration-300`}>
                    <IconComponent size={52} className="text-white" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Progress Bar */}
        <div className="group/progress bg-gradient-to-br from-slate-800/60 to-slate-700/60 rounded-3xl p-8 border border-slate-700/60 shadow-xl backdrop-blur-lg mb-12 hover:border-blue-500/30 transition-all">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-white font-black text-xl tracking-wide">🎯 YOUR PROGRESS</h3>
            <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent font-black text-lg">{labsSolved}/{totalLabs}</span>
          </div>
          <div className="relative w-full bg-slate-700/60 rounded-full h-8 overflow-hidden shadow-inner border-2 border-slate-600/50 group-hover/progress:border-blue-500/50 transition-all">
            <div
              className="h-full bg-gradient-to-r from-green-400 via-blue-500 to-purple-600 rounded-full transition-all duration-1000 shadow-lg relative overflow-hidden group-hover/progress:shadow-green-500/50"
              style={{ width: `${progressPercent}%` }}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-white/40 to-transparent animate-pulse"></div>
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer"></div>
            </div>
          </div>
          <p className="text-gray-400 text-sm mt-4 font-bold">✨ {progressPercent === 100 ? '🎉 All labs completed!' : 'Complete more labs to unlock achievements!'}</p>
        </div>

        {/* Solved Labs Section */}
        <div className="bg-gradient-to-br from-slate-800/60 to-slate-700/60 rounded-3xl shadow-2xl p-8 border border-slate-700/60 backdrop-blur-lg hover:border-green-500/30 transition-all mb-8">
          <h2 className="text-3xl font-black text-white mb-8 flex items-center gap-4">
            <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl p-3 shadow-lg">
              <CheckCircle className="text-white" size={32} />
            </div>
            Completed Labs
          </h2>

          {localProfile.solvedLabs && localProfile.solvedLabs.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {localProfile.solvedLabs.map((lab, index) => (
                <div
                  key={lab}
                  className="group/lab relative bg-gradient-to-br from-slate-700/60 to-slate-600/60 rounded-2xl p-6 border border-slate-600/40 hover:border-green-400/70 backdrop-blur-sm transition-all duration-300 transform hover:scale-105 hover:shadow-2xl hover:shadow-green-500/20 overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-green-500/0 via-green-500/0 to-green-500/0 group-hover/lab:from-green-500/10 group-hover/lab:via-transparent group-hover/lab:to-transparent transition-all duration-300"></div>

                  <div className="relative flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="bg-gradient-to-r from-green-400 to-emerald-500 text-white text-xs font-black px-3 py-1 rounded-lg">LAB #{index + 1}</span>
                        <Zap size={16} className="text-yellow-400 animate-pulse" />
                      </div>
                      <p className="text-white font-black text-base md:text-lg break-words group-hover/lab:text-green-300 transition-colors">{lab}</p>
                    </div>
                    <div className="bg-gradient-to-br from-green-500/30 to-emerald-600/30 rounded-xl p-3 ml-3 transform group-hover/lab:scale-125 transition-transform duration-300">
                      <CheckCircle size={24} className="text-green-400" />
                    </div>
                  </div>
                  <div className="pt-4 border-t border-slate-500/30">
                    <p className="text-gray-400 text-xs font-black tracking-widest">✨ COMPLETED</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-gradient-to-br from-slate-700/40 to-slate-600/40 rounded-2xl p-16 text-center border-4 border-dashed border-slate-600/50 hover:border-slate-500/70 transition-all group/empty">
              <div className="transform group-hover/empty:scale-110 transition-transform duration-300">
                <Briefcase size={72} className="mx-auto text-gray-500 mb-6 opacity-40" />
                <p className="text-gray-400 text-2xl font-black mb-2">No Labs Solved Yet</p>
                <p className="text-gray-500 text-base font-semibold">🚀 Start solving labs to see your achievements here!</p>
              </div>
            </div>
          )}
        </div>

        {/* Achievement Section */}
        {labsSolved > 0 && (
          <div className="group/achieve relative bg-gradient-to-r from-yellow-600/80 via-orange-600/80 to-red-600/80 rounded-3xl p-8 shadow-2xl border-2 border-yellow-500/60 backdrop-blur-lg hover:border-yellow-400/80 transition-all overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/0 via-white/5 to-yellow-500/0 group-hover/achieve:from-yellow-500/10 group-hover/achieve:via-white/10 group-hover/achieve:to-yellow-500/10 transition-all duration-500"></div>

            <div className="relative flex items-center gap-8">
              <div className="bg-white/10 rounded-3xl p-6 backdrop-blur-md transform group-hover/achieve:scale-110 group-hover/achieve:rotate-12 transition-all duration-500">
                <Trophy size={60} className="text-yellow-300 animate-bounce" />
              </div>
              <div className="flex-1">
                <h3 className="text-white font-black text-3xl mb-2">🏆 Achievement Unlocked!</h3>
                <p className="text-yellow-100 text-xl font-bold">
                  You've completed {labsSolved} lab{labsSolved !== 1 ? 's' : ''}! 
                  {labsSolved === totalLabs && ' 🎉 You are a LEGEND!'}
                  {labsSolved >= 5 && labsSolved < totalLabs && ' 🔥 You are on fire!'}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes slide-down {
          from {
            opacity: 0;
            transform: translateY(-30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes slide-up {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px) translateX(0px); }
          25% { transform: translateY(-30px) translateX(10px); }
          50% { transform: translateY(-60px) translateX(0px); }
          75% { transform: translateY(-30px) translateX(-10px); }
        }
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        .animate-slide-down {
          animation: slide-down 0.6s ease-out;
        }
        .animate-slide-up {
          animation: slide-up 0.6s ease-out;
        }
        .animate-float {
          animation: float 20s infinite ease-in-out;
        }
        .animate-shimmer {
          animation: shimmer 3s infinite;
        }
      `}</style>
    </div>
  );
};

export default ProfilePage;