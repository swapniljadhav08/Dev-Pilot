--
-- PostgreSQL database dump
--

\restrict QzhPGF7ysBljDYHfyAMrjsjM7fKgqlRZ2dzayJR2XbZ6diMs6VSlPLU9czL8jdS

-- Dumped from database version 16.14
-- Dumped by pg_dump version 16.14

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: ai_chat_messages; Type: TABLE; Schema: public; Owner: devpilot
--

CREATE TABLE public.ai_chat_messages (
    id character varying(255) NOT NULL,
    content character varying(4000) NOT NULL,
    created_at timestamp(6) with time zone NOT NULL,
    role character varying(255) NOT NULL,
    user_id character varying(255) NOT NULL
);


ALTER TABLE public.ai_chat_messages OWNER TO devpilot;

--
-- Name: analytics_events; Type: TABLE; Schema: public; Owner: devpilot
--

CREATE TABLE public.analytics_events (
    id character varying(255) NOT NULL,
    actor_id character varying(255),
    created_at timestamp(6) with time zone NOT NULL,
    entity_id character varying(255),
    entity_type character varying(255) NOT NULL,
    event_type character varying(255) NOT NULL,
    metadata character varying(255)
);


ALTER TABLE public.analytics_events OWNER TO devpilot;

--
-- Name: channels; Type: TABLE; Schema: public; Owner: devpilot
--

CREATE TABLE public.channels (
    id character varying(255) NOT NULL,
    created_at timestamp(6) with time zone NOT NULL,
    description character varying(255),
    name character varying(255) NOT NULL,
    project_id character varying(255) NOT NULL
);


ALTER TABLE public.channels OWNER TO devpilot;

--
-- Name: doc_pages; Type: TABLE; Schema: public; Owner: devpilot
--

CREATE TABLE public.doc_pages (
    id character varying(255) NOT NULL,
    content character varying(10000) NOT NULL,
    created_at timestamp(6) with time zone NOT NULL,
    parent_id character varying(255),
    project_id character varying(255) NOT NULL,
    title character varying(255) NOT NULL,
    updated_at timestamp(6) with time zone NOT NULL
);


ALTER TABLE public.doc_pages OWNER TO devpilot;

--
-- Name: doc_versions; Type: TABLE; Schema: public; Owner: devpilot
--

CREATE TABLE public.doc_versions (
    id character varying(255) NOT NULL,
    author_email character varying(255) NOT NULL,
    content character varying(10000) NOT NULL,
    created_at timestamp(6) with time zone NOT NULL,
    page_id character varying(255) NOT NULL,
    version_number integer NOT NULL
);


ALTER TABLE public.doc_versions OWNER TO devpilot;

--
-- Name: epics; Type: TABLE; Schema: public; Owner: devpilot
--

CREATE TABLE public.epics (
    id character varying(255) NOT NULL,
    created_at timestamp(6) with time zone NOT NULL,
    description character varying(255),
    name character varying(255) NOT NULL,
    project_id character varying(255) NOT NULL,
    status character varying(255) NOT NULL
);


ALTER TABLE public.epics OWNER TO devpilot;

--
-- Name: messages; Type: TABLE; Schema: public; Owner: devpilot
--

CREATE TABLE public.messages (
    id character varying(255) NOT NULL,
    channel_id character varying(255) NOT NULL,
    content character varying(1000) NOT NULL,
    created_at timestamp(6) with time zone NOT NULL,
    sender_email character varying(255) NOT NULL
);


ALTER TABLE public.messages OWNER TO devpilot;

--
-- Name: notification_settings; Type: TABLE; Schema: public; Owner: devpilot
--

CREATE TABLE public.notification_settings (
    user_id character varying(255) NOT NULL,
    email_enabled boolean NOT NULL,
    in_app_enabled boolean NOT NULL
);


ALTER TABLE public.notification_settings OWNER TO devpilot;

--
-- Name: notifications; Type: TABLE; Schema: public; Owner: devpilot
--

CREATE TABLE public.notifications (
    id character varying(255) NOT NULL,
    created_at timestamp(6) with time zone NOT NULL,
    message character varying(255) NOT NULL,
    read boolean NOT NULL,
    recipient_id character varying(255) NOT NULL,
    title character varying(255) NOT NULL,
    type character varying(255) NOT NULL
);


ALTER TABLE public.notifications OWNER TO devpilot;

--
-- Name: organization_members; Type: TABLE; Schema: public; Owner: devpilot
--

