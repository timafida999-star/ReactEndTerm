import { doc, getDoc, setDoc, onSnapshot, runTransaction, serverTimestamp } from 'firebase/firestore';
import { db } from '../config/firebase';
import { STARTING_CASH, COOL_DOWN_COST } from '../logic/raceEngine';

export const userRef = (uid) => doc(db, 'users', uid);

const toPlain = (snapshot) => {
  if (!snapshot.exists()) return null;
  const data = snapshot.data();
  return { ...data, createdAt: data.createdAt?.toMillis?.() ?? null };
};

export const playerService = {
  async ensureProfile({ uid, email, displayName }) {
    const ref = userRef(uid);
    const snapshot = await getDoc(ref);
    if (snapshot.exists()) return toPlain(snapshot);
    const profile = {
      displayName,
      email,
      cash: STARTING_CASH,
      rep: 0,
      heat: 0,
      defeated: [],
      wins: 0,
      losses: 0,
      busts: 0,
      escapes: 0,
      earnings: 0,
      createdAt: serverTimestamp()
    };
    await setDoc(ref, profile);
    return { ...profile, createdAt: Date.now() };
  },
  subscribe(uid, onData, onError) {
    return onSnapshot(userRef(uid), (snapshot) => onData(toPlain(snapshot)), onError);
  },
  coolDown(uid) {
    return runTransaction(db, async (transaction) => {
      const snapshot = await transaction.get(userRef(uid));
      const player = snapshot.data();
      if (!player || player.heat <= 0) throw new Error('Your heat is already zero.');
      if (player.cash < COOL_DOWN_COST) throw new Error('Not enough cash to lay low.');
      transaction.update(userRef(uid), { heat: player.heat - 1, cash: player.cash - COOL_DOWN_COST });
      return player.heat - 1;
    });
  }
};
