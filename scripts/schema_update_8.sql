-- Edalkaup pipeline schema update #8
-- Run once in Supabase Dashboard → SQL Editor → New query → paste → Run
-- Project: fakjyfokweehxsonfbez
--
-- Optional YouTube review on a car detail page.
-- youtube_url stores a video id (11 characters), or NULL when the car has no review.
-- The public site treats a missing column and NULL the same: no embed.
-- Re-running this script does not update any listing.

ALTER TABLE cars ADD COLUMN IF NOT EXISTS youtube_url text;

NOTIFY pgrst, 'reload schema';
