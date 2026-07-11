CREATE TABLE public.cluster_events (
    id character varying(255) NOT NULL,
    event_type character varying(255) NOT NULL,
    target character varying(255) NOT NULL,
    payload character varying(10000) NOT NULL,
    sender_node_id character varying(255) NOT NULL,
    created_at timestamp(6) with time zone NOT NULL,
    expires_at timestamp(6) with time zone NOT NULL
);

ALTER TABLE public.cluster_events OWNER TO devpilot;

ALTER TABLE ONLY public.cluster_events
    ADD CONSTRAINT cluster_events_pkey PRIMARY KEY (id);

CREATE INDEX idx_ce_created ON public.cluster_events USING btree (created_at);
