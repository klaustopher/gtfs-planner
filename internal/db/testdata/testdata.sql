-- Test data for gtfs-planner database tests
--
-- This file contains minimal test data to support all test cases.
-- Each section documents which test(s) it supports.

-- ============================================================================
-- STOPS
-- ============================================================================

-- Berlin area stations for TestGetStops, TestGetStationDetails, TestSearchStations
-- (52.4-52.6 lat, 13.3-13.5 lon)
INSERT INTO stops (stop_id, stop_name, stop_name_fold, stop_lat, stop_lon, location_type, parent_station, station_category) VALUES
    ('berlin_parent_1', 'Berlin Hauptbahnhof', 'berlin hauptbahnhof', 52.525, 13.369, 1, NULL, 1),
    ('berlin_child_1a', 'Berlin Hauptbahnhof Gleis 1', 'berlin hauptbahnhof gleis 1', 52.525, 13.369, 0, 'berlin_parent_1', NULL),
    ('berlin_parent_2', 'Berlin Alexanderplatz', 'berlin alexanderplatz', 52.521, 13.411, 1, NULL, 1),
    ('berlin_child_2a', 'Berlin Alexanderplatz U2', 'berlin alexanderplatz u2', 52.521, 13.411, 0, 'berlin_parent_2', NULL),
    ('berlin_parent_3', 'Berlin Friedrichstraße', 'berlin friedrichstrasse', 52.520, 13.387, 1, NULL, 1);

-- Siegen area stations for TestGetUpcomingTrips (50.8-51.0 lat, 8.0-8.4 lon)
INSERT INTO stops (stop_id, stop_name, stop_name_fold, stop_lat, stop_lon, location_type, parent_station, station_category) VALUES
    ('siegen_parent_1', 'Siegen Hauptbahnhof', 'siegen hauptbahnhof', 50.875, 8.015, 1, NULL, 3),
    ('siegen_child_1a', 'Siegen Hauptbahnhof Gleis 1', 'siegen hauptbahnhof gleis 1', 50.875, 8.015, 0, 'siegen_parent_1', NULL);

-- Station for TestCalendarWeekdayFiltering
-- Station 610626 (Haunstetten, Nord)
INSERT INTO stops (stop_id, stop_name, stop_name_fold, stop_lat, stop_lon, location_type, parent_station, station_category) VALUES
    ('610626', 'Haunstetten, Nord', 'haunstetten, nord', 48.333, 10.900, 1, NULL, 2);

-- Station for TestCalendarDateExclusion
-- Station 32830 (Blumenthal, Schule)
INSERT INTO stops (stop_id, stop_name, stop_name_fold, stop_lat, stop_lon, location_type, parent_station, station_category) VALUES
    ('32830', 'Blumenthal, Schule', 'blumenthal, schule', 51.500, 8.200, 1, NULL, 2);

-- Station for TestCalendarDateAddition
-- Station 278696 (Neustadt (b Coburg))
INSERT INTO stops (stop_id, stop_name, stop_name_fold, stop_lat, stop_lon, location_type, parent_station, station_category) VALUES
    ('278696', 'Neustadt (b Coburg)', 'neustadt (b coburg)', 50.330, 11.120, 1, NULL, 2);

-- Station for TestOvernightTrips
-- Station 494889 (Augsburg, Königsplatz)
INSERT INTO stops (stop_id, stop_name, stop_name_fold, stop_lat, stop_lon, location_type, parent_station, station_category) VALUES
    ('494889', 'Augsburg, Königsplatz', 'augsburg, konigsplatz', 48.365, 10.895, 1, NULL, 3);

-- Station for TestExcludeTripsEndingAtStation
-- Station 419232 (Siegen ZOB)
INSERT INTO stops (stop_id, stop_name, stop_name_fold, stop_lat, stop_lon, location_type, parent_station, station_category) VALUES
    ('419232', 'Siegen ZOB', 'siegen zob', 50.877, 8.019, 1, NULL, 3);

