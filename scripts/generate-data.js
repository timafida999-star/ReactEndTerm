import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'api');
mkdirSync(root, { recursive: true });

let seed = 20261203;
const rand = () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};
const pick = (list) => list[Math.floor(rand() * list.length)];
const round = (value, step = 1) => Math.round(value / step) * step;
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const models = [
  ['VAZ', '2107', 'Russia', 'sedan', 'RWD', '1.5L I4', 72, 1030, 3000, 1995, 'Lada Riva'],
  ['Toyota', 'Corolla AE86', 'Japan', 'coupe', 'RWD', '1.6L I4', 128, 940, 9000, 1986, 'Toyota AE86'],
  ['Honda', 'Civic Type R EK9', 'Japan', 'hatchback', 'FWD', '1.6L I4', 182, 1050, 15000, 1998, 'Honda Civic (sixth generation)'],
  ['Mazda', 'MX-5 NA', 'Japan', 'roadster', 'RWD', '1.6L I4', 115, 960, 8000, 1991, 'Mazda MX-5 (NA)'],
  ['Volkswagen', 'Golf GTI Mk4', 'Germany', 'hatchback', 'FWD', '1.8L Turbo I4', 150, 1250, 9000, 2002, 'Volkswagen Golf Mk4'],
  ['Mini', 'Cooper S', 'United Kingdom', 'hatchback', 'FWD', '1.6L Supercharged I4', 163, 1140, 14000, 2004, 'Mini Hatch'],
  ['Renault', 'Clio V6', 'France', 'hatchback', 'RWD', '3.0L V6', 252, 1400, 32000, 2003, 'Renault Clio V6 Renault Sport'],
  ['Peugeot', '206 RC', 'France', 'hatchback', 'FWD', '2.0L I4', 177, 1110, 12000, 2004, 'Peugeot 206'],
  ['Toyota', 'Supra Mk4', 'Japan', 'coupe', 'RWD', '3.0L Twin-Turbo I6', 320, 1490, 45000, 1998, 'Toyota Supra'],
  ['Nissan', 'Skyline GT-R R34', 'Japan', 'coupe', 'AWD', '2.6L Twin-Turbo I6', 280, 1560, 60000, 2002, 'Nissan Skyline GT-R'],
  ['Nissan', '350Z', 'Japan', 'coupe', 'RWD', '3.5L V6', 287, 1430, 22000, 2005, 'Nissan 350Z'],
  ['Nissan', '240SX S14', 'Japan', 'coupe', 'RWD', '2.0L Turbo I4', 200, 1240, 14000, 1997, 'Nissan 240SX'],
  ['Nissan', 'Silvia S15', 'Japan', 'coupe', 'RWD', '2.0L Turbo I4', 247, 1250, 24000, 2002, 'Nissan Silvia'],
  ['Mazda', 'RX-7 FD', 'Japan', 'coupe', 'RWD', '1.3L Twin-Rotor', 276, 1280, 38000, 1999, 'Mazda RX-7'],
  ['Mazda', 'RX-8', 'Japan', 'coupe', 'RWD', '1.3L Rotary', 231, 1310, 16000, 2006, 'Mazda RX-8'],
  ['Mitsubishi', 'Lancer Evolution IX', 'Japan', 'sedan', 'AWD', '2.0L Turbo I4', 286, 1410, 32000, 2006, 'Mitsubishi Lancer Evolution'],
  ['Subaru', 'Impreza WRX STI', 'Japan', 'sedan', 'AWD', '2.5L Turbo F4', 300, 1500, 30000, 2006, 'Subaru Impreza (second generation)'],
  ['Honda', 'S2000', 'Japan', 'roadster', 'RWD', '2.0L I4', 237, 1250, 28000, 2006, 'Honda S2000'],
  ['Honda', 'NSX', 'Japan', 'coupe', 'RWD', '3.2L V6', 290, 1370, 70000, 2003, 'Honda NSX (first generation)'],
  ['Mitsubishi', 'Eclipse GSX', 'Japan', 'coupe', 'AWD', '2.0L Turbo I4', 210, 1450, 12000, 1999, 'Mitsubishi Eclipse'],
  ['Lexus', 'IS300', 'Japan', 'sedan', 'RWD', '3.0L I6', 215, 1500, 13000, 2004, 'Lexus IS (XE10)'],
  ['Lexus', 'LFA', 'Japan', 'coupe', 'RWD', '4.8L V10', 553, 1480, 400000, 2011, 'Lexus LFA'],
  ['Nissan', 'GT-R R35', 'Japan', 'coupe', 'AWD', '3.8L Twin-Turbo V6', 565, 1750, 110000, 2017, 'Nissan GT-R'],
  ['Toyota', 'GR Supra', 'Japan', 'coupe', 'RWD', '3.0L Turbo I6', 382, 1540, 55000, 2020, 'Toyota GR Supra'],
  ['Toyota', 'Chaser JZX100', 'Japan', 'sedan', 'RWD', '2.5L Turbo I6', 280, 1500, 22000, 1999, 'Toyota Chaser'],
  ['Mitsubishi', '3000GT VR-4', 'Japan', 'coupe', 'AWD', '3.0L Twin-Turbo V6', 320, 1740, 20000, 1997, 'Mitsubishi GTO'],
  ['Ford', 'Mustang GT', 'USA', 'muscle', 'RWD', '5.0L V8', 460, 1730, 40000, 2018, 'Ford Mustang (sixth generation)'],
  ['Ford', 'Mustang Shelby GT500', 'USA', 'muscle', 'RWD', '5.2L Supercharged V8', 760, 1900, 80000, 2020, 'Shelby Mustang'],
  ['Chevrolet', 'Camaro SS', 'USA', 'muscle', 'RWD', '6.2L V8', 455, 1700, 42000, 2017, 'Chevrolet Camaro (sixth generation)'],
  ['Chevrolet', 'Corvette C6 Z06', 'USA', 'coupe', 'RWD', '7.0L V8', 505, 1420, 70000, 2008, 'Chevrolet Corvette (C6)'],
  ['Chevrolet', 'Corvette C8', 'USA', 'coupe', 'RWD', '6.2L V8', 495, 1530, 75000, 2021, 'Chevrolet Corvette (C8)'],
  ['Dodge', 'Challenger SRT Hellcat', 'USA', 'muscle', 'RWD', '6.2L Supercharged V8', 717, 2000, 70000, 2019, 'Dodge Challenger'],
  ['Dodge', 'Charger R/T', 'USA', 'muscle', 'RWD', '7.2L V8', 375, 1700, 90000, 1969, 'Dodge Charger (1966)'],
  ['Dodge', 'Viper SRT-10', 'USA', 'roadster', 'RWD', '8.4L V10', 600, 1550, 95000, 2008, 'Dodge Viper'],
  ['Pontiac', 'GTO', 'USA', 'muscle', 'RWD', '6.0L V8', 400, 1700, 25000, 2006, 'Pontiac GTO'],
  ['Ford', 'GT', 'USA', 'coupe', 'RWD', '5.4L Supercharged V8', 550, 1520, 350000, 2006, 'Ford GT'],
  ['Cadillac', 'CTS-V', 'USA', 'sedan', 'RWD', '6.2L Supercharged V8', 556, 1940, 45000, 2012, 'Cadillac CTS-V'],
  ['BMW', 'M3 E46', 'Germany', 'coupe', 'RWD', '3.2L I6', 343, 1570, 35000, 2004, 'BMW 3 Series (E46)'],
  ['BMW', 'M5 E60', 'Germany', 'sedan', 'RWD', '5.0L V10', 507, 1830, 40000, 2008, 'BMW 5 Series (E60)'],
  ['BMW', 'M4 Competition', 'Germany', 'coupe', 'RWD', '3.0L Twin-Turbo I6', 503, 1725, 85000, 2021, 'BMW M4'],
  ['BMW', '325i E30', 'Germany', 'sedan', 'RWD', '2.5L I6', 168, 1200, 12000, 1990, 'BMW 3 Series (E30)'],
  ['Mercedes-Benz', 'C63 AMG', 'Germany', 'sedan', 'RWD', '6.2L V8', 457, 1730, 50000, 2010, 'Mercedes-Benz C-Class (W204)'],
  ['Mercedes-Benz', 'SL65 AMG', 'Germany', 'roadster', 'RWD', '6.0L Twin-Turbo V12', 604, 2100, 120000, 2008, 'Mercedes-Benz SL-Class (R230)'],
  ['Mercedes-AMG', 'GT R', 'Germany', 'coupe', 'RWD', '4.0L Twin-Turbo V8', 577, 1630, 160000, 2019, 'Mercedes-AMG GT'],
  ['Porsche', '911 Carrera S 997', 'Germany', 'coupe', 'RWD', '3.8L Flat-6', 355, 1480, 60000, 2006, 'Porsche 997'],
  ['Porsche', '911 GT3 RS', 'Germany', 'coupe', 'RWD', '4.0L Flat-6', 520, 1430, 220000, 2019, 'Porsche 911 GT3'],
  ['Porsche', '911 Turbo S', 'Germany', 'coupe', 'AWD', '3.8L Twin-Turbo Flat-6', 640, 1640, 210000, 2021, 'Porsche 992'],
  ['Porsche', 'Cayman S', 'Germany', 'coupe', 'RWD', '3.4L Flat-6', 320, 1350, 45000, 2010, 'Porsche 987'],
  ['Porsche', 'Carrera GT', 'Germany', 'roadster', 'RWD', '5.7L V10', 603, 1380, 900000, 2005, 'Porsche Carrera GT'],
  ['Audi', 'RS4 B7', 'Germany', 'sedan', 'AWD', '4.2L V8', 420, 1650, 30000, 2007, 'Audi RS 4'],
  ['Audi', 'TT 3.2 quattro', 'Germany', 'coupe', 'AWD', '3.2L V6', 250, 1490, 14000, 2005, 'Audi TT'],
  ['Audi', 'R8 V10', 'Germany', 'coupe', 'AWD', '5.2L V10', 562, 1595, 140000, 2017, 'Audi R8'],
  ['Volkswagen', 'Golf R', 'Germany', 'hatchback', 'AWD', '2.0L Turbo I4', 315, 1500, 40000, 2021, 'Volkswagen Golf Mk8'],
  ['Lamborghini', 'Gallardo', 'Italy', 'coupe', 'AWD', '5.0L V10', 500, 1520, 120000, 2006, 'Lamborghini Gallardo'],
  ['Lamborghini', 'Murcielago LP640', 'Italy', 'coupe', 'AWD', '6.5L V12', 640, 1665, 280000, 2007, 'Lamborghini Murciélago'],
  ['Lamborghini', 'Huracan Performante', 'Italy', 'coupe', 'AWD', '5.2L V10', 640, 1382, 300000, 2018, 'Lamborghini Huracán'],
  ['Ferrari', 'F430', 'Italy', 'coupe', 'RWD', '4.3L V8', 490, 1450, 150000, 2007, 'Ferrari F430'],
  ['Ferrari', '488 GTB', 'Italy', 'coupe', 'RWD', '3.9L Twin-Turbo V8', 661, 1475, 250000, 2017, 'Ferrari 488'],
  ['Alfa Romeo', 'Giulia Quadrifoglio', 'Italy', 'sedan', 'RWD', '2.9L Twin-Turbo V6', 505, 1580, 75000, 2020, 'Alfa Romeo Giulia (952)'],
  ['Abarth', '595 Competizione', 'Italy', 'hatchback', 'FWD', '1.4L Turbo I4', 160, 1080, 18000, 2015, 'Abarth 595'],
  ['Pagani', 'Zonda F', 'Italy', 'coupe', 'RWD', '7.3L V12', 594, 1230, 1200000, 2006, 'Pagani Zonda'],
  ['Aston Martin', 'DB9', 'United Kingdom', 'coupe', 'RWD', '5.9L V12', 450, 1760, 90000, 2007, 'Aston Martin DB9'],
  ['Aston Martin', 'Vantage', 'United Kingdom', 'coupe', 'RWD', '4.0L Twin-Turbo V8', 503, 1530, 140000, 2019, 'Aston Martin Vantage (2018)'],
  ['Lotus', 'Elise', 'United Kingdom', 'roadster', 'RWD', '1.8L I4', 190, 860, 40000, 2006, 'Lotus Elise'],
  ['Lotus', 'Exige S', 'United Kingdom', 'coupe', 'RWD', '3.5L Supercharged V6', 345, 1180, 65000, 2013, 'Lotus Exige'],
  ['McLaren', '720S', 'United Kingdom', 'coupe', 'RWD', '4.0L Twin-Turbo V8', 710, 1420, 300000, 2019, 'McLaren 720S'],
  ['Jaguar', 'F-Type R', 'United Kingdom', 'coupe', 'AWD', '5.0L Supercharged V8', 575, 1730, 100000, 2020, 'Jaguar F-Type'],
  ['Koenigsegg', 'CCX', 'Sweden', 'coupe', 'RWD', '4.7L Supercharged V8', 806, 1460, 1500000, 2007, 'Koenigsegg CCX'],
  ['Bugatti', 'Veyron 16.4', 'France', 'coupe', 'AWD', '8.0L Quad-Turbo W16', 1001, 1890, 2000000, 2008, 'Bugatti Veyron'],
  ['Hyundai', 'i30 N', 'South Korea', 'hatchback', 'FWD', '2.0L Turbo I4', 275, 1430, 30000, 2020, 'Hyundai i30 N'],
  ['Kia', 'Stinger GT', 'South Korea', 'sedan', 'RWD', '3.3L Twin-Turbo V6', 365, 1830, 45000, 2019, 'Kia Stinger'],
  ['Hyundai', 'Tiburon', 'South Korea', 'coupe', 'FWD', '2.7L V6', 172, 1350, 7000, 2005, 'Hyundai Tiburon']
];

