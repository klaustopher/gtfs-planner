import { act, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import * as models from '../../../../bindings/gtfs-planner/internal/models'
import { GetUpcomingTripsForStations } from '../../../../bindings/gtfs-planner/app'
import { SettingsProvider } from '../../../hooks/SettingsProvider'
import { useOnwardTripsPreview, ONWARD_PREVIEW_DELAY_MS } from './useOnwardTripsPreview'

vi.mock('../../../../bindings/gtfs-planner/app', () => ({
  GetUpcomingTripsForStations: vi.fn(),
}))

const fetchTrips = vi.mocked(GetUpcomingTripsForStations)

function trip(tripId: string, stops: Array<[string, string]>): models.UpcomingTrip {
  return {
    trip_id: tripId,
    stop_times: stops.map(([stop_id, arrival_datetime]) => ({ stop_id, arrival_datetime })),
  } as unknown as models.UpcomingTrip
}

const currentTrips = [
  trip('ice-1', [['origin', '2026-12-11T10:00:00'], ['hub', '2026-12-11T10:40:00']]),
  trip('rb-2', [['origin', '2026-12-11T10:05:00'], ['hub', '2026-12-11T10:30:00']]),
]

const transportTypes = new Set([2])

const wrapper =({ children }: { children: ReactNode }) => <SettingsProvider>{children}</SettingsProvider>

function renderPreview() {
  return renderHook(
    () =>
      useOnwardTripsPreview({
        trips: currentTrips,
        selectedStationId: 'origin',
        selectedTransportTypes: transportTypes,
        enabled: true,
      }),
    { wrapper }
  )
}

describe('useOnwardTripsPreview', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    localStorage.clear()
    fetchTrips.mockResolvedValue({
      trips: [trip('ice-1', []), trip('bus-9', [])],
      stations: [],
    } as unknown as models.UpcomingTripsData)
  })

  afterEach(() => {
    vi.useRealTimers()
    fetchTrips.mockReset()
  })

  it('queries from the earliest arrival plus connection time once the hover settles', async () => {
    const { result } = renderPreview()

    act(() => result.current.hoverStop('hub'))
    expect(fetchTrips).not.toHaveBeenCalled()

    await act(async () => {
      await vi.advanceTimersByTimeAsync(ONWARD_PREVIEW_DELAY_MS)
    })

    expect(fetchTrips).toHaveBeenCalledWith(['hub'], '2026-12-11T10:35:00', 10, [2])
    expect(result.current.onwardTrips.map(t => t.trip_id)).toEqual(['bus-9'])
  })

  it('does not query when the cursor leaves before the delay', async () => {
    const { result } = renderPreview()

    act(() => result.current.hoverStop('hub'))
    act(() => result.current.hoverStop(null))
    await act(async () => {
      await vi.advanceTimersByTimeAsync(ONWARD_PREVIEW_DELAY_MS)
    })

    expect(fetchTrips).not.toHaveBeenCalled()
    expect(result.current.onwardTrips).toEqual([])
  })

  it('ignores the selected station', async () => {
    const { result } = renderPreview()

    act(() => result.current.hoverStop('origin'))
    await act(async () => {
      await vi.advanceTimersByTimeAsync(ONWARD_PREVIEW_DELAY_MS)
    })

    expect(fetchTrips).not.toHaveBeenCalled()
  })
})
