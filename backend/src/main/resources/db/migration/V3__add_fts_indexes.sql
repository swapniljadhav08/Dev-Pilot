CREATE INDEX idx_work_items_fts ON public.work_items USING gin(to_tsvector('english', coalesce(title, '') || ' ' || coalesce(description, '')));
CREATE INDEX idx_doc_pages_fts ON public.doc_pages USING gin(to_tsvector('english', coalesce(title, '') || ' ' || coalesce(content, '')));
CREATE INDEX idx_repo_links_fts ON public.project_repository_links USING gin(to_tsvector('english', coalesce(name, '') || ' ' || coalesce(owner, '')));
