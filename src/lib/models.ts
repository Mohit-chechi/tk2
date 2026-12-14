import mongoose, { Schema, Document, Model } from 'mongoose';

// ─── CATEGORY ───────────────────────────────────────────────────────────────
export interface ICategory extends Document {
  name: string;
  slug: string;
  description?: string;
  imageUrl?: string;
  sortOrder: number;
}

const CategorySchema = new Schema<ICategory>({
  name: { type: String, required: true, unique: true, trim: true, maxlength: 60 },
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  description: { type: String, maxlength: 300 },
  imageUrl: { type: String },
  sortOrder: { type: Number, default: 0 },
}, { timestamps: true });

export const Category: Model<ICategory> =
  mongoose.models.Category || mongoose.model<ICategory>('Category', CategorySchema);


// ─── PRODUCT ────────────────────────────────────────────────────────────────
export interface IPriceHistoryEntry {
  price: number;
  unitSize: number;
  changedAt: Date;
  changedBy?: mongoose.Types.ObjectId;
}

export interface IProduct extends Document {
  name: string;
  slug: string;
  category: mongoose.Types.ObjectId;
  unitType: 'weight' | 'piece';
  pricePerUnit: number;
  unitSize: number;
  minOrderQty: number;
  orderStep: number;
  description?: string;
  detailIngredients?: string;
  detailProcess?: string;
  detailStorage?: string;
  imageUrl: string;
  imageUrl2?: string;
  isVisible: boolean;
  isInStock: boolean;
  isMostLoved: boolean;
  isNewArrival: boolean;
  isLimited: boolean;
  isDeleted: boolean;
  deletedAt?: Date;
  tags: string[];
  sortOrder: number;
  priceHistory: IPriceHistoryEntry[];
}

const ProductSchema = new Schema<IProduct>({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  category: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
  unitType: { type: String, enum: ['weight', 'piece'], required: true },
  pricePerUnit: { type: Number, required: true, min: 0.01, max: 10000 },
  unitSize: { type: Number, required: true, default: 100 },
  minOrderQty: { type: Number, required: true, default: 100 },
  orderStep: { type: Number, default: 50 },
  description: { type: String, maxlength: 1000 },
  detailIngredients: { type: String, maxlength: 500 },
  detailProcess: { type: String, maxlength: 500 },
  detailStorage: { type: String, maxlength: 500 },
  imageUrl: { type: String, required: true },
  imageUrl2: { type: String, default: null },
  isVisible: { type: Boolean, default: true },
  isInStock: { type: Boolean, default: true },
  isMostLoved: { type: Boolean, default: false },
  isNewArrival: { type: Boolean, default: false },
  isLimited: { type: Boolean, default: false },
  isDeleted: { type: Boolean, default: false },
  deletedAt: { type: Date, default: null },
  tags: [{ type: String, enum: ['gifting', 'festival', 'daily', 'kids', 'health', 'aftermeal'] }],
  sortOrder: { type: Number, default: 0 },
  priceHistory: [{
    price: Number,
    unitSize: Number,
    changedAt: { type: Date, default: Date.now },
    changedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  }],
}, { timestamps: true });

ProductSchema.index({ category: 1, isVisible: 1, isDeleted: 1 });
ProductSchema.index({ isVisible: 1, isInStock: 1, isDeleted: 1 });
ProductSchema.index({ isMostLoved: 1 });

export const Product: Model<IProduct> =
  mongoose.models.Product || mongoose.model<IProduct>('Product', ProductSchema);


// ─── USER ────────────────────────────────────────────────────────────────────
export interface ISavedAddress {
  _id?: mongoose.Types.ObjectId;
  label: 'Home' | 'Work' | 'Other';
  fullName: string;
  phone: string;
  houseNo: string;
  street: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
  directions?: string;
  isDefault: boolean;
}

export interface IUser extends Document {
  name?: string;
  email?: string;
  phone?: string;
  password?: string;
  googleId?: string;
  image?: string;
  role: 'customer' | 'admin';
  savedAddresses: ISavedAddress[];
  lastOrderAt?: Date;
  emailVerifiedAt?: Date;
  phoneVerifiedAt?: Date;
  authVersion: number;
  status: 'active' | 'disabled';
}

