CREATE TABLE public.distributed_locks (
    lock_key character varying(255) NOT NULL,
    locked_by character varying(255) NOT NULL,
    expires_at timestamp(6) with time zone NOT NULL
);

ALTER TABLE public.distributed_locks OWNER TO devpilot;

ALTER TABLE ONLY public.distributed_locks
    ADD CONSTRAINT distributed_locks_pkey PRIMARY KEY (lock_key);