CREATE TABLE public.organization_members (
    id character varying(255) NOT NULL,
    created_at timestamp(6) with time zone NOT NULL,
    organization_id character varying(255) NOT NULL,
    role character varying(255) NOT NULL,
    user_id character varying(255) NOT NULL,
    CONSTRAINT organization_members_role_check CHECK (((role)::text = ANY ((ARRAY['OWNER'::character varying, 'ADMIN'::character varying, 'MEMBER'::character varying])::text[])))
);


ALTER TABLE public.organization_members OWNER TO devpilot;

--
-- Name: organizations; Type: TABLE; Schema: public; Owner: devpilot
--

CREATE TABLE public.organizations (
    id character varying(255) NOT NULL,
    created_at timestamp(6) with time zone NOT NULL,
    name character varying(255) NOT NULL,
    slug character varying(255)
);


ALTER TABLE public.organizations OWNER TO devpilot;

--
-- Name: project_members; Type: TABLE; Schema: public; Owner: devpilot
--

CREATE TABLE public.project_members (
    id character varying(255) NOT NULL,
    created_at timestamp(6) with time zone NOT NULL,
    project_id character varying(255) NOT NULL,
    role character varying(255) NOT NULL,
    user_id character varying(255) NOT NULL
);


ALTER TABLE public.project_members OWNER TO devpilot;

--
-- Name: project_repository_links; Type: TABLE; Schema: public; Owner: devpilot
--

CREATE TABLE public.project_repository_links (
    id character varying(255) NOT NULL,
    created_at timestamp(6) with time zone NOT NULL,
    last_error character varying(255),
    name character varying(255) NOT NULL,
    owner character varying(255) NOT NULL,
    project_id character varying(255) NOT NULL,
    provider character varying(255) NOT NULL,
    repository_id character varying(255) NOT NULL,
    sync_status character varying(255) NOT NULL,
    updated_at timestamp(6) with time zone NOT NULL
);


ALTER TABLE public.project_repository_links OWNER TO devpilot;

--
-- Name: projects; Type: TABLE; Schema: public; Owner: devpilot
--

CREATE TABLE public.projects (
    id character varying(255) NOT NULL,
    created_at timestamp(6) with time zone NOT NULL,
    description character varying(255),
    name character varying(255) NOT NULL,
    organization_id character varying(255) NOT NULL
);


ALTER TABLE public.projects OWNER TO devpilot;

--
-- Name: repository_connections; Type: TABLE; Schema: public; Owner: devpilot
--

CREATE TABLE public.repository_connections (
    id character varying(255) NOT NULL,
    access_token character varying(255) NOT NULL,
    created_at timestamp(6) with time zone NOT NULL,
    owner_id character varying(255) NOT NULL,
    provider character varying(255) NOT NULL,
    updated_at timestamp(6) with time zone NOT NULL
);


ALTER TABLE public.repository_connections OWNER TO devpilot;

--
-- Name: repository_snapshots; Type: TABLE; Schema: public; Owner: devpilot
--

CREATE TABLE public.repository_snapshots (
    id character varying(255) NOT NULL,
    contributors integer,
    created_at timestamp(6) with time zone NOT NULL,
    default_branch character varying(255),
    last_synced_at character varying(255),
    latest_commit_message character varying(255),
    latest_commit_sha character varying(255),
    open_pull_requests integer,
    releases integer,
    repository_link_id character varying(255) NOT NULL
);


ALTER TABLE public.repository_snapshots OWNER TO devpilot;

--
-- Name: sprints; Type: TABLE; Schema: public; Owner: devpilot
--

CREATE TABLE public.sprints (
    id character varying(255) NOT NULL,
    created_at timestamp(6) with time zone NOT NULL,
    end_date timestamp(6) with time zone,
    name character varying(255) NOT NULL,
    project_id character varying(255) NOT NULL,
    start_date timestamp(6) with time zone,
    status character varying(255) NOT NULL
);


ALTER TABLE public.sprints OWNER TO devpilot;

--
-- Name: team_members; Type: TABLE; Schema: public; Owner: devpilot
--

CREATE TABLE public.team_members (
    id character varying(255) NOT NULL,
    created_at timestamp(6) with time zone NOT NULL,
    role character varying(255) NOT NULL,
    team_id character varying(255) NOT NULL,
    user_id character varying(255) NOT NULL
);


ALTER TABLE public.team_members OWNER TO devpilot;

--
-- Name: teams; Type: TABLE; Schema: public; Owner: devpilot
--

