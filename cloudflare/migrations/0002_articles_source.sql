-- Add source tracking to articles so GitHub seed sync never overwrites articles created/edited via Admin Dashboard
ALTER TABLE articles
  ADD COLUMN source TEXT NOT NULL DEFAULT 'seed'
  CHECK (source IN ('seed', 'admin'));

CREATE INDEX IF NOT EXISTS idx_articles_source ON articles(source);
