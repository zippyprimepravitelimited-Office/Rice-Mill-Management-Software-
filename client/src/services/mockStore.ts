import { AuthResponse, DashboardMetrics, ModuleItem, User, Company } from '../types';

const STORAGE_KEYS = {
  USERS: 'ricemill_store_users',
  COMPANIES: 'ricemill_store_companies',
  CURRENT_USER_ID: 'ricemill_current_user_id',
  CURRENT_TENANT_ID: 'ricemill_current_tenant_id',
  FARMERS: 'ricemill_store_farmers',
  CUSTOMERS: 'ricemill_store_customers',
  WEIGHBRIDGE: 'ricemill_store_weighbridge',
  PURCHASES: 'ricemill_store_purchases',
  GODOWNS: 'ricemill_store_godowns',
  VARIETIES: 'ricemill_store_varieties',
  QUALITY_LAB: 'ricemill_store_quality_lab',
  PARBOILING: 'ricemill_store_parboiling',
  MILLING: 'ricemill_store_milling',
  COLOR_SORTING: 'ricemill_store_color_sorting',
  FINISHED_GOODS: 'ricemill_store_finished_goods',
  BY_PRODUCTS: 'ricemill_store_by_products',
  CUSTOM_MILLING: 'ricemill_store_custom_milling',
  SALES_DISPATCH: 'ricemill_store_sales_dispatch',
  BARDANA: 'ricemill_store_bardana',
  FINANCE_LEDGER: 'ricemill_store_finance_ledger',
  MAINTENANCE: 'ricemill_store_maintenance',
  SETTINGS: 'ricemill_store_settings'
};

// Default seed company (available for sample fill, but not attached to fresh login)
const DEFAULT_COMPANY: Company = {
  id: 1,
  code: 'STA01',
  name: 'Sri Thirumala Agro Industries',
  businessType: 'OWN_AND_CUSTOM',
  ownerName: 'Managing Director',
  phone: '+91 98480 12345',
  email: 'admin@ricemill.com',
  address: 'Main Industrial Area, Mill Bypass Road',
  state: 'Telangana',
  district: 'Karimnagar',
  gstin: '36AABCU9603R1ZM',
  fssaiNumber: '13622011000845',
  licenseNumber: 'TS-KRN-RML-2022/41'
};

// Default seed users: Zippy administrator starts UNREGISTERED so buyer must register their mill!
const DEFAULT_USERS = [
  {
    id: 1,
    tenantId: null,
    fullName: 'Mill Administrator',
    username: 'Zippyricemillmanagement',
    email: 'admin@zippyricemill.com',
    password: 'M.Zippy@909software',
    role: 'OWNER',
    companyName: '',
    companyCode: '',
    hasRegisteredMill: false
  },
  {
    id: 2,
    tenantId: 2,
    fullName: 'Ramesh Swarna',
    username: 'admin@swarnaagro.com',
    email: 'admin@swarnaagro.com',
    password: 'admin123',
    role: 'OWNER',
    companyName: 'Swarna Agro Mills Ltd',
    companyCode: 'SWARNA01'
  },
  {
    id: 3,
    tenantId: 3,
    fullName: 'Suresh Kaveri',
    username: 'owner@kaveririce.com',
    email: 'owner@kaveririce.com',
    password: 'kaveri123',
    role: 'OWNER',
    companyName: 'Kaveri Rice Industries',
    companyCode: 'KAVERI02'
  }
];

function getStored<T>(key: string, defaultVal: T): T {
  try {
    const val = localStorage.getItem(key);
    return val ? JSON.parse(val) : defaultVal;
  } catch {
    return defaultVal;
  }
}

function setStored<T>(key: string, val: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch (err) {
    console.warn('Storage set failed:', err);
  }
}

export class MockEnterpriseStore {
  constructor() {
    this.init();
  }

  init() {
    const hasRegistered = localStorage.getItem('ricemill_has_registered_mill') === 'true';
    const users = getStored(STORAGE_KEYS.USERS, []);
    
    if (!users || users.length === 0) {
      setStored(STORAGE_KEYS.USERS, DEFAULT_USERS);
    } else {
      // Ensure Zippyricemillmanagement exists
      const zippyIndex = users.findIndex((u: any) => u.username?.toLowerCase() === 'zippyricemillmanagement');
      if (zippyIndex === -1) {
        users.unshift(DEFAULT_USERS[0]);
      } else if (!hasRegistered) {
        // If user has not explicitly registered their mill yet, reset any legacy auto-attached company!
        users[zippyIndex].tenantId = null;
        users[zippyIndex].companyName = '';
        users[zippyIndex].companyCode = '';
        users[zippyIndex].hasRegisteredMill = false;
      }
      setStored(STORAGE_KEYS.USERS, users);
    }

    if (!hasRegistered) {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_TENANT_ID);
    }

