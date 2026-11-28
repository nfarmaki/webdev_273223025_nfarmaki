-- Prevent registration if the event has reached its capacity.
-- This trigger excludes the current user from the count to allow
-- the UNIQUE(user_id, event_id) constraint to handle duplicate 
-- registration attempts, which should ideally report "Already registered".
CREATE TRIGGER IF NOT EXISTS enforce_event_capacity
BEFORE INSERT ON registrations
FOR EACH ROW
BEGIN
  SELECT CASE
    WHEN (
      SELECT COUNT(*) FROM registrations 
      WHERE event_id = NEW.event_id 
      AND user_id != NEW.user_id
    ) >= (
      SELECT capacity FROM events WHERE id = NEW.event_id
    )
    THEN RAISE(ABORT, 'This event is full')
  END;
END;