-- Additional stations needed as trip endpoints
INSERT INTO stops (stop_id, stop_name, stop_name_fold, stop_lat, stop_lon, location_type, parent_station, station_category) VALUES
    ('end_station_1', 'Endstation Eins', 'endstation eins', 48.400, 10.950, 1, NULL, 2),
    ('end_station_2', 'Endstation Zwei', 'endstation zwei', 51.550, 8.250, 1, NULL, 2),
    ('end_station_3', 'Endstation Drei', 'endstation drei', 50.380, 11.170, 1, NULL, 2),
    ('end_station_4', 'Endstation Vier', 'endstation vier', 48.420, 10.940, 1, NULL, 3),
    ('start_station_1', 'Startstation Eins', 'startstation eins', 50.850, 8.000, 1, NULL, 3),
    ('siegen_upstream', 'Siegen Upstream Station', 'siegen upstream station', 50.860, 8.010, 1, NULL, 3);

-- ============================================================================
-- ROUTES
-- ============================================================================

-- Routes for various tests
INSERT INTO routes (route_id, route_short_name, route_long_name, route_type, route_color, route_text_color) VALUES
    ('route_berlin_1', 'S1', 'S-Bahn Linie 1', 1, 'DB71AC', 'FFFFFF'),
    ('route_berlin_2', 'U2', 'U-Bahn Linie 2', 1, 'FF6600', 'FFFFFF'),
    ('route_siegen_1', 'Bus 1', 'Siegener Buslinie 1', 3, '00AA00', 'FFFFFF'),
    ('route_191', 'R191', 'Regionalbahn 191', 2, '0066CC', 'FFFFFF'),
    ('route_101', 'R101', 'Regionalbahn 101', 2, 'CC0066', 'FFFFFF'),
    ('route_1030', 'R1030', 'Regionalbahn 1030', 2, '006633', 'FFFFFF'),
    ('route_940', 'N940', 'Nachtbus 940', 3, '333366', 'FFFFFF'),
    ('route_sb4', 'SB4', 'Schnellbus 4', 3, 'FF9900', 'FFFFFF'),
    ('route_c105', 'C105', 'Citybus 105', 3, '009999', 'FFFFFF');

-- ============================================================================
-- CALENDAR (Regular weekly schedules)
-- ============================================================================

-- Service for Berlin routes (daily)
INSERT INTO calendar (service_id, monday, tuesday, wednesday, thursday, friday, saturday, sunday, start_date, end_date) VALUES
    ('service_berlin', 1, 1, 1, 1, 1, 1, 1, '20250101', '20261231');

-- Service for Siegen routes (daily)
INSERT INTO calendar (service_id, monday, tuesday, wednesday, thursday, friday, saturday, sunday, start_date, end_date) VALUES
    ('service_siegen', 1, 1, 1, 1, 1, 1, 1, '20250101', '20261231');

-- Service 191: Mon-Fri only, valid 2026-01-07 to 2026-01-19
-- For TestCalendarWeekdayFiltering
INSERT INTO calendar (service_id, monday, tuesday, wednesday, thursday, friday, saturday, sunday, start_date, end_date) VALUES
    ('191', 1, 1, 1, 1, 1, 0, 0, '20260107', '20260119');

-- Service 101: Tue and Fri only, valid 2025-12-23 to 2026-01-16
-- For TestCalendarDateExclusion
INSERT INTO calendar (service_id, monday, tuesday, wednesday, thursday, friday, saturday, sunday, start_date, end_date) VALUES
    ('101', 0, 1, 0, 0, 1, 0, 0, '20251223', '20260116');

-- Service 1030: Thu and Fri only, valid 2025-12-25 to 2026-01-05
-- For TestCalendarDateAddition
INSERT INTO calendar (service_id, monday, tuesday, wednesday, thursday, friday, saturday, sunday, start_date, end_date) VALUES
    ('1030', 0, 0, 0, 1, 1, 0, 0, '20251225', '20260105');

-- Service 940: Sunday only, valid 2025-12-20 to 2026-01-19
-- For TestOvernightTrips
INSERT INTO calendar (service_id, monday, tuesday, wednesday, thursday, friday, saturday, sunday, start_date, end_date) VALUES
    ('940', 0, 0, 0, 0, 0, 0, 1, '20251220', '20260119');

-- ============================================================================
-- CALENDAR_DATES (Exceptions to regular schedules)
-- ============================================================================

