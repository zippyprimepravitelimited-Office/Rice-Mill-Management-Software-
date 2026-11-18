import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';

const router = Router();
router.use(authenticate);

export const MODULES_METADATA = [
  {
    id: 'dashboard',
    title: 'Dashboard',
    status: 'ACTIVE',
    category: 'CORE',
    description: 'Executive analytics, live KPIs, inventory balances, and quick operations launcher.',
    icon: 'LayoutDashboard',
    route: '/dashboard',
    phase: 'Phase 2 (Active)'
  },
  {
    id: 'farmers-suppliers',
    title: 'Farmers & Suppliers',
    status: 'PLANNED',
    category: 'PROCUREMENT',
    description: 'Farmer profiles, commission agents, village data, bank accounts, and outstanding ledgers.',
    icon: 'Users',
    route: '/farmers-suppliers',
    phase: 'Phase 3 (Planned)'
  },
  {
    id: 'customers',
    title: 'Customers',
    status: 'PLANNED',
    category: 'SALES',
    description: 'Wholesale buyers, retail networks, custom milling parties, GSTIN profiles, and credit limits.',
    icon: 'Building2',
    route: '/customers',
    phase: 'Phase 3 (Planned)'
  },
  {
    id: 'paddy-purchase',
    title: 'Paddy Purchase',
    status: 'PLANNED',
    category: 'PROCUREMENT',
    description: 'Own paddy procurement, configurable moisture cuts, bag counts, pricing, and purchase slips.',
    icon: 'Wheat',
    route: '/paddy-purchase',
    phase: 'Phase 3 (Planned)'
  },
  {
    id: 'weighbridge',
    title: 'Weighbridge',
    status: 'PLANNED',
    category: 'LOGISTICS',
    description: 'Inward & Outward weighment ticketing, gross/tare net weight computation, and vehicle logs.',
    icon: 'Scale',
    route: '/weighbridge',
    phase: 'Phase 3 (Planned)'
  },
  {
    id: 'quality-control',
    title: 'Quality Control',
    status: 'PLANNED',
    category: 'OPERATIONS',
    description: 'Moisture inspection, foreign matter assessment, broken percentage testing, and grain grading.',
    icon: 'CheckCircle2',
    route: '/quality-control',
    phase: 'Phase 4 (Planned)'
  },
  {
    id: 'inventory',
    title: 'Inventory Management',
    status: 'PLANNED',
    category: 'INVENTORY',
    description: 'Strict segregation of Own vs Customer stock, lot/batch tracking, adjustments, and reorder levels.',
    icon: 'Boxes',
    route: '/inventory',
    phase: 'Phase 4 (Planned)'
  },
  {
    id: 'godowns',
    title: 'Godown Management',
    status: 'PLANNED',
    category: 'INVENTORY',
    description: 'Warehouse locations, silo capacities, stack management, and inter-godown stock transfers.',
    icon: 'Warehouse',
    route: '/godowns',
    phase: 'Phase 4 (Planned)'
  },
  {
    id: 'production',
    title: 'Production & Milling',
    status: 'PLANNED',
    category: 'MANUFACTURING',
    description: 'Milling batches, raw/boiled processing, head rice yield calculation, broken/bran/husk recovery.',
    icon: 'Factory',
    route: '/production',
    phase: 'Phase 4 (Planned)'
  },
  {
    id: 'custom-milling',
    title: 'Custom Milling',
    status: 'PLANNED',
    category: 'OPERATIONS',
    description: 'Separate customer paddy intake, milling job cards, byproduct credits, and delivery challans.',
    icon: 'Repeat',
    route: '/custom-milling',
    phase: 'Phase 5 (Planned)'
  },
  {
    id: 'sales',
    title: 'Sales Management',
    status: 'PLANNED',
    category: 'SALES',
    description: 'Rice sales orders, bag-level billing, automated GST invoices, and customer receipt logs.',
    icon: 'Receipt',
    route: '/sales',
    phase: 'Phase 5 (Planned)'
  },
  {
    id: 'dispatch',
    title: 'Dispatch Management',
    status: 'PLANNED',
    category: 'LOGISTICS',
    description: 'Vehicle gate passes, driver documentation, delivery tracking, and stock-out locks.',
    icon: 'Truck',
    route: '/dispatch',
    phase: 'Phase 5 (Planned)'
  },
  {
    id: 'accounts',
    title: 'Accounts & Payments',
    status: 'PLANNED',
    category: 'FINANCE',
    description: 'Double-entry daybook vouchers, supplier payments, customer collections, and daily mill expenses.',
    icon: 'Wallet',
    route: '/accounts',
    phase: 'Phase 6 (Planned)'
  },
  {
    id: 'reports',
    title: 'Reports',
    status: 'PLANNED',
    category: 'ANALYTICS',
    description: 'Yield analysis, stock registers, party ledgers, tax summaries, and printable statements.',
    icon: 'FileBarChart2',
    route: '/reports',
    phase: 'Phase 6 (Planned)'
  },
  {
    id: 'users',
    title: 'User Management',
    status: 'PLANNED',
    category: 'SETTINGS',
    description: 'Role-based access control (Super Admin, Manager, Operator, Accountant) and security logs.',
    icon: 'UserCog',
    route: '/users',
    phase: 'Phase 6 (Planned)'
  },
  {
    id: 'settings',
    title: 'Settings',
    status: 'PLANNED',
    category: 'SETTINGS',
    description: 'Company profiles, moisture deduction matrix, financial year, and milling charge rates.',
    icon: 'Settings',
    route: '/settings',
    phase: 'Phase 6 (Planned)'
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
