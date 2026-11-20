import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';

const router = Router();
router.use(authenticate);

export const MODULES_METADATA = [
  {
    id: 'farmers-suppliers',
    title: 'Farmers & Suppliers',
    status: 'ACTIVE',
    category: 'PROCUREMENT',
    description: 'Farmer profiles, commission agents, village data, bank accounts, and outstanding ledgers.',
    icon: 'Users',
    route: '/farmers-suppliers',
    phase: 'Active'
  },
  {
    id: 'customers',
    title: 'Customers & Milling Parties',
    status: 'ACTIVE',
    category: 'SALES',
    description: 'Wholesale buyers, retail networks, custom milling parties, GSTIN profiles, and credit limits.',
    icon: 'Briefcase',
    route: '/customers',
    phase: 'Active'
  },
  {
    id: 'weighbridge',
    title: 'Digital Weighbridge',
    status: 'ACTIVE',
    category: 'LOGISTICS',
    description: 'Inward & Outward weighment ticketing, gross/tare net weight computation, and vehicle logs.',
    icon: 'Scale',
    route: '/weighbridge',
    phase: 'Active'
  },
  {
    id: 'paddy-purchase',
    title: 'Paddy Procurement',
    status: 'ACTIVE',
    category: 'PROCUREMENT',
    description: 'Own paddy procurement, configurable moisture cuts, bag counts, pricing, and purchase slips.',
    icon: 'ShoppingBag',
    route: '/paddy-purchase',
    phase: 'Active'
  },
  {
    id: 'quality-lab',
    title: 'Quality Lab & Grading',
    status: 'ACTIVE',
    category: 'OPERATIONS',
    description: 'Moisture inspection, foreign matter assessment, broken percentage testing, and grain grading.',
    icon: 'FlaskConical',
    route: '/quality-lab',
    phase: 'Active'
  },
  {
    id: 'parboiling',
    title: 'Hydrothermal Parboiling & Drying',
    status: 'ACTIVE',
    category: 'MANUFACTURING',
    description: 'Soaking vats, steam boilers, LSU column dryers, and moisture conditioning.',
    icon: 'Flame',
    route: '/parboiling',
    phase: 'Active'
  },
  {
    id: 'milling-process',
    title: 'Milling & Emery Whitening',
    status: 'ACTIVE',
    category: 'MANUFACTURING',
    description: 'Rubber roll de-husking, paddy separation, emery cone whitening & silky water mist polish.',
    icon: 'Layers',
    route: '/milling-process',
    phase: 'Active'
  },
  {
    id: 'color-sorting',
    title: 'AI Optical Color Sorting',
    status: 'ACTIVE',
    category: 'MANUFACTURING',
    description: 'Bichromatic CCD cameras, black peck defect ejection, chalky separation & purity validation.',
    icon: 'Scan',
    route: '/color-sorting',
    phase: 'Active'
  },
  {
    id: 'inventory',
    title: 'Finished Goods & Godowns',
    status: 'ACTIVE',
    category: 'INVENTORY',
    description: 'Bag packing (25kg/50kg), stack numbers, multi-godown storage, QR traceability & stock.',
    icon: 'Boxes',
    route: '/inventory',
    phase: 'Active'
  },
  {
    id: 'by-products',
    title: 'By-Product Recovery',
    status: 'ACTIVE',
    category: 'INVENTORY',
    description: 'De-oiled rice bran (with oil %), boiler husk fuel & broken rice (Zero broken, 1/2 broken).',
    icon: 'RefreshCw',
    route: '/by-products',
    phase: 'Active'
  },
  {
    id: 'custom-milling',
    title: 'Custom Milling (Job Work)',
    status: 'ACTIVE',
    category: 'OPERATIONS',
    description: 'Govt Civil Supplies & Private party paddy intake, outturn ratio (67% Raw / 68% Boiled), delivery challan.',
    icon: 'Shuffle',
    route: '/custom-milling',
    phase: 'Active'
  },
  {
    id: 'sales-dispatch',
    title: 'Sales & Dispatch Challan',
    status: 'ACTIVE',
    category: 'SALES',
    description: 'Commercial GST tax invoices, vehicle gate pass, GST E-Way bill & multi-state dispatch clearance.',
    icon: 'Truck',
    route: '/sales-dispatch',
    phase: 'Active'
  },
  {
    id: 'bardana',
    title: 'Bardana (Gunny Bags)',
    status: 'ACTIVE',
    category: 'INVENTORY',
    description: 'New HDPE bags, Jute bags, supplier inward, packing issue, customer returns & stock tally.',
    icon: 'PackageCheck',
    route: '/bardana',
    phase: 'Active'
  },
  {
    id: 'finance-ledger',
    title: 'Financial Ledger & Accounts',
    status: 'ACTIVE',
    category: 'FINANCE',
    description: 'Farmer payments, customer receipts, mill expenses (HT power, hamali, diesel), cash book & day book.',
    icon: 'BookOpen',
    route: '/finance-ledger',
    phase: 'Active'
  },
  {
    id: 'maintenance',
    title: 'Mill Machinery Maintenance',
    status: 'ACTIVE',
    category: 'OPERATIONS',
    description: 'Rubber roll operating hours, emery cone sieve screens, boiler maintenance & motor greasing logs.',
    icon: 'Wrench',
    route: '/maintenance',
    phase: 'Active'
  },
  {
    id: 'settings',
    title: 'System & Multi-Tenant Settings',
    status: 'ACTIVE',
    category: 'SETTINGS',
    description: 'Pan-India mill license, state tax rates, weighbridge RS232 indicator setup & anti-piracy lock.',
    icon: 'Settings',
    route: '/settings',
    phase: 'Active'
  }
];

router.get('/', (req, res) => {
  return res.json({
    modules: MODULES_METADATA,
    company: req.user.companyName,
    role: req.user.role
  });
});

export default router;