CREATE TABLE public.teams (
    id character varying(255) NOT NULL,
    created_at timestamp(6) with time zone NOT NULL,
    description character varying(255),
    name character varying(255) NOT NULL,
    organization_id character varying(255) NOT NULL
);


ALTER TABLE public.teams OWNER TO devpilot;

--
-- Name: users; Type: TABLE; Schema: public; Owner: devpilot
--

CREATE TABLE public.users (
    id character varying(255) NOT NULL,
    created_at timestamp(6) with time zone NOT NULL,
    email character varying(255) NOT NULL,
    full_name character varying(255) NOT NULL,
    password_hash character varying(255) NOT NULL
);


ALTER TABLE public.users OWNER TO devpilot;

--
-- Name: work_item_activity; Type: TABLE; Schema: public; Owner: devpilot
--

CREATE TABLE public.work_item_activity (
    id character varying(255) NOT NULL,
    created_at timestamp(6) with time zone NOT NULL,
    message character varying(255) NOT NULL,
    work_item_id character varying(255) NOT NULL
);


ALTER TABLE public.work_item_activity OWNER TO devpilot;

--
-- Name: work_item_comments; Type: TABLE; Schema: public; Owner: devpilot
--

CREATE TABLE public.work_item_comments (
    id character varying(255) NOT NULL,
    author_id character varying(255) NOT NULL,
    content character varying(4000) NOT NULL,
    created_at timestamp(6) with time zone NOT NULL,
    work_item_id character varying(255) NOT NULL
);


ALTER TABLE public.work_item_comments OWNER TO devpilot;

--
-- Name: work_items; Type: TABLE; Schema: public; Owner: devpilot
--

CREATE TABLE public.work_items (
    id character varying(255) NOT NULL,
    created_at timestamp(6) with time zone NOT NULL,
    created_by character varying(255) NOT NULL,
    description character varying(4000),
    priority character varying(255) NOT NULL,
    project_id character varying(255) NOT NULL,
    status character varying(255) NOT NULL,
    title character varying(255) NOT NULL,
    type character varying(255) NOT NULL,
    updated_at timestamp(6) with time zone NOT NULL,
    assignee_id character varying(255),
    bug_reproduction_steps character varying(4000),
    bug_severity character varying(255),
    due_date timestamp(6) with time zone,
    epic_id character varying(255),
    sprint_id character varying(255),
    story_points integer
);


ALTER TABLE public.work_items OWNER TO devpilot;

--
-- Name: ai_chat_messages ai_chat_messages_pkey; Type: CONSTRAINT; Schema: public; Owner: devpilot
--

ALTER TABLE ONLY public.ai_chat_messages
    ADD CONSTRAINT ai_chat_messages_pkey PRIMARY KEY (id);


--
-- Name: analytics_events analytics_events_pkey; Type: CONSTRAINT; Schema: public; Owner: devpilot
--

ALTER TABLE ONLY public.analytics_events
    ADD CONSTRAINT analytics_events_pkey PRIMARY KEY (id);


--
-- Name: channels channels_pkey; Type: CONSTRAINT; Schema: public; Owner: devpilot
--

ALTER TABLE ONLY public.channels
    ADD CONSTRAINT channels_pkey PRIMARY KEY (id);


--
-- Name: doc_pages doc_pages_pkey; Type: CONSTRAINT; Schema: public; Owner: devpilot
--

ALTER TABLE ONLY public.doc_pages
    ADD CONSTRAINT doc_pages_pkey PRIMARY KEY (id);


--
-- Name: doc_versions doc_versions_pkey; Type: CONSTRAINT; Schema: public; Owner: devpilot
--

ALTER TABLE ONLY public.doc_versions
    ADD CONSTRAINT doc_versions_pkey PRIMARY KEY (id);


--
-- Name: epics epics_pkey; Type: CONSTRAINT; Schema: public; Owner: devpilot
--

ALTER TABLE ONLY public.epics
    ADD CONSTRAINT epics_pkey PRIMARY KEY (id);


--
-- Name: messages messages_pkey; Type: CONSTRAINT; Schema: public; Owner: devpilot
--

ALTER TABLE ONLY public.messages
    ADD CONSTRAINT messages_pkey PRIMARY KEY (id);


--
-- Name: notification_settings notification_settings_pkey; Type: CONSTRAINT; Schema: public; Owner: devpilot
--

ALTER TABLE ONLY public.notification_settings
    ADD CONSTRAINT notification_settings_pkey PRIMARY KEY (user_id);


