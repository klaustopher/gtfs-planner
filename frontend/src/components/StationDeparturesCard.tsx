import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faArrowLeft, faRightToBracket } from '@fortawesome/free-solid-svg-icons'
import * as models from '../../bindings/gtfs-planner/internal/models'
import { formatTimeDisplay } from '../utils/time'
import TripListItem from './TripListItem'
import { tripColors } from './map/geojson'

interface StationDeparturesCardProps {
  selectedStation: models.StationDetails | null
  savedTripsCount: number
  tripsData: models.UpcomingTripsData | null
  isLoadingTrips: boolean
  onTripClick: (trip: models.UpcomingTrip, tripColor: string) => void
  timeLocale: string
  nearbyStations: models.Stop[]
  selectedNearbyStationIds: Set<string>
  onToggleNearbyStation: (stationId: string) => void
  onLoadMore: () => void
  isLoadingMore: boolean
  onStepBack: () => void
  canStepBack: boolean
  selectedDateTime: string
  currentArrivalDateTime: string | null
}

export default function StationDeparturesCard({
  selectedStation,
  savedTripsCount,
  tripsData,
  isLoadingTrips,
  onTripClick,
  timeLocale,
  nearbyStations,
  selectedNearbyStationIds,
  onToggleNearbyStation,
  onLoadMore,
  isLoadingMore,
  onStepBack,
  canStepBack,
  selectedDateTime,
  currentArrivalDateTime,
}: StationDeparturesCardProps) {
  const { t } = useTranslation()
  const colors = useMemo(() => tripColors(tripsData?.trips ?? []), [tripsData])
  const stepBackLabel = savedTripsCount > 0
    ? t('stationSection.stepBack')
    : t('stationSection.clearStation')

  return (
    <div className="sidebar-card sidebar-card--flex">
      <div className="sidebar-card__header">
        {canStepBack && (
          <button
            type="button"
            className="sidebar-card__step-back"
            onClick={onStepBack}
            title={stepBackLabel}
            aria-label={stepBackLabel}
          >
            <FontAwesomeIcon icon={faArrowLeft} />
          </button>
        )}
        <h3 className="sidebar-card__title">
          {selectedStation ? selectedStation.stop_name : t('stationSection.selectPrompt')}
        </h3>
      </div>

      {!selectedStation && savedTripsCount === 0 && (
        <p className="sidebar-hint">{t('stationSection.initialHint')}</p>
      )}

      {!selectedStation && savedTripsCount > 0 && (
        <p className="sidebar-hint">{t('stationSection.hint')}</p>
      )}

      {selectedStation && currentArrivalDateTime && (
        <div className="station-arrival">
          <FontAwesomeIcon icon={faRightToBracket} className="station-arrival__icon" />
          <span>{t('stationSection.arriveHere', { time: formatTimeDisplay(currentArrivalDateTime, timeLocale) })}</span>
        </div>
      )}

      {selectedStation && (
        <>
          {nearbyStations.length > 0 && (
            <div className="nearby-stations-section">
              <h4 className="nearby-stations-title">{t('stationSection.nearbyStations')}</h4>
              <div className="nearby-stations-list">
                {nearbyStations.map((station) => (
                  <label key={station.stop_id} className="nearby-station-checkbox">
                    <input
                      type="checkbox"
                      checked={selectedNearbyStationIds.has(station.stop_id)}
                      onChange={() => onToggleNearbyStation(station.stop_id)}
                    />
                    <span className="nearby-station-name">{station.stop_name}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          <div className="trips-section">
          {isLoadingTrips && <p className="sidebar-hint">{t('stationSection.loading')}</p>}
          {!isLoadingTrips && tripsData?.trips && tripsData.trips.length > 0 && (
            <>
              <div className="trips-list">
                {tripsData.trips.map((trip, index) => (
                  <TripListItem
                    key={`${trip.trip_id}-${trip.departure_datetime}-${index}`}
                    trip={trip}
                    index={index}
                    tripColor={colors.get(trip.trip_id)!}
                    selectedStation={selectedStation}
                    onTripClick={onTripClick}
                    timeLocale={timeLocale}
                    selectedDateTime={selectedDateTime}
                    currentArrivalDateTime={currentArrivalDateTime}
                  />
                ))}
              </div>
              <button
                className="load-more-button"
                onClick={onLoadMore}
                disabled={isLoadingMore}
              >
                {isLoadingMore ? t('stationSection.loadingMore') : t('stationSection.loadMore')}
              </button>
            </>
          )}
          {!isLoadingTrips && (!tripsData?.trips || tripsData.trips.length === 0) && (
            <p className="sidebar-hint">{t('stationSection.empty')}</p>
          )}
        </div>
        </>
      )}
    </div>
  )
}
