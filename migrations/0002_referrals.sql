-- Referrals: every signup gets a share code; a signup that arrived through one records who sent it.
ALTER TABLE waitlist ADD COLUMN ref_code TEXT;
ALTER TABLE waitlist ADD COLUMN referred_by INTEGER;
UPDATE waitlist SET ref_code = lower(hex(randomblob(4))) WHERE ref_code IS NULL;
CREATE UNIQUE INDEX waitlist_ref_code ON waitlist (ref_code);
