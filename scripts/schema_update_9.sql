-- Edalkaup pipeline schema update #9
-- Run once in Supabase Dashboard → SQL Editor → New query → paste → Run
-- Project: fakjyfokweehxsonfbez
--
-- Optional per-car VAT subtitle under the listed price.
-- vat_label is 'm/VSK', '+ VSK', or 'none', or NULL.
-- NULL keeps the current category fallback: pickups show «m/VSK»,
-- vans show «+ VSK», and every other body type shows the price alone.
-- An explicit value always wins, including «+ VSK» on a pickup.
-- The public site treats a missing column the same as NULL: use the fallback.
-- Re-running this script does not update any listing.

ALTER TABLE cars ADD COLUMN IF NOT EXISTS vat_label text;

ALTER TABLE cars DROP CONSTRAINT IF EXISTS cars_vat_label_check;
ALTER TABLE cars ADD CONSTRAINT cars_vat_label_check
  CHECK (vat_label IS NULL OR vat_label IN ('m/VSK', '+ VSK', 'none'));

NOTIFY pgrst, 'reload schema';
