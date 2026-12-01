import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

// 1. Users
export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  passwordSalt: text('password_salt').notNull(),
  fullName: text('full_name').notNull(),
  phone: text('phone'),
  countryCode: text('country_code').notNull().default('IN'),
  preferredCurrency: text('preferred_currency').notNull().default('INR'),
  role: text('role').notNull().default('BUYER'),
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

// Sessions are server-side so tokens can be verified and revoked.
export const sessions = sqliteTable('sessions', {
  id: text('id').primaryKey(),
  userId: text('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  tokenHash: text('token_hash').notNull().unique(),
  expiresAt: text('expires_at').notNull(),
  createdAt: text('created_at').notNull(),
});

// 2. Sellers
export const sellers = sqliteTable('sellers', {
  id: text('id').primaryKey(),
  userId: text('user_id')
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: 'cascade' }),
  businessName: text('business_name').notNull(),
  businessType: text('business_type').notNull().default('INDIVIDUAL'),
  taxId: text('tax_id'),
  countryCode: text('country_code').notNull().default('IN'),
  payoutCurrency: text('payout_currency').notNull().default('INR'),
  commissionRateBps: integer('commission_rate_bps').notNull().default(1000),
  kycStatus: text('kyc_status').notNull().default('PENDING'),
  approvedBy: text('approved_by'),
  approvedAt: text('approved_at'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

// 3. Stores
export const stores = sqliteTable('stores', {
  id: text('id').primaryKey(),
  sellerId: text('seller_id')
    .notNull()
    .unique()
    .references(() => sellers.id, { onDelete: 'cascade' }),
  storeName: text('store_name').notNull(),
  slug: text('slug').notNull().unique(),
  logoUrl: text('logo_url'),
  description: text('description'),
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(false),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

// 4. Categories
export const categories = sqliteTable('categories', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  description: text('description'),
  imageUrl: text('image_url'),
  commissionOverrideBps: integer('commission_override_bps'),
  isVisible: integer('is_visible', { mode: 'boolean' }).notNull().default(true),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: text('created_at').notNull(),
});

// 5. Products
export const products = sqliteTable('products', {
  id: text('id').primaryKey(),
  sellerId: text('seller_id')
    .notNull()
    .references(() => sellers.id, { onDelete: 'cascade' }),
  storeId: text('store_id')
    .notNull()
    .references(() => stores.id, { onDelete: 'cascade' }),
  categoryId: text('category_id')
    .notNull()
    .references(() => categories.id),
  sku: text('sku').notNull().unique(),
  title: text('title').notNull(),
  slug: text('slug').notNull().unique(),
  description: text('description'),
  productType: text('product_type').notNull(),
  priceMinor: integer('price_minor').notNull(),
  currency: text('currency').notNull().default('INR'),
  shippingFeeMinor: integer('shipping_fee_minor').notNull().default(0),
  digitalAssetKey: text('digital_asset_key'),
  digitalFileName: text('digital_file_name'),
  approvalStatus: text('approval_status').notNull().default('PENDING'),
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(false),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

// 6. Product Images
export const productImages = sqliteTable('product_images', {
  id: text('id').primaryKey(),
  productId: text('product_id')
    .notNull()
    .references(() => products.id, { onDelete: 'cascade' }),
  url: text('url').notNull(),
  altText: text('alt_text'),
  sortOrder: integer('sort_order').notNull().default(0),
});

// 7. Inventory and product variations
export const inventory = sqliteTable('inventory', {
  id: text('id').primaryKey(),
  productId: text('product_id')
    .notNull()
    .references(() => products.id, { onDelete: 'cascade' }),
  variantLabel: text('variant_label').notNull().default('Standard'),
  size: text('size'),
  color: text('color'),
  stockQuantity: integer('stock_quantity').notNull().default(0),
  updatedAt: text('updated_at').notNull(),
});

// 8. Orders
export const orders = sqliteTable('orders', {
  id: text('id').primaryKey(),
  orderNumber: text('order_number').notNull().unique(),
  buyerId: text('buyer_id')
    .notNull()
    .references(() => users.id),
  status: text('status').notNull().default('PENDING_PAYMENT'),
  currency: text('currency').notNull().default('INR'),
  subtotalMinor: integer('subtotal_minor').notNull(),
  shippingMinor: integer('shipping_minor').notNull().default(0),
  discountMinor: integer('discount_minor').notNull().default(0),
  totalMinor: integer('total_minor').notNull(),
  shippingAddressJson: text('shipping_address_json'),
  shippingStatus: text('shipping_status').default('NOT_SHIPPED'),
  trackingNumber: text('tracking_number'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

// 9. Order Items
export const orderItems = sqliteTable('order_items', {
  id: text('id').primaryKey(),
  orderId: text('order_id')
    .notNull()
    .references(() => orders.id, { onDelete: 'cascade' }),
  productId: text('product_id')
    .notNull()
    .references(() => products.id),
  sellerId: text('seller_id')
    .notNull()
    .references(() => sellers.id),
  inventoryId: text('inventory_id'),
  titleSnapshot: text('title_snapshot').notNull(),
  productType: text('product_type').notNull(),
  quantity: integer('quantity').notNull(),
  unitPriceMinor: integer('unit_price_minor').notNull(),
  lineTotalMinor: integer('line_total_minor').notNull(),
});

// 10. Payments
export const payments = sqliteTable('payments', {
  id: text('id').primaryKey(),
  orderId: text('order_id')
    .notNull()
    .references(() => orders.id, { onDelete: 'cascade' }),
  provider: text('provider').notNull(),
  providerRef: text('provider_ref'),
  status: text('status').notNull().default('INITIATED'),
  amountMinor: integer('amount_minor').notNull(),
  currency: text('currency').notNull(),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

// 11. Commissions
export const commissions = sqliteTable('commissions', {
  id: text('id').primaryKey(),
  orderId: text('order_id')
    .notNull()
    .references(() => orders.id, { onDelete: 'cascade' }),
  orderItemId: text('order_item_id')
    .notNull()
    .references(() => orderItems.id, { onDelete: 'cascade' }),
  sellerId: text('seller_id')
    .notNull()
    .references(() => sellers.id),
  commissionRateBps: integer('commission_rate_bps').notNull(),
  grossMinor: integer('gross_minor').notNull(),
  platformFeeMinor: integer('platform_fee_minor').notNull(),
  sellerNetMinor: integer('seller_net_minor').notNull(),
  status: text('status').notNull().default('RECORDED'),
  createdAt: text('created_at').notNull(),
});

// 12. Seller Ledgers
export const sellerLedgers = sqliteTable('seller_ledgers', {
  id: text('id').primaryKey(),
  sellerId: text('seller_id')
    .notNull()
    .references(() => sellers.id, { onDelete: 'cascade' }),
  orderId: text('order_id').references(() => orders.id),
  payoutId: text('payout_id'),
  entryType: text('entry_type').notNull(),
  amountMinor: integer('amount_minor').notNull(),
  currency: text('currency').notNull().default('INR'),
  note: text('note'),
  createdAt: text('created_at').notNull(),
});

// 13. Payouts
export const payouts = sqliteTable('payouts', {
  id: text('id').primaryKey(),
  sellerId: text('seller_id')
    .notNull()
    .references(() => sellers.id),
  amountMinor: integer('amount_minor').notNull(),
  currency: text('currency').notNull(),
  status: text('status').notNull().default('PENDING'),
  referenceNote: text('reference_note'),
  processedBy: text('processed_by'),
  createdAt: text('created_at').notNull(),
  settledAt: text('settled_at'),
});

// 14. Refunds
export const refunds = sqliteTable('refunds', {
  id: text('id').primaryKey(),
  orderId: text('order_id')
    .notNull()
    .references(() => orders.id),
  buyerId: text('buyer_id')
    .notNull()
    .references(() => users.id),
  reason: text('reason').notNull(),
  amountMinor: integer('amount_minor').notNull(),
  status: text('status').notNull().default('REQUESTED'),
  reviewedBy: text('reviewed_by'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

// 15. Reviews
export const reviews = sqliteTable('reviews', {
  id: text('id').primaryKey(),
  productId: text('product_id')
    .notNull()
    .references(() => products.id, { onDelete: 'cascade' }),
  buyerId: text('buyer_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  rating: integer('rating').notNull(),
  comment: text('comment'),
  createdAt: text('created_at').notNull(),
});

// 16. Wishlists
export const wishlists = sqliteTable('wishlists', {
  id: text('id').primaryKey(),
  userId: text('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  productId: text('product_id')
    .notNull()
    .references(() => products.id, { onDelete: 'cascade' }),
  createdAt: text('created_at').notNull(),
});

// 17. Coupons
export const coupons = sqliteTable('coupons', {
  id: text('id').primaryKey(),
  code: text('code').notNull().unique(),
  discountPercent: integer('discount_percent').notNull(),
  maxDiscountMinor: integer('max_discount_minor'),
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
  expiresAt: text('expires_at'),
  createdAt: text('created_at').notNull(),
});

// 18. Notifications
export const notifications = sqliteTable('notifications', {
  id: text('id').primaryKey(),
  userId: text('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  body: text('body').notNull(),
  isRead: integer('is_read', { mode: 'boolean' }).notNull().default(false),
  createdAt: text('created_at').notNull(),
});

// 19. Support Tickets
export const supportTickets = sqliteTable('support_tickets', {
  id: text('id').primaryKey(),
  userId: text('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  subject: text('subject').notNull(),
  message: text('message').notNull(),
  status: text('status').notNull().default('OPEN'),
  createdAt: text('created_at').notNull(),
});

// 20. Security Audit Logs
export const auditLogs = sqliteTable('audit_logs', {
  id: text('id').primaryKey(),
  actorUserId: text('actor_user_id'),
  action: text('action').notNull(),
  targetType: text('target_type').notNull(),
  targetId: text('target_id').notNull(),
  metadataJson: text('metadata_json'),
  ipAddress: text('ip_address'),
  createdAt: text('created_at').notNull(),
});

// 21. Cart Items
export const cartItems = sqliteTable('cart_items', {
  id: text('id').primaryKey(),
  userId: text('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  productId: text('product_id')
    .notNull()
    .references(() => products.id, { onDelete: 'cascade' }),
  inventoryId: text('inventory_id'),
  quantity: integer('quantity').notNull().default(1),
  updatedAt: text('updated_at').notNull(),
});

// 22. Platform Settings
export const platformSettings = sqliteTable('platform_settings', {
  key: text('key').primaryKey(),
  valueJson: text('value_json').notNull(),
  updatedAt: text('updated_at').notNull(),
});