const trims = [
  { name: 'Street', hp: 1, weight: 1, price: 1, year: 0 },
  { name: 'Night Run', hp: 1.08, weight: 0.98, price: 1.14, year: 1 },
  { name: 'Track Edition', hp: 1.12, weight: 0.95, price: 1.22, year: 2 }
];

const colors = ['#e8e8e8', '#1c1c1c', '#c0392b', '#f39c12', '#2e86de', '#27ae60', '#8e44ad', '#f1c40f', '#7f8c8d', '#16a085', '#d35400', '#34495e'];

const bodyHandling = { roadster: 80, coupe: 73, hatchback: 71, sedan: 64, muscle: 55 };
const bodySpeed = { roadster: -6, coupe: 0, hatchback: -12, sedan: -4, muscle: -8 };

const classFor = (hpPerTon) => {
  if (hpPerTon < 130) return 'D';
  if (hpPerTon < 200) return 'C';
  if (hpPerTon < 270) return 'B';
  if (hpPerTon < 370) return 'A';
  return 'S';
};

const describe = (car) => {
  const style = {
    roadster: 'an open-top lightweight that rewards precise lines',
    coupe: 'a low two-door built for pace and balance',
    hatchback: 'a nimble hatch that punches above its weight in tight streets',
    sedan: 'a four-door sleeper that hides its pace well',
    muscle: 'raw straight-line muscle with a loud soundtrack'
  }[car.body];
  return `${car.make} ${car.model} ${car.trim} is ${style}. The ${car.engine} sends ${car.hp} hp through an ${car.drivetrain} layout.`;
};

