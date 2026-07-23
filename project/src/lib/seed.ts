import type {
  User,
  Customer,
  Product,
  StockMovement,
  SalesChallan,
  Invoice,
  FollowUp,
  Activity,
  Settings,
} from './types';

export const seedUsers: User[] = [];

const categories = ['Electronics', 'Groceries', 'Beverages', 'Stationery', 'Hardware', 'Packaging'];
const productNames: Record<string, string[]> = {
  Electronics: ['LED Monitor 24"', 'Wireless Mouse', 'USB-C Hub', 'Bluetooth Speaker', 'Mechanical Keyboard'],
  Groceries: ['Basmati Rice 5kg', 'Sunflower Oil 1L', 'Wheat Flour 10kg', 'Sugar 1kg', 'Salt Pack'],
  Beverages: ['Orange Juice 1L', 'Sparkling Water 500ml', 'Energy Drink 250ml', 'Green Tea Box', 'Coffee Beans 500g'],
  Stationery: ['A4 Notebook', 'Ball Pen Blue', 'Stapler Medium', 'Highlighter Set', 'File Folder'],
  Hardware: ['Screwdriver Set', 'Adjustable Wrench', 'Power Drill', 'Hammer Claw', 'Measuring Tape'],
  Packaging: ['Bubble Wrap Roll', 'Cardboard Box L', 'Tape Dispenser', 'Courier Envelope', 'Stretch Film'],
};
const warehouses = ['Main Warehouse', 'North Depot', 'South Depot'];

export const seedProducts: Product[] = (() => {
  const products: Product[] = [];
  let idx = 1;
  for (const cat of categories) {
    for (const name of productNames[cat]) {
      const stock = Math.floor(Math.random() * 200);
      products.push({
        id: `p${idx}`,
        name,
        sku: `SKU-${String(idx).padStart(4, '0')}`,
        category: cat,
        price: Math.round((Math.random() * 4000 + 100) * 100) / 100,
        stock,
        minStock: 20 + Math.floor(Math.random() * 30),
        warehouse: warehouses[idx % warehouses.length],
        barcode: `890${String(1000000 + idx).slice(0, 7)}`,
        description: `${name} - high quality ${cat.toLowerCase()} product for wholesale distribution.`,
        image: '',
        createdAt: new Date(2025, 0, idx + 2).toISOString(),
      });
      idx++;
    }
  }
  return products;
})();

const customerNames = [
  ['Rajesh Traders', 'Rajesh Patel'],
  ['Sharma Distributors', 'Anil Sharma'],
  ['Verma Enterprises', 'Sunita Verma'],
  ['Kapoor Mart', 'Deepak Kapoor'],
  ['Singh & Sons', 'Gurpreet Singh'],
  ['Gupta Stores', 'Manish Gupta'],
  ['Jain Suppliers', 'Rekha Jain'],
  ['Malhotra Wholesale', 'Vikram Malhotra'],
  ['Chopra Bazaar', 'Pooja Chopra'],
  ['Mehta Merchants', 'Karan Mehta'],
  ['Agarwal Goods', 'Sanjay Agarwal'],
  ['Bhatia Traders', 'Ritu Bhatia'],
];
const cities = ['Mumbai', 'Delhi', 'Bengaluru', 'Pune', 'Ahmedabad', 'Jaipur', 'Surat', 'Lucknow'];
const types: Customer['type'][] = ['retail', 'wholesale', 'distributor'];
const statuses: Customer['status'][] = ['lead', 'active', 'inactive'];

export const seedCustomers: Customer[] = customerNames.map((c, i) => ({
  id: `c${i + 1}`,
  name: c[1],
  businessName: c[0],
  phone: `+91 9${String(800000000 + i * 1234567).slice(0, 9)}`,
  email: `contact@${c[0].toLowerCase().replace(/[^a-z]/g, '')}.com`,
  gstNumber: `27ABCDE${String(1000 + i)}F1Z5`,
  type: types[i % types.length],
  address: `${i + 12}, Commercial Street`,
  city: cities[i % cities.length],
  status: statuses[i % statuses.length],
  followUpDate: i % 3 === 0 ? new Date(2025, 6, 20 + (i % 8)).toISOString().slice(0, 10) : null,
  notes: i % 2 === 0 ? 'Priority customer with bulk order potential.' : 'Regular monthly orders.',
  createdAt: new Date(2025, 0, i + 3).toISOString(),
  createdBy: 'u2',
}));

export const seedStockMovements: StockMovement[] = (() => {
  const moves: StockMovement[] = [];
  const reasons = ['Purchase', 'Initial Stock', 'Sale Order', 'Damaged', 'Return', 'Transfer'];
  for (let i = 0; i < 24; i++) {
    const p = seedProducts[i % seedProducts.length];
    const type = i % 3 === 0 ? 'in' : 'out';
    moves.push({
      id: `m${i + 1}`,
      productId: p.id,
      productName: p.name,
      type,
      quantity: Math.floor(Math.random() * 50) + 5,
      reason: reasons[i % reasons.length],
      createdAt: new Date(2025, 6, 1 + (i % 20)).toISOString(),
      createdBy: 'u3',
    });
  }
  return moves;
})();

