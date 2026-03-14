-- Seed Data: Sample Gyms in San Francisco

INSERT INTO gyms (name, location) VALUES
  ('Equinox Sports Club', '747 Market St, San Francisco, CA 94103'),
  ('24 Hour Fitness', '1200 Van Ness Ave, San Francisco, CA 94109'),
  ('Fitness SF - SOMA', '1 Hawthorne St, San Francisco, CA 94105'),
  ('Barry''s Bootcamp', '302 King St, San Francisco, CA 94107'),
  ('Orangetheory Fitness', '2299 Market St, San Francisco, CA 94114')
ON CONFLICT DO NOTHING;
