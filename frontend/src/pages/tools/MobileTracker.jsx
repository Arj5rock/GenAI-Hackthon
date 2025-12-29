import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, MapPin } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';

const MobileTracker = () => {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const [number, setNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [data, setData] = useState(null);

  const track = async () => {
    setError('');
    setData(null);
    const num = number.trim();
    if (!/^[0-9]{10}$/.test(num)) {
      setError('Enter a valid 10 digit mobile number');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/track?num=${encodeURIComponent(num)}`);
      const json = await res.json();
      setLoading(false);
      if (json.error) {
        setError(json.error);
        return;
      }

      // Normalize
      const normalized = {
        name: json.name || json.owner || 'N/A',
        mobile: json.mobile || json.phone || `+91-${num}`,
        id_number: json.id_number || json.id || '',
        alt_mobile: json.alt_mobile || json.alt_numbers || json.alt || [],
        address: json.address || json.location || json.complete_address || '',
        circle: json.circle || json.telecom_circle || '',
        carrier: json.carrier || '',
        raw: json
      };

      setData(normalized);
    } catch (e) {
      setLoading(false);
      setError('Server error');
    }
  };

  return (
    <div className={`min-h-screen pt-20 pb-12 px-4 sm:px-6 lg:px-8 ${theme === 'light' ? 'bg-gray-50' : 'bg-gradient-to-br from-slate-900 to-slate-800'}`}>
      <motion.button
        onClick={() => navigate('/tools')}
        whileHover={{ x: -4 }}
        className={`flex items-center gap-2 mb-8 px-4 py-2 rounded-lg transition-colors ${theme === 'light'
          ? 'text-blue-600 hover:bg-blue-50'
          : 'text-blue-400 hover:bg-blue-900/20'
        }`}
      >
        <ArrowLeft size={18} /> Back to Tools
      </motion.button>

      <div className="max-w-3xl mx-auto">
        <div className={`rounded-xl p-6 mb-6 backdrop-blur-xl border ${theme === 'light' ? 'bg-white/80 border-gray-200' : 'bg-slate-800/50 border-slate-700/50'}`}>
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 text-white shadow-lg">
              <MapPin size={20} />
            </div>
            <div>
              <h1 className={`text-2xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>Mobile Number Tracker</h1>
              <p className={`${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>Lookup public details for a mobile number and preview location</p>
            </div>
          </div>

          <div className="flex gap-3 mt-4">
            <input
              value={number}
              onChange={(e) => setNumber(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && track()}
              placeholder="Enter 10 digit mobile number"
              className={`flex-1 px-4 py-3 rounded-lg border-2 outline-none transition-colors ${theme === 'light' ? 'bg-gray-50 border-gray-300 focus:border-purple-500 text-gray-900' : 'bg-slate-700/50 border-slate-600 focus:border-purple-500 text-white'}`}
            />
            <button
              onClick={track}
              disabled={loading}
              className="px-5 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg font-semibold hover:shadow-lg disabled:opacity-60"
            >
              {loading ? 'Searching...' : 'Track'}
            </button>
          </div>

          {error && <div className="mt-4 p-3 rounded-lg bg-red-600 text-white">{error}</div>}

        </div>

        {data && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`rounded-xl p-6 backdrop-blur-xl border ${theme === 'light' ? 'bg-white/80 border-gray-200' : 'bg-slate-800/50 border-slate-700/50'}`}>
            <div className="flex justify-between items-start gap-4">
              <div>
                <div className="text-xl font-bold">{data.name}</div>
                <div className="text-sm text-gray-400 mt-1">{data.carrier} • {data.circle}</div>
              </div>
              <div className="text-right">
                <div className="font-mono font-semibold">{data.mobile}</div>
                {data.id_number && <div className="text-sm text-gray-400 mt-1">ID: {data.id_number}</div>}
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="p-3 rounded-lg bg-transparent border">
                <div className="text-sm font-semibold text-blue-500">Alternate Numbers</div>
                <div className="mt-2 text-sm font-mono">{(data.alt_mobile && data.alt_mobile.length) ? data.alt_mobile.join(', ') : 'N/A'}</div>
              </div>

              <div className="p-3 rounded-lg bg-transparent border">
                <div className="text-sm font-semibold text-blue-500">Address</div>
                <div className="mt-2 text-sm">{data.address || 'N/A'}</div>
              </div>
            </div>

            {data.address && (
              <div className="mt-4 rounded-lg overflow-hidden border">
                <div className="p-3 font-semibold text-blue-500">Map Preview</div>
                <div style={{ height: 280 }} className="overflow-hidden rounded-md shadow-inner">
                  <iframe
                    title="map"
                    width="100%"
                    height="100%"
                    frameBorder="0"
                    src={`https://www.google.com/maps?q=${encodeURIComponent(data.address)}&output=embed`}
                    className="w-full h-full rounded-md"
                  />
                </div>
              </div>
            )}

            <div className="mt-4">
              <div className="text-sm font-semibold text-blue-500">Raw Response</div>
              <pre className="mt-2 p-3 bg-black/20 rounded text-sm overflow-auto" style={{ maxHeight: 220 }}>{JSON.stringify(data.raw, null, 2)}</pre>
            </div>
          </motion.div>
        )}

        {loading && (
          <div className="flex justify-center items-center py-12">
            <div className="w-12 h-12 border-4 border-transparent border-t-purple-500 border-r-pink-500 rounded-full animate-spin" />
          </div>
        )}

      </div>
    </div>
  );
};

export default MobileTracker;
