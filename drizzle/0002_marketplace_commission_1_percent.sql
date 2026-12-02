-- Marketplace's default commission is 1% (100 basis points).
-- Update the current seller rate where it still has the previous 10% default.
-- Historical commission rows are intentionally left unchanged.
UPDATE sellers
SET commission_rate_bps = 100
WHERE commission_rate_bps = 1000;

INSERT INTO platform_settings (key, value_json, updated_at)
VALUES ('marketplace_commission_rate_bps', '100', CURRENT_TIMESTAMP)
ON CONFLICT(key) DO NOTHING;
