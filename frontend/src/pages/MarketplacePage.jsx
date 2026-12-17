import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Tag,
  MapPin,
  Plus,
  Check,
  Sparkles,
  User,
  Package,
  ArrowRight,
  X,
} from 'lucide-react';
import TerrainCanvas from '../components/TerrainCanvas.jsx';
import { apiRequest, formatINR } from '../lib/api.js';
import { useCart } from '../context/CartContext.jsx';

const CATEGORIES = [
  'All',
  'Grains & Cereals',
  'Fresh Vegetables',
  'Orchard Fruits',
  'Dairy & Goshala',
  'Pulses & Spices',
  'Organic Inputs',
];

export default function MarketplacePage() {
  const { addItem } = useCart();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [dealFilter, setDealFilter] = useState('all'); // all | daily | weekly | surplus
  const [addedId, setAddedId] = useState(null);
  const [selectedFarmer, setSelectedFarmer] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    const params = new URLSearchParams();
    if (category !== 'All') params.set('category', category);
    if (search.trim()) params.set('search', search.trim());
    if (dealFilter === 'daily' || dealFilter === 'weekly') params.set('dealType', dealFilter);
    if (dealFilter === 'surplus') params.set('surplus', 'true');

    apiRequest(`/products?${params.toString()}`)
      .then((res) => {
        if (active) setProducts(res.products || []);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load marketplace products.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [category, search, dealFilter]);

  function handleAdd(product) {
    addItem(product, 1);
    setAddedId(product._id);
    setTimeout(() => setAddedId(null), 1200);
  }

  return (
    <div className="pb-16">
      {/* Hero with Three.js 3D Farmland Contour Mesh */}
      <section className="relative overflow-hidden bg-[#11241A] text-white border-b border-[#1E3B2B]">
        <TerrainCanvas />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12 pointer-events-none">
          <div className="max-w-2xl pointer-events-auto">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-white/10 border border-white/15 text-xs font-semibold text-emerald-200 mb-3">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              Direct Farm-to-Business &amp; Consumer Exchange
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
              Fresh harvest, bulk lots, and verified agricultural land—without middlemen.
            </h1>
            <p className="text-sm sm:text-base text-emerald-100/85 mt-3 leading-relaxed">
              Connecting farmers directly with households, retail shops, juice businesses,
              gaushalas, and landowners across India.
            </p>
            <div className="flex flex-wrap items-center gap-3 mt-5">
              <button
                type="button"
                onClick={() => setDealFilter('daily')}
                className="px-4 py-2 rounded-lg bg-[#C97A16] hover:bg-[#B06910] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                View Daily Deals
              </button>
              <Link
                to="/lands"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-white text-sm font-semibold transition-colors"
              >
                Explore Land Leasing
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Filters & Search */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 mt-6">
        <div className="bg-white rounded-xl border border-[#DDE4DE] p-4 space-y-3.5">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#7B8B81] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search crops, grains, fruits, spices, or farm location..."
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-[#DDE4DE] text-sm focus:outline-none focus:border-[#1B6B42]"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'all', label: 'All Produce' },
                { id: 'daily', label: 'Daily Deals' },
                { id: 'weekly', label: 'Weekly Deals' },
                { id: 'surplus', label: 'Surplus Harvest' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setDealFilter(tab.id)}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                    dealFilter === tab.id
                      ? 'bg-[#1B6B42] text-white border-[#1B6B42]'
                      : 'bg-[#FAFBF9] text-[#425449] border-[#DDE4DE] hover:bg-[#F0F4F1]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  category === cat
                    ? 'bg-[#E9F3ED] text-[#1B6B42] font-semibold'
                    : 'text-[#526358] hover:bg-[#F4F6F4]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Product Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 mt-6">
        {error && (
          <div className="mb-4 p-3.5 rounded-lg bg-[#FDF3F1] border border-[#E5C6BE] text-sm text-[#B84A2D]">
            {error}
          </div>
        )}
        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-80 rounded-xl border border-[#DDE4DE] bg-white animate-pulse"
              />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="bg-white rounded-xl border border-[#DDE4DE] p-12 text-center">
            <Package className="w-10 h-10 text-[#9FB0A5] mx-auto mb-3" />
            <h3 className="font-bold text-base text-[#14241B]">No matching produce found</h3>
            <p className="text-sm text-[#526358] mt-1">
              Try clearing your search or switching category filters.
            </p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {products.map((product) => {
              const hasDeal = product.deal?.isActive && product.deal?.discountPercent > 0;
              const effectivePrice = product.effectivePrice ?? product.price;
              const imgUrl =
                product.images?.[0] ||
                'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80';

              return (
                <article
                  key={product._id}
                  className="bg-white rounded-xl border border-[#DDE4DE] overflow-hidden flex flex-col hover:border-[#B8C7BC] transition-colors"
                >
                  <div className="relative h-44 bg-[#EAF0EB]">
                    <img
                      src={imgUrl}
                      alt={product.name}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                    <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
                      {hasDeal && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#C97A16] text-white text-[11px] font-bold uppercase tracking-wide">
                          <Tag className="w-3 h-3" />
                          {product.deal.type} -{product.deal.discountPercent}%
                        </span>
                      )}
                      {product.isSurplus && (
                        <span className="px-2 py-0.5 rounded bg-[#14241B]/85 text-emerald-200 text-[11px] font-semibold">
                          Surplus Lot
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="p-4 flex-1 flex flex-col">
                    <div className="text-[11px] font-semibold text-[#1B6B42] uppercase tracking-wider">
                      {product.category}
                    </div>
                    <h2 className="font-bold text-base text-[#14241B] mt-0.5 line-clamp-1">
                      {product.name}
                    </h2>
                    <p className="text-xs text-[#526358] mt-1 line-clamp-2 flex-1">
                      {product.description || 'Farm-direct agricultural produce.'}
                    </p>

                    <button
                      type="button"
                      onClick={() => setSelectedFarmer(product.farmer)}
                      className="mt-3 flex items-center gap-1.5 text-xs text-[#425449] hover:text-[#1B6B42] text-left cursor-pointer"
                    >
                      <User className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate font-medium">
                        {product.farmer?.farmerProfile?.farmName || product.farmer?.name || 'Verified Farmer'}
                      </span>
                      <span className="text-[#9FB0A5]">·</span>
                      <MapPin className="w-3 h-3 shrink-0" />
                      <span className="truncate">{product.location || product.farmer?.location}</span>
                    </button>

                    <div className="mt-3 pt-3 border-t border-[#EDF1EE] flex items-end justify-between gap-2">
                      <div>
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-lg font-extrabold text-[#14241B] tabular-nums">
                            {formatINR(effectivePrice)}
                          </span>
                          <span className="text-xs text-[#526358]">/ {product.unit}</span>
                        </div>
                        {hasDeal && (
                          <div className="text-xs text-[#7B8B81] line-through tabular-nums">
                            {formatINR(product.price)}
                          </div>
                        )}
                        <div className="text-[11px] text-[#526358] mt-0.5 tabular-nums">
                          {product.quantity > 0
                            ? `${product.quantity} ${product.unit} available`
                            : 'Out of stock'}
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={!product.isAvailable || product.quantity <= 0}
                        onClick={() => handleAdd(product)}
                        className={`inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                          addedId === product._id
                            ? 'bg-[#14241B] text-white'
                            : 'bg-[#1B6B42] hover:bg-[#155534] text-white'
                        }`}
                      >
                        {addedId === product._id ? (
                          <>
                            <Check className="w-3.5 h-3.5" /> Added
                          </>
                        ) : (
                          <>
                            <Plus className="w-3.5 h-3.5" /> Add
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Farmer Profile Modal */}
      {selectedFarmer && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-[#DDE4DE] max-w-md w-full p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-xs font-semibold text-[#1B6B42] uppercase">
                  Verified Farmer Profile
                </span>
                <h3 className="text-xl font-extrabold text-[#14241B] mt-0.5">
                  {selectedFarmer.farmerProfile?.farmName || selectedFarmer.name}
                </h3>
                <p className="text-sm text-[#526358]">
                  Managed by {selectedFarmer.name} · {selectedFarmer.location}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedFarmer(null)}
                className="p-1.5 rounded-lg hover:bg-[#F4F6F4] cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-sm">
              {selectedFarmer.farmerProfile?.bio && (
                <p className="text-[#425449] leading-relaxed">{selectedFarmer.farmerProfile.bio}</p>
              )}
              <div className="grid grid-cols-2 gap-3 p-3 rounded-lg bg-[#F4F6F4] border border-[#DDE4DE]">
                <div>
                  <div className="text-xs text-[#526358]">Farm Acreage</div>
                  <div className="font-bold text-[#14241B] tabular-nums">
                    {selectedFarmer.farmerProfile?.acreage || '—'} Acres
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#526358]">Contact</div>
                  <div className="font-bold text-[#14241B]">{selectedFarmer.phone || 'Verified'}</div>
                </div>
              </div>
              {selectedFarmer.farmerProfile?.primaryCrops?.length > 0 && (
                <div>
                  <div className="text-xs font-semibold text-[#526358] mb-1.5">Primary Crops</div>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedFarmer.farmerProfile.primaryCrops.map((crop) => (
                      <span
                        key={crop}
                        className="px-2.5 py-1 rounded-md bg-[#E9F3ED] text-[#1B6B42] text-xs font-semibold"
                      >
                        {crop}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
