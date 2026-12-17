import { useEffect, useState } from 'react';
import { Plus, Trash2, Tag, Save, Sprout } from 'lucide-react';
import { apiRequest, formatINR } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';

const CATEGORIES = [
  'Grains & Cereals',
  'Fresh Vegetables',
  'Orchard Fruits',
  'Dairy & Goshala',
  'Pulses & Spices',
  'Organic Inputs',
];

export default function FarmerStudioPage() {
  const { user, updateProfile } = useAuth();
  const [products, setProducts] = useState([]);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const [profileForm, setProfileForm] = useState({
    farmName: user?.farmerProfile?.farmName || '',
    acreage: user?.farmerProfile?.acreage || '',
    primaryCrops: (user?.farmerProfile?.primaryCrops || []).join(', '),
    bio: user?.farmerProfile?.bio || '',
  });

  useEffect(() => {
    setProfileForm({
      farmName: user?.farmerProfile?.farmName || '',
      acreage: user?.farmerProfile?.acreage || '',
      primaryCrops: (user?.farmerProfile?.primaryCrops || []).join(', '),
      bio: user?.farmerProfile?.bio || '',
    });
  }, [user]);

  const [productForm, setProductForm] = useState({
    name: '',
    category: 'Fresh Vegetables',
    price: '',
    unit: 'kg',
    quantity: '',
    description: '',
    imageUrl: '',
    isSurplus: false,
    dealType: 'none',
    discountPercent: 0,
  });

  async function loadMyProducts() {
    if (!user) return;
    try {
      const res = await apiRequest(`/products?farmerId=${user._id}`);
      setProducts(res.products || []);
    } catch (err) {
      setError(err.message || 'Failed to load your products.');
    }
  }

  useEffect(() => {
    loadMyProducts();
  }, [user]);

  async function handleSaveProfile(e) {
    e.preventDefault();
    setError('');
    setNotice('');
    try {
      await updateProfile({
        farmerProfile: {
          farmName: profileForm.farmName,
          acreage: Number(profileForm.acreage || 0),
          primaryCrops: profileForm.primaryCrops
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          bio: profileForm.bio,
        },
      });
      setNotice('Farmer profile updated.');
    } catch (err) {
      setError(err.message || 'Failed to update farmer profile.');
    }
  }

  async function handleCreateProduct(e) {
    e.preventDefault();
    setError('');
    setNotice('');
    try {
      await apiRequest('/products', {
        method: 'POST',
        body: {
          name: productForm.name,
          category: productForm.category,
          price: Number(productForm.price),
          unit: productForm.unit,
          quantity: Number(productForm.quantity),
          description: productForm.description,
          images: productForm.imageUrl ? [productForm.imageUrl] : [],
          isSurplus: productForm.isSurplus,
          deal: {
            isActive: productForm.dealType !== 'none',
            type: productForm.dealType,
            discountPercent:
              productForm.dealType === 'none' ? 0 : Number(productForm.discountPercent || 0),
          },
        },
      });
      setProductForm({
        name: '',
        category: 'Fresh Vegetables',
        price: '',
        unit: 'kg',
        quantity: '',
        description: '',
        imageUrl: '',
        isSurplus: false,
        dealType: 'none',
        discountPercent: 0,
      });
      setNotice('Product listed on the marketplace.');
      loadMyProducts();
    } catch (err) {
      setError(err.message || 'Failed to list product.');
    }
  }

  async function toggleAvailability(p) {
    setError('');
    try {
      await apiRequest(`/products/${p._id}`, {
        method: 'PUT',
        body: { isAvailable: !p.isAvailable },
      });
      loadMyProducts();
    } catch (err) {
      setError(err.message || 'Failed to update product availability.');
    }
  }

  async function toggleSurplus(p) {
    setError('');
    try {
      await apiRequest(`/products/${p._id}`, {
        method: 'PUT',
        body: { isSurplus: !p.isSurplus },
      });
      loadMyProducts();
    } catch (err) {
      setError(err.message || 'Failed to update surplus status.');
    }
  }

  async function deleteProduct(id) {
    setError('');
    try {
      await apiRequest(`/products/${id}`, { method: 'DELETE' });
      loadMyProducts();
    } catch (err) {
      setError(err.message || 'Failed to delete product.');
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-[#14241B]">Farmer Studio</h1>
        <p className="text-sm text-[#526358] mt-1">
          Manage your agricultural profile, publish produce listings, and launch daily or weekly deals.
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
        {/* Add Product Form */}
        <form
          onSubmit={handleCreateProduct}
          className="lg:col-span-7 bg-white rounded-xl border border-[#DDE4DE] p-6 space-y-4"
        >
          <div className="flex items-center gap-2 font-bold text-base text-[#14241B]">
            <Plus className="w-4 h-4 text-[#1B6B42]" />
            List New Agricultural Product
          </div>

          <div className="grid sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#425449] mb-1">Product Name</label>
              <input
                type="text"
                required
                value={productForm.name}
                onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                placeholder="e.g., Organic Alphonso Mangoes"
                className="w-full px-3 py-2 rounded-lg border border-[#DDE4DE] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#425449] mb-1">Category</label>
              <select
                value={productForm.category}
                onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#DDE4DE] text-sm bg-white"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#425449] mb-1">Price (INR)</label>
              <input
                type="number"
                required
                min="1"
                value={productForm.price}
                onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#DDE4DE] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#425449] mb-1">Unit</label>
              <select
                value={productForm.unit}
                onChange={(e) => setProductForm({ ...productForm, unit: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#DDE4DE] text-sm bg-white"
              >
                {['kg', 'quintal', 'liter', 'dozen', 'crate', 'ton', 'bag'].map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#425449] mb-1">
                Available Qty
              </label>
              <input
                type="number"
                required
                min="1"
                value={productForm.quantity}
                onChange={(e) => setProductForm({ ...productForm, quantity: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#DDE4DE] text-sm"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#425449] mb-1">
                Promotional Deal
              </label>
              <select
                value={productForm.dealType}
                onChange={(e) => setProductForm({ ...productForm, dealType: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#DDE4DE] text-sm bg-white"
              >
                <option value="none">No Active Deal</option>
                <option value="daily">Daily Flash Deal</option>
                <option value="weekly">Weekly Harvest Deal</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#425449] mb-1">
                Discount (%)
              </label>
              <input
                type="number"
                min="0"
                max="80"
                disabled={productForm.dealType === 'none'}
                value={productForm.discountPercent}
                onChange={(e) =>
                  setProductForm({ ...productForm, discountPercent: e.target.value })
                }
                className="w-full px-3 py-2 rounded-lg border border-[#DDE4DE] text-sm disabled:bg-[#F4F6F4]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#425449] mb-1">
              Product Image URL (optional)
            </label>
            <input
              type="url"
              value={productForm.imageUrl}
              onChange={(e) => setProductForm({ ...productForm, imageUrl: e.target.value })}
              placeholder="https://images.unsplash.com/..."
              className="w-full px-3 py-2 rounded-lg border border-[#DDE4DE] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#425449] mb-1">Description</label>
            <textarea
              rows={2}
              value={productForm.description}
              onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
              placeholder="Grade, harvest method, packaging, and minimum order notes..."
              className="w-full px-3 py-2 rounded-lg border border-[#DDE4DE] text-sm"
            />
          </div>

          <label className="inline-flex items-center gap-2 text-sm text-[#425449] cursor-pointer">
            <input
              type="checkbox"
              checked={productForm.isSurplus}
              onChange={(e) => setProductForm({ ...productForm, isSurplus: e.target.checked })}
              className="rounded border-[#DDE4DE]"
            />
            Mark as Surplus Produce (priority bulk visibility)
          </label>

          <div>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1B6B42] hover:bg-[#155534] text-white text-sm font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Publish Product
            </button>
          </div>
        </form>

        {/* Farmer Profile Form */}
        <form
          onSubmit={handleSaveProfile}
          className="lg:col-span-5 bg-white rounded-xl border border-[#DDE4DE] p-6 space-y-4 self-start"
        >
          <div className="flex items-center gap-2 font-bold text-base text-[#14241B]">
            <Sprout className="w-4 h-4 text-[#1B6B42]" />
            Agricultural Profile
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#425449] mb-1">Farm Name</label>
            <input
              type="text"
              value={profileForm.farmName}
              onChange={(e) => setProfileForm({ ...profileForm, farmName: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#DDE4DE] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#425449] mb-1">
              Cultivated Acreage
            </label>
            <input
              type="number"
              step="0.5"
              value={profileForm.acreage}
              onChange={(e) => setProfileForm({ ...profileForm, acreage: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#DDE4DE] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#425449] mb-1">
              Primary Crops (comma separated)
            </label>
            <input
              type="text"
              value={profileForm.primaryCrops}
              onChange={(e) => setProfileForm({ ...profileForm, primaryCrops: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#DDE4DE] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#425449] mb-1">Farm Bio</label>
            <textarea
              rows={3}
              value={profileForm.bio}
              onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#DDE4DE] text-sm"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#1B6B42] text-[#1B6B42] hover:bg-[#E9F3ED] text-sm font-semibold cursor-pointer"
          >
            <Save className="w-4 h-4" />
            Save Profile
          </button>
        </form>
      </div>

      {/* Inventory Table */}
      <section className="bg-white rounded-xl border border-[#DDE4DE] p-6">
        <h2 className="font-bold text-base text-[#14241B] mb-4">
          My Product Listings ({products.length})
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-[#526358] border-b border-[#DDE4DE]">
              <tr>
                <th className="py-2 pr-4">Product</th>
                <th className="py-2 pr-4">Price</th>
                <th className="py-2 pr-4">Stock</th>
                <th className="py-2 pr-4">Deal / Surplus</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF1EE]">
              {products.map((p) => (
                <tr key={p._id}>
                  <td className="py-3 pr-4">
                    <div className="font-semibold text-[#14241B]">{p.name}</div>
                    <div className="text-xs text-[#526358]">{p.category}</div>
                  </td>
                  <td className="py-3 pr-4 tabular-nums font-medium">
                    {formatINR(p.effectivePrice ?? p.price)} / {p.unit}
                  </td>
                  <td className="py-3 pr-4 tabular-nums">
                    {p.quantity} {p.unit}
                  </td>
                  <td className="py-3 pr-4">
                    <div className="flex flex-wrap gap-1.5">
                      {p.deal?.isActive && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-xs font-semibold">
                          <Tag className="w-3 h-3" /> {p.deal.type} -{p.deal.discountPercent}%
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => toggleSurplus(p)}
                        className={`px-2 py-0.5 rounded text-xs font-semibold border cursor-pointer ${
                          p.isSurplus
                            ? 'bg-[#14241B] text-emerald-200 border-[#14241B]'
                            : 'bg-white text-[#526358] border-[#DDE4DE]'
                        }`}
                      >
                        {p.isSurplus ? 'Surplus' : 'Mark Surplus'}
                      </button>
                    </div>
                  </td>
                  <td className="py-3 pr-4">
                    <button
                      type="button"
                      onClick={() => toggleAvailability(p)}
                      className={`px-2.5 py-1 rounded text-xs font-semibold cursor-pointer ${
                        p.isAvailable
                          ? 'bg-[#E9F3ED] text-[#1B6B42]'
                          : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {p.isAvailable ? 'Active' : 'Paused'}
                    </button>
                  </td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      onClick={() => deleteProduct(p._id)}
                      className="p-1.5 rounded text-[#7B8B81] hover:text-[#B84A2D] cursor-pointer"
                      aria-label={`Delete ${p.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
