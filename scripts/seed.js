/**
 * Seed script — run with: npm run seed
 * Creates initial categories, sample products, and admin user.
 * Requires MONGODB_URI and ADMIN_EMAILS in .env.local
 */


const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  console.error('❌ MONGODB_URI not set in .env.local');
  process.exit(1);
}

// ─── Schemas (simplified for seed script) ─────────────────────
const CategorySchema = new mongoose.Schema({
  name: String, slug: String, description: String, sortOrder: Number,
}, { timestamps: true });

const ProductSchema = new mongoose.Schema({
  name: String, slug: String,
  category: mongoose.Schema.Types.ObjectId,
  unitType: String, pricePerUnit: Number, unitSize: Number,
  minOrderQty: Number, orderStep: Number,
  description: String, detailIngredients: String, detailProcess: String, detailStorage: String,
  imageUrl: String,
  imageUrl2: String,
  isVisible: Boolean, isInStock: Boolean, isMostLoved: Boolean, isNewArrival: Boolean,
  isDeleted: { type: Boolean, default: false },
  tags: [String], sortOrder: Number,
}, { timestamps: true });

const UserSchema = new mongoose.Schema({
  name: String, email: String, password: String, role: String,
}, { timestamps: true });

const SettingsSchema = new mongoose.Schema({
  _id: String,
  shopName: String, shopWhatsApp: String,
  weeklyNoticeHeadline: String, weeklyNoticeSubtitle: String,
  announcementText: String,
});

const Category = mongoose.models.Category || mongoose.model('Category', CategorySchema);
const Product   = mongoose.models.Product  || mongoose.model('Product',  ProductSchema);
const User      = mongoose.models.User     || mongoose.model('User',      UserSchema);
const Settings  = mongoose.models.Settings || mongoose.model('Settings',  SettingsSchema);

// ─── Placeholder image URL (placeholder.com) ──────────────────
// Replace with real Cloudinary URLs after uploading images
const PH = (label, w = 400, h = 400) =>
  `https://placehold.co/${w}x${h}/f0e9de/6b4226?text=${encodeURIComponent(label)}`;

