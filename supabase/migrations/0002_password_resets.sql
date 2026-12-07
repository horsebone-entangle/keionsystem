CREATE TABLE password_resets (
  student_id text PRIMARY KEY REFERENCES members(student_id) ON DELETE CASCADE,
  token_hash text NOT NULL,
  expires_at bigint NOT NULL
);
ALTER TABLE password_resets ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE password_resets FROM PUBLIC;
DO $$
DECLARE role_name text;
BEGIN
  FOREACH role_name IN ARRAY ARRAY['anon','authenticated'] LOOP
    IF EXISTS(SELECT 1 FROM pg_roles WHERE rolname=role_name) THEN
      EXECUTE format('REVOKE ALL ON TABLE password_resets FROM %I',role_name);
    END IF;
  END LOOP;
END $$;
