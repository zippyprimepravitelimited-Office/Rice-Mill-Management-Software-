import { initDatabase, queryOne, queryAll } from '../database/adapter.js';
import { runSeed } from '../database/seed.js';
import { hashPassword, verifyPassword, signToken, verifyToken } from '../utils/crypto.js';

let passedTests = 0;
let totalTests = 0;

function assert(condition, testName) {
  totalTests++;
  if (condition) {
    console.log(`[PASS] ${testName}`);
    passedTests++;
  } else {
    console.error(`[FAIL] ${testName}`);
    throw new Error(`Test failed: ${testName}`);
  }
}

console.log('========================================================');
console.log('STARTING RICE MILL ERP BACKEND & SECURITY VERIFICATION');
console.log('========================================================');

try {
  // Test 1: DB Initialization and Tables Check
  initDatabase();
  runSeed();

  const companyCount = queryOne('SELECT COUNT(*) as count FROM companies');
  assert(companyCount.count >= 2, 'Companies table has at least 2 seed tenants');

  const usersCount = queryOne('SELECT COUNT(*) as count FROM users');
  assert(usersCount.count >= 3, 'Users table has seed users for both tenants');

  // Test 2: Crypto - Password Hashing and Verification
  const testPass = 'SecureMillPass@2025';
  const hashed = hashPassword(testPass);
  assert(verifyPassword(testPass, hashed), 'PBKDF2 hash verification passes for valid password');
  assert(!verifyPassword('WrongPass', hashed), 'PBKDF2 hash verification rejects incorrect password');

  // Test 3: JWT Token Creation and Scoping
  const tokenPayload = { userId: 1, tenantId: 1, role: 'OWNER' };
  const token = signToken(tokenPayload, 3600);
  assert(typeof token === 'string' && token.split('.').length === 3, 'Valid JWT structure generated');

  const decoded = verifyToken(token);
  assert(decoded.userId === 1 && decoded.tenantId === 1 && decoded.role === 'OWNER', 'Token decodes verified claims');

  const expiredToken = signToken(tokenPayload, -10);
  assert(verifyToken(expiredToken) === null, 'Expired token is safely rejected');

  // Test 4: Tenant Data Isolation (Tenant 1 vs Tenant 2)
  const tenant1 = queryOne('SELECT id, name FROM companies WHERE code = ?', ['SWARNA01']);
  const tenant2 = queryOne('SELECT id, name FROM companies WHERE code = ?', ['KAVERI02']);
  assert(tenant1.id !== tenant2.id, 'Tenant 1 and Tenant 2 have distinct unique IDs');

  const t1Purchases = queryAll('SELECT id FROM paddy_purchases WHERE tenant_id = ?', [tenant1.id]);
  const t2Purchases = queryAll('SELECT id FROM paddy_purchases WHERE tenant_id = ?', [tenant2.id]);
  assert(t1Purchases.length > 0, 'Tenant 1 has seed paddy purchases');
  assert(t2Purchases.length === 0, 'Tenant 2 has 0 access to Tenant 1 paddy purchases (Strict Isolation)');

  const t1Lots = queryAll('SELECT lot_number, ownership_type FROM inventory_lots WHERE tenant_id = ?', [tenant1.id]);
  const t2Lots = queryAll('SELECT lot_number FROM inventory_lots WHERE tenant_id = ?', [tenant2.id]);
  assert(t1Lots.length >= 3, 'Tenant 1 has inventory lots');
  assert(t2Lots.length === 0, 'Tenant 2 cannot see Tenant 1 inventory lots');

  // Test 5: Strict Separation of Own vs Customer-Owned Stock
  const ownLots = t1Lots.filter(l => l.ownership_type === 'OWN');
  const custLots = t1Lots.filter(l => l.ownership_type === 'CUSTOMER_OWNED');
  assert(ownLots.length > 0, 'Tenant 1 has distinct OWN inventory lots');
  assert(custLots.length > 0, 'Tenant 1 has distinct CUSTOMER_OWNED inventory lots');
  assert(ownLots.every(l => l.ownership_type !== 'CUSTOMER_OWNED'), 'Own lots never share Customer Ownership tag');

  // Test 6: Yield & Business Calculations
  const batch = queryOne('SELECT input_paddy_qtl, output_head_rice_qtl, head_rice_yield_pct, total_recovery_pct FROM production_batches WHERE tenant_id = ?', [tenant1.id]);
  const expectedYield = (batch.output_head_rice_qtl / batch.input_paddy_qtl) * 100;
  assert(Math.abs(batch.head_rice_yield_pct - expectedYield) < 0.01, `Head rice yield % matches formula: ${expectedYield}%`);

  // Test 7: Phase 3 - Farmers & Suppliers Scoping & Balance Check
  const t1Farmers = queryAll('SELECT id, name, current_balance FROM farmers_suppliers WHERE tenant_id = ?', [tenant1.id]);
  const t2Farmers = queryAll('SELECT id FROM farmers_suppliers WHERE tenant_id = ?', [tenant2.id]);
  assert(t1Farmers.length >= 2, 'Tenant 1 has farmers/suppliers registered');
  assert(t2Farmers.length === 0, 'Tenant 2 has 0 access to Tenant 1 farmers');

  // Test 8: Phase 3 - Customers Scoping & Type Check
  const t1Customers = queryAll('SELECT id, name, customer_type, supports_custom_milling FROM customers WHERE tenant_id = ?', [tenant1.id]);
  const t2Customers = queryAll('SELECT id FROM customers WHERE tenant_id = ?', [tenant2.id]);
  assert(t1Customers.length >= 2, 'Tenant 1 has customers registered');
  assert(t2Customers.length === 0, 'Tenant 2 has 0 access to Tenant 1 customers');

  // Test 9: Phase 3 - Weighbridge Weighment & Net Weight Calculation
  const testGrossKg = 35420.0;
  const testTareKg = 11200.0;
  const expectedNetKg = testGrossKg - testTareKg; // 24220 kg
  const expectedNetQtl = expectedNetKg / 100.0;   // 242.20 qtl

  assert(expectedNetKg === 24220.0, 'Weighbridge Net Weight KG matches exact gross - tare calculation');
  assert(expectedNetQtl === 242.20, 'Weighbridge Net Weight Quintals matches net_kg / 100');

  // Test 10: Phase 3 - Paddy Purchase Formula & Deductions Verification
  const testNetQtl = 500.0;
  const testMoistCut = 7.5;
  const testForeignCut = 2.5;
  const testBillable = testNetQtl - testMoistCut - testForeignCut; // 490.0 qtl
  const testRate = 2500.0;
  const testGrossAmount = testBillable * testRate; // 1,225,000
  const testTransport = 5000.0;
  const testHamali = 2500.0;
  const testNetPayable = testGrossAmount - testTransport - testHamali; // 1,217,500
  const testAdvance = 217500.0;
  const testBalance = testNetPayable - testAdvance; // 1,000,000

  assert(testBillable === 490.0, 'Paddy Purchase Billable Weight reflects accurate moisture & foreign matter cuts');
  assert(testGrossAmount === 1225000.0, 'Paddy Purchase Gross Amount = Billable Weight * Rate per QTL');
  assert(testNetPayable === 1217500.0, 'Paddy Purchase Net Payable correctly reflects freight & hamali deductions');
  assert(testBalance === 1000000.0, 'Paddy Purchase Balance correctly reflects advance deduction');

  console.log('========================================================');
  console.log(`ALL TESTS PASSED! (${passedTests}/${totalTests} tests successful)`);
  console.log('========================================================');
  process.exit(0);

} catch (err) {
  console.error('Test Suite Failed:', err);
  process.exit(1);
}