const UserSchema = new Schema<IUser>({
  name: { type: String, maxlength: 50, trim: true },
  email: { type: String, unique: true, sparse: true, lowercase: true, trim: true },
  phone: { type: String, maxlength: 15 },
  password: { type: String, select: false }, // bcrypt hashed, excluded by default
  googleId: { type: String },
  image: { type: String },
  role: { type: String, enum: ['customer', 'admin'], default: 'customer' },
  savedAddresses: [{
    label: { type: String, enum: ['Home', 'Work', 'Other'], default: 'Home' },
    fullName: { type: String, required: true, maxlength: 50 },
    phone: { type: String, required: true, maxlength: 15 },
    houseNo: { type: String, required: true, maxlength: 100 },
    street: { type: String, required: true, maxlength: 150 },
    landmark: { type: String, maxlength: 100 },
    city: { type: String, required: true, maxlength: 50 },
    state: { type: String, required: true, maxlength: 50 },
    pincode: { type: String, required: true, maxlength: 6 },
    directions: { type: String, maxlength: 300 },
    isDefault: { type: Boolean, default: false },
  }],
  lastOrderAt: { type: Date },
  emailVerifiedAt: { type: Date },
  phoneVerifiedAt: { type: Date },
  authVersion: { type: Number, default: 1 },
  status: { type: String, enum: ['active', 'disabled'], default: 'active' },
}, { timestamps: true });

UserSchema.index({ phone: 1 }, { unique: true, partialFilterExpression: { phone: { $exists: true } } });
UserSchema.index({ googleId: 1 }, { unique: true, partialFilterExpression: { googleId: { $exists: true } } });

export const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>('User', UserSchema);


// ─── PASSWORD RESET TOKEN ────────────────────────────────────────────────────
export interface IPasswordResetToken extends Document {
  userId: mongoose.Types.ObjectId;
  tokenHash: string;
  expiresAt: Date;
  usedAt?: Date;
}

const PasswordResetTokenSchema = new Schema<IPasswordResetToken>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  tokenHash: { type: String, required: true },
  expiresAt: { type: Date, required: true },
  usedAt: { type: Date },
}, { timestamps: true });

PasswordResetTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // TTL index

export const PasswordResetToken: Model<IPasswordResetToken> =
  mongoose.models.PasswordResetToken || mongoose.model<IPasswordResetToken>('PasswordResetToken', PasswordResetTokenSchema);


// ─── RATE LIMIT ──────────────────────────────────────────────────────────────
export interface IRateLimit extends Document {
  key: string;
  action: string;
  count: number;
  expiresAt: Date;
}

const RateLimitSchema = new Schema<IRateLimit>({
  key: { type: String, required: true },
  action: { type: String, required: true },
  count: { type: Number, default: 1 },
  expiresAt: { type: Date, required: true },
});

RateLimitSchema.index({ key: 1, action: 1 }, { unique: true });
RateLimitSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // TTL index

export const RateLimit: Model<IRateLimit> =
  mongoose.models.RateLimit || mongoose.model<IRateLimit>('RateLimit', RateLimitSchema);


// ─── ORDER ───────────────────────────────────────────────────────────────────
export interface IOrderItem {
  productId: mongoose.Types.ObjectId;
  name: string;
  quantity: number;
  unit: 'g' | 'pcs';
  priceAtOrder: number;
  unitSizeAtOrder: number;
  subtotal: number;
}

export interface IOrder extends Document {
  orderId: string;
  customerId: mongoose.Types.ObjectId;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  items: IOrderItem[];
  estimatedTotal: number;
  address: {
    fullName: string;
    phone: string;
    houseNo: string;
    street: string;
    landmark?: string;
    city: string;
    state: string;
    pincode: string;
    directions?: string;
  };
  status: 'placed' | 'acknowledged' | 'fulfilled' | 'cancelled';
  statusHistory: { status: string; changedAt: Date; changedBy?: mongoose.Types.ObjectId }[];
  adminNotes?: string;
  whatsappSent: boolean;
}