--
-- Name: notifications notifications_pkey; Type: CONSTRAINT; Schema: public; Owner: devpilot
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_pkey PRIMARY KEY (id);


--
-- Name: organization_members organization_members_pkey; Type: CONSTRAINT; Schema: public; Owner: devpilot
--

ALTER TABLE ONLY public.organization_members
    ADD CONSTRAINT organization_members_pkey PRIMARY KEY (id);


--
-- Name: organizations organizations_pkey; Type: CONSTRAINT; Schema: public; Owner: devpilot
--

ALTER TABLE ONLY public.organizations
    ADD CONSTRAINT organizations_pkey PRIMARY KEY (id);


--
-- Name: project_members project_members_pkey; Type: CONSTRAINT; Schema: public; Owner: devpilot
--

ALTER TABLE ONLY public.project_members
    ADD CONSTRAINT project_members_pkey PRIMARY KEY (id);


--
-- Name: project_repository_links project_repository_links_pkey; Type: CONSTRAINT; Schema: public; Owner: devpilot
--

ALTER TABLE ONLY public.project_repository_links
    ADD CONSTRAINT project_repository_links_pkey PRIMARY KEY (id);


--
-- Name: projects projects_pkey; Type: CONSTRAINT; Schema: public; Owner: devpilot
--

ALTER TABLE ONLY public.projects
    ADD CONSTRAINT projects_pkey PRIMARY KEY (id);


--
-- Name: repository_connections repository_connections_pkey; Type: CONSTRAINT; Schema: public; Owner: devpilot
--

ALTER TABLE ONLY public.repository_connections
    ADD CONSTRAINT repository_connections_pkey PRIMARY KEY (id);


--
-- Name: repository_snapshots repository_snapshots_pkey; Type: CONSTRAINT; Schema: public; Owner: devpilot
--

ALTER TABLE ONLY public.repository_snapshots
    ADD CONSTRAINT repository_snapshots_pkey PRIMARY KEY (id);


--
-- Name: sprints sprints_pkey; Type: CONSTRAINT; Schema: public; Owner: devpilot
--

ALTER TABLE ONLY public.sprints
    ADD CONSTRAINT sprints_pkey PRIMARY KEY (id);


--
-- Name: team_members team_members_pkey; Type: CONSTRAINT; Schema: public; Owner: devpilot
--

ALTER TABLE ONLY public.team_members
    ADD CONSTRAINT team_members_pkey PRIMARY KEY (id);


--
-- Name: teams teams_pkey; Type: CONSTRAINT; Schema: public; Owner: devpilot
--

ALTER TABLE ONLY public.teams
    ADD CONSTRAINT teams_pkey PRIMARY KEY (id);


--
-- Name: users uk6dotkott2kjsp8vw4d0m25fb7; Type: CONSTRAINT; Schema: public; Owner: devpilot
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT uk6dotkott2kjsp8vw4d0m25fb7 UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: devpilot
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: work_item_activity work_item_activity_pkey; Type: CONSTRAINT; Schema: public; Owner: devpilot
--

ALTER TABLE ONLY public.work_item_activity
    ADD CONSTRAINT work_item_activity_pkey PRIMARY KEY (id);


--
-- Name: work_item_comments work_item_comments_pkey; Type: CONSTRAINT; Schema: public; Owner: devpilot
--

ALTER TABLE ONLY public.work_item_comments
    ADD CONSTRAINT work_item_comments_pkey PRIMARY KEY (id);


--
-- Name: work_items work_items_pkey; Type: CONSTRAINT; Schema: public; Owner: devpilot
--

ALTER TABLE ONLY public.work_items
    ADD CONSTRAINT work_items_pkey PRIMARY KEY (id);


--
-- Name: idx_projects_org_id; Type: INDEX; Schema: public; Owner: devpilot
--

CREATE INDEX idx_projects_org_id ON public.projects USING btree (organization_id);


--
-- Name: idx_work_items_project_id; Type: INDEX; Schema: public; Owner: devpilot
--

CREATE INDEX idx_work_items_project_id ON public.work_items USING btree (project_id);


--
-- Name: idx_work_items_status; Type: INDEX; Schema: public; Owner: devpilot
--

CREATE INDEX idx_work_items_status ON public.work_items USING btree (status);


--
-- PostgreSQL database dump complete
--

\unrestrict QzhPGF7ysBljDYHfyAMrjsjM7fKgqlRZ2dzayJR2XbZ6diMs6VSlPLU9czL8jdS

