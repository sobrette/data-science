import { seededRandom } from '../services/quiz';

/**
 * SYNTHETIC datasets generated deterministically from a fixed seed.
 * They are invented for teaching and contain no real people or businesses.
 * Small data-quality problems (missing values, a duplicate row, inconsistent casing) are injected on purpose.
 */
export interface Dataset {
  name: string;
  file: string;
  description: string;
  columns: { name: string; type: string; description: string }[];
  csv: string;
}

const CITIES = ['London', 'Manchester', 'Leeds', 'Bristol', 'Glasgow', 'Cardiff'];
const SEGMENTS = ['Consumer', 'Small Business', 'Enterprise'];
const CATEGORIES = ['Groceries', 'Electronics', 'Clothing', 'Home', 'Books', 'Sports'];
const METHODS = ['card', 'paypal', 'bank_transfer'];
const FIRST = ['Ava', 'Ben', 'Chloe', 'Dev', 'Ella', 'Finn', 'Grace', 'Hugo', 'Isla', 'Jai', 'Kara', 'Leo', 'Maya', 'Noah', 'Omar', 'Priya', 'Quinn', 'Rosa', 'Sam', 'Tara'];
const LAST = ['Smith', 'Patel', 'Jones', 'Khan', 'Brown', 'Wilson', 'Taylor', 'Ahmed', 'Evans', 'Lee'];

function makeCustomers() {
  const r = seededRandom(42);
  const rows = ['customer_id,name,city,signup_date,segment'];
  for (let i = 1; i <= 40; i++) {
    const name = `${FIRST[Math.floor(r() * FIRST.length)]} ${LAST[Math.floor(r() * LAST.length)]}`;
    let city = CITIES[Math.floor(r() * CITIES.length)];
    if (i % 13 === 0) city = city.toLowerCase(); // inconsistent casing
    const month = 1 + Math.floor(r() * 12);
    const day = 1 + Math.floor(r() * 28);
    const segment = i % 17 === 0 ? '' : SEGMENTS[Math.floor(r() * SEGMENTS.length)]; // missing segment
    rows.push(`C${String(i).padStart(3, '0')},${name},${city},2023-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')},${segment}`);
  }
  return rows.join('\n') + '\n';
}

function makeTransactions() {
  const r = seededRandom(7);
  const rows = ['transaction_id,customer_id,date,category,amount,payment_method'];
  const base: Record<string, number> = { Groceries: 35, Electronics: 240, Clothing: 60, Home: 90, Books: 18, Sports: 75 };
  let lastRow = '';
  for (let i = 1; i <= 200; i++) {
    const cust = `C${String(1 + Math.floor(r() * 40)).padStart(3, '0')}`;
    const month = 1 + Math.floor(r() * 12);
    const day = 1 + Math.floor(r() * 28);
    const cat = CATEGORIES[Math.floor(r() * CATEGORIES.length)];
    // log-normal-ish amount around the category base
    const u1 = Math.max(r(), 1e-9);
    const u2 = r();
    const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
    const amount = (base[cat] * Math.exp(0.45 * z)).toFixed(2);
    const method = METHODS[Math.floor(r() * METHODS.length)];
    const amt = i % 37 === 0 ? '' : amount; // missing amount
    const row = `T${String(i).padStart(4, '0')},${cust},2024-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')},${cat},${amt},${method}`;
    rows.push(row);
    if (i === 120) rows.push(lastRow); // injected duplicate record
    lastRow = row;
  }
  return rows.join('\n') + '\n';
}

function makeAbTest() {
  const r = seededRandom(2024);
  const rows = ['user_id,group,converted,revenue'];
  for (let i = 1; i <= 600; i++) {
    const group = i % 2 === 0 ? 'control' : 'treatment';
    const p = group === 'control' ? 0.1 : 0.13;
    const converted = r() < p ? 1 : 0;
    const revenue = converted ? (20 + r() * 60).toFixed(2) : '0.00';
    rows.push(`U${i},${group},${converted},${revenue}`);
  }
  return rows.join('\n') + '\n';
}

