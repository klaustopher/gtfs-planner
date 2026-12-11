import { useState, useCallback, useEffect, useMemo, useRef } from 'react'
import * as models from '../../../../bindings/gtfs-planner/internal/models'
import { useTrips, TripQueryParams } from '../useTrips'
import { useSettings } from '../../../hooks/useSettings'
import { addMinutesToDateTime, combineToISO8601 } from '../../../utils/time'

export const ONWARD_PREVIEW_DELAY_MS = 400

const NO_TRIPS: models.UpcomingTrip[] = []

interface UseOnwardTripsPreviewOptions {
  trips?: models.UpcomingTrip[]
  selectedStationId?: string
  selectedTransportTypes: Set<number>
  enabled: boolean
}

function earliestArrivalAt(trips: models.UpcomingTrip[], stopId: string): string | null {
  let earliest: string | null = null
  for (const trip of trips) {
    const stopTime = trip.stop_times.find(st => st.stop_id === stopId)
    const arrival = stopTime && (stopTime.arrival_datetime || stopTime.departure_datetime)
    if (arrival && (!earliest || arrival < earliest)) {
      earliest = arrival
    }
  }
  return earliest
}

export function useOnwardTripsPreview({
  trips = NO_TRIPS,
  selectedStationId,
  selectedTransportTypes,
  enabled,
}: UseOnwardTripsPreviewOptions) {
  const { settings } = useSettings()
  const [hoveredStopId, setHoveredStopId] = useState<string | null>(null)
  const timeoutRef = useRef<number | null>(null)

  const hoverStop = useCallback((stopId: string | null) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }
    if (!stopId) {
      setHoveredStopId(null)
      return
    }
    timeoutRef.current = window.setTimeout(() => setHoveredStopId(stopId), ONWARD_PREVIEW_DELAY_MS)
  }, [])

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  const params: TripQueryParams | null = useMemo(() => {
    if (!enabled || !hoveredStopId || hoveredStopId === selectedStationId) {
      return null
    }
    const arrival = earliestArrivalAt(trips, hoveredStopId)
    if (!arrival) {
      return null
    }
    const { date, time } = addMinutesToDateTime(arrival, settings.connectionTimeMinutes)
    return {
      stopIds: [hoveredStopId],
      datetime: combineToISO8601(date, time),
      routeTypes: Array.from(selectedTransportTypes),
    }
  }, [enabled, hoveredStopId, selectedStationId, trips, settings.connectionTimeMinutes, selectedTransportTypes])

  const { tripsData } = useTrips(params)

  const onwardTrips = useMemo(() => {
    if (!params || !tripsData) {
      return NO_TRIPS
    }
    const currentTripIds = new Set(trips.map(trip => trip.trip_id))
    return tripsData.trips.filter(trip => !currentTripIds.has(trip.trip_id))
  }, [params, tripsData, trips])

  return { onwardTrips, hoverStop }
}
