import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X } from 'lucide-react';
import { useGetProductsQuery, useGetCategoriesQuery } from '../features/products/productsApi';
import { Select, Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Spinner } from '../components/ui/Spinner';
import { formatCurrency } from '../lib/format';
import { PRINT_TYPES } from '../lib/constants';

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchInput, setSearchInput] = useState(searchParams.get('search') ?? '');
  const [showFilters, setShowFilters] = useState(false);
  const [minPriceInput, setMinPriceInput] = useState(searchParams.get('minPrice') ?? '');
  const [maxPriceInput, setMaxPriceInput] = useState(searchParams.get('maxPrice') ?? '');

  const category = searchParams.get('category') ?? '';
  const sort = searchParams.get('sort') ?? '';
  const search = searchParams.get('search') ?? '';
  const printType = searchParams.get('printType') ?? '';
  const minPrice = searchParams.get('minPrice') ?? '';
  const maxPrice = searchParams.get('maxPrice') ?? '';
  const page = Number(searchParams.get('page') ?? 1);

  const activeFilterCount = [category, printType, minPrice, maxPrice].filter(Boolean).length;

  const { data: categoriesRes } = useGetCategoriesQuery();
  const { data, isLoading, isFetching } = useGetProductsQuery({
    ...(category && { category }),
    ...(sort && { sort }),
    ...(search && { search }),
    ...(printType && { printType }),
    ...(minPrice && { minPrice }),
    ...(maxPrice && { maxPrice }),
    page,
    limit: 12,
  });

  function updateParam(key, value) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    // Changing a filter should reset to page 1; changing the page itself shouldn't undo its own update.
    if (key !== 'page') next.delete('page');
    setSearchParams(next);
  }

  function handleSearchSubmit(e) {
    e.preventDefault();
    updateParam('search', searchInput);
  }

  function handlePriceSubmit(e) {
    e.preventDefault();
    const next = new URLSearchParams(searchParams);
    if (minPriceInput) next.set('minPrice', minPriceInput);
    else next.delete('minPrice');
    if (maxPriceInput) next.set('maxPrice', maxPriceInput);
    else next.delete('maxPrice');
    next.delete('page');
    setSearchParams(next);
  }

  function clearFilters() {
    setMinPriceInput('');
    setMaxPriceInput('');
    const next = new URLSearchParams(searchParams);
    ['category', 'printType', 'minPrice', 'maxPrice', 'page'].forEach((k) => next.delete(k));
    setSearchParams(next);
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Shop</h1>

        <div className="flex flex-wrap gap-3">
          <form onSubmit={handleSearchSubmit} className="flex gap-2">
            <Input
              placeholder="Search products…"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </form>

          <Select value={category} onChange={(e) => updateParam('category', e.target.value)}>
            <option value="">All categories</option>
            {categoriesRes?.data?.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </Select>

          <Select value={sort} onChange={(e) => updateParam('sort', e.target.value)}>
            <option value="">Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </Select>

          <Button variant="secondary" size="md" onClick={() => setShowFilters((v) => !v)}>
            <SlidersHorizontal size={16} />
            Filters
            {activeFilterCount > 0 && (
              <span className="ml-1 inline-flex h-4 w-4 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-semibold text-white">
                {activeFilterCount}
              </span>
            )}
          </Button>
        </div>
      </div>

      {showFilters && (
        <div className="flex flex-wrap items-end gap-4 rounded-xl border border-slate-200 bg-white p-4">
          <form onSubmit={handlePriceSubmit} className="flex items-end gap-2">
            <Input
              label="Min price"
              name="minPrice"
              type="number"
              min={0}
              step="0.01"
              value={minPriceInput}
              onChange={(e) => setMinPriceInput(e.target.value)}
              className="w-24"
            />
            <Input
              label="Max price"
              name="maxPrice"
              type="number"
              min={0}
              step="0.01"
              value={maxPriceInput}
              onChange={(e) => setMaxPriceInput(e.target.value)}
              className="w-24"
            />
            <Button type="submit" variant="secondary" size="md">
              Apply
            </Button>
          </form>

          <Select
            label="Print type"
            name="printType"
            value={printType}
            onChange={(e) => updateParam('printType', e.target.value)}
          >
            <option value="">Any print type</option>
            {PRINT_TYPES.map((pt) => (
              <option key={pt} value={pt}>
                {pt}
              </option>
            ))}
          </Select>

          {activeFilterCount > 0 && (
            <button
              onClick={clearFilters}
              className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-900"
            >
              <X size={14} /> Clear filters
            </button>
          )}
        </div>
      )}

      {isLoading ? (
        <Spinner />
      ) : data?.data?.length === 0 ? (
        <p className="py-12 text-center text-slate-500">No products found.</p>
      ) : (
        <div className={`grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4 ${isFetching ? 'opacity-60' : ''}`}>
          {data?.data?.map((product) => (
            <Link
              key={product._id}
              to={`/products/${product._id}`}
              className="group rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="mb-3 flex aspect-square items-center justify-center rounded-lg bg-slate-100 text-slate-300">
                {product.images?.[0] ? (
                  <img src={product.images[0]} alt={product.name} className="h-full w-full rounded-lg object-cover" />
                ) : (
                  <span className="text-xs">No image</span>
                )}
              </div>
              <h3 className="line-clamp-1 text-sm font-medium text-slate-900 group-hover:text-indigo-600">
                {product.name}
              </h3>
              <p className="mt-1 text-sm font-semibold text-slate-900">{formatCurrency(product.price)}</p>
              {product.stock < 10 && (
                <p className="mt-1 text-xs font-medium text-amber-600">Low stock</p>
              )}
            </Link>
          ))}
        </div>
      )}

      {data?.meta && data.meta.pages > 1 && (
        <div className="flex items-center justify-center gap-2">
          {Array.from({ length: data.meta.pages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => updateParam('page', String(p))}
              className={`h-8 w-8 rounded-lg text-sm font-medium ${
                p === page ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
