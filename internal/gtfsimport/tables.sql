-- Intentionally lean: only the columns internal/db reads, no CHECK/TYPEOF
-- constraints (those make strict importers abort on real feeds and slow bulk
-- inserts), WITHOUT ROWID for the text-PK tables.
--
-- The substr-based generated timestamp columns convert "HH:MM:SS" to seconds
-- since midnight and handle GTFS times >= 24:00:00 and single-digit hours
-- (e.g. "8:00:00").

CREATE TABLE stops (
	stop_id          TEXT PRIMARY KEY,
	stop_name        TEXT COLLATE NOCASE,
	stop_name_fold   TEXT,
	stop_lat         REAL,
	stop_lon         REAL,
	location_type    INTEGER,
	parent_station   TEXT,
	platform_code    TEXT,
	station_category INTEGER
) WITHOUT ROWID;

CREATE TABLE routes (
	route_id         TEXT PRIMARY KEY,
	route_short_name TEXT COLLATE NOCASE,
	route_long_name  TEXT COLLATE NOCASE,
	route_desc       TEXT,
	route_type       INTEGER,
	route_color      TEXT,
	route_text_color TEXT
) WITHOUT ROWID;

CREATE TABLE trips (
	trip_id       TEXT PRIMARY KEY,
	route_id      TEXT,
	service_id    TEXT,
	trip_headsign TEXT COLLATE NOCASE
) WITHOUT ROWID;

CREATE TABLE stop_times (
	trip_id             TEXT NOT NULL,
	stop_id             TEXT NOT NULL,
	stop_sequence       INTEGER NOT NULL,
	arrival_time        TEXT,
	departure_time      TEXT,
	arrival_timestamp   INTEGER GENERATED ALWAYS AS (
		CASE WHEN arrival_time IS NULL OR arrival_time = '' THEN NULL
		ELSE CAST(substr(arrival_time, 1, instr(arrival_time, ':') - 1) * 3600 +
		          substr(arrival_time, instr(arrival_time, ':') + 1, 2) * 60 +
		          substr(arrival_time, -2) AS INTEGER) END) STORED,
	departure_timestamp INTEGER GENERATED ALWAYS AS (
		CASE WHEN departure_time IS NULL OR departure_time = '' THEN NULL
		ELSE CAST(substr(departure_time, 1, instr(departure_time, ':') - 1) * 3600 +
		          substr(departure_time, instr(departure_time, ':') + 1, 2) * 60 +
		          substr(departure_time, -2) AS INTEGER) END) STORED,
	PRIMARY KEY (trip_id, stop_sequence)
) WITHOUT ROWID;

CREATE TABLE calendar (
	service_id TEXT PRIMARY KEY,
	monday     INTEGER,
	tuesday    INTEGER,
	wednesday  INTEGER,
	thursday   INTEGER,
	friday     INTEGER,
	saturday   INTEGER,
	sunday     INTEGER,
	start_date TEXT,
	end_date   TEXT
) WITHOUT ROWID;

CREATE TABLE calendar_dates (
	service_id     TEXT NOT NULL,
	date           TEXT NOT NULL,
	exception_type INTEGER NOT NULL,
	PRIMARY KEY (service_id, date)
) WITHOUT ROWID;
