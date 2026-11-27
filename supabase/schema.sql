CREATE TABLE public.parabellum_registrations (
  id TEXT PRIMARY KEY,
  challenge TEXT NOT NULL CHECK (challenge IN ('winter', 'run', 'team', 'bike')),
  captain TEXT NOT NULL,
  contact TEXT NOT NULL,
  team TEXT,
  member_two TEXT,
  member_three TEXT,
  category TEXT,
  created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX parabellum_registrations_unique_entry ON public.parabellum_registrations(challenge, lower(captain), contact);
ALTER TABLE public.parabellum_registrations ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.parabellum_registrations FROM anon, authenticated;
GRANT SELECT, INSERT ON public.parabellum_registrations TO service_role;
