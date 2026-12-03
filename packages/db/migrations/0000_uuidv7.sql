-- Custom SQL migration file, put your code below! --
-- UUIDv7 ids (A11): 48-bit Unix ms timestamp + random bits, so ids sort by creation time.
-- Postgres 17 has no built-in uuidv7(); Postgres 18 does, and its pg_catalog version takes precedence on the search path.
-- Built from gen_random_uuid() (v4, variant already set): overlay the timestamp on bytes 0-5, then flip the version
-- nibble from 4 (0100) to 7 (0111) by setting bits 52 and 53.
CREATE OR REPLACE FUNCTION uuidv7() RETURNS uuid
LANGUAGE sql VOLATILE PARALLEL SAFE AS $$
  SELECT encode(
    set_bit(
      set_bit(
        overlay(
          uuid_send(gen_random_uuid())
          PLACING substring(int8send((extract(epoch FROM clock_timestamp()) * 1000)::bigint) FROM 3)
          FROM 1 FOR 6
        ),
        52, 1
      ),
      53, 1
    ),
    'hex'
  )::uuid
$$;
