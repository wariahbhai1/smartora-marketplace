-- Enforce one commission per order line and one SALE_CREDIT per seller/order.
-- Apply this migration before enabling PAYMENT_MODE=TEST.
CREATE UNIQUE INDEX IF NOT EXISTS commissions_order_item_id_unique
  ON commissions (order_item_id);

CREATE UNIQUE INDEX IF NOT EXISTS seller_ledgers_order_seller_entry_unique
  ON seller_ledgers (order_id, seller_id, entry_type)
  WHERE order_id IS NOT NULL;