async function seed() {
  console.log('🌱 Connecting to MongoDB...');
  await mongoose.connect(MONGODB_URI);
  console.log('✅ Connected!');

  // ── Categories ──
  console.log('\n📂 Seeding categories...');
  const catData = [
    { name: 'Jaggery',         slug: 'jaggery',        description: 'Pure organic jaggery in all forms',    sortOrder: 1 },
    { name: 'Jaggery Powder',  slug: 'jaggery-powder', description: 'Fine & coarse jaggery powder',         sortOrder: 2 },
    { name: 'Sweets',          slug: 'sweets',          description: 'Handmade sweets, fresh every week',    sortOrder: 3 },
    { name: 'Flours & Staples',slug: 'flour',           description: 'Stone-ground organic flours',         sortOrder: 4 },
  ];

  const categories = {};
  for (const cat of catData) {
    const existing = await Category.findOne({ slug: cat.slug });
    const saved = existing ? existing : await Category.create(cat);
    categories[cat.slug] = saved._id;
    console.log(`  ${existing ? '⟳' : '+'} ${cat.name}`);
  }

  // ── Products ──
  console.log('\n📦 Seeding products...');
  const products = [
    // Jaggery
    {
      name: 'Khand Jaggery', slug: 'khand-jaggery',
      category: categories['jaggery'],
      unitType: 'weight', pricePerUnit: 18, unitSize: 100, minOrderQty: 250, orderStep: 250,
      description: 'Pure khand jaggery made the traditional way. No refining, no chemicals — just pure sweetness.',
      detailIngredients: '100% organic sugarcane juice. No additives.',
      detailProcess: 'Sugarcane juice is slowly boiled in iron kadhai and poured into moulds while still warm.',
      detailStorage: 'Store in a cool, dry place. Keeps fresh for 3-4 months.',
      imageUrl: PH('Khand Jaggery'),
      isVisible: true, isInStock: true, isMostLoved: true, isNewArrival: false,
      tags: ['daily', 'health', 'gifting'], sortOrder: 1,
    },
    {
      name: 'Block Jaggery (Gur)', slug: 'block-jaggery',
      category: categories['jaggery'],
      unitType: 'weight', pricePerUnit: 15, unitSize: 100, minOrderQty: 500, orderStep: 500,
      description: 'Traditional block jaggery for daily use — tea, cooking, and offering.',
      detailStorage: 'Keep away from moisture. Refrigerate in humid weather.',
      imageUrl: PH('Block Jaggery'),
      isVisible: true, isInStock: true, isMostLoved: false,
      tags: ['daily'], sortOrder: 2,
    },
    {
      name: 'Cone Jaggery (Bellam)', slug: 'cone-jaggery',
      category: categories['jaggery'],
      unitType: 'weight', pricePerUnit: 20, unitSize: 100, minOrderQty: 200, orderStep: 200,
      description: 'Elegant cone-shaped jaggery. Beautiful for gifting and pooja.',
      imageUrl: PH('Cone Jaggery'),
      isVisible: true, isInStock: true, isMostLoved: false, isNewArrival: true,
      tags: ['gifting', 'festival'], sortOrder: 3,
    },
    // Jaggery Powder
    {
      name: 'Fine Jaggery Powder', slug: 'fine-jaggery-powder',
      category: categories['jaggery-powder'],
      unitType: 'weight', pricePerUnit: 22, unitSize: 100, minOrderQty: 250, orderStep: 250,
      description: 'Finely powdered jaggery — ideal for chai, milk, baking, and desserts. Dissolves quickly.',
      detailIngredients: '100% organic khand jaggery, stone-ground.',
      imageUrl: PH('Jaggery Powder'),
      isVisible: true, isInStock: true, isMostLoved: true, isNewArrival: false,
      tags: ['daily', 'health', 'kids'], sortOrder: 1,
    },
    {
      name: 'Coarse Jaggery Powder', slug: 'coarse-jaggery-powder',
      category: categories['jaggery-powder'],
      unitType: 'weight', pricePerUnit: 20, unitSize: 100, minOrderQty: 250, orderStep: 250,
      description: 'Coarsely ground jaggery powder. Great for chutneys, marinades, and rustic recipes.',
      imageUrl: PH('Coarse Jaggery'),
      isVisible: true, isInStock: true, isMostLoved: false,
      tags: ['daily'], sortOrder: 2,
    },
    // Sweets
    {
      name: 'Besan Barfi', slug: 'besan-barfi',
      category: categories['sweets'],
      unitType: 'weight', pricePerUnit: 55, unitSize: 100, minOrderQty: 250, orderStep: 250,
      description: 'Rich, fudgy besan barfi made with desi ghee and khand jaggery. Melt-in-mouth texture.',
      detailIngredients: 'Organic besan, desi ghee, khand jaggery, cardamom.',
      detailProcess: 'Slowly roasted on low flame, set in trays, cut fresh.',
      detailStorage: 'Refrigerate. Best consumed within 5 days.',
      imageUrl: PH('Besan Barfi'),
      isVisible: true, isInStock: true, isMostLoved: true,
      tags: ['gifting', 'festival', 'aftermeal'], sortOrder: 1,
    },
    {
      name: 'Til Ladoo (Sesame Balls)', slug: 'til-ladoo',
      category: categories['sweets'],
      unitType: 'piece', pricePerUnit: 12, unitSize: 1, minOrderQty: 6, orderStep: 2,
      description: 'Crispy sesame and jaggery ladoos — a winter classic. Packed with iron and calcium.',
      detailIngredients: 'White sesame seeds, khand jaggery, desi ghee.',
      imageUrl: PH('Til Ladoo'),
      isVisible: true, isInStock: true, isMostLoved: false, isNewArrival: false,
      tags: ['health', 'aftermeal', 'kids'], sortOrder: 2,
    },
    {
      name: 'Coconut Barfi', slug: 'coconut-barfi',
      category: categories['sweets'],
      unitType: 'weight', pricePerUnit: 60, unitSize: 100, minOrderQty: 200, orderStep: 100,
      description: 'Tender coconut barfi sweetened with khand jaggery and scented with cardamom.',
      imageUrl: PH('Coconut Barfi'),
      isVisible: true, isInStock: false, isMostLoved: false,
      tags: ['festival', 'gifting'], sortOrder: 3,
    },
    // Flour
    {
      name: 'Stone-ground Wheat Flour (Atta)', slug: 'wheat-atta',
      category: categories['flour'],
      unitType: 'weight', pricePerUnit: 8, unitSize: 100, minOrderQty: 1000, orderStep: 500,
      description: 'Whole wheat atta, stone-ground on chakki. Retains natural bran and nutrients. Makes soft, flavorful rotis.',
      detailIngredients: '100% organic whole wheat.',
      detailStorage: 'Store in airtight container. Use within 2 months.',
      imageUrl: PH('Wheat Flour'),
      isVisible: true, isInStock: true, isMostLoved: false,
      tags: ['daily', 'health'], sortOrder: 1,
    },
  ];

  for (const p of products) {
    const existing = await Product.findOne({ slug: p.slug });
    if (!existing) {
      await Product.create(p);
      console.log(`  + ${p.name}`);
    } else {
      await Product.updateOne({ slug: p.slug }, { $set: { imageUrl: p.imageUrl }, $unset: { imageUrl2: "" } });
      console.log(`  ⟳ ${p.name} (reset to placeholder & cleared second image)`);
    }
  }

  // ── Admin User ──
  console.log('\n👤 Seeding admin user...');
  const adminEmail = (process.env.ADMIN_EMAILS || '').split(',')[0]?.trim();
  if (adminEmail) {
    const existing = await User.findOne({ email: adminEmail });
    if (!existing) {
      const hashed = await bcrypt.hash('TalheriAdmin@2026', 12);
      await User.create({ name: 'Admin', email: adminEmail, password: hashed, role: 'admin' });
      console.log(`  + Admin user: ${adminEmail}`);
      console.log('  ⚠️  Default password: TalheriAdmin@2026 — CHANGE THIS IMMEDIATELY!');
    } else {
      console.log(`  ⟳ Admin user already exists: ${adminEmail}`);
    }
  } else {
    console.log('  ⚠️  No ADMIN_EMAILS set — skipping admin user creation.');
  }

  // ── Settings ──
  console.log('\n⚙️  Seeding settings...');
  await Settings.findByIdAndUpdate('global', {
    $setOnInsert: {
      shopName: 'Talheri Kissan',
      shopWhatsApp: process.env.NEXT_PUBLIC_SHOP_WHATSAPP || '91XXXXXXXXXX',
      weeklyNoticeHeadline: 'Khand Jaggery · Til Ladoo · Besan Barfi — Now Available',
      weeklyNoticeSubtitle: 'Limited batch. Order before it\'s gone.',
      announcementText: '🌿 100% Organic · Handmade Fresh Every Week · Order via WhatsApp · Small Batch Made with Love',
    },
  }, { upsert: true });
  console.log('  ✅ Settings saved');

  await mongoose.disconnect();
  console.log('\n🎉 Seed complete!\n');
}

seed().catch(err => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
