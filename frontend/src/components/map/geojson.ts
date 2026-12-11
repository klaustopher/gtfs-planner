import * as models from '../../../bindings/gtfs-planner/internal/models'
import { detectOverlaps, applyOffset, bundleOffsets, type TripForOverlap } from './lineOffset'

// Bright, high-contrast colors optimized for dark map backgrounds
// Chosen to be visually distinct and clearly visible on dark surfaces
export const FALLBACK_COLORS = [
  '#FF6B6B', // Bright Red
  '#4ECDC4', // Bright Teal
  '#FFA07A', // Light Salmon
  '#87CEEB', // Sky Blue
  '#FFD93D', // Bright Yellow
  '#6BCF7F', // Light Green
  '#FF8DA1', // Light Pink
  '#95E1D3', // Mint
  '#9B72CF', // Light Purple
  '#FF9E5C', // Peach
  '#5DADE2', // Dodger Blue
  '#F8B500', // Amber
  '#FF7F9C', // Rose Pink
  '#7FCDBB', // Seafoam
  '#FFA6C9', // Bubblegum Pink
]

const LINE_WIDTH = 6

// Screen-space separation for overlapping trip lines: a per-line pixel offset
// (constant across zoom, unlike a metre-based geometry offset that vanishes when
// zoomed out) so overlapping corridors fan out into clean parallel lines at every
// zoom level. One step per slot from bundleOffsets.
// Stepped a touch above the line width so each line's white casing separates it
// from its neighbours (see TripLayers).
const TRIP_OFFSET_PX = 7

export interface StopsGeoJSON {
  type: 'FeatureCollection'
  features: Array<{
    type: 'Feature'
    geometry: {
      type: 'Point'
      coordinates: [number, number]
    }
    properties: {
      stop_id: string
      stop_name: string
      // Dominant transport category (see markerIcons), -1 when unknown.
      category: number
    }
  }>
}

export function stopsToGeoJSON(stops: models.Stop[]): StopsGeoJSON {
  return {
    type: 'FeatureCollection',
    features: stops.map((stop) => ({
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates: [stop.stop_lon, stop.stop_lat] as [number, number],
      },
      properties: {
        stop_id: stop.stop_id,
        stop_name: stop.stop_name,
        category: stop.station_category ?? -1,
      },
    })),
  }
}

export function normalizeColor(value?: string): string | null {
  if (!value) {
    return null
  }
  const hex = value.startsWith('#') ? value.slice(1) : value
  if (!/^[0-9a-fA-F]{6}$/.test(hex)) {
    return null
  }
  return `#${hex.toUpperCase()}`
}

type Coord = [number, number]

interface RouteLine {
  routeId: string
  trips: models.UpcomingTrip[]
  lines: Coord[][]
  segments: Set<string>
}

interface ColoredRouteLine extends RouteLine {
  color: string
}

function directedSegmentKey(from: Coord, to: Coord): string {
  return `${from}>${to}`
}

// Trips of a route that travel a station-to-station segment in the same direction
// are drawn as one line in one color; its geometry is the union of their segments,
// so short workings and variants merge in. Feeds carry no direction_id, so the two
// directions of a route are told apart by never sharing a directed segment.
function groupByRouteDirection(trips: models.UpcomingTrip[]): ColoredRouteLine[] {
  const groups: RouteLine[] = []
  for (const trip of trips) {
    const coordinates = trip.coordinates.map((c: models.Coordinate) => [c.lon, c.lat] as Coord)
    const tripSegments = coordinates.slice(1).map((coord, i) => directedSegmentKey(coordinates[i], coord))
    const touching = groups.filter(
      group => group.routeId === trip.route_id && tripSegments.some(segment => group.segments.has(segment))
    )

    let group = touching[0]
    if (!group) {
      group = { routeId: trip.route_id, trips: [], lines: [], segments: new Set() }
      groups.push(group)
    }
    for (const other of touching.slice(1)) {
      group.trips.push(...other.trips)
      group.lines.push(...other.lines)
      other.segments.forEach(segment => group.segments.add(segment))
      groups.splice(groups.indexOf(other), 1)
    }

    group.trips.push(trip)
    addUndrawnRuns(group, coordinates)
  }

  return groups.map((group, index) => ({
    ...group,
    color: normalizeColor(group.trips[0].route_color) ?? FALLBACK_COLORS[index % FALLBACK_COLORS.length],
  }))
}

// Appends the stretches of the trip that the route does not cover yet as
// continuous lines, so line joins stay round instead of breaking at every station.
function addUndrawnRuns(route: RouteLine, coordinates: Coord[]) {
  let run: Coord[] = []
  for (let i = 0; i < coordinates.length - 1; i++) {
    const key = directedSegmentKey(coordinates[i], coordinates[i + 1])
    if (route.segments.has(key)) {
      if (run.length > 0) {
        route.lines.push(run)
        run = []
      }
      continue
    }
    route.segments.add(key)
    if (run.length === 0) {
      run.push(coordinates[i])
    }
    run.push(coordinates[i + 1])
  }
  if (run.length > 0) {
    route.lines.push(run)
  }
}

