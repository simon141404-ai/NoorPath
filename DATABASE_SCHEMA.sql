-- NoorPath (নূরপথ) PostgreSQL Database Schema (Reference / Production Integration)
-- Supports optional user accounts, bookmarks, worship progress sync, and reviewed Islamic content publishing.

CREATE TYPE content_status AS ENUM (
  'draft',
  'editorial_review',
  'religious_review',
  'approved',
  'published'
);

CREATE TYPE user_role AS ENUM ('user', 'editor', 'scholar_reviewer', 'admin');

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  display_name TEXT,
  role user_role NOT NULL DEFAULT 'user',
  preferred_language TEXT NOT NULL DEFAULT 'bn' CHECK (preferred_language IN ('bn', 'en')),
  preferred_city TEXT NOT NULL DEFAULT 'dhaka',
  asr_method TEXT NOT NULL DEFAULT 'hanafi' CHECK (asr_method IN ('hanafi', 'standard')),
  calc_method TEXT NOT NULL DEFAULT 'karachi',
  theme TEXT NOT NULL DEFAULT 'system' CHECK (theme IN ('light', 'dark', 'system')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  author_or_publisher TEXT,
  edition TEXT,
  license_name TEXT NOT NULL,
  attribution_url TEXT,
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE content_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  content_type TEXT NOT NULL CHECK (content_type IN ('namaz', 'purification', 'hadith', 'dua', 'hajj', 'umrah')),
  category TEXT NOT NULL,
  title_bn TEXT NOT NULL,
  title_en TEXT NOT NULL,
  arabic_text TEXT,
  transliteration_bn TEXT,
  body_bn TEXT NOT NULL,
  body_en TEXT NOT NULL,
  grading TEXT,
  source_id UUID REFERENCES sources(id) ON DELETE RESTRICT,
  reference_locator TEXT,
  audio_url TEXT,
  status content_status NOT NULL DEFAULT 'draft',
  editorial_reviewer_id UUID REFERENCES users(id),
  scholar_reviewer_id UUID REFERENCES users(id),
  approved_at TIMESTAMPTZ,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT published_requires_source CHECK (status <> 'published' OR (source_id IS NOT NULL AND approved_at IS NOT NULL))
);

CREATE TABLE quran_metadata (
  surah_number INTEGER PRIMARY KEY CHECK (surah_number BETWEEN 1 AND 114),
  name_arabic TEXT NOT NULL,
  name_bn TEXT NOT NULL,
  name_en TEXT NOT NULL,
  meaning_bn TEXT NOT NULL,
  meaning_en TEXT NOT NULL,
  revelation_type TEXT NOT NULL CHECK (revelation_type IN ('meccan', 'medinan')),
  ayah_count INTEGER NOT NULL CHECK (ayah_count > 0),
  juz_start INTEGER NOT NULL CHECK (juz_start BETWEEN 1 AND 30)
);

CREATE TABLE bookmarks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  item_type TEXT NOT NULL CHECK (item_type IN ('ayah', 'surah', 'hadith', 'dua', 'lesson')),
  item_key TEXT NOT NULL,
  title_bn TEXT NOT NULL,
  title_en TEXT NOT NULL,
  route TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, item_type, item_key)
);

CREATE TABLE reading_and_lesson_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  progress_type TEXT NOT NULL CHECK (progress_type IN ('lesson', 'quran_surah', 'hajj_check')),
  item_key TEXT NOT NULL,
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  last_position TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, progress_type, item_key)
);

CREATE TABLE daily_worship_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  log_date DATE NOT NULL,
  fajr BOOLEAN NOT NULL DEFAULT FALSE,
  dhuhr BOOLEAN NOT NULL DEFAULT FALSE,
  asr BOOLEAN NOT NULL DEFAULT FALSE,
  maghrib BOOLEAN NOT NULL DEFAULT FALSE,
  isha BOOLEAN NOT NULL DEFAULT FALSE,
  quran_minutes INTEGER NOT NULL DEFAULT 0,
  dhikr_count INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, log_date)
);

CREATE TABLE review_audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  content_id UUID NOT NULL REFERENCES content_items(id) ON DELETE CASCADE,
  reviewer_id UUID REFERENCES users(id),
  from_status content_status NOT NULL,
  to_status content_status NOT NULL,
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_content_status_type ON content_items (status, content_type);
CREATE INDEX idx_bookmarks_user ON bookmarks (user_id, created_at DESC);
CREATE INDEX idx_worship_user_date ON daily_worship_logs (user_id, log_date DESC);
