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
  VARIETIES: 'ricemill_store_varieties'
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
      { id: 'farmers-suppliers', title: 'Farmers & Suppliers', category: 'Procurement', icon: 'Users', description: 'Party profiles, bank details & live ledger' },
      { id: 'customers', title: 'Customers & Milling Parties', category: 'Sales & Custom', icon: 'Briefcase', description: 'Wholesale, retail & custom milling parties' },
      { id: 'weighbridge', title: 'Digital Weighbridge', category: 'Inward & Outward', icon: 'Scale', description: 'Gross & Tare truck weighment, auto net quintals' },
      { id: 'paddy-purchase', title: 'Paddy Procurement', category: 'Procurement', icon: 'ShoppingBag', description: 'Moisture cut deduction, bills & inward lot creation' },
      { id: 'quality-lab', title: 'Quality Lab & Grading', category: 'Milling', icon: 'FlaskConical', description: 'Moisture tester, grain length & yield prediction' },
      { id: 'parboiling', title: 'Hydrothermal Parboiling & Drying', category: 'Milling', icon: 'Flame', description: 'Soaking vats, steam boilers & LSU column dryers' },
      { id: 'milling-process', title: 'Milling & Emery Whitening', category: 'Milling', icon: 'Layers', description: 'De-husking, separation & silky water mist polish' },
      { id: 'color-sorting', title: 'AI Optical Color Sorting', category: 'Milling', icon: 'Scan', description: 'Bichromatic CCD cameras & defect ejection' },
      { id: 'inventory', title: 'Finished Goods & Godowns', category: 'Inventory', icon: 'Boxes', description: 'Godown lot stacking, QR traceability & balance' },
      { id: 'by-products', title: 'By-Product Recovery', category: 'Inventory', icon: 'RefreshCw', description: 'De-oiled rice bran, husk fuel & broken rice' },
      { id: 'custom-milling', title: 'Custom Milling (Job Work)', category: 'Milling', icon: 'Shuffle', description: 'Party paddy inward, milling yield & delivery tracking' },
      { id: 'sales-dispatch', title: 'Sales & Dispatch Challan', category: 'Sales', icon: 'Truck', description: 'Sale vouchers, gate pass & GST E-Way bill' },
      { id: 'bardana', title: 'Bardana (Gunny Bags)', category: 'Inventory', icon: 'PackageCheck', description: 'New & used gunny bag accounting & tally' },
      { id: 'finance-ledger', title: 'Financial Ledger & Accounts', category: 'Finance', icon: 'BookOpen', description: 'Party statements, cash book, bank & trial balance' },
      { id: 'maintenance', title: 'Mill Machinery Maintenance', category: 'Operations', icon: 'Wrench', description: 'Rubber roll life, screen mesh & motor logs' },
      { id: 'settings', title: 'System & Multi-Tenant Settings', category: 'Admin', icon: 'Settings', description: 'Mill configuration, user roles & audit logs' }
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
        { id: 1, name: 'BPT 5204 (Sona Masoori)', grain_type: 'FINE', standard_milling_yield_pct: 67.0 },
        { id: 2, name: 'HMT (White Gold)', grain_type: 'SUPER_FINE', standard_milling_yield_pct: 68.0 },
        { id: 3, name: 'IR 64 (Boiled / Raw)', grain_type: 'COARSE', standard_milling_yield_pct: 66.5 },
        { id: 4, name: 'RNR 15048 (Telangana Sona)', grain_type: 'SUPER_FINE', standard_milling_yield_pct: 67.5 }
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
}

export const mockStore = new MockEnterpriseStore();
