import { collection, deleteDoc, doc, onSnapshot, serverTimestamp, setDoc, writeBatch } from 'firebase/firestore';
import { db } from '../config/firebase';
import { storageService } from './storageService';

const GUEST_KEY = 'guest-favorites';
const favoritesCollection = (uid) => collection(db, 'users', uid, 'favorites');

export const favoriteFromCar = (car) => ({
  carId: car.id,
  title: `${car.make} ${car.model} ${car.trim}`,
  carClass: car.carClass,
  price: car.price
});

export const favoritesService = {
  readGuest() {
    return storageService.read(GUEST_KEY, []);
  },
  writeGuest(list) {
    storageService.write(GUEST_KEY, list);
    return list;
  },
  clearGuest() {
    storageService.remove(GUEST_KEY);
  },
  subscribe(uid, onData, onError) {
    return onSnapshot(
      favoritesCollection(uid),
      (snapshot) =>
        onData(
          snapshot.docs
            .map((item) => ({ ...item.data(), addedAt: item.data().addedAt?.toMillis?.() ?? Date.now() }))
            .sort((a, b) => b.addedAt - a.addedAt)
        ),
      onError
    );
  },
  add(uid, favorite) {
    return setDoc(doc(favoritesCollection(uid), favorite.carId), { ...favorite, addedAt: serverTimestamp() });
  },
  remove(uid, carId) {
    return deleteDoc(doc(favoritesCollection(uid), carId));
  },
  async mergeGuest(uid) {
    const guest = this.readGuest();
    if (!guest.length) return 0;
    const batch = writeBatch(db);
    guest.forEach((favorite) => batch.set(doc(favoritesCollection(uid), favorite.carId), { ...favorite, addedAt: serverTimestamp() }));
    await batch.commit();
    this.clearGuest();
    return guest.length;
  }
};
