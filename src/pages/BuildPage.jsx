import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useGarage } from '../hooks/useGarage';
import { useAuth } from '../hooks/useAuth';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { selectBuildById } from '../store/slices/garageSlice';
import { selectRaces } from '../store/slices/racesSlice';
import { PARTS, tuningCost } from '../logic/parts';
import { performanceIndex, trackRating, tunedStats, TRACK_LABELS } from '../logic/performance';
import { sellValue } from '../services/garageService';
import CarPhoto from '../components/CarPhoto';
import ClassBadge from '../components/ClassBadge';
import StatBar, { statRatios } from '../components/StatBar';
import PartRow from '../components/PartRow';
import FormField from '../components/FormField';
import ConfirmDialog from '../components/ConfirmDialog';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import { NEONS } from '../components/BuyPanel';
import { dateTime, money, seconds } from '../utils/format';

const BuildPage = () => {
  const { buildId } = useParams();
  const navigate = useNavigate();
  const online = useOnlineStatus();
  const { player } = useAuth();
  const { status, update, sell, pending, fieldErrors } = useGarage();
  const build = useSelector(selectBuildById(buildId));
  const races = useSelector(selectRaces);
  const [form, setForm] = useState(null);
  const [confirmSell, setConfirmSell] = useState(false);

  useEffect(() => {
    if (build) setForm({ name: build.name, color: build.color, parts: { ...build.parts } });
  }, [build]);

  const preview = useMemo(() => {
    if (!build || !form) return null;
    const current = tunedStats(build.car, build.parts);
    const next = tunedStats(build.car, form.parts);
    return {
      current,
      next,
      cost: tuningCost(build.car.carClass, build.parts, form.parts),
      piNow: performanceIndex(current),
      piNext: performanceIndex(next)
    };
  }, [build, form]);

  const buildRaces = useMemo(() => races.filter((race) => race.buildId === buildId), [races, buildId]);

  if (status !== 'ready') return <Loader label="Loading build" />;
  if (!build) {
    return (
      <EmptyState title="Build not found" message="This car is not in your garage. It may have been sold.">
        <Link to="/garage" className="button button-primary">Back to garage</Link>
      </EmptyState>
    );
  }
  if (!form || !preview) return <Loader label="Loading build" />;

  const dirty = form.name !== build.name || form.color !== build.color || preview.cost > 0;
  const cash = player?.cash ?? 0;

  const setPart = (key, level) => setForm((current) => ({ ...current, parts: { ...current.parts, [key]: level } }));

  const handleSave = async (event) => {
    event.preventDefault();
    try {
      await update(build.id, form);
    } catch {
      return;
    }
  };

  const handleSell = async () => {
    try {
      await sell(build.id);
      navigate('/garage');
    } catch {
      setConfirmSell(false);
    }
  };

  const { current, next } = preview;

  return (
    <form className="build-page" onSubmit={handleSave} noValidate>
      <div className="build-layout">
        <div className="build-preview panel">
          <ClassBadge carClass={build.car.carClass} />
          <CarPhoto car={build.car} glow={form.color} variant="stage" showCredit />
          <h2>{form.name || build.name}</h2>
          <p className="muted small">
            {build.car.make} {build.car.model} {build.car.trim} · {build.source === 'pink-slip' ? 'Won as pink slip' : 'Purchased'}
          </p>
          <div className="pi-badge">
            <span>Performance index</span>
            <strong>{preview.piNext}</strong>
            {preview.piNext !== preview.piNow && <em>+{preview.piNext - preview.piNow}</em>}
          </div>
          <StatBar label="Power" ratio={statRatios.hp(next.hp)} display={`${next.hp} hp`} delta={next.hp - current.hp} />
          <StatBar label="Top speed" ratio={statRatios.topSpeed(next.topSpeed)} display={`${next.topSpeed} km/h`} delta={next.topSpeed - current.topSpeed} />
          <StatBar
            label="0–100 km/h"
            ratio={statRatios.acceleration(next.acceleration)}
            display={`${next.acceleration} s`}
            delta={Math.round((next.acceleration - current.acceleration) * 10) / 10}
            lowerIsBetter
          />
          <StatBar label="Handling" ratio={statRatios.handling(next.handling)} display={next.handling} delta={next.handling - current.handling} />
          <StatBar label="Weight" ratio={statRatios.weight(next.weight)} display={`${next.weight} kg`} delta={next.weight - current.weight} lowerIsBetter />
          <div className="track-ratings">
            {Object.keys(TRACK_LABELS).map((type) => (
              <div key={type}>
                <span className={`track-tag track-${type}`}>{TRACK_LABELS[type]}</span>
                <strong>{trackRating(next, type)}</strong>
              </div>
            ))}
          </div>
        </div>

        <div className="build-editor">
          <section className="panel">
            <h2>Identity</h2>
            <FormField
              label="Build name"
              error={fieldErrors.name}
              hint="3–24 characters"
              render={(props) => (
                <input type="text" maxLength={24} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} {...props} />
              )}
            />
            <fieldset className="paint-picker">
              <legend>Neon underglow</legend>
              {NEONS.map((paint) => (
                <button
                  type="button"
                  key={paint}
                  className={`paint ${paint === form.color ? 'is-active' : ''}`}
                  style={{ background: paint }}
                  onClick={() => setForm({ ...form, color: paint })}
                  aria-label={`Underglow ${paint}`}
                  aria-pressed={paint === form.color}
                />
              ))}
            </fieldset>
          </section>

          <section className="panel">
            <h2>Performance parts</h2>
            {PARTS.map((part) => (
              <PartRow
                key={part.key}
                part={part}
                installed={build.parts[part.key]}
                selected={form.parts[part.key]}
                carClass={build.car.carClass}
                onChange={setPart}
                disabled={pending === 'update'}
              />
            ))}
          </section>

          <div className="save-bar panel">
            <div>
              <span className="muted small">Tuning cost</span>
              <strong className={preview.cost > cash ? 'danger' : ''}>{money(preview.cost)}</strong>
              <span className="muted small">Wallet {money(cash)}</span>
            </div>
            <div className="save-actions">
              <button type="button" className="button button-ghost" disabled={!dirty} onClick={() => setForm({ name: build.name, color: build.color, parts: { ...build.parts } })}>
                Reset
              </button>
              <button type="submit" className="button button-primary" disabled={!dirty || pending === 'update' || preview.cost > cash || !online}>
                {pending === 'update' ? 'Saving…' : !online ? 'Offline' : preview.cost ? `Install for ${money(preview.cost)}` : 'Save changes'}
              </button>
            </div>
          </div>

          <section className="panel">
            <div className="panel-head">
              <h2>Race log</h2>
              <Link to="/blacklist" className="button button-ghost button-small">Race this car</Link>
            </div>
            {buildRaces.length === 0 ? (
              <p className="muted">This car has not raced yet.</p>
            ) : (
              <ul className="race-log">
                {buildRaces.slice(0, 8).map((race) => (
                  <li key={race.id} className={`race-${race.result}`}>
                    <span className="result-pill">{race.result}</span>
                    <span>vs #{race.rivalRank} {race.rivalAlias}</span>
                    <span className="muted">{seconds(race.playerTime)}</span>
                    <span className="muted small">{dateTime(race.createdAt)}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="panel danger-zone">
            <div>
              <h2>Sell car</h2>
              <p className="muted small">You get 60% of the car price plus installed parts: {money(sellValue(build))}.</p>
            </div>
            <button type="button" className="button button-danger" onClick={() => setConfirmSell(true)} disabled={!online}>
              Sell for {money(sellValue(build))}
            </button>
          </section>
        </div>
      </div>
      <ConfirmDialog
        open={confirmSell}
        title="Sell this car?"
        message={`${build.name} will be removed from your garage. This cannot be undone.`}
        confirmLabel="Sell car"
        danger
        busy={pending === 'sell'}
        onConfirm={handleSell}
        onCancel={() => setConfirmSell(false)}
      />
    </form>
  );
};

export default BuildPage;
