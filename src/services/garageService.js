import {
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { userRef } from './playerService';
import { emptyParts, tuningCost, PARTS, MAX_LEVEL } from '../logic/parts';
import { SELL_RATE } from '../logic/raceEngine';

const garageCollection = (uid) => collection(db, 'users', uid, 'garage');
const buildRef = (uid, buildId) => doc(db, 'users', uid, 'garage', buildId);

const NAME_PATTERN = /^[\p{L}\p{N} '\-.#]+$/u;
const COLOR_PATTERN = /^#[0-9a-f]{6}$/i;

export const validateBuildInput = ({ name, color }) => {
  const errors = {};
  const trimmed = (name || '').trim();
  if (trimmed.length < 3) errors.name = 'Name must be at least 3 characters.';
  else if (trimmed.length > 24) errors.name = 'Name must be at most 24 characters.';
  else if (!NAME_PATTERN.test(trimmed)) errors.name = 'Use letters, numbers, spaces and - \' . # only.';
  if (!COLOR_PATTERN.test(color || '')) errors.color = 'Pick a valid paint color.';
  return errors;
};

const carSnapshot = (car) => ({
  id: car.id,
  make: car.make,
  model: car.model,
  trim: car.trim,
  year: car.year,
  body: car.body,
  drivetrain: car.drivetrain,
  engine: car.engine,
  hp: car.hp,
  weight: car.weight,
  acceleration: car.acceleration,
  topSpeed: car.topSpeed,
  handling: car.handling,
  carClass: car.carClass,
  price: car.price,
  color: car.color,
  wiki: car.wiki || null
});

const toBuild = (snapshot) => {
  const data = snapshot.data();
  return {
    id: snapshot.id,
    ...data,
    createdAt: data.createdAt?.toMillis?.() ?? Date.now(),
    updatedAt: data.updatedAt?.toMillis?.() ?? Date.now()
  };
};

export const sellValue = (build) => Math.round(((build.source === 'pink-slip' ? build.car.price : build.car.price + (build.invested || 0))) * SELL_RATE);

export const newBuildDoc = ({ car, name, color, parts = emptyParts(), source = 'purchase', invested = 0 }) => ({
  carId: car.id,
  car: carSnapshot(car),
  name: name.trim(),
  color,
  parts,
  invested,
  source,
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp()
});

export const garageService = {
  subscribe(uid, onData, onError) {
    const q = query(garageCollection(uid), orderBy('createdAt', 'desc'));
    return onSnapshot(q, (snapshot) => onData(snapshot.docs.map(toBuild)), onError);
  },
  async buy(uid, car, input) {
    const errors = validateBuildInput(input);
    if (Object.keys(errors).length) throw Object.assign(new Error('Fix the highlighted fields.'), { fields: errors });
    const ref = doc(garageCollection(uid));
    await runTransaction(db, async (transaction) => {
      const playerSnap = await transaction.get(userRef(uid));
      const player = playerSnap.data();
      if (!player) throw new Error('Player profile not found.');
      if (player.cash < car.price) throw new Error(`Not enough cash. You need $${(car.price - player.cash).toLocaleString('en-US')} more.`);
      transaction.update(userRef(uid), { cash: player.cash - car.price });
      transaction.set(ref, newBuildDoc({ car, ...input }));
    });
    return ref.id;
  },
  async update(uid, buildId, changes) {
    const errors = validateBuildInput(changes);
    if (Object.keys(errors).length) throw Object.assign(new Error('Fix the highlighted fields.'), { fields: errors });
    return runTransaction(db, async (transaction) => {
      const [playerSnap, buildSnap] = await Promise.all([transaction.get(userRef(uid)), transaction.get(buildRef(uid, buildId))]);
      if (!buildSnap.exists()) throw new Error('This car is no longer in your garage.');
      const player = playerSnap.data();
      const build = buildSnap.data();
      const parts = { ...build.parts };
      PARTS.forEach(({ key }) => {
        const next = Number(changes.parts?.[key] ?? parts[key]);
        if (!Number.isInteger(next) || next < 0 || next > MAX_LEVEL) throw new Error('Invalid part level.');
        if (next < parts[key]) throw new Error('Installed parts cannot be downgraded.');
        parts[key] = next;
      });
      const cost = tuningCost(build.car.carClass, build.parts, parts);
      if (cost > player.cash) throw new Error(`Not enough cash. Tuning costs $${cost.toLocaleString('en-US')}.`);
      if (cost > 0) transaction.update(userRef(uid), { cash: player.cash - cost });
      transaction.update(buildRef(uid, buildId), {
        name: changes.name.trim(),
        color: changes.color,
        parts,
        invested: (build.invested || 0) + cost,
        updatedAt: serverTimestamp()
      });
      return cost;
    });
  },
  async sell(uid, buildId) {
    return runTransaction(db, async (transaction) => {
      const [playerSnap, buildSnap] = await Promise.all([transaction.get(userRef(uid)), transaction.get(buildRef(uid, buildId))]);
      if (!buildSnap.exists()) throw new Error('This car is no longer in your garage.');
      const value = sellValue(buildSnap.data());
      transaction.update(userRef(uid), { cash: playerSnap.data().cash + value });
      transaction.delete(buildRef(uid, buildId));
      return value;
    });
  }
};
