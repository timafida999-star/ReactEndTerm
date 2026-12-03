import { useCallback, useState } from 'react';
import { useCarFilters } from '../hooks/useCarFilters';
import { useFetch } from '../hooks/useFetch';
import { useFavorites } from '../hooks/useFavorites';
import { useOfflineRedirect } from '../hooks/useOfflineRedirect';
import { carsService } from '../services/carsService';
import { PAGE_SIZES } from '../api/schemas';
import SearchInput from '../components/SearchInput';
import FilterPanel from '../components/FilterPanel';
import CarCard from '../components/CarCard';
import Pagination from '../components/Pagination';
import Loader from '../components/Loader';
import ErrorState from '../components/ErrorState';
import EmptyState from '../components/EmptyState';

const SORT_OPTIONS = [
  { value: 'price', label: 'Price' },
  { value: 'hp', label: 'Power' },
  { value: 'topSpeed', label: 'Top speed' },
  { value: 'acceleration', label: '0–100' },
  { value: 'handling', label: 'Handling' },
  { value: 'year', label: 'Year' },
  { value: 'name', label: 'Name' }
];

const CarsPage = () => {
  const { filters, requestKey, update, toggleListValue, reset, activeCount } = useCarFilters();
  const { isFavorite, toggle } = useFavorites();
  const fetchCars = useCallback(() => carsService.list(filters), [filters]);
  const { data, loading, error, refetch } = useFetch(fetchCars, requestKey);
  const meta = useFetch(() => carsService.getMeta(), 'cars-meta');
  const [filtersOpen, setFiltersOpen] = useState(false);
  useOfflineRedirect(error);

  const changePage = (page) => {
    update({ page }, { resetPage: false });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="container section">
      <header className="section-head">
        <div>
          <p className="eyebrow">Dealership</p>
          <h1>Find your next ride</h1>
          <p className="muted">{meta.data ? `${meta.data.total} cars in stock` : 'Loading stock…'}</p>
        </div>
      </header>

      <button
        type="button"
        className="button button-ghost button-small filters-toggle"
        aria-expanded={filtersOpen}
        aria-controls="filter-panel"
        onClick={() => setFiltersOpen((value) => !value)}
      >
        {filtersOpen ? 'Hide filters' : `Show filters${activeCount ? ` (${activeCount})` : ''}`}
      </button>
      <div className="catalog">
        <FilterPanel
          filters={filters}
          meta={meta.data}
          onChange={update}
          onToggle={toggleListValue}
          onReset={reset}
          activeCount={activeCount}
          open={filtersOpen}
        />

        <section className="catalog-main" aria-busy={loading}>
          <div className="toolbar panel">
            <SearchInput value={filters.q} onSearch={(q) => update({ q })} placeholder="Search make, model or engine" />
            <div className="toolbar-controls">
              <label className="field-compact">
                <span>Sort by</span>
                <select value={filters.sort} onChange={(event) => update({ sort: event.target.value })}>
                  {SORT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                className="button button-ghost button-small order-toggle"
                onClick={() => update({ order: filters.order === 'asc' ? 'desc' : 'asc' })}
                aria-label={`Order ${filters.order === 'asc' ? 'ascending' : 'descending'}`}
              >
                {filters.order === 'asc' ? '↑ Asc' : '↓ Desc'}
              </button>
              <label className="field-compact">
                <span>Per page</span>
                <select value={filters.limit} onChange={(event) => update({ limit: Number(event.target.value) })}>
                  {PAGE_SIZES.map((size) => (
                    <option key={size} value={size}>{size}</option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          {data && (
            <p className="result-count muted">
              {data.meta.total} {data.meta.total === 1 ? 'car' : 'cars'} found · page {data.meta.page} of {data.meta.totalPages}
              {loading && <span className="refreshing"> · updating…</span>}
            </p>
          )}

          {loading && !data && <Loader label="Loading cars" />}
          {error && <ErrorState title="Could not load cars" error={error} onRetry={refetch} />}
          {data && data.data.length === 0 && (
            <EmptyState title="No cars match" message="Try a different search or loosen the filters.">
              <button type="button" className="button button-primary" onClick={reset}>Clear filters</button>
            </EmptyState>
          )}
          {data && data.data.length > 0 && (
            <>
              <div className={`car-grid ${loading ? 'is-stale' : ''}`}>
                {data.data.map((car) => (
                  <CarCard key={car.id} car={car} isFavorite={isFavorite(car.id)} onToggleFavorite={toggle} />
                ))}
              </div>
              <Pagination page={data.meta.page} totalPages={data.meta.totalPages} onChange={changePage} />
            </>
          )}
        </section>
      </div>
    </div>
  );
};

export default CarsPage;
