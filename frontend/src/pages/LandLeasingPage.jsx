import { useEffect, useState } from 'react';
import { MapPin, Droplets, Layers, Ruler, Send, X, CheckCircle2 } from 'lucide-react';
import { apiRequest, formatINR } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';

const SOIL_TYPES = ['All', 'Loamy', 'Alluvial', 'Black Cotton', 'Red Soil', 'Clay', 'Sandy'];
const WATER_TYPES = ['All', 'Borewell', 'Canal Irrigation', 'Riverfront', 'Drip System', 'Rain-fed'];

export default function LandLeasingPage() {
  const { user } = useAuth();
  const [lands, setLands] = useState([]);
  const [myRequests, setMyRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [soilType, setSoilType] = useState('All');
  const [waterAvailability, setWaterAvailability] = useState('All');
  const [status, setStatus] = useState('All');
  const [activeLand, setActiveLand] = useState(null);
  const [feedback, setFeedback] = useState({ message: '', type: 'success' });

  const [leaseForm, setLeaseForm] = useState({
    durationMonths: 12,
    proposedCrop: '',
    offeredPrice: '',
    message: '',
  });

  async function loadData() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (soilType !== 'All') params.set('soilType', soilType);
      if (waterAvailability !== 'All') params.set('waterAvailability', waterAvailability);
      if (status !== 'All') params.set('status', status);

      const res = await apiRequest(`/lands?${params.toString()}`);
      setLands(res.lands || []);

      if (user?.role === 'farmer') {
        const reqRes = await apiRequest('/lands/lease-requests/me');
        setMyRequests(reqRes.leaseRequests || []);
      } else {
        setMyRequests([]);
      }
    } catch (err) {
      setFeedback({ message: err.message || 'Failed to load land listings.', type: 'error' });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [soilType, waterAvailability, status, user]);

  async function submitLeaseRequest(e) {
    e.preventDefault();
    if (!activeLand) return;
    try {
      await apiRequest(`/lands/${activeLand._id}/lease-requests`, {
        method: 'POST',
        body: {
          durationMonths: Number(leaseForm.durationMonths),
          proposedCrop: leaseForm.proposedCrop,
          offeredPrice: Number(leaseForm.offeredPrice || activeLand.rentalPrice),
          message: leaseForm.message,
        },
      });
      setActiveLand(null);
      setLeaseForm({ durationMonths: 12, proposedCrop: '', offeredPrice: '', message: '' });
      setFeedback({ message: 'Lease request submitted to the landowner.', type: 'success' });
      loadData();
    } catch (err) {
      setFeedback({ message: err.message || 'Unable to submit lease request.', type: 'error' });
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#14241B]">
            Agricultural Land Leasing
          </h1>
          <p className="text-sm text-[#526358] mt-1">
            Verified farmland parcels with soil classification, water sources, and direct lease proposals.
          </p>
        </div>
      </div>

      {feedback.message && (
        <div
          className={`p-3.5 rounded-lg border text-sm flex items-center justify-between ${
            feedback.type === 'error'
              ? 'bg-[#FDF3F1] border-[#E5C6BE] text-[#B84A2D]'
              : 'bg-[#E9F3ED] border-[#B7D7C5] text-[#1B6B42]'
          }`}
        >
          <span className="flex items-center gap-2 font-medium">
            {feedback.type !== 'error' && <CheckCircle2 className="w-4 h-4" />}
            {feedback.message}
          </span>
          <button
            type="button"
            onClick={() => setFeedback({ message: '', type: 'success' })}
            className="cursor-pointer"
            aria-label="Dismiss message"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-xl border border-[#DDE4DE] p-4 grid sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-xs font-semibold text-[#425449] mb-1">Soil Type</label>
          <select
            value={soilType}
            onChange={(e) => setSoilType(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-[#DDE4DE] text-sm bg-white"
          >
            {SOIL_TYPES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#425449] mb-1">
            Water Availability
          </label>
          <select
            value={waterAvailability}
            onChange={(e) => setWaterAvailability(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-[#DDE4DE] text-sm bg-white"
          >
            {WATER_TYPES.map((w) => (
              <option key={w} value={w}>
                {w}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#425449] mb-1">
            Parcel Status
          </label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-[#DDE4DE] text-sm bg-white"
          >
            <option value="All">All Parcels</option>
            <option value="available">Available Only</option>
            <option value="leased">Currently Leased</option>
          </select>
        </div>
      </div>

      {/* Land Cards */}
      {loading ? (
        <div className="grid md:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-80 rounded-xl bg-white border border-[#DDE4DE] animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid md:grid-cols-3 gap-5">
          {lands.map((land) => (
            <article
              key={land._id}
              className="bg-white rounded-xl border border-[#DDE4DE] overflow-hidden flex flex-col"
            >
              <div className="relative h-44 bg-[#EAF0EB]">
                <img
                  src={
                    land.images?.[0] ||
                    'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80'
                  }
                  alt={land.title}
                  className="w-full h-full object-cover"
                />
                <span
                  className={`absolute top-3 right-3 px-2.5 py-0.5 rounded text-xs font-bold uppercase ${
                    land.status === 'available'
                      ? 'bg-[#1B6B42] text-white'
                      : 'bg-[#14241B]/80 text-amber-200'
                  }`}
                >
                  {land.status}
                </span>
              </div>

              <div className="p-4 flex-1 flex flex-col">
                <h2 className="font-bold text-base text-[#14241B]">{land.title}</h2>
                <div className="flex items-center gap-1.5 text-xs text-[#526358] mt-1">
                  <MapPin className="w-3.5 h-3.5 text-[#1B6B42]" />
                  {land.location}
                </div>
                <p className="text-xs text-[#526358] mt-2 line-clamp-2 flex-1">
                  {land.description}
                </p>

                <div className="grid grid-cols-3 gap-2 mt-3 p-2.5 rounded-lg bg-[#F4F6F4] border border-[#DDE4DE] text-xs">
                  <div>
                    <div className="text-[#7B8B81] flex items-center gap-1">
                      <Ruler className="w-3 h-3" /> Area
                    </div>
                    <div className="font-bold text-[#14241B] tabular-nums">{land.acreage} ac</div>
                  </div>
                  <div>
                    <div className="text-[#7B8B81] flex items-center gap-1">
                      <Layers className="w-3 h-3" /> Soil
                    </div>
                    <div className="font-bold text-[#14241B] truncate">{land.soilType}</div>
                  </div>
                  <div>
                    <div className="text-[#7B8B81] flex items-center gap-1">
                      <Droplets className="w-3 h-3" /> Water
                    </div>
                    <div className="font-bold text-[#14241B] truncate">{land.waterAvailability}</div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-[#EDF1EE] flex items-center justify-between">
                  <div>
                    <span className="text-lg font-extrabold text-[#14241B] tabular-nums">
                      {formatINR(land.rentalPrice)}
                    </span>
                    <span className="text-xs text-[#526358]"> / {land.rentalPeriod}</span>
                  </div>

                  {user?.role === 'farmer' && land.status === 'available' ? (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveLand(land);
                        setLeaseForm((f) => ({ ...f, offeredPrice: land.rentalPrice }));
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#1B6B42] hover:bg-[#155534] text-white text-xs font-semibold cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      Request Lease
                    </button>
                  ) : (
                    <span className="text-xs font-medium text-[#526358]">
                      Owner: {land.landowner?.name}
                    </span>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Farmer's Submitted Lease Requests */}
      {user?.role === 'farmer' && myRequests.length > 0 && (
        <section className="bg-white rounded-xl border border-[#DDE4DE] p-5">
          <h2 className="font-bold text-base text-[#14241B] mb-3">My Submitted Lease Requests</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-[#526358] border-b border-[#DDE4DE]">
                <tr>
                  <th className="py-2 pr-4">Land Parcel</th>
                  <th className="py-2 pr-4">Proposed Crop</th>
                  <th className="py-2 pr-4">Duration</th>
                  <th className="py-2 pr-4">Offered Rent</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF1EE]">
                {myRequests.map((r) => (
                  <tr key={r._id}>
                    <td className="py-2.5 pr-4 font-medium">{r.land?.title}</td>
                    <td className="py-2.5 pr-4 text-[#526358]">{r.proposedCrop}</td>
                    <td className="py-2.5 pr-4 tabular-nums">{r.durationMonths} months</td>
                    <td className="py-2.5 pr-4 tabular-nums">{formatINR(r.offeredPrice)}</td>
                    <td className="py-2.5">
                      <span className="px-2 py-0.5 rounded text-xs font-semibold capitalize bg-[#F4F6F4] border border-[#DDE4DE]">
                        {r.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Lease Request Modal */}
      {activeLand && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-[#DDE4DE] max-w-md w-full p-6 shadow-xl">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="font-bold text-lg text-[#14241B]">Submit Lease Request</h3>
                <p className="text-xs text-[#526358]">{activeLand.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveLand(null)}
                className="p-1 rounded hover:bg-[#F4F6F4] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={submitLeaseRequest} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#425449] mb-1">
                  Proposed Crop Plan
                </label>
                <input
                  type="text"
                  required
                  value={leaseForm.proposedCrop}
                  onChange={(e) => setLeaseForm({ ...leaseForm, proposedCrop: e.target.value })}
                  placeholder="e.g., Organic Turmeric & Pulses"
                  className="w-full px-3 py-2 rounded-lg border border-[#DDE4DE] text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#425449] mb-1">
                    Duration (Months)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="120"
                    required
                    value={leaseForm.durationMonths}
                    onChange={(e) => setLeaseForm({ ...leaseForm, durationMonths: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#DDE4DE] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#425449] mb-1">
                    Offered Price (INR)
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={leaseForm.offeredPrice}
                    onChange={(e) => setLeaseForm({ ...leaseForm, offeredPrice: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#DDE4DE] text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#425449] mb-1">
                  Message to Landowner
                </label>
                <textarea
                  rows={3}
                  value={leaseForm.message}
                  onChange={(e) => setLeaseForm({ ...leaseForm, message: e.target.value })}
                  placeholder="Share your farming experience, irrigation plan, or references..."
                  className="w-full px-3 py-2 rounded-lg border border-[#DDE4DE] text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-[#1B6B42] hover:bg-[#155534] text-white font-semibold text-sm cursor-pointer"
              >
                Send Lease Proposal
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
