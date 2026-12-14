const fs = require('fs');
const content = fs.readFileSync('scripts/seed.js', 'utf8');
const matches = [...content.matchAll(/name:\s*['"]([^'"]+)['"],\s*slug:\s*['"]([^'"]+)['"]/g)];
const categories = ['jaggery', 'jaggery-powder', 'sweets', 'flour'];
const products = matches.filter(m => !categories.includes(m[2]));

console.log('Total product SKUs:', products.length);
products.forEach((p, idx) => {
  console.log(`${idx + 1}. ${p[1]} (slug: ${p[2]})`);
});