export function tripColors(trips: models.UpcomingTrip[]): Map<string, string> {
  const colors = new Map<string, string>()
  for (const route of groupByRouteDirection(trips)) {
    for (const trip of route.trips) {
      colors.set(trip.trip_id, route.color)
    }
  }
  return colors
}

// Distinct color for a journey leg by its position. Unlike tripColors we ignore
// the GTFS route_color here: in a journey, neighbouring legs often share an
// official colour (e.g. several RB lines are all yellow), so we always pick from
// the visually distinct palette by leg index to keep legs tellable apart.
export function journeyLegColor(legIndex: number): string {
  return FALLBACK_COLORS[legIndex % FALLBACK_COLORS.length]
}

export interface TripLinesGeoJSON {
  type: 'FeatureCollection'
  features: Array<{
    type: 'Feature'
    geometry: {
      type: 'LineString'
      coordinates: Coord[]
    }
    properties: {
      line_color: string
      line_width: number
      // Perpendicular screen offset (pixels) used to separate overlapping trip
      // lines; see TripLayers.
      line_offset: number
    }
  }>
}

// colors comes from tripColors, possibly over a larger set of trips, so that lines
// drawn on top of others pick up the color of the line they continue.
export function tripsToGeoJSON(trips: models.UpcomingTrip[], colors: Map<string, string>): TripLinesGeoJSON {
  const routes = groupByRouteDirection(trips)
  const runsByRoute = bundleOffsets(routes.map(route => route.lines))

  return {
    type: 'FeatureCollection',
    // Keep the true geometry; separation happens in screen space (line-offset)
    // so it survives at every zoom level, unlike a metre-based geometry offset.
    features: routes.flatMap((route, index) =>
      runsByRoute[index].map(run => ({
        type: 'Feature' as const,
        geometry: {
          type: 'LineString' as const,
          coordinates: run.coordinates,
        },
        properties: {
          line_color: colors.get(route.trips[0].trip_id)!,
          line_width: LINE_WIDTH,
          line_offset: run.slot * TRIP_OFFSET_PX,
        },
      }))
    ),
  }
}

// ===== Journey View GeoJSON Functions =====

import type { JourneyLeg, WalkingConnection } from '../../hooks/useJourneyView'

export interface JourneyLinesGeoJSON {
  type: 'FeatureCollection'
  features: Array<{
    type: 'Feature'
    geometry: {
      type: 'LineString'
      coordinates: Array<[number, number]>
    }
    properties: {
      trip_id: string
      route_color: string
      route_short_name: string
      line_color: string
      line_width: number
    }
  }>
}

export function journeyLegsToGeoJSON(legs: JourneyLeg[]): JourneyLinesGeoJSON {
  // Convert legs to format for overlap detection
  const legsForOverlap: TripForOverlap[] = legs.map((leg) => ({
    id: leg.tripId,
    coordinates: leg.coordinates.map((c) => [c.lon, c.lat] as [number, number]),
  }))

  // Detect overlapping legs and get offset indices
  const offsetIndices = detectOverlaps(legsForOverlap)

  return {
    type: 'FeatureCollection',
    features: legs.map((leg, index) => {
      const normalizedColor = normalizeColor(leg.routeColor)
      const fallbackColor = FALLBACK_COLORS[index % FALLBACK_COLORS.length]
      const lineColor = normalizedColor ?? fallbackColor

      // Get original coordinates
      const originalCoords = leg.coordinates.map((c) => [c.lon, c.lat] as [number, number])

      // Apply offset based on overlap detection
      const offsetIndex = offsetIndices.get(leg.tripId) ?? 0
      const offsetCoords = applyOffset(originalCoords, offsetIndex)

      return {
        type: 'Feature',
        geometry: {
          type: 'LineString',
          coordinates: offsetCoords,
        },
        properties: {
          trip_id: leg.tripId,
          route_color: lineColor,
          route_short_name: leg.routeShortName,
          line_color: lineColor,
          line_width: LINE_WIDTH,
        },
      }
    }),
  }
}

export interface WalkingLinesGeoJSON {
  type: 'FeatureCollection'
  features: Array<{
    type: 'Feature'
    geometry: {
      type: 'LineString'
      coordinates: Array<[number, number]>
    }
    properties: {
      from_station_id: string
      to_station_id: string
    }
  }>
}

export function walkingConnectionsToGeoJSON(connections: WalkingConnection[]): WalkingLinesGeoJSON {
  return {
    type: 'FeatureCollection',
    features: connections.map((conn) => ({
      type: 'Feature',
      geometry: {
        type: 'LineString',
        coordinates: [
          [conn.fromLon, conn.fromLat],
          [conn.toLon, conn.toLat],
        ] as Array<[number, number]>,
      },
      properties: {
        from_station_id: conn.fromStationId,
        to_station_id: conn.toStationId,
      },
    })),
  }
}
