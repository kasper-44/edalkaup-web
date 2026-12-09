-- Edalkaup pipeline schema update #10
-- Run once in Supabase Dashboard → SQL Editor → New query → paste → Run
-- Project: fakjyfokweehxsonfbez
--
-- Admin-only data for cars. Neither of these is ever shown publicly.
--
--   source_url     (on cars) link to the original source listing, http:// or https://.
--                  It very likely exists already (the sync scripts have always written it),
--                  so this is then a no-op. It is a public source-listing link, not a secret;
--                  the website strips it from every public page anyway.
--
--   internal_note  (in car_private) purchase price and private notes.
--                  It is NOT a column on cars. cars is readable with the public anon key,
--                  so a column there could be fetched straight from the Supabase REST API.
--                  car_private has row level security on, no policy for anon or
--                  authenticated, and all privileges revoked from both. Only the server-side
--                  admin API (service role key, which bypasses RLS) can read or write it.
--
-- Re-running this script is safe and does not change any listing or note.

ALTER TABLE cars ADD COLUMN IF NOT EXISTS source_url text;

CREATE TABLE IF NOT EXISTS car_private (
  car_id        uuid PRIMARY KEY REFERENCES cars(id) ON DELETE CASCADE,
  internal_note text,
  updated_at    timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE car_private ENABLE ROW LEVEL SECURITY;
-- Deliberately no CREATE POLICY: with RLS on and no policy, anon and authenticated see nothing.
REVOKE ALL ON TABLE car_private FROM anon, authenticated;

NOTIFY pgrst, 'reload schema';
