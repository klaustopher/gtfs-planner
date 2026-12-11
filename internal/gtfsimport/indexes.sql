-- Purpose-built for the queries in internal/db. Created after the bulk load.

-- Hot path: upcoming departures at a stop from a timestamp onward.
CREATE INDEX idx_stop_times_stop_dep ON stop_times(stop_id, departure_timestamp);

-- Parent-station joins and normalization.
CREATE INDEX idx_stops_parent ON stops(parent_station);

-- Bounding-box queries always filter location_type = 1.
CREATE INDEX idx_stops_geo ON stops(stop_lat, stop_lon) WHERE location_type = 1;

-- Case-/accent-insensitive station search. Covers child platforms too, which
-- the search resolves to their parent station.
CREATE INDEX idx_stops_name_fold ON stops(stop_name_fold);

-- routes -> trips -> stop_times joins.
CREATE INDEX idx_trips_route ON trips(route_id);
