import { useEffect, useState } from 'react';
import { Plus, MapPin, Check, X, Trash2 } from 'lucide-react';
import { apiRequest, formatINR } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function LandownerDeskPage() {
  const { user } = useAuth();
  const [lands, setLands] = useState([]);
  const [requests, setRequests] = useState([]);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    title: '',
    location: '',
    soilType: 'Alluvial',
    waterAvailability: 'Canal Irrigation',
    acreage: '',
    rentalPrice: '',
    rentalPeriod: 'monthly',
    description: '',
    imageUrl: '',
  });

  async function loadAll() {
    if (!user) return;
    try {
      const [landRes, reqRes] = await Promise.all([
        apiRequest(`/lands?landownerId=${user._id}`),
        apiRequest('/lands/lease-requests/me'),
      ]);
      setLands(landRes.lands || []);
      setRequests(reqRes.leaseRequests || []);
    } catch (err) {
      setError(err.message || 'Failed to load landowner data.');
    }
  }

  useEffect(() => {
    loadAll();
  }, [user]);

  async function handleCreateLand(e) {
    e.preventDefault();
    setError('');
    setNotice('');
    try {
      await apiRequest('/lands', {
        method: 'POST',
        body: {
          title: form.title,
          location: form.location,
          soilType: form.soilType,
          waterAvailability: form.waterAvailability,
          acreage: Number(form.acreage),
          rentalPrice: Number(form.rentalPrice),
          rentalPeriod: form.rentalPeriod,
          description: form.description,
          images: form.imageUrl ? [form.imageUrl] : [],
        },
      });
      setForm({
        title: '',
        location: '',
        soilType: 'Alluvial',
        waterAvailability: 'Canal Irrigation',
        acreage: '',
        rentalPrice: '',
        rentalPeriod: 'monthly',
        description: '',
        imageUrl: '',
      });
      setNotice('Agricultural land parcel published.');
      loadAll();
    } catch (err) {
      setError(err.message || 'Failed to publish land parcel.');
    }
  }

  async function handleDecision(requestId, status) {
    setError('');
    setNotice('');
    try {
      await apiRequest(`/lands/lease-requests/${requestId}`, {
        method: 'PATCH',
        body: { status },
      });
      setNotice(`Lease request ${status}.`);
      loadAll();
    } catch (err) {
      setError(err.message || 'Failed to update lease request.');
    }
  }

  async function handleDeleteLand(id) {
    setError('');
    try {
      await apiRequest(`/lands/${id}`, { method: 'DELETE' });
      loadAll();
    } catch (err) {
      setError(err.message || 'Failed to delete land listing.');
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-[#14241B]">Landowner Desk</h1>
        <p className="text-sm text-[#526358] mt-1">
          Publish arable land parcels and review incoming lease proposals from verified farmers.
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-[#FDF3F1] border border-[#E5C6BE] text-sm text-[#B84A2D] font-medium">
          {error}
        </div>
      )}

      {notice && (
        <div className="p-3 rounded-lg bg-[#E9F3ED] border border-[#B7D7C5] text-sm text-[#1B6B42] font-medium">
          {notice}
        </div>
      )}

      <div className="grid lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleCreateLand}
          className="lg:col-span-5 bg-white rounded-xl border border-[#DDE4DE] p-6 space-y-3.5 self-start"
        >
          <div className="flex items-center gap-2 font-bold text-base text-[#14241B]">
            <Plus className="w-4 h-4 text-[#1B6B42]" />
            List Agricultural Land
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#425449] mb-1">Parcel Title</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g., Cauvery Basin 8-Acre Plot"
              className="w-full px-3 py-2 rounded-lg border border-[#DDE4DE] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#425449] mb-1">Location</label>
            <input
              type="text"
              required
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="District, State"
              className="w-full px-3 py-2 rounded-lg border border-[#DDE4DE] text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#425449] mb-1">Soil Type</label>
              <select
                value={form.soilType}
                onChange={(e) => setForm({ ...form, soilType: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#DDE4DE] text-sm bg-white"
              >
                {['Loamy', 'Alluvial', 'Black Cotton', 'Red Soil', 'Clay', 'Sandy'].map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#425449] mb-1">
                Water Source
              </label>
              <select
                value={form.waterAvailability}
                onChange={(e) => setForm({ ...form, waterAvailability: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#DDE4DE] text-sm bg-white"
              >
                {['Borewell', 'Canal Irrigation', 'Riverfront', 'Drip System', 'Rain-fed'].map(
                  (w) => (
                    <option key={w} value={w}>
                      {w}
                    </option>
                  )
                )}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#425449] mb-1">Acreage</label>
              <input
                type="number"
                step="0.5"
                min="0.5"
                required
                value={form.acreage}
                onChange={(e) => setForm({ ...form, acreage: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#DDE4DE] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#425449] mb-1">Rent (INR)</label>
              <input
                type="number"
                min="0"
                required
                value={form.rentalPrice}
                onChange={(e) => setForm({ ...form, rentalPrice: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#DDE4DE] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#425449] mb-1">Period</label>
              <select
                value={form.rentalPeriod}
                onChange={(e) => setForm({ ...form, rentalPeriod: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#DDE4DE] text-sm bg-white"
              >
                <option value="monthly">monthly</option>
                <option value="seasonal">seasonal</option>
                <option value="yearly">yearly</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#425449] mb-1">
              Land Image URL (optional)
            </label>
            <input
              type="url"
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              placeholder="https://images.unsplash.com/..."
              className="w-full px-3 py-2 rounded-lg border border-[#DDE4DE] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#425449] mb-1">Description</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#DDE4DE] text-sm"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-[#1B6B42] hover:bg-[#155534] text-white font-semibold text-sm cursor-pointer"
          >
            Publish Land Parcel
          </button>
        </form>

        <div className="lg:col-span-7 space-y-6">
          <section className="bg-white rounded-xl border border-[#DDE4DE] p-6">
            <h2 className="font-bold text-base text-[#14241B] mb-3">
              Incoming Lease Requests ({requests.length})
            </h2>
            {requests.length === 0 ? (
              <p className="text-sm text-[#526358]">No lease requests received yet.</p>
            ) : (
              <div className="space-y-3">
                {requests.map((r) => (
                  <div
                    key={r._id}
                    className="p-4 rounded-lg border border-[#DDE4DE] bg-[#FAFBF9] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="font-semibold text-sm text-[#14241B]">
                        {r.farmer?.name} — {r.land?.title}
                      </div>
                      <div className="text-xs text-[#526358] mt-0.5">
                        Crop: {r.proposedCrop} · {r.durationMonths} months · Offer:{' '}
                        {formatINR(r.offeredPrice)}
                      </div>
                      {r.message && <p className="text-xs text-[#425449] mt-1">{r.message}</p>}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {r.status === 'pending' ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handleDecision(r._id, 'approved')}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1B6B42] text-white text-xs font-semibold cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" /> Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDecision(r._id, 'rejected')}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E5C6BE] text-[#B84A2D] text-xs font-semibold cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" /> Reject
                          </button>
                        </>
                      ) : (
                        <span className="px-2.5 py-1 rounded text-xs font-bold capitalize bg-white border border-[#DDE4DE]">
                          {r.status}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="bg-white rounded-xl border border-[#DDE4DE] p-6">
            <h2 className="font-bold text-base text-[#14241B] mb-3">
              My Listed Parcels ({lands.length})
            </h2>
            <div className="space-y-2.5">
              {lands.map((l) => (
                <div
                  key={l._id}
                  className="p-3.5 rounded-lg border border-[#DDE4DE] flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="font-semibold text-sm text-[#14241B]">{l.title}</div>
                    <div className="text-xs text-[#526358] flex items-center gap-2 mt-0.5">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {l.location}
                      </span>
                      <span>· {l.acreage} acres</span>
                      <span>· {formatINR(l.rentalPrice)}/{l.rentalPeriod}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-xs font-semibold capitalize bg-[#E9F3ED] text-[#1B6B42]">
                      {l.status}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDeleteLand(l._id)}
                      className="p-1.5 text-[#7B8B81] hover:text-[#B84A2D] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
