import { describe, expect, it } from 'vitest'
import * as models from '../../../bindings/gtfs-planner/internal/models'
import { FALLBACK_COLORS, tripColors, tripsToGeoJSON } from './geojson'

const NENKERSDORF = { lon: 8.1, lat: 50.9 }
const MAERZBECHERWEG = { lon: 8.11, lat: 50.91 }
const MARTINSTRASSE = { lon: 8.12, lat: 50.92 }
const BAD_LAASPHE = { lon: 8.4, lat: 50.93 }
const DEUZ = { lon: 8.05, lat: 50.85 }

function trip(
  tripId: string,
  routeId: string,
  coordinates: Array<{ lon: number; lat: number }>,
  routeColor = ''
): models.UpcomingTrip {
  return { trip_id: tripId, route_id: routeId, route_color: routeColor, coordinates } as unknown as models.UpcomingTrip
}

describe('tripsToGeoJSON', () => {
  it('merges short workings of a route into its line', () => {
    const trips = [
      trip('sb5-1', 'SB5', [NENKERSDORF, MAERZBECHERWEG, MARTINSTRASSE, BAD_LAASPHE]),
      trip('sb5-2', 'SB5', [NENKERSDORF, MAERZBECHERWEG, MARTINSTRASSE]),
      trip('sb5-3', 'SB5', [NENKERSDORF, MAERZBECHERWEG, MARTINSTRASSE, BAD_LAASPHE]),
    ]

    const geojson = tripsToGeoJSON(trips, tripColors(trips))

    expect(geojson.features).toHaveLength(1)
    expect(geojson.features[0].geometry.coordinates).toEqual([[8.1, 50.9], [8.11, 50.91], [8.12, 50.92], [8.4, 50.93]])
    expect(geojson.features[0].properties.line_offset).toBe(0)
  })

  it('fans out different routes only where they share the track', () => {
    const trips = [
      trip('l167-1', 'L167', [NENKERSDORF, MAERZBECHERWEG, MARTINSTRASSE]),
      trip('sb5-1', 'SB5', [NENKERSDORF, MAERZBECHERWEG, MARTINSTRASSE, BAD_LAASPHE]),
    ]

    const offsets = tripsToGeoJSON(trips, tripColors(trips)).features.map(f => [
      f.geometry.coordinates.length,
      f.properties.line_offset,
    ])

    expect(offsets).toEqual([
      [3, -3.5],
      [3, 3.5],
      [2, 0],
    ])
  })
})

describe('tripColors', () => {
  it('gives every trip of a route direction the color of its map line', () => {
    const trips = [
      trip('l167-1', 'L167', [NENKERSDORF, MAERZBECHERWEG]),
      trip('sb5-1', 'SB5', [NENKERSDORF, MAERZBECHERWEG]),
      trip('l167-2', 'L167', [NENKERSDORF, MAERZBECHERWEG, MARTINSTRASSE]),
      trip('l167-3', 'L167', [NENKERSDORF, DEUZ]),
    ]

    const colors = tripColors(trips)
    const lineColors = tripsToGeoJSON(trips, colors).features.map(f => f.properties.line_color)

    expect(colors.get('l167-1')).toBe(FALLBACK_COLORS[0])
    expect(colors.get('l167-2')).toBe(FALLBACK_COLORS[0])
    expect(colors.get('sb5-1')).toBe(FALLBACK_COLORS[1])
    expect(colors.get('l167-3')).toBe(FALLBACK_COLORS[2])
    expect(new Set(lineColors)).toEqual(new Set(FALLBACK_COLORS.slice(0, 3)))
  })

  it('keeps trips running the same stretch in opposite directions apart', () => {
    const colors = tripColors([
      trip('sb5-1', 'SB5', [NENKERSDORF, MAERZBECHERWEG, MARTINSTRASSE]),
      trip('sb5-2', 'SB5', [MARTINSTRASSE, MAERZBECHERWEG, NENKERSDORF]),
    ])

    expect(colors.get('sb5-1')).not.toBe(colors.get('sb5-2'))
  })

  it('merges a trip from a nearby station into the direction it joins', () => {
    const colors = tripColors([
      trip('sb5-1', 'SB5', [NENKERSDORF, MAERZBECHERWEG, MARTINSTRASSE]),
      trip('sb5-2', 'SB5', [DEUZ, MAERZBECHERWEG, MARTINSTRASSE]),
    ])

    expect(colors.get('sb5-2')).toBe(colors.get('sb5-1'))
  })

  it('joins two lines of a route once a trip connects them', () => {
    const colors = tripColors([
      trip('sb5-1', 'SB5', [NENKERSDORF, MAERZBECHERWEG]),
      trip('sb5-2', 'SB5', [MARTINSTRASSE, BAD_LAASPHE]),
      trip('sb5-3', 'SB5', [NENKERSDORF, MAERZBECHERWEG, MARTINSTRASSE, BAD_LAASPHE]),
    ])

    expect(new Set(colors.values()).size).toBe(1)
  })

  it('colors onward trips by the lines already on the map', () => {
    const current = [
      trip('sb5-1', 'SB5', [NENKERSDORF, MAERZBECHERWEG, MARTINSTRASSE, BAD_LAASPHE]),
      trip('l167-1', 'L167', [NENKERSDORF, DEUZ]),
    ]
    const onward = [
      trip('sb5-2', 'SB5', [MAERZBECHERWEG, MARTINSTRASSE, BAD_LAASPHE]),
      trip('sb5-3', 'SB5', [MAERZBECHERWEG, NENKERSDORF]),
      trip('l200-1', 'L200', [MAERZBECHERWEG, DEUZ]),
    ]

    const colors = tripColors([...current, ...onward])

    expect(colors.get('sb5-2')).toBe(FALLBACK_COLORS[0])
    expect(colors.get('sb5-3')).toBe(FALLBACK_COLORS[2])
    expect(colors.get('l200-1')).toBe(FALLBACK_COLORS[3])
  })

  it('uses the GTFS route color when present', () => {
    const colors = tripColors([trip('s-1', 'S1', [NENKERSDORF, DEUZ], 'ff0000')])

    expect(colors.get('s-1')).toBe('#FF0000')
  })
})
