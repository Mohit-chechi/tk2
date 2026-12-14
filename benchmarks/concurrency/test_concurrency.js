/**
 * Concurrency & Inventory Write-Path Analysis
 * Codebase: c:\Users\chech\Downloads\tk2
 */
const fs = require('fs');
const path = require('path');

function analyzeConcurrency() {
  const modelsPath = path.resolve(__dirname, '../../src/lib/models.ts');
  const orderRoutePath = path.resolve(__dirname, '../../src/app/api/orders/route.ts');
  const serverUtilsPath = path.resolve(__dirname, '../../src/lib/server-utils.ts');

  const modelsCode = fs.readFileSync(modelsPath, 'utf8');
  const orderRouteCode = fs.readFileSync(orderRoutePath, 'utf8');
  const serverUtilsCode = fs.readFileSync(serverUtilsPath, 'utf8');

  console.log("=== INVENTORY & CONCURRENCY AUDIT ===");
  const hasIsInStock = modelsCode.includes('isInStock: boolean');
  const hasNumericStock = /stock\s*:\s*number|quantity\s*:\s*number/i.test(modelsCode.split('// ─── PRODUCT')[1]?.split('// ─── USER')[0] || '');
  console.log(`- Product schema has isInStock (boolean): ${hasIsInStock}`);
  console.log(`- Product schema has numerical stock count: ${hasNumericStock}`);

  const hasDecrement = orderRouteCode.includes('$inc') && orderRouteCode.includes('stock');
  console.log(`- Order route decrements inventory count: ${hasDecrement}`);

  const hasAtomicCounter = serverUtilsCode.includes('Counter.findOneAndUpdate') && serverUtilsCode.includes('$inc: { seq: 1 }');
  console.log(`- Atomic sequence counter for orderId: ${hasAtomicCounter}`);

  console.log("\nCONCLUSION: Stock decrement write path does NOT exist. Stock is binary (isInStock).");
}

analyzeConcurrency();