-- Exception for Service 101: Remove service on 2025-12-26 (Friday)
-- For TestCalendarDateExclusion
INSERT INTO calendar_dates (service_id, date, exception_type) VALUES
    ('101', '20251226', 2);

-- Exception for Service 1030: Add service on 2026-01-05 (Monday)
-- For TestCalendarDateAddition
INSERT INTO calendar_dates (service_id, date, exception_type) VALUES
    ('1030', '20260105', 1);

-- ============================================================================
-- TRIPS
-- ============================================================================

-- Trips for Berlin (daily service)
INSERT INTO trips (trip_id, route_id, service_id, trip_headsign) VALUES
    ('trip_berlin_1', 'route_berlin_1', 'service_berlin', 'Oranienburg'),
    ('trip_berlin_2', 'route_berlin_2', 'service_berlin', 'Ruhleben');

-- Trips for Siegen (daily service)
INSERT INTO trips (trip_id, route_id, service_id, trip_headsign) VALUES
    ('trip_siegen_1', 'route_siegen_1', 'service_siegen', 'Siegen ZOB');

-- Trip 1036941 for TestCalendarWeekdayFiltering
-- Departs from station 610626 at 08:34:00, service 191 (Mon-Fri)
INSERT INTO trips (trip_id, route_id, service_id, trip_headsign) VALUES
    ('1036941', 'route_191', '191', 'Endstation Eins');

-- Trip 154627 for TestCalendarDateExclusion
-- Departs from station 32830 at 08:27:00, service 101 (Tue, Fri)
INSERT INTO trips (trip_id, route_id, service_id, trip_headsign) VALUES
    ('154627', 'route_101', '101', 'Endstation Zwei');

-- Trip 991667 for TestCalendarDateAddition
-- Departs from station 278696 at 10:07:00, service 1030 (Thu, Fri + exception Mon 2026-01-05)
INSERT INTO trips (trip_id, route_id, service_id, trip_headsign) VALUES
    ('991667', 'route_1030', '1030', 'Endstation Drei');

-- Trip 1214020 for TestOvernightTrips
-- Departs from station 494889 at 24:05:00, service 940 (Sunday)
INSERT INTO trips (trip_id, route_id, service_id, trip_headsign) VALUES
    ('1214020', 'route_940', '940', 'Endstation Vier');

-- Trip 1014198 for TestExcludeTripsEndingAtStation (should be EXCLUDED - ends at 419232)
-- This trip ENDS at Siegen ZOB
INSERT INTO trips (trip_id, route_id, service_id, trip_headsign) VALUES
    ('1014198', 'route_sb4', '191', 'Siegen ZOB');

-- Trip 1493872 for TestExcludeTripsEndingAtStation (should be INCLUDED - starts at 419232)
-- This trip STARTS at Siegen ZOB
INSERT INTO trips (trip_id, route_id, service_id, trip_headsign) VALUES
    ('1493872', 'route_c105', '191', 'Endstation Eins');

-- ============================================================================
-- STOP_TIMES
-- ============================================================================

-- Stop times for Berlin trips
INSERT INTO stop_times (trip_id, arrival_time, departure_time, stop_id, stop_sequence) VALUES
    ('trip_berlin_1', '08:00:00', '08:01:00', 'berlin_parent_1', 0),
    ('trip_berlin_1', '08:10:00', '08:11:00', 'berlin_parent_2', 1),
    ('trip_berlin_1', '08:20:00', '08:21:00', 'berlin_parent_3', 2),
    ('trip_berlin_2', '09:00:00', '09:01:00', 'berlin_parent_2', 0),
    ('trip_berlin_2', '09:15:00', '09:16:00', 'berlin_parent_1', 1);

-- Stop times for Siegen trips
INSERT INTO stop_times (trip_id, arrival_time, departure_time, stop_id, stop_sequence) VALUES
    ('trip_siegen_1', '08:00:00', '08:01:00', 'siegen_parent_1', 0),
    ('trip_siegen_1', '08:30:00', '08:30:00', '419232', 1);

