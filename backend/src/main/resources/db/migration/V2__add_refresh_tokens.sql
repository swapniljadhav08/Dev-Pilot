CREATE TABLE public.refresh_tokens (
    id character varying(255) NOT NULL,
    token character varying(1000) NOT NULL,
    user_id character varying(255) NOT NULL,
    expiry timestamp(6) with time zone NOT NULL,
    revoked boolean NOT NULL DEFAULT false,
    used boolean NOT NULL DEFAULT false,
    parent_token_id character varying(255)
);

ALTER TABLE public.refresh_tokens OWNER TO devpilot;

ALTER TABLE ONLY public.refresh_tokens
    ADD CONSTRAINT refresh_tokens_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.refresh_tokens
    ADD CONSTRAINT refresh_tokens_token_key UNIQUE (token);

CREATE INDEX idx_rf_token ON public.refresh_tokens USING btree (token);
CREATE INDEX idx_rf_user ON public.refresh_tokens USING btree (user_id);