const cars = [];
models.forEach((model, modelIndex) => {
  const [make, name, country, body, drivetrain, engine, baseHp, baseWeight, basePrice, baseYear, wiki] = model;
  const trimCount = modelIndex % 3 === 0 ? 1 : 2;
  const extraTrim = modelIndex % 5 === 0 ? 3 : trimCount;
  trims.slice(0, Math.max(trimCount, extraTrim)).forEach((trim) => {
    const hp = round(baseHp * trim.hp * (0.97 + rand() * 0.06));
    const weight = round(baseWeight * trim.weight, 5);
    const hpPerTon = (hp / weight) * 1000;
    let handling = bodyHandling[body] + (drivetrain === 'AWD' ? 6 : 0) - (weight - 1350) / 50 - (baseYear < 2000 ? 7 : 0) + (trim.name === 'Track Edition' ? 5 : 0) + rand() * 6;
    handling = round(clamp(handling, 35, 98));
    let acceleration = 1.6 + 1050 / hpPerTon + (drivetrain === 'AWD' ? -0.35 : 0) + (drivetrain === 'FWD' ? 0.3 : 0);
    acceleration = Math.max(2.4, Math.round(acceleration * 10) / 10);
    const topSpeed = round(clamp(120 + hp * 0.42 + bodySpeed[body], 140, 407));
    const car = {
      make,
      model: name,
      trim: trim.name,
      year: baseYear + trim.year,
      country,
      body,
      drivetrain,
      engine,
      hp,
      torque: round(hp * (1.1 + rand() * 0.35)),
      weight,
      acceleration,
      topSpeed,
      handling,
      carClass: classFor(hpPerTon),
      price: round(basePrice * trim.price, 100),
      color: pick(colors),
      wiki
    };
    cars.push(car);
  });
});

