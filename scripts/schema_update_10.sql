-- Edalkaup pipeline schema update #10
-- Run once in Supabase Dashboard → SQL Editor → New query → paste → Run
-- Project: fakjyfokweehxsonfbez
--
-- Two ADMIN-ONLY text columns on cars. Neither is ever shown publicly.
--   source_url     link to the original source listing (http:// or https://).
--                  The column may already exist (the sync scripts have always
--                  written it); this is then a no-op for it.
--   internal_note  purchase price and private notes.
-- Both are nullable and unset on every existing row, so listings do not change.
-- The admin API (/api/admin/cars) is the only reader and writer. The public
-- site strips both keys from every row it loads; see src/lib/adminOnlyFields.ts.
-- Re-running this script does not update any listing.

ALTER TABLE cars ADD COLUMN IF NOT EXISTS source_url text;
ALTER TABLE cars ADD COLUMN IF NOT EXISTS internal_note text;

NOTIFY pgrst, 'reload schema';