const OrderSchema = new Schema<IOrder>({
  orderId: { type: String, required: true, unique: true },
  customerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  customerName: { type: String, required: true },
  customerPhone: { type: String, required: true },
  customerEmail: { type: String },
  items: [{
    productId: { type: Schema.Types.ObjectId, ref: 'Product' },
    name: String,
    quantity: Number,
    unit: { type: String, enum: ['g', 'pcs'] },
    priceAtOrder: Number,
    unitSizeAtOrder: Number,
    subtotal: Number,
  }],
  estimatedTotal: { type: Number, required: true },
  address: {
    fullName: String,
    phone: String,
    houseNo: String,
    street: String,
    landmark: String,
    city: String,
    state: String,
    pincode: String,
    directions: String,
  },
  status: { type: String, enum: ['placed', 'acknowledged', 'fulfilled', 'cancelled'], default: 'placed' },
  statusHistory: [{
    status: String,
    changedAt: { type: Date, default: Date.now },
    changedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  }],
  adminNotes: { type: String, maxlength: 500 },
  whatsappSent: { type: Boolean, default: false },
}, { timestamps: true });

OrderSchema.index({ customerId: 1, createdAt: -1 });
OrderSchema.index({ status: 1, createdAt: -1 });

export const Order: Model<IOrder> =
  mongoose.models.Order || mongoose.model<IOrder>('Order', OrderSchema);


// ─── COUNTER (Sequential Order IDs) ─────────────────────────────────────────
const CounterSchema = new Schema({
  _id: String,
  seq: { type: Number, default: 0 },
});

export const Counter =
  mongoose.models.Counter || mongoose.model('Counter', CounterSchema);


// ─── SETTINGS ────────────────────────────────────────────────────────────────
export interface ISettings extends Document {
  _id: any;
  shopName: string;
  shopPhone?: string;
  shopWhatsApp?: string;
  shopCity?: string;
  shopState?: string;
  weeklyNoticeHeadline?: string;
  weeklyNoticeSubtitle?: string;
  weeklyNoticeUpdatedAt?: Date;
  announcementText?: string;
}

const SettingsSchema = new Schema<ISettings>({
  _id: { type: String, default: 'global' },
  shopName: { type: String, default: 'Talheri Kissan' },
  shopPhone: String,
  shopWhatsApp: String,
  shopCity: String,
  shopState: String,
  weeklyNoticeHeadline: String,
  weeklyNoticeSubtitle: String,
  weeklyNoticeUpdatedAt: Date,
  announcementText: { type: String, default: '🌿 100% Organic · Handmade Fresh Every Week · Order via WhatsApp · Small Batch Made with Love · No Preservatives · No Chemicals' },
}, { timestamps: true });

export const Settings: Model<ISettings> =
  mongoose.models.Settings || mongoose.model<ISettings>('Settings', SettingsSchema);


// ─── AUDIT LOG ───────────────────────────────────────────────────────────────
const AuditLogSchema = new Schema({
  action: { type: String, required: true },
  adminId: { type: Schema.Types.ObjectId, ref: 'User' },
  adminEmail: String,
  targetType: String,
  targetId: Schema.Types.ObjectId,
  changes: Schema.Types.Mixed,
  createdAt: { type: Date, default: Date.now },
});

AuditLogSchema.index({ createdAt: -1 });
AuditLogSchema.index({ adminId: 1 });

export const AuditLog =
  mongoose.models.AuditLog || mongoose.model('AuditLog', AuditLogSchema);


// ─── BLOG POST ───────────────────────────────────────────────────────────────
export interface IBlogPost extends Document {
  mediaUrl: string;       // Cloudinary photo or video link
  mediaType: 'image' | 'video';
  caption: string;
  likesCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const BlogPostSchema = new Schema<IBlogPost>({
  mediaUrl: { type: String, required: true },
  mediaType: { type: String, enum: ['image', 'video'], required: true },
  caption: { type: String, required: true, maxlength: 1000 },
  likesCount: { type: Number, default: 0 },
}, { timestamps: true });

export const BlogPost: Model<IBlogPost> =
  mongoose.models.BlogPost || mongoose.model<IBlogPost>('BlogPost', BlogPostSchema);