    const companies = getStored(STORAGE_KEYS.COMPANIES, []);
    if (!companies || companies.length === 0) {
      setStored(STORAGE_KEYS.COMPANIES, [DEFAULT_COMPANY]);
    }
  }

  login(credentials: { username: string; password: string }): AuthResponse {
    const users = getStored(STORAGE_KEYS.USERS, DEFAULT_USERS);
    const uname = credentials.username.trim().toLowerCase();
    
    const user = users.find((u: any) => 
      (u.username?.toLowerCase() === uname || u.email?.toLowerCase() === uname) && 
      u.password === credentials.password
    );

    if (!user) {
      throw new Error('Invalid username or password.');
    }

    const hasRegistered = localStorage.getItem('ricemill_has_registered_mill') === 'true' || !!user.hasRegisteredMill;
    const companies = getStored(STORAGE_KEYS.COMPANIES, [DEFAULT_COMPANY]);
    
    // Only return a company if the buyer has ACTUALLY registered their mill!
    const company = (hasRegistered && user.tenantId)
      ? (companies.find((c: any) => c.id === user.tenantId) || null)
      : null;

    localStorage.setItem(STORAGE_KEYS.CURRENT_USER_ID, String(user.id));
    if (company) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_TENANT_ID, String(company.id));
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_TENANT_ID);
    }

    const token = 'local-enterprise-jwt-' + btoa(`${user.id}:${company?.id || 0}:${Date.now()}`);

    return {
      message: 'Login successful (Enterprise Cloud)',
      token,
      user: {
        id: user.id,
        tenantId: company ? user.tenantId : null,
        fullName: user.fullName,
        username: user.username,
        email: user.email,
        role: user.role,
        companyName: company ? company.name : '',
        companyCode: company ? company.code : ''
      },
      company: company as any
    };
  }

  getCurrentUser(): { user: User; company: Company | null } {
    const userId = Number(localStorage.getItem(STORAGE_KEYS.CURRENT_USER_ID)) || 1;
    const users = getStored(STORAGE_KEYS.USERS, DEFAULT_USERS);
    const user = users.find((u: any) => u.id === userId) || DEFAULT_USERS[0];

    const hasRegistered = localStorage.getItem('ricemill_has_registered_mill') === 'true' || !!user.hasRegisteredMill;
    const companies = getStored(STORAGE_KEYS.COMPANIES, [DEFAULT_COMPANY]);
    const company = (hasRegistered && user.tenantId)
      ? (companies.find((c: any) => c.id === user.tenantId) || null)
      : null;

    return {
      user: {
        id: user.id,
        tenantId: company ? user.tenantId : null,
        fullName: user.fullName,
        username: user.username,
        email: user.email,
        role: user.role,
        companyName: company ? company.name : '',
        companyCode: company ? company.code : ''
      },
      company: company as any
    };
  }

  onboardCompany(payload: any): AuthResponse {
    const companies = getStored(STORAGE_KEYS.COMPANIES, []);
    const users = getStored(STORAGE_KEYS.USERS, DEFAULT_USERS);

    const newCompanyId = companies.length + 1;
    const newUserId = users.length + 1;

    const generatedCode = (payload.companyCode && payload.companyCode.trim())
      ? payload.companyCode.trim().toUpperCase()
      : payload.companyName.replace(/[^a-zA-Z]/g, '').substring(0, 4).toUpperCase() + String(newCompanyId).padStart(2, '0');

    const newCompany: Company = {
      id: newCompanyId,
      code: generatedCode,
      name: payload.companyName,
      businessType: payload.businessType || 'OWN_AND_CUSTOM',
      ownerName: payload.ownerName,
      phone: payload.phone,
      email: payload.email,
      address: payload.address,
      state: payload.state || 'Telangana',
      district: payload.district || 'General District',
      gstin: payload.gstin || '',
      fssaiNumber: payload.fssaiNumber || payload.fssai_number,
      licenseNumber: payload.licenseNumber || payload.license_number
    };

    const newUser = {
      id: newUserId,
      tenantId: newCompanyId,
      fullName: payload.ownerName || 'Mill Owner',
      username: payload.email,
      email: payload.email,
      password: payload.password,
      role: 'OWNER',
      companyName: newCompany.name,
      companyCode: newCompany.code,
      hasRegisteredMill: true
    };

    companies.push(newCompany);
    users.push(newUser);

    const currentUserId = Number(localStorage.getItem(STORAGE_KEYS.CURRENT_USER_ID));
    let activeUser = users.find((u: any) => u.id === currentUserId);
    if (activeUser) {
      activeUser.tenantId = newCompanyId;
      activeUser.companyName = newCompany.name;
      activeUser.companyCode = newCompany.code;
      activeUser.hasRegisteredMill = true;
    } else {
      activeUser = newUser;
    }

    setStored(STORAGE_KEYS.COMPANIES, companies);
    setStored(STORAGE_KEYS.USERS, users);
    localStorage.setItem('ricemill_has_registered_mill', 'true');
    localStorage.setItem(STORAGE_KEYS.CURRENT_TENANT_ID, String(newCompanyId));
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER_ID, String(activeUser.id));

    const token = 'local-enterprise-jwt-' + btoa(`${activeUser.id}:${newCompany.id}:${Date.now()}`);

    return {
      message: 'Rice Mill registered & bound successfully',
      token,
      user: {
        id: activeUser.id,
        tenantId: activeUser.tenantId,
        fullName: activeUser.fullName,
        username: activeUser.username,
        email: activeUser.email,
        role: activeUser.role,
        companyName: newCompany.name,
        companyCode: newCompany.code
      },
      company: newCompany
    };
  }

  getMetrics(): { metrics: DashboardMetrics; meta: any } {
    return {
      metrics: {
        paddyPurchasedQtl: 2450.0,
        purchaseValue: 5390000,
        supplierOutstanding: 840000,
        ownPaddyStockQtl: 1820.0,
        ownPaddyBags: 3640,
        customerPaddyStockQtl: 630.0,
        customerPaddyBags: 1260,
        finishedRiceStockQtl: 1220.0,
        finishedRiceBags: 2440,
        byProductsStockQtl: 310.0,
        paddyMilledQtl: 840.0,
        riceProducedQtl: 562.8,
        avgMillingYieldPct: 67.2,
        customMillingRiceQtl: 420.0,
        customMillingFees: 50400,
        customMillingPendingDeliveryQtl: 110.0,
        totalSalesValue: 6840000,
        customerOutstanding: 1240000,
        pendingDispatchesCount: 3,
        totalExpenses: 280000
      },
      meta: {
        lastSync: new Date().toISOString(),
        activeStages: 14,
        systemStatus: 'ONLINE_ACTIVE'
      }
    };
  }

  getModules(): { modules: ModuleItem[]; company: string; role: string } {
    const modules: ModuleItem[] = [
      { id: 'farmers-suppliers', title: 'Farmers & Suppliers', category: 'Procurement', icon: 'Users', description: 'Party profiles, bank details & live ledger', status: 'ACTIVE', route: '/farmers-suppliers', phase: 'Active' },
      { id: 'customers', title: 'Customers & Milling Parties', category: 'Sales & Custom', icon: 'Briefcase', description: 'Wholesale, retail & custom milling parties', status: 'ACTIVE', route: '/customers', phase: 'Active' },
      { id: 'weighbridge', title: 'Digital Weighbridge', category: 'Inward & Outward', icon: 'Scale', description: 'Gross & Tare truck weighment, auto net quintals', status: 'ACTIVE', route: '/weighbridge', phase: 'Active' },
      { id: 'paddy-purchase', title: 'Paddy Procurement', category: 'Procurement', icon: 'ShoppingBag', description: 'Moisture cut deduction, bills & inward lot creation', status: 'ACTIVE', route: '/paddy-purchase', phase: 'Active' },
      { id: 'quality-lab', title: 'Quality Lab & Grading', category: 'Milling', icon: 'FlaskConical', description: 'Moisture tester, grain length & yield prediction', status: 'ACTIVE', route: '/quality-lab', phase: 'Active' },
      { id: 'parboiling', title: 'Hydrothermal Parboiling & Drying', category: 'Milling', icon: 'Flame', description: 'Soaking vats, steam boilers & LSU column dryers', status: 'ACTIVE', route: '/parboiling', phase: 'Active' },
      { id: 'milling-process', title: 'Milling & Emery Whitening', category: 'Milling', icon: 'Layers', description: 'De-husking, separation & silky water mist polish', status: 'ACTIVE', route: '/milling-process', phase: 'Active' },
      { id: 'color-sorting', title: 'AI Optical Color Sorting', category: 'Milling', icon: 'Scan', description: 'Bichromatic CCD cameras & defect ejection', status: 'ACTIVE', route: '/color-sorting', phase: 'Active' },
      { id: 'inventory', title: 'Finished Goods & Godowns', category: 'Inventory', icon: 'Boxes', description: 'Godown lot stacking, QR traceability & balance', status: 'ACTIVE', route: '/inventory', phase: 'Active' },
      { id: 'by-products', title: 'By-Product Recovery', category: 'Inventory', icon: 'RefreshCw', description: 'De-oiled rice bran, husk fuel & broken rice', status: 'ACTIVE', route: '/by-products', phase: 'Active' },
      { id: 'custom-milling', title: 'Custom Milling (Job Work)', category: 'Milling', icon: 'Shuffle', description: 'Party paddy inward, milling yield & delivery tracking', status: 'ACTIVE', route: '/custom-milling', phase: 'Active' },
      { id: 'sales-dispatch', title: 'Sales & Dispatch Challan', category: 'Sales', icon: 'Truck', description: 'Sale vouchers, gate pass & GST E-Way bill', status: 'ACTIVE', route: '/sales-dispatch', phase: 'Active' },
      { id: 'bardana', title: 'Bardana (Gunny Bags)', category: 'Inventory', icon: 'PackageCheck', description: 'New & used gunny bag accounting & tally', status: 'ACTIVE', route: '/bardana', phase: 'Active' },
      { id: 'finance-ledger', title: 'Financial Ledger & Accounts', category: 'Finance', icon: 'BookOpen', description: 'Party statements, cash book, bank & trial balance', status: 'ACTIVE', route: '/finance-ledger', phase: 'Active' },
      { id: 'maintenance', title: 'Mill Machinery Maintenance', category: 'Operations', icon: 'Wrench', description: 'Rubber roll life, screen mesh & motor logs', status: 'ACTIVE', route: '/maintenance', phase: 'Active' },
      { id: 'settings', title: 'System & Multi-Tenant Settings', category: 'Admin', icon: 'Settings', description: 'Mill configuration, user roles & audit logs', status: 'ACTIVE', route: '/settings', phase: 'Active' }
    ];

    const current = this.getCurrentUser();
    return {
      modules,
      company: current.company?.name || '',
      role: current.user.role
    };
  }

  getFarmers(params?: any): { farmers: any[]; summary: any } {
    let farmers = getStored(STORAGE_KEYS.FARMERS, [
      { id: 1, name: 'Rajeshwar Reddy', party_type: 'FARMER', phone: '+91 98491 11223', village: 'Peddapalli', state: 'Telangana', current_balance: 142000, bank_account_no: 'SBIN0004211', is_active: 1 },
      { id: 2, name: 'Srinivasa Agro Traders', party_type: 'TRADER', phone: '+91 94402 33445', village: 'Huzurabad', state: 'Telangana', current_balance: 420000, bank_account_no: 'HDFC0001923', is_active: 1 },
      { id: 3, name: 'Kisan Grain Commission Agent', party_type: 'AGENT', phone: '+91 99890 55667', village: 'Jagtial', state: 'Telangana', current_balance: -85000, bank_account_no: 'ICIC0008472', is_active: 1 }
    ]);
    return {
      farmers,
      summary: { total_count: farmers.length, total_balance: 477000, total_advance: 85000 }
    };
  }

  createFarmer(payload: any): { message: string; farmer: any } {
    const farmers = getStored(STORAGE_KEYS.FARMERS, []);
    const newFarmer = {
      id: farmers.length + 1,
      ...payload,
      current_balance: Number(payload.opening_balance) || 0,
      is_active: 1
    };
    farmers.push(newFarmer);
    setStored(STORAGE_KEYS.FARMERS, farmers);
    return { message: 'Farmer / Supplier created successfully', farmer: newFarmer };
  }

  getCustomers(params?: any): { customers: any[]; summary: any } {
    let customers = getStored(STORAGE_KEYS.CUSTOMERS, [
      { id: 1, name: 'Hyderabad Wholesale Rice Corp', customer_type: 'WHOLESALE', phone: '+91 98490 77889', city: 'Hyderabad', state: 'Telangana', gstin: '36AAACH1234F1Z5', current_balance: 680000, is_active: 1 },
      { id: 2, name: 'Sri Balaji Rice Traders', customer_type: 'RETAILER', phone: '+91 94401 22334', city: 'Warangal', state: 'Telangana', gstin: '36AABCB5678G1Z2', current_balance: 240000, is_active: 1 },
      { id: 3, name: 'Telangana Civil Supplies Corp', customer_type: 'CUSTOM_MILLING', phone: '+91 99881 33445', city: 'Karimnagar', state: 'Telangana', gstin: '36AAGCT9012H1Z9', current_balance: 0, is_active: 1 }
    ]);
    return {
      customers,
      summary: { total_count: customers.length, total_receivable: 920000 }
    };
  }

  createCustomer(payload: any): { message: string; customer: any } {
    const customers = getStored(STORAGE_KEYS.CUSTOMERS, []);
    const newCustomer = {
      id: customers.length + 1,
      ...payload,
      current_balance: Number(payload.opening_balance) || 0,
      is_active: 1
    };
    customers.push(newCustomer);
    setStored(STORAGE_KEYS.CUSTOMERS, customers);
    return { message: 'Customer created successfully', customer: newCustomer };
  }

  getWeighbridgeTickets(params?: any): { tickets: any[]; summary: any } {
    let tickets = getStored(STORAGE_KEYS.WEIGHBRIDGE, [
      {
        id: 1,
        ticket_no: 'WB-2026-001',
        direction: 'INWARD',
        material_type: 'PADDY',
        vehicle_no: 'TS 02 UA 4821',
        party_name: 'Rajeshwar Reddy',
        gross_weight_kg: 24850,
        tare_weight_kg: 8600,
        net_weight_kg: 16250,
        net_quintals: 162.5,
        status: 'SECOND_WEIGHT_DONE',
        gross_time: '2026-11-20 09:30:00',
        tare_time: '2026-11-20 10:15:00'
      },
      {
        id: 2,
        ticket_no: 'WB-2026-002',
        direction: 'INWARD',
        material_type: 'PADDY',
        vehicle_no: 'TS 09 UB 9102',
        party_name: 'Srinivasa Agro Traders',
        gross_weight_kg: 28400,
        tare_weight_kg: 0,
        net_weight_kg: 0,
        net_quintals: 0,
        status: 'FIRST_WEIGHT_DONE',
        gross_time: '2026-11-20 11:45:00',
        tare_time: null
      }
    ]);
    return {
      tickets,
      summary: { total_today: tickets.length, inward_count: 2, outward_count: 0 }
    };
  }

  createFirstWeight(payload: any): { message: string; ticket: any } {
    const tickets = getStored(STORAGE_KEYS.WEIGHBRIDGE, []);
    const newTicket = {
      id: tickets.length + 1,
      ticket_no: `WB-2026-${String(tickets.length + 1).padStart(3, '0')}`,
      direction: payload.direction || 'INWARD',
      material_type: payload.material_type || 'PADDY',
      vehicle_no: payload.vehicle_no,
      party_name: payload.party_name,
      gross_weight_kg: Number(payload.gross_weight_kg) || 0,
      tare_weight_kg: 0,
      net_weight_kg: 0,
      net_quintals: 0,
      status: 'FIRST_WEIGHT_DONE',
      gross_time: new Date().toISOString().replace('T', ' ').substring(0, 19),
      tare_time: null
    };
    tickets.unshift(newTicket);
    setStored(STORAGE_KEYS.WEIGHBRIDGE, tickets);
    return { message: 'First weight recorded successfully', ticket: newTicket };
  }

  completeSecondWeight(id: number, payload: { weight_kg: number; remarks?: string }): { message: string; ticket: any } {
    const tickets = getStored(STORAGE_KEYS.WEIGHBRIDGE, []);
    const ticket = tickets.find((t: any) => t.id === id);
    if (!ticket) throw new Error('Ticket not found');

    ticket.tare_weight_kg = Number(payload.weight_kg);
    ticket.net_weight_kg = Math.max(0, ticket.gross_weight_kg - ticket.tare_weight_kg);
    ticket.net_quintals = Number((ticket.net_weight_kg / 100).toFixed(2));
    ticket.status = 'SECOND_WEIGHT_DONE';
    ticket.tare_time = new Date().toISOString().replace('T', ' ').substring(0, 19);

    setStored(STORAGE_KEYS.WEIGHBRIDGE, tickets);
    return { message: 'Second weight completed. Net weight calculated.', ticket };
  }

  getPurchases(params?: any): { purchases: any[]; summary: any } {
    let purchases = getStored(STORAGE_KEYS.PURCHASES, [
      {
        id: 1,
        purchase_no: 'PUR-2026-001',
        supplier_name: 'Rajeshwar Reddy',
        variety_name: 'BPT 5204 (Sona Masoori)',
        bag_count: 216,
        net_weight_qtl: 162.5,
        moisture_pct: 15.5,
        billable_weight_qtl: 160.06,
        rate_per_qtl: 2350,
        gross_amount: 376141,
        net_payable_amount: 370141,
        paid_amount: 200000,
        balance_amount: 170141,
        payment_status: 'PARTIAL',
        purchase_date: '2026-11-20'
      }
    ]);
    return {
      purchases,
      summary: { total_purchases: purchases.length, total_spent: 370141, total_unpaid: 170141 }
    };
  }

  createPurchase(payload: any): { message: string; purchase: any; lotNumber: string } {
    const purchases = getStored(STORAGE_KEYS.PURCHASES, []);
    const netQtl = Number(payload.net_weight_qtl) || 0;
    const moisture = Number(payload.moisture_pct) || 14.0;
    const moistureCut = moisture > 14.0 ? (moisture - 14.0) * (netQtl / 100) : 0;
    const billableQtl = Number((netQtl - moistureCut).toFixed(2));
    const rate = Number(payload.rate_per_qtl) || 0;
    const gross = Number((billableQtl * rate).toFixed(2));
    const freight = Number(payload.freight_amount) || 0;
    const hamali = Number(payload.hamali_amount) || 0;
    const netPayable = gross - freight - hamali;
    const advance = Number(payload.advance_paid) || 0;
    const balance = netPayable - advance;

    const lotNumber = `LOT-STA01-BPT-${String(purchases.length + 1).padStart(3, '0')}`;

    const newPurchase = {
      id: purchases.length + 1,
      purchase_no: `PUR-2026-${String(purchases.length + 1).padStart(3, '0')}`,
      supplier_name: payload.supplier_name || 'Direct Farmer',
      variety_name: payload.variety_name || 'BPT 5204',
      bag_count: Number(payload.bag_count) || 0,
      net_weight_qtl: netQtl,
      moisture_pct: moisture,
      billable_weight_qtl: billableQtl,
      rate_per_qtl: rate,
      gross_amount: gross,
      net_payable_amount: netPayable,
      paid_amount: advance,
      balance_amount: balance,
      payment_status: balance <= 0 ? 'PAID' : (advance > 0 ? 'PARTIAL' : 'UNPAID'),
      purchase_date: new Date().toISOString().substring(0, 10),
      lot_number: lotNumber
    };

    purchases.unshift(newPurchase);
    setStored(STORAGE_KEYS.PURCHASES, purchases);

    return {
      message: 'Paddy purchase voucher created & stock lot registered.',
      purchase: newPurchase,
      lotNumber
    };
  }

  getCharts(): { inventoryBreakdown: any[]; godowns: any[]; recentBatches: any[] } {
    return {
      inventoryBreakdown: [
        { type: 'Raw Paddy', quintals: 1820 },
        { type: 'Customer Paddy', quintals: 630 },
        { type: 'Finished Rice', quintals: 1220 },
        { type: 'By-Products', quintals: 310 }
      ],
      godowns: [
        { name: 'Raw Paddy Godown A1', capacity_quintals: 10000 },
        { name: 'LSU Dryer Silo B', capacity_quintals: 5000 },
        { name: 'Finished Rice Godown C', capacity_quintals: 8000 },
        { name: 'By-Product Bran Shed D', capacity_quintals: 2000 }
      ],
      recentBatches: [
        { batch_no: 'BATCH-2026-081', batch_date: '2026-11-20', head_rice_yield_pct: 68.4, input_paddy_qtl: 420.0, output_head_rice_qtl: 287.28 },
        { batch_no: 'BATCH-2026-080', batch_date: '2026-11-19', head_rice_yield_pct: 67.2, input_paddy_qtl: 380.0, output_head_rice_qtl: 255.36 }
      ]
    };
  }

  getRecentActivity(): { recentPurchases: any[]; recentSales: any[]; recentMilling: any[] } {
    return {
      recentPurchases: [
        { purchase_no: 'PUR-2026-001', supplier_name: 'Rajeshwar Reddy', variety_name: 'BPT 5204 (Sona Masoori)', purchase_date: '2026-11-20', billable_weight_qtl: 160.06, net_payable_amount: 370141 }
      ],
      recentSales: [
        { invoice_no: 'INV-2026-104', customer_name: 'Hyderabad Wholesale Rice Corp', order_date: '2026-11-20', dispatch_status: 'DISPATCHED', grand_total: 485000, paid_amount: 300000 }
      ],
      recentMilling: []
    };
  }

  getFarmer(id: number): { farmer: any; purchases: any[] } {
    const farmers = getStored(STORAGE_KEYS.FARMERS, []);
    const farmer = farmers.find((f: any) => f.id === id) || { id, name: 'Farmer', current_balance: 0 };
    const purchases = getStored(STORAGE_KEYS.PURCHASES, []);
    return { farmer, purchases };
  }

  updateFarmer(id: number, payload: any): { message: string; farmer: any } {
    const farmers = getStored(STORAGE_KEYS.FARMERS, []);
    const idx = farmers.findIndex((f: any) => f.id === id);
    const updated = { ...(farmers[idx] || { id }), ...payload };
    if (idx >= 0) farmers[idx] = updated;
    else farmers.push(updated);
    setStored(STORAGE_KEYS.FARMERS, farmers);
    return { message: 'Farmer updated successfully', farmer: updated };
  }

  getCustomer(id: number): { customer: any; sales: any[]; customJobs: any[] } {
    const customers = getStored(STORAGE_KEYS.CUSTOMERS, []);
    const customer = customers.find((c: any) => c.id === id) || { id, name: 'Customer', current_balance: 0 };
    return { customer, sales: [], customJobs: [] };
  }

  updateCustomer(id: number, payload: any): { message: string; customer: any } {
    const customers = getStored(STORAGE_KEYS.CUSTOMERS, []);
    const idx = customers.findIndex((c: any) => c.id === id);
    const updated = { ...(customers[idx] || { id }), ...payload };
    if (idx >= 0) customers[idx] = updated;
    else customers.push(updated);
    setStored(STORAGE_KEYS.CUSTOMERS, customers);
    return { message: 'Customer updated successfully', customer: updated };
  }

  getWeighbridgeTicket(id: number): { ticket: any } {
    const tickets = getStored(STORAGE_KEYS.WEIGHBRIDGE, []);
    const ticket = tickets.find((t: any) => t.id === id) || { id, ticket_no: `WB-${id}` };
    return { ticket };
  }

  getPurchase(id: number): { purchase: any } {
    const purchases = getStored(STORAGE_KEYS.PURCHASES, []);
    const purchase = purchases.find((p: any) => p.id === id) || { id, purchase_no: `PUR-${id}` };
    return { purchase };
  }

  getVarieties(): { varieties: any[] } {
    return {
      varieties: [
        { id: 1, name: 'BPT 5204 (Sona Masoori)', grain_type: 'FINE', standard_milling_yield_pct: 67.0, state: 'Telangana / AP / Karnataka' },
        { id: 2, name: '1121 Pusa Basmati', grain_type: 'EXTRA_LONG_AROMATIC', standard_milling_yield_pct: 65.0, state: 'Punjab / Haryana / UP' },
        { id: 3, name: '1509 Pusa Basmati', grain_type: 'LONG_GRAIN', standard_milling_yield_pct: 66.0, state: 'Punjab / Haryana / MP' },
        { id: 4, name: 'RNR 15048 (Telangana Sona)', grain_type: 'SUPER_FINE_LOW_GI', standard_milling_yield_pct: 67.5, state: 'Telangana / Karnataka' },
        { id: 5, name: 'PR 126 (High Yield Paddy)', grain_type: 'COARSE_LONG', standard_milling_yield_pct: 68.0, state: 'Punjab / Haryana / Rajasthan' },
        { id: 6, name: 'IR 64 (Raw / Parboiled)', grain_type: 'COARSE', standard_milling_yield_pct: 66.5, state: 'Chhattisgarh / Odisha / AP' },
        { id: 7, name: 'Swarna (MTU 7029)', grain_type: 'MEDIUM_GRAIN', standard_milling_yield_pct: 67.0, state: 'West Bengal / Bihar / Odisha' },
        { id: 8, name: 'Gobindobhog (Sweet Aromatic)', grain_type: 'SHORT_AROMATIC', standard_milling_yield_pct: 64.5, state: 'West Bengal' },
        { id: 9, name: 'Deluxe Ponni', grain_type: 'MEDIUM_FINE', standard_milling_yield_pct: 67.0, state: 'Tamil Nadu / Karnataka' },
        { id: 10, name: 'HMT (White Gold)', grain_type: 'SUPER_FINE', standard_milling_yield_pct: 68.0, state: 'Maharashtra / MP' }
      ]
    };
  }

  createVariety(payload: any): { message: string; variety: any } {
    const newVariety = { id: Date.now(), ...payload };
    return { message: 'Variety added', variety: newVariety };
  }

  getGodowns(): { godowns: any[] } {
    return {
      godowns: [
        { id: 1, name: 'Raw Paddy Godown A1', capacity_qtl: 10000, current_occupancy_qtl: 6200 },
        { id: 2, name: 'LSU Dryer Silo B', capacity_qtl: 5000, current_occupancy_qtl: 3400 },
        { id: 3, name: 'Finished Rice Godown C', capacity_qtl: 8000, current_occupancy_qtl: 4800 },
        { id: 4, name: 'By-Product Bran Shed D', capacity_qtl: 2000, current_occupancy_qtl: 850 }
      ]
    };
  }

  createGodown(payload: any): { message: string; godown: any } {
    const newGodown = { id: Date.now(), ...payload };
    return { message: 'Godown registered', godown: newGodown };
  }

  // 5. Quality Lab & Grading
  getQualityInspections(params?: any): { inspections: any[]; summary: any } {
    const inspections = getStored(STORAGE_KEYS.QUALITY_LAB, [
      {
        id: 1,
        sample_no: 'LAB-2026-081',
        inspection_date: '2026-11-20',
        party_name: 'Rajeshwar Reddy (Peddapalli)',
        vehicle_no: 'TS 02 UA 4821',
        paddy_variety: 'BPT 5204 (Sona Masoori)',
        moisture_pct: 13.8,
        grain_length_mm: 6.8,
        broken_pct: 3.5,
        foreign_matter_pct: 0.8,
        green_chalky_pct: 2.1,
        predicted_head_rice_yield_pct: 67.4,
        grade_status: 'GRADE_A',
        inspector_name: 'Dr. M. K. Sharma (Chief Analyst)',
        remarks: 'Premium quality lot. Low chalkiness, ready for silky polishing.'
      },
      {
        id: 2,
        sample_no: 'LAB-2026-082',
        inspection_date: '2026-11-20',
        party_name: 'Amritsar Grain Mandi (Punjab)',
        vehicle_no: 'PB 02 BA 7712',
        paddy_variety: '1121 Pusa Basmati',
        moisture_pct: 14.2,
        grain_length_mm: 8.4,
        broken_pct: 2.8,
        foreign_matter_pct: 0.5,
        green_chalky_pct: 1.4,
        predicted_head_rice_yield_pct: 66.2,
        grade_status: 'GRADE_A',
        inspector_name: 'Gurpreet Singh',
        remarks: 'Extra long grain. Elongation ratio > 2.0x after cooking.'
      },
      {
        id: 3,
        sample_no: 'LAB-2026-083',
        inspection_date: '2026-11-19',
        party_name: 'Srinivasa Agro Traders',
        vehicle_no: 'TS 09 UB 9102',
        paddy_variety: 'IR 64 Coarse',
        moisture_pct: 16.5,
        grain_length_mm: 5.9,
        broken_pct: 6.2,
        foreign_matter_pct: 1.8,
        green_chalky_pct: 4.5,
        predicted_head_rice_yield_pct: 64.0,
        grade_status: 'COMMON',
        inspector_name: 'V. Ramanathan',
        remarks: 'Higher moisture (16.5%). Standard 2.5% moisture cut applied.'
      }
    ]);
    return {
      inspections,
      summary: {
        total_tests: inspections.length,
        grade_a_count: inspections.filter((i: any) => i.grade_status === 'GRADE_A').length,
        avg_moisture: 14.8,
        avg_yield: 65.8
      }
    };
  }

  createQualityInspection(payload: any): { message: string; inspection: any } {
    const inspections = getStored(STORAGE_KEYS.QUALITY_LAB, []);
    const newInspection = {
      id: inspections.length + 1,
      sample_no: `LAB-2026-${String(inspections.length + 84).padStart(3, '0')}`,
      inspection_date: new Date().toISOString().split('T')[0],
      ...payload
    };
    inspections.unshift(newInspection);
    setStored(STORAGE_KEYS.QUALITY_LAB, inspections);
    return { message: 'Quality test logged successfully', inspection: newInspection };
  }

  // 6. Hydrothermal Parboiling & Drying
  getParboilingBatches(params?: any): { batches: any[]; summary: any } {
    const batches = getStored(STORAGE_KEYS.PARBOILING, [
      {
        id: 1,
        batch_no: 'PAR-BATCH-101',
        start_time: '2026-11-20 06:00',
        completion_time: '2026-11-20 14:30',
        soaking_vat_no: 'Vat #3 (Hot Water Tank)',
        paddy_variety: 'IR 64 Coarse Paddy',
        input_qtl: 240.0,
        process_type: 'SINGLE_BOILED',
        boiler_steam_pressure_bar: 4.2,
        initial_moisture_pct: 26.5,
        final_moisture_pct: 13.8,
        dryer_column_no: 'LSU Column Dryer #1',
        husk_fuel_used_kg: 850,
        status: 'COMPLETED',
        operator_name: 'P. Nageshwar Rao'
      },
      {
        id: 2,
        batch_no: 'PAR-BATCH-102',
        start_time: '2026-11-20 11:30',
        completion_time: null,
        soaking_vat_no: 'Vat #1 (Steam Tank)',
        paddy_variety: 'Swarna (MTU 7029)',
        input_qtl: 180.0,
        process_type: 'STEAM_RICE',
        boiler_steam_pressure_bar: 4.8,
        initial_moisture_pct: 24.0,
        final_moisture_pct: 16.2,
        dryer_column_no: 'LSU Column Dryer #2',
        husk_fuel_used_kg: 520,
        status: 'DRYING',
        operator_name: 'B. Jagadish'
      }
    ]);
    return {
      batches,
      summary: {
        total_batches: batches.length,
        active_drying_qtl: 180.0,
        completed_parboiled_qtl: 240.0,
        avg_boiler_pressure: '4.5 Bar'
      }
    };
  }

  createParboilingBatch(payload: any): { message: string; batch: any } {
    const batches = getStored(STORAGE_KEYS.PARBOILING, []);
    const newBatch = {
      id: batches.length + 1,
      batch_no: `PAR-BATCH-${batches.length + 103}`,
      start_time: new Date().toISOString().replace('T', ' ').substring(0, 16),
      status: 'SOAKING',
      ...payload
    };
    batches.unshift(newBatch);
    setStored(STORAGE_KEYS.PARBOILING, batches);
    return { message: 'Parboiling & drying batch started', batch: newBatch };
  }

  // 7. Milling & Emery Whitening
  getMillingRuns(params?: any): { runs: any[]; summary: any } {
    const runs = getStored(STORAGE_KEYS.MILLING, [
      {
        id: 1,
        run_no: 'MIL-RUN-2026-044',
        run_date: '2026-11-20',
        paddy_variety: 'BPT 5204 Sona Masoori',
        milling_line: 'Main Automated Line 1 (120 MT/Day)',
        input_paddy_qtl: 400.0,
        output_head_rice_qtl: 269.6,
        output_broken_rice_qtl: 38.4,
        output_bran_qtl: 32.0,
        output_husk_qtl: 60.0,
        head_rice_yield_pct: 67.4,
        total_recovery_pct: 77.0,
        polisher_mist_flow_lph: 18.5,
        status: 'COMPLETED',
        supervisor_name: 'K. Satyanarayana (Milling In-Charge)'
      },
      {
        id: 2,
        run_no: 'MIL-RUN-2026-045',
        run_date: '2026-11-20',
        paddy_variety: '1121 Pusa Basmati',
        milling_line: 'Basmati Special Line 2',
        input_paddy_qtl: 250.0,
        output_head_rice_qtl: 163.5,
        output_broken_rice_qtl: 21.0,
        output_bran_qtl: 20.0,
        output_husk_qtl: 45.5,
        head_rice_yield_pct: 65.4,
        total_recovery_pct: 73.8,
        polisher_mist_flow_lph: 15.0,
        status: 'IN_PROGRESS',
        supervisor_name: 'M. S. Dhillon'
      }
    ]);
    return {
      runs,
      summary: {
        total_runs_today: runs.length,
        total_paddy_milled_qtl: 650.0,
        head_rice_produced_qtl: 433.1,
        avg_head_rice_yield: '66.8%'
      }
    };
  }

  createMillingRun(payload: any): { message: string; run: any } {
    const runs = getStored(STORAGE_KEYS.MILLING, []);
    const inputQtl = Number(payload.input_paddy_qtl) || 100;
    const hryPct = Number(payload.head_rice_yield_pct) || 67.0;
    const headRice = Number((inputQtl * hryPct / 100).toFixed(2));
    const brokenRice = Number((inputQtl * 0.08).toFixed(2));
    const bran = Number((inputQtl * 0.08).toFixed(2));
    const husk = Number((inputQtl * 0.17).toFixed(2));

    const newRun = {
      id: runs.length + 1,
      run_no: `MIL-RUN-2026-${String(runs.length + 46).padStart(3, '0')}`,
      run_date: new Date().toISOString().split('T')[0],
      output_head_rice_qtl: headRice,
      output_broken_rice_qtl: brokenRice,
      output_bran_qtl: bran,
      output_husk_qtl: husk,
      total_recovery_pct: Number((hryPct + 8).toFixed(1)),
      status: 'COMPLETED',
      ...payload
    };
    runs.unshift(newRun);
    setStored(STORAGE_KEYS.MILLING, runs);
    return { message: 'Milling batch recorded with automatic recovery calculations', run: newRun };
  }

  // 8. AI Optical Color Sorting
  getColorSortingRuns(params?: any): { runs: any[]; summary: any } {
    const runs = getStored(STORAGE_KEYS.COLOR_SORTING, [
      {
        id: 1,
        batch_no: 'SORT-2026-091',
        run_date: '2026-11-20',
        chute_channels_active: 8,
        rice_grade: 'Sona Masoori Silky White (Sortex Quality)',
        input_feed_qtl: 180.0,
        accepted_rice_qtl: 177.3,
        rejected_defects_kg: 270,
        purity_pct: 99.85,
        black_peck_rejection_pct: 0.8,
        chalky_grain_rejection_pct: 0.7,
        status: 'PASS_COMPLETE',
        operator_name: 'V. Prakash (Sortex Engineer)'
      },
      {
        id: 2,
        batch_no: 'SORT-2026-092',
        run_date: '2026-11-20',
        chute_channels_active: 6,
        rice_grade: '1121 XXL Basmati (Creamy Sella)',
        input_feed_qtl: 120.0,
        accepted_rice_qtl: 118.2,
        rejected_defects_kg: 180,
        purity_pct: 99.9,
        black_peck_rejection_pct: 0.6,
        chalky_grain_rejection_pct: 0.9,
        status: 'SORTING_ACTIVE',
        operator_name: 'R. K. Gupta'
      }
    ]);
    return {
      runs,
      summary: {
        total_runs: runs.length,
        accepted_sortex_rice_qtl: 295.5,
        rejected_defects_kg: 450,
        avg_sortex_purity: '99.88%'
      }
    };
  }

  createColorSortingRun(payload: any): { message: string; run: any } {
    const runs = getStored(STORAGE_KEYS.COLOR_SORTING, []);
    const inputFeed = Number(payload.input_feed_qtl) || 100;
    const accepted = Number((inputFeed * 0.985).toFixed(2));
    const rejectedKg = Number(((inputFeed - accepted) * 100).toFixed(0));

    const newRun = {
      id: runs.length + 1,
      batch_no: `SORT-2026-${String(runs.length + 93).padStart(3, '0')}`,
      run_date: new Date().toISOString().split('T')[0],
      accepted_rice_qtl: accepted,
      rejected_defects_kg: rejectedKg,
      purity_pct: 99.85,
      status: 'PASS_COMPLETE',
      ...payload
    };
    runs.unshift(newRun);
    setStored(STORAGE_KEYS.COLOR_SORTING, runs);
    return { message: 'Color sorter run logged successfully', run: newRun };
  }

  // 9. Finished Goods & Godowns
  getInventoryLots(params?: any): { lots: any[]; summary: any } {
    const lots = getStored(STORAGE_KEYS.FINISHED_GOODS, [
      {
        id: 1,
        lot_no: 'LOT-RICE-2026-A1',
        item_name: 'Sri Thirumala Premium Sona Masoori Rice (25kg Bag)',
        item_type: 'HEAD_RICE',
        variety: 'BPT 5204',
        godown_name: 'Finished Goods Godown 1',
        stack_no: 'STACK-A01',
        bag_size_kg: 25,
        total_bags: 1200,
        total_weight_qtl: 300.0,
        packaging_type: 'NON_WOVEN_BAG',
        manufacture_date: '2026-11-18',
        qr_code_ref: 'QR-STA-SM-25KG-01'
      },
      {
        id: 2,
        lot_no: 'LOT-RICE-2026-B2',
        item_name: 'Royal Heritage 1121 Pusa Basmati Rice (50kg Bag)',
        item_type: 'HEAD_RICE',
        variety: '1121 Basmati',
        godown_name: 'Finished Goods Godown 2',
        stack_no: 'STACK-B04',
        bag_size_kg: 50,
        total_bags: 600,
        total_weight_qtl: 300.0,
        packaging_type: 'HDPE_BAG',
        manufacture_date: '2026-11-19',
        qr_code_ref: 'QR-STA-BAS-50KG-02'
      },
      {
        id: 3,
        lot_no: 'LOT-BRK-2026-C1',
        item_name: 'Super Fine Zero Broken Rice (50kg Bag)',
        item_type: 'BROKEN_RICE',
        variety: 'Mixed Fine',
        godown_name: 'Broken Rice Silo Shed',
        stack_no: 'STACK-C02',
        bag_size_kg: 50,
        total_bags: 340,
        total_weight_qtl: 170.0,
        packaging_type: 'HDPE_BAG',
        manufacture_date: '2026-11-20',
        qr_code_ref: 'QR-STA-BRK-50KG-03'
      }
    ]);
    return {
      lots,
      summary: {
        total_lots: lots.length,
        total_finished_rice_bags: 1800,
        total_finished_rice_qtl: 600.0,
        total_broken_rice_qtl: 170.0
      }
    };
  }

  createInventoryLot(payload: any): { message: string; lot: any } {
    const lots = getStored(STORAGE_KEYS.FINISHED_GOODS, []);
    const totalBags = Number(payload.total_bags) || 100;
    const bagSize = Number(payload.bag_size_kg) || 25;
    const totalWeight = Number(((totalBags * bagSize) / 100).toFixed(2));

    const newLot = {
      id: lots.length + 1,
      lot_no: `LOT-RICE-2026-${String(lots.length + 1).padStart(2, '0')}`,
      total_weight_qtl: totalWeight,
      manufacture_date: new Date().toISOString().split('T')[0],
      qr_code_ref: `QR-STA-LOT-${Date.now().toString().slice(-6)}`,
      ...payload
    };
    lots.unshift(newLot);
    setStored(STORAGE_KEYS.FINISHED_GOODS, lots);
    return { message: 'Finished goods lot created and stacked in godown', lot: newLot };
  }

  // 10. By-Product Recovery
  getByProducts(params?: any): { products: any[]; summary: any } {
    const products = getStored(STORAGE_KEYS.BY_PRODUCTS, [
      {
        id: 1,
        product_name: 'De-Oiled Rice Bran',
        category: 'BRAN',
        current_stock_qtl: 185.0,
        current_bags: 370,
        rate_per_qtl: 2850,
        oil_content_pct: 19.5,
        godown_location: 'Bran Shed #1',
        last_updated: '2026-11-20'
      },
      {
        id: 2,
        product_name: 'Boiler Rice Husk',
        category: 'HUSK',
        current_stock_qtl: 320.0,
        current_bags: 0,
        rate_per_qtl: 420,
        oil_content_pct: 0,
        godown_location: 'Boiler Husk Bunker',
        last_updated: '2026-11-20'
      },
      {
        id: 3,
        product_name: 'Zero Broken Rice',
        category: 'BROKEN',
        current_stock_qtl: 145.0,
        current_bags: 290,
        rate_per_qtl: 2600,
        oil_content_pct: 0,
        godown_location: 'Broken Rice Godown',
        last_updated: '2026-11-20'
      },
      {
        id: 4,
        product_name: '1/2 Broken Rice',
        category: 'BROKEN',
        current_stock_qtl: 95.0,
        current_bags: 190,
        rate_per_qtl: 2200,
        oil_content_pct: 0,
        godown_location: 'Broken Rice Godown',
        last_updated: '2026-11-19'
      },
      {
        id: 5,
        product_name: 'Pin Broken Rice',
        category: 'BROKEN',
        current_stock_qtl: 60.0,
        current_bags: 120,
        rate_per_qtl: 1850,
        oil_content_pct: 0,
        godown_location: 'Flour Mill Bin',
        last_updated: '2026-11-19'
      }
    ]);
    return {
      products,
      summary: {
        total_byproduct_value: 1254250,
        bran_stock_qtl: 185.0,
        husk_stock_qtl: 320.0,
        broken_stock_qtl: 300.0
      }
    };
  }

  createByProductSale(payload: any): { message: string; record: any } {
    const products = getStored(STORAGE_KEYS.BY_PRODUCTS, []);
    const product = products.find((p: any) => p.id === Number(payload.product_id));
    if (product) {
      const soldQtl = Number(payload.quantity_qtl) || 0;
      product.current_stock_qtl = Math.max(0, product.current_stock_qtl - soldQtl);
      product.last_updated = new Date().toISOString().split('T')[0];
      setStored(STORAGE_KEYS.BY_PRODUCTS, products);
    }
    return { message: 'By-product sale dispatch voucher generated', record: payload };
  }

  // 11. Custom Milling (Job Work / CMR)
  getCustomMillingJobs(params?: any): { jobs: any[]; summary: any } {
    const jobs = getStored(STORAGE_KEYS.CUSTOM_MILLING, [
      {
        id: 1,
        job_no: 'CMR-TS-2026-001',
        customer_name: 'Telangana Civil Supplies Corporation (Khammam / Suryapet)',
        party_type: 'GOVT_CIVIL_SUPPLIES',
        state: 'Telangana',
        received_paddy_qtl: 1000.0,
        received_bags: 2000,
        agreed_outturn_ratio_pct: 67.0,
        expected_rice_qtl: 670.0,
        delivered_rice_qtl: 450.0,
        pending_delivery_qtl: 220.0,
        milling_charge_per_qtl: 25.0,
        total_bill_amount: 25000,
        payment_status: 'PARTIAL',
        job_status: 'PROCESSING'
      },
      {
        id: 2,
        job_no: 'CMR-PUNJAB-2026-002',
        customer_name: 'PUNGRAIN & Markfed (Ludhiana District Agency)',
        party_type: 'GOVT_CIVIL_SUPPLIES',
        state: 'Punjab',
        received_paddy_qtl: 1500.0,
        received_bags: 3000,
        agreed_outturn_ratio_pct: 67.0,
        expected_rice_qtl: 1005.0,
        delivered_rice_qtl: 1005.0,
        pending_delivery_qtl: 0.0,
        milling_charge_per_qtl: 28.0,
        total_bill_amount: 42000,
        payment_status: 'PAID',
        job_status: 'COMPLETED'
      },
      {
        id: 3,
        job_no: 'CMR-PVT-2026-003',
        customer_name: 'Bhubaneswar Rice Traders & Millers (Odisha)',
        party_type: 'PRIVATE_MILLER',
        state: 'Odisha',
        received_paddy_qtl: 500.0,
        received_bags: 1000,
        agreed_outturn_ratio_pct: 68.0,
        expected_rice_qtl: 340.0,
        delivered_rice_qtl: 150.0,
        pending_delivery_qtl: 190.0,
        milling_charge_per_qtl: 30.0,
        total_bill_amount: 15000,
        payment_status: 'UNPAID',
        job_status: 'RECEIVED'
      }
    ]);
    return {
      jobs,
      summary: {
        total_cmr_jobs: jobs.length,
        total_received_paddy_qtl: 3000.0,
        total_rice_delivered_qtl: 1605.0,
        pending_cmr_rice_qtl: 410.0
      }
    };
  }

  createCustomMillingJob(payload: any): { message: string; job: any } {
    const jobs = getStored(STORAGE_KEYS.CUSTOM_MILLING, []);
    const paddyQtl = Number(payload.received_paddy_qtl) || 100;
    const outturn = Number(payload.agreed_outturn_ratio_pct) || 67.0;
    const expectedRice = Number((paddyQtl * outturn / 100).toFixed(2));
    const rate = Number(payload.milling_charge_per_qtl) || 25.0;

    const newJob = {
      id: jobs.length + 1,
      job_no: `CMR-JOB-2026-${String(jobs.length + 4).padStart(3, '0')}`,
      expected_rice_qtl: expectedRice,
      delivered_rice_qtl: 0.0,
      pending_delivery_qtl: expectedRice,
      total_bill_amount: Number((paddyQtl * rate).toFixed(2)),
      payment_status: 'UNPAID',
      job_status: 'RECEIVED',
      ...payload
    };
    jobs.unshift(newJob);
    setStored(STORAGE_KEYS.CUSTOM_MILLING, jobs);
    return { message: 'Custom milling agreement & paddy intake recorded', job: newJob };
  }

  // 12. Sales & Dispatch Challan
  getSalesDispatches(params?: any): { orders: any[]; summary: any } {
    const orders = getStored(STORAGE_KEYS.SALES_DISPATCH, [
      {
        id: 1,
        invoice_no: 'INV-2026-0512',
        date: '2026-11-20',
        buyer_name: 'Metro Cash & Carry India Pvt Ltd (Bengaluru)',
        buyer_state: 'Karnataka',
        buyer_gstin: '29AAACM1234A1ZP',
        item_description: 'Sri Thirumala 1121 Pusa Basmati Aged (50kg)',
        variety: '1121 Basmati',
        total_bags: 300,
        bag_size_kg: 50,
        total_weight_qtl: 150.0,
        rate_per_qtl: 8200,
        subtotal: 1230000,
        gst_rate_pct: 5.0,
        gst_amount: 61500,
        grand_total: 1291500,
        vehicle_no: 'KA 01 AF 4920',
        driver_name: 'Shankar Gowda',
        eway_bill_no: '241098234512',
        gate_pass_no: 'GP-2026-881',
        payment_status: 'PAID'
      },
      {
        id: 2,
        invoice_no: 'INV-2026-0513',
        date: '2026-11-19',
        buyer_name: 'Sri Krishna Wholesale Traders (Vijayawada)',
        buyer_state: 'Andhra Pradesh',
        buyer_gstin: '37AAACS9876C1ZO',
        item_description: 'Sona Masoori Raw Premium Rice (25kg)',
        variety: 'BPT 5204',
        total_bags: 400,
        bag_size_kg: 25,
        total_weight_qtl: 100.0,
        rate_per_qtl: 5100,
        subtotal: 510000,
        gst_rate_pct: 5.0,
        gst_amount: 25500,
        grand_total: 535500,
        vehicle_no: 'AP 16 TX 3391',
        driver_name: 'Venkat Rao',
        eway_bill_no: '371087452391',
        gate_pass_no: 'GP-2026-882',
        payment_status: 'PAID'
      }
    ]);
    return {
      orders,
      summary: {
        total_sales_value: 1827000,
        total_gst_collected: 87000,
        total_dispatched_qtl: 250.0,
        total_dispatched_bags: 700
      }
    };
  }

  createSalesDispatch(payload: any): { message: string; order: any } {
    const orders = getStored(STORAGE_KEYS.SALES_DISPATCH, []);
    const weightQtl = Number(payload.total_weight_qtl) || 100;
    const rate = Number(payload.rate_per_qtl) || 5000;
    const subtotal = weightQtl * rate;
    const gstPct = Number(payload.gst_rate_pct) || 5.0;
    const gstAmt = Number((subtotal * gstPct / 100).toFixed(2));
    const grandTotal = subtotal + gstAmt;

    const newOrder = {
      id: orders.length + 1,
      invoice_no: `INV-2026-${String(orders.length + 514).padStart(4, '0')}`,
      date: new Date().toISOString().split('T')[0],
      subtotal,
      gst_amount: gstAmt,
      grand_total: grandTotal,
      gate_pass_no: `GP-2026-${orders.length + 883}`,
      payment_status: payload.payment_status || 'PAID',
      ...payload
    };
    orders.unshift(newOrder);
    setStored(STORAGE_KEYS.SALES_DISPATCH, orders);
    return { message: 'GST Sales invoice & Gate Pass created successfully', order: newOrder };
  }

  // 13. Bardana (Gunny Bags)
  getBardanaLedger(params?: any): { entries: any[]; summary: any } {
    const entries = getStored(STORAGE_KEYS.BARDANA, [
      {
        id: 1,
        entry_date: '2026-11-20',
        bag_type: 'NEW_HDPE_25KG',
        transaction_type: 'INWARD_PURCHASE',
        quantity_bags: 5000,
        party_or_supplier: 'Shree Balaji PolyPack (Gujarat / Hyderabad)',
        rate_per_bag: 14.5,
        total_value: 72500,
        balance_stock_bags: 8400,
        remarks: 'New printed 25kg HDPE rice bags inward.'
      },
      {
        id: 2,
        entry_date: '2026-11-20',
        bag_type: 'NEW_HDPE_25KG',
        transaction_type: 'ISSUED_TO_PACKING',
        quantity_bags: 1200,
        party_or_supplier: 'Automatic Weighing & Stitching Line 1',
        rate_per_bag: 14.5,
        total_value: 17400,
        balance_stock_bags: 7200,
        remarks: 'Issued for BPT 5204 packing batch.'
      },
      {
        id: 3,
        entry_date: '2026-11-19',
        bag_type: 'USED_JUTE_50KG',
        transaction_type: 'INWARD_PURCHASE',
        quantity_bags: 2000,
        party_or_supplier: 'Calcutta Jute Mills Depot',
        rate_per_bag: 38.0,
        total_value: 76000,
        balance_stock_bags: 4500,
        remarks: 'Standard 50kg B-Twill Jute bags for FCI delivery.'
      }
    ]);
    return {
      entries,
      summary: {
        total_hdpe_bags: 7200,
        total_jute_bags: 4500,
        total_stock_value: 275400
      }
    };
  }

  createBardanaEntry(payload: any): { message: string; entry: any } {
    const entries = getStored(STORAGE_KEYS.BARDANA, []);
    const qty = Number(payload.quantity_bags) || 0;
    const rate = Number(payload.rate_per_bag) || 0;
    const totalVal = qty * rate;

    const newEntry = {
      id: entries.length + 1,
      entry_date: new Date().toISOString().split('T')[0],
      total_value: totalVal,
      balance_stock_bags: 6000 + qty,
      ...payload
    };
    entries.unshift(newEntry);
    setStored(STORAGE_KEYS.BARDANA, entries);
    return { message: 'Gunny bag transaction logged', entry: newEntry };
  }

  // 14. Financial Ledger & Accounts
  getFinanceLedger(params?: any): { vouchers: any[]; summary: any } {
    const vouchers = getStored(STORAGE_KEYS.FINANCE_LEDGER, [
      {
        id: 1,
        voucher_no: 'VOU-2026-0301',
        date: '2026-11-20',
        voucher_type: 'PAYMENT',
        account_head: 'FARMER_PAYMENT',
        party_name: 'Rajeshwar Reddy (Farmer)',
        payment_mode: 'NEFT_RTGS',
        reference_no: 'UTR982348123',
        amount: 350000,
        narration: 'Paddy purchase payment for ticket WB-2026-001.'
      },
      {
        id: 2,
        voucher_no: 'VOU-2026-0302',
        date: '2026-11-20',
        voucher_type: 'RECEIPT',
        account_head: 'CUSTOMER_RECEIPT',
        party_name: 'Metro Cash & Carry India Pvt Ltd',
        payment_mode: 'NEFT_RTGS',
        reference_no: 'UTR192847291',
        amount: 1291500,
        narration: 'Full payment received against Inv #INV-2026-0512.'
      },
      {
        id: 3,
        voucher_no: 'VOU-2026-0303',
        date: '2026-11-19',
        voucher_type: 'PAYMENT',
        account_head: 'HAMALI_LABOR',
        party_name: 'Mill Hamali Workers Union',
        payment_mode: 'CASH',
        reference_no: 'CASH-REC-112',
        amount: 28500,
        narration: 'Truck unloading & godown stacking labor charges.'
      },
      {
        id: 4,
        voucher_no: 'VOU-2026-0304',
        date: '2026-11-18',
        voucher_type: 'PAYMENT',
        account_head: 'ELECTRICITY_HT_BILL',
        party_name: 'State Electricity Distribution Co Ltd (HT Power)',
        payment_mode: 'NEFT_RTGS',
        reference_no: 'HT-BILL-OCT-2026',
        amount: 185000,
        narration: 'HT 33KV Industrial Electricity consumption bill.'
      }
    ]);
    return {
      vouchers,
      summary: {
        total_income_receipts: 1291500,
        total_expense_payments: 563500,
        net_cash_flow: 728000,
        cash_in_hand: 94500,
        bank_balance: 4820000
      }
    };
  }

  createFinanceVoucher(payload: any): { message: string; voucher: any } {
    const vouchers = getStored(STORAGE_KEYS.FINANCE_LEDGER, []);
    const newVoucher = {
      id: vouchers.length + 1,
      voucher_no: `VOU-2026-${String(vouchers.length + 305).padStart(4, '0')}`,
      date: new Date().toISOString().split('T')[0],
      ...payload
    };
    vouchers.unshift(newVoucher);
    setStored(STORAGE_KEYS.FINANCE_LEDGER, vouchers);
    return { message: 'Financial ledger voucher posted', voucher: newVoucher };
  }

  // 15. Mill Machinery Maintenance
  getMaintenanceLogs(params?: any): { logs: any[]; summary: any } {
    const logs = getStored(STORAGE_KEYS.MAINTENANCE, [
      {
        id: 1,
        equipment_name: 'Pneumatic Rubber Roll De-Husker #1',
        machine_tag: 'RRL-01',
        maintenance_type: 'RUBBER_ROLL_CHANGE',
        service_date: '2026-11-18',
        operating_hours: 92,
        parts_replaced: 'Pair of 10" Top-Grade Heat-Resistant Rubber Rolls',
        technician_name: 'S. N. Murthy (Plant Engineer)',
        cost: 6800,
        next_service_due_hours: 100,
        status: 'SERVICED'
      },
      {
        id: 2,
        equipment_name: 'Emery Cone Rice Whitener #2',
        machine_tag: 'ECW-02',
        maintenance_type: 'SCREEN_SIEVE_CHANGE',
        service_date: '2026-11-15',
        operating_hours: 240,
        parts_replaced: 'Perforated Stainless Steel Sieve Mesh (Grade 304)',
        technician_name: 'P. Ravinder',
        cost: 4200,
        next_service_due_hours: 250,
        status: 'SERVICED'
      },
      {
        id: 3,
        equipment_name: 'High-Pressure Steam Boiler (Husk-Fired)',
        machine_tag: 'BLR-01',
        maintenance_type: 'BOILER_INSPECTION',
        service_date: '2026-11-10',
        operating_hours: 450,
        parts_replaced: 'Water softener resin filter, safety relief valve calibration',
        technician_name: 'Apex Boiler Engineering Team',
        cost: 18500,
        next_service_due_hours: 500,
        status: 'DUE_SOON'
      }
    ]);
    return {
      logs,
      summary: {
        total_machines_serviced: logs.length,
        total_maintenance_cost: 29500,
        due_soon_count: 1,
        preventive_compliance_pct: '96%'
      }
    };
  }

  createMaintenanceLog(payload: any): { message: string; log: any } {
    const logs = getStored(STORAGE_KEYS.MAINTENANCE, []);
    const newLog = {
      id: logs.length + 1,
      service_date: new Date().toISOString().split('T')[0],
      status: 'SERVICED',
      ...payload
    };
    logs.unshift(newLog);
    setStored(STORAGE_KEYS.MAINTENANCE, logs);
    return { message: 'Machinery maintenance record saved', log: newLog };
  }

  // 16. System & Multi-Tenant Settings
  getSettings(): { settings: any } {
    const current = this.getCurrentUser();
    const settings = getStored(STORAGE_KEYS.SETTINGS, {
      company_name: current.company?.name || 'Sri Thirumala Agro Industries',
      short_code: current.company?.code || 'STA01',
      state: current.company?.state || 'Telangana',
      district: current.company?.district || 'Suryapet',
      address: current.company?.address || 'Industrial Area, Mill Bypass Road',
      fssai_license: current.company?.fssaiNumber || '10020042001982',
      factory_license: current.company?.licenseNumber || 'AP-IND-2024-9981',
      gstin: current.company?.gstin || '36AAACS1429B1Z8',
      pan_no: 'AAACS1429B',
      weighbridge_com_port: 'COM1 (RS232 Electronic Weighbridge Indicator)',
      weighbridge_baud_rate: 9600,
      default_msp_rate_per_qtl: 2320,
      standard_moisture_limit_pct: 14.0,
      mandi_cess_pct: 1.0,
      backup_frequency: 'DAILY',
      anti_piracy_license_status: 'ACTIVE_LOCKED'
    });
    return { settings };
  }

  updateSettings(payload: any): { message: string; settings: any } {
    const current = this.getSettings().settings;
    const updated = { ...current, ...payload };
    setStored(STORAGE_KEYS.SETTINGS, updated);

    // Also update company name in company storage
    const currentCompany = getStored(STORAGE_KEYS.COMPANIES, DEFAULT_COMPANY);
    if (updated.company_name) currentCompany.name = updated.company_name;
    if (updated.short_code) currentCompany.code = updated.short_code;
    if (updated.state) currentCompany.state = updated.state;
    if (updated.district) currentCompany.district = updated.district;
    if (updated.address) currentCompany.address = updated.address;
    if (updated.fssai_license) currentCompany.fssaiNumber = updated.fssai_license;
    if (updated.factory_license) currentCompany.licenseNumber = updated.factory_license;
    if (updated.gstin) currentCompany.gstin = updated.gstin;
    setStored(STORAGE_KEYS.COMPANIES, currentCompany);

    return { message: 'Mill system configuration updated successfully', settings: updated };
  }
}

export const mockStore = new MockEnterpriseStore();