export const seedChallans: SalesChallan[] = (() => {
  const challans: SalesChallan[] = [];
  for (let i = 0; i < 8; i++) {
    const c = seedCustomers[i % seedCustomers.length];
    const itemCount = (i % 3) + 1;
    const items = [];
    let subtotal = 0;
    for (let j = 0; j < itemCount; j++) {
      const p = seedProducts[(i * 2 + j) % seedProducts.length];
      const qty = (j + 1) * 2;
      items.push({
        productId: p.id,
        productName: p.name,
        sku: p.sku,
        price: p.price,
        quantity: qty,
        snapshotPrice: p.price,
      });
      subtotal += p.price * qty;
    }
    const taxRate = 18;
    const taxAmount = Math.round(subtotal * (taxRate / 100) * 100) / 100;
    const discount = i % 2 === 0 ? Math.round(subtotal * 0.05 * 100) / 100 : 0;
    const grandTotal = Math.round((subtotal + taxAmount - discount) * 100) / 100;
    const status = i < 4 ? 'confirmed' : i < 6 ? 'draft' : 'cancelled';
    challans.push({
      id: `ch${i + 1}`,
      number: `CH-2025-${String(i + 1).padStart(4, '0')}`,
      customerId: c.id,
      customerName: c.businessName,
      items,
      subtotal,
      taxRate,
      taxAmount,
      discount,
      grandTotal,
      status,
      notes: '',
      createdAt: new Date(2025, 6, 2 + i).toISOString(),
      createdBy: 'u2',
      confirmedAt: status === 'confirmed' ? new Date(2025, 6, 3 + i).toISOString() : null,
    });
  }
  return challans;
})();

export const seedInvoices: Invoice[] = seedChallans
  .filter((c) => c.status === 'confirmed')
  .map((c, i) => ({
    id: `inv${i + 1}`,
    number: `INV-2025-${String(i + 1).padStart(4, '0')}`,
    challanId: c.id,
    challanNumber: c.number,
    customerId: c.customerId,
    customerName: c.customerName,
    items: c.items,
    subtotal: c.subtotal,
    taxAmount: c.taxAmount,
    discount: c.discount,
    grandTotal: c.grandTotal,
    paid: i % 2 === 0,
    createdAt: c.confirmedAt || c.createdAt,
  }));

export const seedFollowUps: FollowUp[] = seedCustomers
  .filter((c) => c.followUpDate)
  .map((c, i) => ({
    id: `fu${i + 1}`,
    customerId: c.id,
    customerName: c.businessName,
    date: c.followUpDate!,
    note: 'Discuss new product line and bulk pricing.',
    outcome: i % 2 === 0 ? 'Positive - order expected' : 'Pending decision',
    createdAt: new Date(2025, 6, 10 + i).toISOString(),
    createdBy: 'u2',
  }));

export const seedActivities: Activity[] = [
  { id: 'a1', type: 'challan', message: 'Challan CH-2025-0004 confirmed for Sharma Distributors', createdAt: new Date(2025, 6, 22, 9, 30).toISOString(), user: 'Priya Sharma' },
  { id: 'a2', type: 'customer', message: 'New customer added: Chopra Bazaar', createdAt: new Date(2025, 6, 22, 8, 15).toISOString(), user: 'Priya Sharma' },
  { id: 'a3', type: 'stock', message: 'Stock IN: 40 units of LED Monitor 24"', createdAt: new Date(2025, 6, 21, 16, 0).toISOString(), user: 'Rohan Verma' },
  { id: 'a4', type: 'invoice', message: 'Invoice INV-2025-0002 marked as paid', createdAt: new Date(2025, 6, 21, 14, 20).toISOString(), user: 'Neha Kapoor' },
  { id: 'a5', type: 'product', message: 'Low stock alert: USB-C Hub below minimum', createdAt: new Date(2025, 6, 21, 11, 0).toISOString(), user: 'System' },
  { id: 'a6', type: 'challan', message: 'Challan CH-2025-0006 saved as draft', createdAt: new Date(2025, 6, 20, 17, 45).toISOString(), user: 'Priya Sharma' },
];

export const seedSettings: Settings = {
  companyName: 'Nexus Distribution Co.',
  companyEmail: 'info@nexusdist.com',
  companyPhone: '+91 22 4567 8900',
  companyAddress: '12 Logistik Park, MIDC, Mumbai 400072',
  gstNumber: '27AAACN1234F1Z5',
  currency: '₹',
  taxRate: 18,
  logo: '',
};
