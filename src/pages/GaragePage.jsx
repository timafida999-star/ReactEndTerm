import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useGarage } from '../hooks/useGarage';
import BuildCard from '../components/BuildCard';
import Showroom from '../components/Showroom';
import ConfirmDialog from '../components/ConfirmDialog';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import { sellValue } from '../services/garageService';
import { performanceIndex, tunedStats } from '../logic/performance';
import { money } from '../utils/format';

const SORTS = {
  newest: (a, b) => b.createdAt - a.createdAt,
  pi: (a, b) => performanceIndex(tunedStats(b.car, b.parts)) - performanceIndex(tunedStats(a.car, a.parts)),
  value: (a, b) => sellValue(b) - sellValue(a),
  name: (a, b) => a.name.localeCompare(b.name)
};

const GaragePage = () => {
  const { builds, status, sell, pending } = useGarage();
  const [selling, setSelling] = useState(null);
  const [sort, setSort] = useState('newest');
  const [classFilter, setClassFilter] = useState('all');
  const [slot, setSlot] = useState(0);

  const visible = useMemo(
    () => builds.filter((build) => classFilter === 'all' || build.car.carClass === classFilter).sort(SORTS[sort]),
    [builds, sort, classFilter]
  );

  const classes = useMemo(() => [...new Set(builds.map((build) => build.car.carClass))].sort(), [builds]);

  const confirmSell = async () => {
    try {
      await sell(selling.id);
    } finally {
      setSelling(null);
    }
  };

  if (status === 'loading' || status === 'idle') return <Loader label="Opening garage" />;
  if (status === 'error') return <ErrorState title="Could not load your garage" error="Check your connection and reload the page." />;

  if (!builds.length) {
    return (
      <EmptyState title="Your garage is empty" message="Every career starts with one car. Pick something you can afford and start racing.">
        <Link to="/dealership?maxPrice=30000&sort=hp&order=desc" className="button button-primary">Buy your first car</Link>
      </EmptyState>
    );
  }

  const showroomIndex = Math.min(slot, builds.length - 1);

  return (
    <>
      <Showroom builds={builds} index={showroomIndex} onIndexChange={setSlot} onSell={setSelling} />
      <div className="toolbar panel">
        <div className="chips">
          {['all', ...classes].map((value) => (
            <button key={value} type="button" className={`chip ${classFilter === value ? 'is-active' : ''}`} onClick={() => setClassFilter(value)}>
              {value === 'all' ? 'All classes' : `Class ${value}`}
            </button>
          ))}
        </div>
        <div className="toolbar-controls">
          <label className="field-compact">
            <span>Sort</span>
            <select value={sort} onChange={(event) => setSort(event.target.value)}>
              <option value="newest">Newest</option>
              <option value="pi">Performance</option>
              <option value="value">Value</option>
              <option value="name">Name</option>
            </select>
          </label>
          <Link to="/dealership" className="button button-primary button-small">+ Buy car</Link>
        </div>
      </div>
      <div className="build-grid">
        {visible.map((build) => (
          <BuildCard key={build.id} build={build} onSell={setSelling} />
        ))}
      </div>
      <ConfirmDialog
        open={Boolean(selling)}
        title="Sell this car?"
        message={selling ? `${selling.name} will be removed from your garage and you will receive ${money(sellValue(selling))}. This cannot be undone.` : ''}
        confirmLabel="Sell car"
        danger
        busy={pending === 'sell'}
        onConfirm={confirmSell}
        onCancel={() => setSelling(null)}
      />
    </>
  );
};

export default GaragePage;