function makeHouses() {
  const r = seededRandom(99);
  const rows = ['house_id,area_sqm,bedrooms,age_years,distance_km,price_k'];
  for (let i = 1; i <= 120; i++) {
    const area = Math.round(45 + r() * 160);
    const bedrooms = Math.max(1, Math.min(6, Math.round(area / 35 + (r() - 0.5) * 1.5)));
    const age = Math.round(r() * 80);
    const dist = Math.round((1 + r() * 25) * 10) / 10;
    const noise = (r() + r() + r() - 1.5) * 40;
    const price = Math.round(60 + 2.4 * area + 12 * bedrooms - 0.9 * age - 4.5 * dist + noise);
    rows.push(`H${i},${area},${bedrooms},${age},${dist},${price}`);
  }
  return rows.join('\n') + '\n';
}

export const DATASETS: Dataset[] = [
  {
    name: 'Customer transactions (synthetic)',
    file: 'transactions.csv',
    description: '201 retail transactions for 2024. Contains 5 missing amounts and one duplicated row on purpose for cleaning practice.',
    columns: [
      { name: 'transaction_id', type: 'str', description: 'Unique id like T0001' },
      { name: 'customer_id', type: 'str', description: 'Foreign key to customers.csv' },
      { name: 'date', type: 'date (YYYY-MM-DD)', description: 'Transaction date' },
      { name: 'category', type: 'str', description: 'Product category' },
      { name: 'amount', type: 'float', description: 'Amount in GBP; blank = missing' },
      { name: 'payment_method', type: 'str', description: 'card / paypal / bank_transfer' },
    ],
    csv: makeTransactions(),
  },
  {
    name: 'Customers (synthetic)',
    file: 'customers.csv',
    description: '40 invented customers. Some city names are lower-case and a few segments are blank.',
    columns: [
      { name: 'customer_id', type: 'str', description: 'C001 … C040' },
      { name: 'name', type: 'str', description: 'Randomly combined first and last name' },
      { name: 'city', type: 'str', description: 'UK city (inconsistent casing injected)' },
      { name: 'signup_date', type: 'date', description: 'Date the customer signed up' },
      { name: 'segment', type: 'str', description: 'Consumer / Small Business / Enterprise; blank = missing' },
    ],
    csv: makeCustomers(),
  },
  {
    name: 'A/B test results (synthetic)',
    file: 'ab_test.csv',
    description: '600 users split evenly into control (true conversion 10%) and treatment (true conversion 13%).',
    columns: [
      { name: 'user_id', type: 'str', description: 'U1 … U600' },
      { name: 'group', type: 'str', description: 'control / treatment' },
      { name: 'converted', type: 'int', description: '1 if the user purchased' },
      { name: 'revenue', type: 'float', description: 'Revenue from the user' },
    ],
    csv: makeAbTest(),
  },
  {
    name: 'House prices (synthetic)',
    file: 'houses.csv',
    description: '120 houses generated from a known linear formula plus noise — useful for checking that regression recovers the truth.',
    columns: [
      { name: 'house_id', type: 'str', description: 'H1 … H120' },
      { name: 'area_sqm', type: 'int', description: 'Floor area in square metres' },
      { name: 'bedrooms', type: 'int', description: 'Number of bedrooms' },
      { name: 'age_years', type: 'int', description: 'Age of the building' },
      { name: 'distance_km', type: 'float', description: 'Distance to city centre' },
      { name: 'price_k', type: 'int', description: 'Price in thousands' },
    ],
    csv: makeHouses(),
  },
];

export const datasetFiles = () => DATASETS.map((d) => ({ name: d.file, content: d.csv }));

export function parseCsvPreview(csv: string, limit = 8) {
  const lines = csv.trim().split('\n');
  const header = lines[0].split(',');
  return { header, rows: lines.slice(1, limit + 1).map((l) => l.split(',')), total: lines.length - 1 };
}
