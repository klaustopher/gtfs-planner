import { Source, Layer } from 'react-map-gl/maplibre'
import type { FeatureCollection } from 'geojson'

interface TripLayersProps {
  id: string
  data: FeatureCollection
  lineOpacity: number
  dashed?: boolean
}

// White casing rendered under each colored line so overlapping/parallel lines get
// a crisp separating border (metro-map style) instead of blending into one band.
const CASING_COLOR = '#ffffff'
const CASING_EXTRA_WIDTH = 3
const DASH_PATTERN = [1.5, 1.5]

export default function TripLayers({ id, data, lineOpacity, dashed = false }: TripLayersProps) {
  if (!data) {
    return null
  }

  return (
    <Source id={id} type="geojson" data={data}>
      {/* Colored line sits just below the stop markers… */}
      <Layer
        id={id}
        type="line"
        beforeId="stops-layer"
        layout={{
          'line-cap': dashed ? 'butt' : 'round',
          'line-join': 'round',
        }}
        paint={{
          'line-color': ['get', 'line_color'],
          'line-width': ['get', 'line_width'],
          // Constant screen-space offset so overlapping lines stay separated at
          // every zoom level (a metre-based geometry offset vanishes when zoomed out).
          'line-offset': ['get', 'line_offset'],
          'line-opacity': lineOpacity,
          ...(dashed && { 'line-dasharray': DASH_PATTERN }),
        }}
      />
      {/* …and the wider white casing goes below the colored line (not just below
          the markers), so it forms a border instead of covering the colors.
          Dashes scale with line width, so a casing would not line up with them. */}
      {!dashed && (
        <Layer
          id={`${id}-casing`}
          type="line"
          beforeId={id}
          layout={{
            'line-cap': 'round',
            'line-join': 'round',
          }}
          paint={{
            'line-color': CASING_COLOR,
            'line-width': ['+', ['get', 'line_width'], CASING_EXTRA_WIDTH],
            'line-offset': ['get', 'line_offset'],
            'line-opacity': lineOpacity,
          }}
        />
      )}
    </Source>
  )
}
