import { collection, doc, limit, onSnapshot, orderBy, query, runTransaction, serverTimestamp, arrayUnion } from 'firebase/firestore';
import { db } from '../config/firebase';
import { userRef } from './playerService';
import { newBuildDoc } from './garageService';
import { simulateRace, isRivalUnlocked, ENTRY_FEE_RATE } from '../logic/raceEngine';

const racesCollection = (uid) => collection(db, 'users', uid, 'races');

const toRace = (snapshot) => {
  const data = snapshot.data();
  return { id: snapshot.id, ...data, createdAt: data.createdAt?.toMillis?.() ?? Date.now() };
};

export const raceService = {
  subscribe(uid, onData, onError, max = 100) {
    const q = query(racesCollection(uid), orderBy('createdAt', 'desc'), limit(max));
    return onSnapshot(q, (snapshot) => onData(snapshot.docs.map(toRace)), onError);
  },
  async race(uid, buildId, rival) {
    const raceRef = doc(racesCollection(uid));
    const prizeRef = doc(collection(db, 'users', uid, 'garage'));
    return runTransaction(db, async (transaction) => {
      const buildDocRef = doc(db, 'users', uid, 'garage', buildId);
      const [playerSnap, buildSnap] = await Promise.all([transaction.get(userRef(uid)), transaction.get(buildDocRef)]);
      if (!buildSnap.exists()) throw new Error('Pick a car from your garage first.');
      const player = playerSnap.data();
      const build = { id: buildSnap.id, ...buildSnap.data() };
      if (!isRivalUnlocked(rival, player.defeated)) throw new Error(`Beat rival #${rival.rank + 1} first.`);
      const entryFee = Math.round(rival.bounty * ENTRY_FEE_RATE);
      if (player.cash < entryFee) throw new Error(`Entry fee is $${entryFee.toLocaleString('en-US')}. Not enough cash.`);

      const outcome = simulateRace({ build, rival, player });
      const won = outcome.result === 'win';
      const updates = {
        cash: Math.max(0, player.cash + outcome.cashDelta),
        rep: player.rep + outcome.repGain,
        heat: outcome.heatAfter,
        wins: player.wins + (won ? 1 : 0),
        losses: player.losses + (won ? 0 : 1),
        busts: player.busts + (outcome.pursuit === 'busted' ? 1 : 0),
        escapes: player.escapes + (outcome.pursuit === 'escaped' ? 1 : 0),
        earnings: player.earnings + outcome.reward
      };
      if (outcome.pinkSlip) updates.defeated = arrayUnion(rival.id);

      transaction.update(userRef(uid), updates);
      transaction.set(raceRef, {
        rivalId: rival.id,
        rivalAlias: rival.alias,
        rivalRank: rival.rank,
        buildId: build.id,
        buildName: build.name,
        carTitle: `${build.car.make} ${build.car.model}`,
        trackName: rival.track.name,
        trackType: rival.track.type,
        result: outcome.result,
        playerTime: outcome.playerTime,
        rivalTime: outcome.rivalTime,
        playerRating: outcome.playerRating,
        rivalRating: outcome.rivalRating,
        reward: outcome.reward,
        entryFee: outcome.entryFee,
        repGain: outcome.repGain,
        heatAfter: outcome.heatAfter,
        pursuit: outcome.pursuit,
        fine: outcome.fine,
        pinkSlip: outcome.pinkSlip,
        createdAt: serverTimestamp()
      });
      if (outcome.pinkSlip) {
        transaction.set(
          prizeRef,
          newBuildDoc({
            car: rival.car,
            name: `${rival.alias}'s ${rival.car.model}`.slice(0, 24),
            color: rival.car.color,
            parts: { ...rival.parts },
            source: 'pink-slip'
          })
        );
      }
      return { ...outcome, raceId: raceRef.id, prizeBuildId: outcome.pinkSlip ? prizeRef.id : null };
    });
  }
};
