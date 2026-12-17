import { useEffect, useState } from 'react';
import { MessageSquareWarning, Send } from 'lucide-react';
import { apiRequest } from '../lib/api.js';

export default function ComplaintsPage() {
  const [complaints, setComplaints] = useState([]);
  const [form, setForm] = useState({
    category: 'order',
    subject: '',
    priority: 'medium',
    description: '',
  });
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  async function loadMyComplaints() {
    try {
      const res = await apiRequest('/complaints/my');
      setComplaints(res.complaints || []);
    } catch (err) {
      setError(err.message || 'Unable to load complaints.');
    }
  }

  useEffect(() => {
    loadMyComplaints();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setNotice('');
    try {
      await apiRequest('/complaints', { method: 'POST', body: form });
      setForm({ category: 'order', subject: '', priority: 'medium', description: '' });
      setNotice('Complaint submitted to platform administrators.');
      loadMyComplaints();
    } catch (err) {
      setError(err.message || 'Failed to submit complaint.');
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 grid md:grid-cols-12 gap-6 items-start">
      <form
        onSubmit={handleSubmit}
        className="md:col-span-5 bg-white rounded-xl border border-[#DDE4DE] p-6 space-y-3.5"
      >
        <div className="flex items-center gap-2 font-bold text-base text-[#14241B]">
          <MessageSquareWarning className="w-4 h-4 text-[#B84A2D]" />
          Submit Complaint or Support Ticket
        </div>
        {error && (
          <div className="p-2.5 rounded-lg bg-[#FDF3F1] border border-[#E5C6BE] text-xs text-[#B84A2D] font-medium">
            {error}
          </div>
        )}
        {notice && (
          <div className="p-2.5 rounded-lg bg-[#E9F3ED] text-xs text-[#1B6B42] font-medium">
            {notice}
          </div>
        )}
        <div>
          <label className="block text-xs font-semibold text-[#425449] mb-1">Category</label>
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-[#DDE4DE] text-sm bg-white"
          >
            <option value="order">Order Issue</option>
            <option value="product">Product Quality</option>
            <option value="land_lease">Land Leasing</option>
            <option value="account">Account</option>
            <option value="platform">Platform Feedback</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#425449] mb-1">Priority</label>
          <select
            value={form.priority}
            onChange={(e) => setForm({ ...form, priority: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-[#DDE4DE] text-sm bg-white"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#425449] mb-1">Subject</label>
          <input
            type="text"
            required
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            placeholder="Brief summary of the issue"
            className="w-full px-3 py-2 rounded-lg border border-[#DDE4DE] text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#425449] mb-1">Description</label>
          <textarea
            rows={4}
            required
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Include order ID, product name, or parcel details..."
            className="w-full px-3 py-2 rounded-lg border border-[#DDE4DE] text-sm"
          />
        </div>
        <button
          type="submit"
          className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#1B6B42] hover:bg-[#155534] text-white text-sm font-semibold cursor-pointer"
        >
          <Send className="w-4 h-4" /> Submit Ticket
        </button>
      </form>

      <div className="md:col-span-7 space-y-3">
        <h2 className="font-bold text-lg text-[#14241B]">My Submitted Tickets ({complaints.length})</h2>
        {complaints.length === 0 ? (
          <div className="bg-white rounded-xl border border-[#DDE4DE] p-8 text-center text-sm text-[#526358]">
            You have not submitted any complaints.
          </div>
        ) : (
          complaints.map((c) => (
            <div key={c._id} className="bg-white rounded-xl border border-[#DDE4DE] p-5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase text-[#1B6B42]">{c.category}</span>
                <span className="px-2 py-0.5 rounded text-xs font-semibold capitalize bg-[#F4F6F4] border border-[#DDE4DE]">
                  {c.status.replace('_', ' ')}
                </span>
              </div>
              <h3 className="font-bold text-base text-[#14241B]">{c.subject}</h3>
              <p className="text-sm text-[#425449]">{c.description}</p>
              {c.adminResponse && (
                <div className="p-3 rounded-lg bg-[#E9F3ED] text-xs text-[#1B6B42]">
                  <strong>Admin Response:</strong> {c.adminResponse}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