cars.forEach((car, index) => {
  car.id = `car-${String(index + 1).padStart(3, '0')}`;
  car.description = describe(car);
});

const ordered = cars.map(({ id, ...rest }) => ({ id, ...rest }));

const findCar = (make, model) => ordered.find((car) => car.make === make && car.model === model && car.trim === 'Street');

const rivals = [
  { rank: 10, district: 'Industrial Zone', alias: 'Static', crew: 'Sleeping District', car: ['Toyota', 'Corolla AE86'], parts: { engine: 1, turbo: 0, nitrous: 1, tires: 0, chassis: 0 }, skill: 1.08, track: { name: 'Industrial Zone Drag Strip', type: 'drag', lengthKm: 0.4 }, bounty: 2500, rep: 40, bio: 'Started racing on borrowed parts behind the bus depot. Never backs down, rarely wins.' },
  { rank: 9, district: 'Abay', alias: 'Mirage', crew: 'Glass Lane', car: ['Volkswagen', 'Golf GTI Mk4'], parts: { engine: 1, turbo: 1, nitrous: 0, tires: 1, chassis: 0 }, skill: 1.0, track: { name: 'Abay Avenue Circuit', type: 'circuit', lengthKm: 4.2 }, bounty: 4000, rep: 60, bio: 'Disappears into traffic the moment the lights turn green.' },
  { rank: 8, district: 'Medeu', alias: 'Kite', crew: 'Foothill Runners', car: ['Mazda', 'MX-5 NA'], parts: { engine: 1, turbo: 1, nitrous: 0, tires: 2, chassis: 2 }, skill: 0.89, track: { name: 'Medeu Canyon Run', type: 'canyon', lengthKm: 6.1 }, bounty: 6000, rep: 80, bio: 'Weighs every gram. Knows each hairpin of the mountain road by heart.' },
  { rank: 7, district: 'Al-Farabi', alias: 'Volt', crew: 'Redline Youth', car: ['Honda', 'Civic Type R EK9'], parts: { engine: 2, turbo: 1, nitrous: 1, tires: 2, chassis: 1 }, skill: 1.2, track: { name: 'Al-Farabi Night Sprint', type: 'sprint', lengthKm: 5.4 }, bounty: 9000, rep: 110, bio: 'Lives above nine thousand rpm and talks just as fast.' },
  { rank: 6, district: 'Kok-Tobe', alias: 'Ghostline', crew: 'Drift Union', car: ['Nissan', 'Silvia S15'], parts: { engine: 2, turbo: 2, nitrous: 1, tires: 2, chassis: 2 }, skill: 1.01, track: { name: 'Kok-Tobe Serpentine', type: 'canyon', lengthKm: 5.8 }, bounty: 14000, rep: 150, bio: 'Leaves only tire smoke behind. Nobody has seen the face under the hood.' },
  { rank: 5, district: 'Dostyk', alias: 'Graf', crew: 'Old Money', car: ['Mitsubishi', 'Lancer Evolution IX'], parts: { engine: 2, turbo: 2, nitrous: 2, tires: 2, chassis: 2 }, skill: 1.2, track: { name: 'Dostyk Avenue Sprint', type: 'sprint', lengthKm: 6.6 }, bounty: 22000, rep: 200, bio: 'Inherited a fortune and spends it on parts. Cold, calculated, precise.' },
  { rank: 4, district: 'Airport', alias: 'Nitro', crew: 'Blue Flame', car: ['Toyota', 'Supra Mk4'], parts: { engine: 3, turbo: 3, nitrous: 3, tires: 2, chassis: 1 }, skill: 1.14, track: { name: 'Airport Road Drag', type: 'drag', lengthKm: 0.8 }, bounty: 35000, rep: 260, bio: 'Every bottle in the trunk is full. Every launch is a gamble.' },
  { rank: 3, district: 'Kapchagay Road', alias: 'Saint', crew: 'Halo', car: ['Chevrolet', 'Corvette C6 Z06'], parts: { engine: 3, turbo: 2, nitrous: 2, tires: 3, chassis: 2 }, skill: 1.03, track: { name: 'Kapchagay Highway Run', type: 'highway', lengthKm: 14.5 }, bounty: 55000, rep: 340, bio: 'Calm voice, clean car, no mercy past two hundred kilometers per hour.' },
  { rank: 2, district: 'Esentai', alias: 'Kaiser', crew: 'Iron Circle', car: ['Porsche', '911 GT3 RS'], parts: { engine: 3, turbo: 3, nitrous: 2, tires: 3, chassis: 3 }, skill: 1.17, track: { name: 'Esentai Ring', type: 'circuit', lengthKm: 7.3 }, bounty: 85000, rep: 450, bio: 'Runs the strongest crew in the city. Treats every race like a business deal.' },
  { rank: 1, district: 'Ring Road', alias: 'Crown', crew: 'Redline Syndicate', car: ['Lamborghini', 'Murcielago LP640'], parts: { engine: 3, turbo: 3, nitrous: 3, tires: 3, chassis: 3 }, skill: 1.11, track: { name: 'Ring Road Final', type: 'highway', lengthKm: 18 }, bounty: 150000, rep: 700, bio: 'Head of the syndicate. Beat the Crown and the whole city knows your name.' }
].map((rival) => {
  const car = findCar(...rival.car);
  const { car: _unused, rep, ...rest } = rival;
  return { id: `rival-${String(rival.rank).padStart(2, '0')}`, ...rest, repReward: rep, carId: car.id };
});

writeFileSync(join(root, 'cars.json'), JSON.stringify(ordered, null, 1));
writeFileSync(join(root, 'rivals.json'), JSON.stringify(rivals, null, 1));
console.log(`cars: ${ordered.length}, rivals: ${rivals.length}`);
