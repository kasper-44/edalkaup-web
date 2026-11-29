-- Edalkaup pipeline schema update #8
-- Run once in Supabase Dashboard → SQL Editor → New query → paste → Run
-- Project: fakjyfokweehxsonfbez
--
-- VAT price subtitle is no longer implied by body type.
-- NULL / unset: no VSK line under the price.
-- true: «m/VSK».
-- false: «+ VSK» (listed price is without VAT).
--
-- The public site also keeps «+ VSK» on the four listings below from code
-- until this column is stored. A stored boolean always wins after this
-- script. Re-running only fills NULL on those four rows.

ALTER TABLE cars ADD COLUMN IF NOT EXISTS price_includes_vat boolean;

UPDATE cars
SET price_includes_vat = false
WHERE id IN (
  'c1cebbb5-0a1a-496a-9ef7-19953444e84e', -- Maxus Deliver 9 L2H2
  '4cfd459b-9ead-434f-bf03-8b76396e39d9', -- Maxus eDeliver 9 L2H2
  'a5e9830e-0b6c-4776-a56a-727964c807f8', -- Maxus eDeliver 9 L3H2
  'f3f4c0da-fec8-4d8b-9749-8eca50ffd153'  -- Ford Transit Custom L1H1
)
  AND price_includes_vat IS NULL;

NOTIFY pgrst, 'reload schema';
