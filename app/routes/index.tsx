import {faChevronRight} from '@fortawesome/pro-solid-svg-icons/faChevronRight'
import {faLocationDot} from '@fortawesome/pro-solid-svg-icons/faLocationDot'
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome'
import {Map} from '@vis.gl/react-google-maps'
import {formatDistanceToNow} from 'date-fns'
import {useEffect, useState} from 'react'
import Marker, {type LatLng} from '~/components/marker'
import {libraries} from '~/lib/const'

export default function Index() {
  const [latLng, setLatLng] = useState<LatLng>({lat: 40.730610, lng: -73.935242})
  const [home, setHome] = useState<LatLng>({lat: 40.730610, lng: -73.935242})
  const [openLibraryId, setOpenLibraryId] = useState<number | null>(null)

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (position: GeolocationPosition) => {
        setLatLng({lat: position.coords.latitude, lng: position.coords.longitude})
        setHome({lat: position.coords.latitude, lng: position.coords.longitude})
      })
  }, [])
  if (!navigator.geolocation) {
    return <>Geolocation is not supported by this browser.</>
  }
  return (
    <>
      <div className="border-b border-gray-200 pb-5 dark:border-white/10">
        <h3 className="text-base font-semibold text-gray-900 dark:text-white">Local Library Search</h3>
        <p className="mt-2 max-w-4xl text-sm text-gray-500 dark:text-gray-400">
          Search for nearby local libraries based on your current location
        </p>
      </div>
      <div className="grid grid-cols-3 mt-4 h-[48rem] gap-4">
        <div className="col-span-1 rounded-xl border border-gray-200 p-2 overflow-y-auto">
          <ul role="list" className="divide-y divide-gray-100 dark:divide-white/5">
            {libraries.map((l) => (
              <li
                key={l.id}
                className="relative flex items-center space-x-4 py-4"
                onClick={() => {
                  setLatLng({lat: home.lat + l.diff.lat, lng: home.lng + l.diff.lng})
                  if (l.id !== 1) {
                    setOpenLibraryId(l.id)
                  }
                }}
              >
                <div className="grid grid-cols-11">
                  <FontAwesomeIcon icon={faLocationDot} size="lg" style={{color: l.color}}/>
                  <div className="col-span-10">
                    <div className="flex items-center gap-x-3">
                      <h2 className="min-w-0 text-sm/6 font-semibold text-gray-900 dark:text-white">
                        <span className="truncate">{l.name} - {l.distance}</span>
                        <span className="absolute inset-0 cursor-pointer"/>
                      </h2>
                    </div>
                    <div className="mt-1 flex items-center gap-x-2.5 text-xs/5 text-gray-500 dark:text-gray-400">
                      <p className="truncate">
                        {l.id === 1 ? 'Your Current Location' :
                          <>Contains {l.books.length} books - Updated {formatDistanceToNow(l.updated)} ago</>
                        }
                      </p>
                    </div>
                  </div>
                </div>
                <FontAwesomeIcon icon={faChevronRight} className="ml-auto text-gray-400"/>
              </li>
            ))}
          </ul>
        </div>
        <div className="col-span-2 rounded-xl overflow-hidden">
          <Map
            zoom={13}
            mapId="23d506eda63d1d264d52856e"
            center={{lat: latLng.lat, lng: latLng.lng}}
            controlled={true}
          >
            {libraries.map((l) => (
              <Marker
                key={l.id}
                l={l}
                home={home}
                setLatLng={setLatLng}
                isOpen={openLibraryId === l.id}
                onOpen={l.id === 1 ? () => {} : () => setOpenLibraryId(l.id)}
                onClose={() => setOpenLibraryId(null)}
              />
            ))}
          </Map>
        </div>
      </div>
    </>
  )
}
