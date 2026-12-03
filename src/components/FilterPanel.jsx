import { CAR_CLASSES, DRIVETRAINS, BODY_TYPES } from '../api/schemas';
import { capitalize } from '../utils/format';

const ChipGroup = ({ legend, options, selected, onToggle, format = (value) => value }) => (
  <fieldset className="chip-group">
    <legend>{legend}</legend>
    <div className="chips">
      {options.map((option) => (
        <button
          type="button"
          key={option}
          className={`chip ${selected.includes(option) ? 'is-active' : ''}`}
          aria-pressed={selected.includes(option)}
          onClick={() => onToggle(option)}
        >
          {format(option)}
        </button>
      ))}
    </div>
  </fieldset>
);

const FilterPanel = ({ filters, meta, onChange, onToggle, onReset, activeCount, open = false }) => (
  <aside id="filter-panel" className={`filter-panel panel ${open ? 'is-open' : ''}`} aria-label="Filters">
    <div className="filter-head">
      <h2>Filters</h2>
      <button type="button" className="link-button" onClick={onReset} disabled={!activeCount && !filters.q}>
        Reset{activeCount ? ` (${activeCount})` : ''}
      </button>
    </div>
    <ChipGroup legend="Class" options={CAR_CLASSES} selected={filters.class} onToggle={(value) => onToggle('class', value)} />
    <ChipGroup legend="Drivetrain" options={DRIVETRAINS} selected={filters.drivetrain} onToggle={(value) => onToggle('drivetrain', value)} />
    <ChipGroup legend="Body" options={BODY_TYPES} selected={filters.body} onToggle={(value) => onToggle('body', value)} format={capitalize} />
    <label className="field-compact">
      <span>Make</span>
      <select value={filters.make} onChange={(event) => onChange({ make: event.target.value })}>
        <option value="">All makes</option>
        {meta?.makes.map((make) => (
          <option key={make} value={make}>{make}</option>
        ))}
      </select>
    </label>
    <label className="field-compact">
      <span>Country</span>
      <select value={filters.country} onChange={(event) => onChange({ country: event.target.value })}>
        <option value="">All countries</option>
        {meta?.countries.map((country) => (
          <option key={country} value={country}>{country}</option>
        ))}
      </select>
    </label>
    <div className="field-row">
      <label className="field-compact">
        <span>Min price</span>
        <select value={filters.minPrice} onChange={(event) => onChange({ minPrice: event.target.value })}>
          <option value="">Any</option>
          {[5000, 20000, 50000, 100000, 250000].map((value) => (
            <option key={value} value={value}>${value.toLocaleString('en-US')}</option>
          ))}
        </select>
      </label>
      <label className="field-compact">
        <span>Max price</span>
        <select value={filters.maxPrice} onChange={(event) => onChange({ maxPrice: event.target.value })}>
          <option value="">Any</option>
          {[15000, 30000, 60000, 120000, 300000, 1000000].map((value) => (
            <option key={value} value={value}>${value.toLocaleString('en-US')}</option>
          ))}
        </select>
      </label>
    </div>
    <label className="field-compact">
      <span>Minimum power</span>
      <select value={filters.minHp} onChange={(event) => onChange({ minHp: event.target.value })}>
        <option value="">Any</option>
        {[150, 250, 350, 450, 600, 800].map((value) => (
          <option key={value} value={value}>{value}+ hp</option>
        ))}
      </select>
    </label>
  </aside>
);

export default FilterPanel;
