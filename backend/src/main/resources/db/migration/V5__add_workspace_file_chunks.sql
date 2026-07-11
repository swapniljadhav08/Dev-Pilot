CREATE TABLE public.workspace_file_chunks (
    id character varying(255) NOT NULL,
    workspace_path character varying(255) NOT NULL,
    file_path character varying(255) NOT NULL,
    content character varying(10000) NOT NULL,
    chunk_size integer NOT NULL,
    embedding character varying(10000) NOT NULL,
    file_hash character varying(64) NOT NULL,
    index_version character varying(50) NOT NULL,
    last_indexed timestamp(6) with time zone NOT NULL
);

ALTER TABLE public.workspace_file_chunks OWNER TO devpilot;

ALTER TABLE ONLY public.workspace_file_chunks
    ADD CONSTRAINT workspace_file_chunks_pkey PRIMARY KEY (id);

CREATE INDEX idx_wfc_workspace ON public.workspace_file_chunks USING btree (workspace_path);
CREATE INDEX idx_wfc_file ON public.workspace_file_chunks USING btree (file_path);