-- Stop times for trip 1036941 (TestCalendarWeekdayFiltering)
-- Departs from 610626 at 08:34, ends at end_station_1
INSERT INTO stop_times (trip_id, arrival_time, departure_time, stop_id, stop_sequence) VALUES
    ('1036941', '08:30:00', '08:34:00', '610626', 0),
    ('1036941', '08:45:00', '08:46:00', 'end_station_1', 1);

-- Stop times for trip 154627 (TestCalendarDateExclusion)
-- Departs from 32830 at 08:27, ends at end_station_2
INSERT INTO stop_times (trip_id, arrival_time, departure_time, stop_id, stop_sequence) VALUES
    ('154627', '08:25:00', '08:27:00', '32830', 0),
    ('154627', '08:55:00', '08:55:00', 'end_station_2', 1);

-- Stop times for trip 991667 (TestCalendarDateAddition)
-- Departs from 278696 at 10:07, ends at end_station_3
INSERT INTO stop_times (trip_id, arrival_time, departure_time, stop_id, stop_sequence) VALUES
    ('991667', '10:05:00', '10:07:00', '278696', 0),
    ('991667', '10:35:00', '10:35:00', 'end_station_3', 1);

-- Stop times for trip 1214020 (TestOvernightTrips)
-- Departs from 494889 at 24:05:00 (after midnight, Sunday's service)
INSERT INTO stop_times (trip_id, arrival_time, departure_time, stop_id, stop_sequence) VALUES
    ('1214020', '24:00:00', '24:05:00', '494889', 0),
    ('1214020', '24:35:00', '24:35:00', 'end_station_4', 1);

-- Stop times for trip 1014198 (TestExcludeTripsEndingAtStation - ENDS at 419232)
-- This trip should be EXCLUDED because 419232 is the final stop
INSERT INTO stop_times (trip_id, arrival_time, departure_time, stop_id, stop_sequence) VALUES
    ('1014198', '10:00:00', '10:01:00', 'start_station_1', 0),
    ('1014198', '10:15:00', '10:16:00', 'siegen_upstream', 1),
    ('1014198', '10:39:00', '10:39:00', '419232', 2);

-- Stop times for trip 1493872 (TestExcludeTripsEndingAtStation - STARTS at 419232)
-- This trip should be INCLUDED because 419232 is the first stop
INSERT INTO stop_times (trip_id, arrival_time, departure_time, stop_id, stop_sequence) VALUES
    ('1493872', '10:20:00', '10:24:00', '419232', 0),
    ('1493872', '10:35:00', '10:36:00', 'siegen_upstream', 1),
    ('1493872', '10:50:00', '10:50:00', 'end_station_1', 2);

-- ============================================================================
-- MIDNIGHT BOUNDARY TEST DATA
-- ============================================================================
-- Test data to validate that trip loading works correctly across day boundaries

-- Station for midnight boundary tests
INSERT INTO stops (stop_id, stop_name, stop_name_fold, stop_lat, stop_lon, location_type, parent_station, station_category) VALUES
    ('midnight_test', 'Midnight Test Station', 'midnight test station', 50.500, 8.500, 1, NULL, 3),
    ('midnight_end_1', 'Midnight End Station 1', 'midnight end station 1', 50.550, 8.550, 1, NULL, 3),
    ('midnight_end_2', 'Midnight End Station 2', 'midnight end station 2', 50.560, 8.560, 1, NULL, 3);

-- Route for midnight boundary tests
INSERT INTO routes (route_id, route_short_name, route_long_name, route_type, route_color) VALUES
    ('route_midnight', 'N1', 'Night Line 1', 3, 'FF00FF');

-- Service runs daily from 2026-01-01 to 2026-01-10
INSERT INTO calendar (service_id, monday, tuesday, wednesday, thursday, friday, saturday, sunday, start_date, end_date) VALUES
    ('service_midnight', 1, 1, 1, 1, 1, 1, 1, '20260101', '20260110');

-- Trips with various times around midnight
INSERT INTO trips (trip_id, route_id, service_id, trip_headsign) VALUES
    ('trip_2300', 'route_midnight', 'service_midnight', 'Late Night Trip 23:00'),
    ('trip_2330', 'route_midnight', 'service_midnight', 'Late Night Trip 23:30'),
    ('trip_2350', 'route_midnight', 'service_midnight', 'Late Night Trip 23:50'),
    ('trip_2355', 'route_midnight', 'service_midnight', 'Late Night Trip 23:55'),
    ('trip_2400', 'route_midnight', 'service_midnight', 'Overnight Trip 24:00'),
    ('trip_2430', 'route_midnight', 'service_midnight', 'Overnight Trip 24:30'),
    ('trip_2500', 'route_midnight', 'service_midnight', 'Overnight Trip 25:00'),
    ('trip_2530', 'route_midnight', 'service_midnight', 'Overnight Trip 25:30'),
    ('trip_2600', 'route_midnight', 'service_midnight', 'Overnight Trip 26:00'),
    ('trip_0000', 'route_midnight', 'service_midnight', 'Midnight Trip 00:00'),
    ('trip_0030', 'route_midnight', 'service_midnight', 'Early Morning Trip 00:30'),
    ('trip_0100', 'route_midnight', 'service_midnight', 'Early Morning Trip 01:00'),
    ('trip_0130', 'route_midnight', 'service_midnight', 'Early Morning Trip 01:30'),
    ('trip_0200', 'route_midnight', 'service_midnight', 'Early Morning Trip 02:00'),
    ('trip_0600', 'route_midnight', 'service_midnight', 'Morning Trip 06:00');

-- Stop times for all midnight boundary trips
INSERT INTO stop_times (trip_id, arrival_time, departure_time, stop_id, stop_sequence) VALUES
    ('trip_2300', '23:00:00', '23:00:00', 'midnight_test', 0),
    ('trip_2300', '23:15:00', '23:15:00', 'midnight_end_1', 1),
    ('trip_2330', '23:30:00', '23:30:00', 'midnight_test', 0),
    ('trip_2330', '23:45:00', '23:45:00', 'midnight_end_1', 1),
    ('trip_2350', '23:50:00', '23:50:00', 'midnight_test', 0),
    ('trip_2350', '24:05:00', '24:05:00', 'midnight_end_1', 1),
    ('trip_2355', '23:55:00', '23:55:00', 'midnight_test', 0),
    ('trip_2355', '24:10:00', '24:10:00', 'midnight_end_1', 1),
    ('trip_2400', '24:00:00', '24:00:00', 'midnight_test', 0),
    ('trip_2400', '24:20:00', '24:20:00', 'midnight_end_1', 1),
    ('trip_2430', '24:30:00', '24:30:00', 'midnight_test', 0),
    ('trip_2430', '24:50:00', '24:50:00', 'midnight_end_1', 1),
    ('trip_2500', '25:00:00', '25:00:00', 'midnight_test', 0),
    ('trip_2500', '25:20:00', '25:20:00', 'midnight_end_1', 1),
    ('trip_2530', '25:30:00', '25:30:00', 'midnight_test', 0),
    ('trip_2530', '25:50:00', '25:50:00', 'midnight_end_1', 1),
    ('trip_2600', '26:00:00', '26:00:00', 'midnight_test', 0),
    ('trip_2600', '26:20:00', '26:20:00', 'midnight_end_1', 1),
    ('trip_0000', '00:00:00', '00:00:00', 'midnight_test', 0),
    ('trip_0000', '00:20:00', '00:20:00', 'midnight_end_2', 1),
    ('trip_0030', '00:30:00', '00:30:00', 'midnight_test', 0),
    ('trip_0030', '00:50:00', '00:50:00', 'midnight_end_2', 1),
    ('trip_0100', '01:00:00', '01:00:00', 'midnight_test', 0),
    ('trip_0100', '01:20:00', '01:20:00', 'midnight_end_2', 1),
    ('trip_0130', '01:30:00', '01:30:00', 'midnight_test', 0),
    ('trip_0130', '01:50:00', '01:50:00', 'midnight_end_2', 1),
    ('trip_0200', '02:00:00', '02:00:00', 'midnight_test', 0),
    ('trip_0200', '02:20:00', '02:20:00', 'midnight_end_2', 1),
    ('trip_0600', '06:00:00', '06:00:00', 'midnight_test', 0),
    ('trip_0600', '06:30:00', '06:30:00', 'midnight_end_2', 1);
