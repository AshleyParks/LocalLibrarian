import {AdvancedMarker, InfoWindow, Pin, useAdvancedMarkerRef} from '@vis.gl/react-google-maps'
import {useCallback} from 'react'
import {generatePath} from 'react-router'
import {Button} from '~/catalyst/button'
import {Strong, Text} from '~/catalyst/text'

export interface LatLng {
  lat: number
  lng: number
}

export interface Book {
  author: string
  title: string
  year: string
  status: string
  updated: string
}

export interface Library {
  id: number
  color: string
  name: string
  distance: string
  updated: string
  diff: LatLng
  books: Book[]
}

interface MarkerProps {
  l: Library
  home: LatLng
  setLatLng: (latLng: LatLng) => void
  isOpen: boolean
  onOpen: () => void
  onClose: () => void
  hideButton?: boolean
}

export default function Marker({l, home, setLatLng, isOpen, onOpen, onClose, hideButton}: MarkerProps) {
  const [markerRef, marker] = useAdvancedMarkerRef()

  const handleMarkerClick = useCallback(() => {
    setLatLng({lat: home.lat + l.diff.lat, lng: home.lng + l.diff.lng})
    if (isOpen) {
      onClose()
    } else {
      onOpen()
    }
  }, [home.lat, home.lng, l.diff.lat, l.diff.lng, isOpen, onOpen, onClose, setLatLng])

  const handleInfoWindowClose = useCallback(() => {
    onClose()
  }, [onClose])

  return (
    <AdvancedMarker
      ref={markerRef}
      position={{lat: home.lat + l.diff.lat, lng: home.lng + l.diff.lng}}
      onClick={handleMarkerClick}
    >
      {isOpen && (
        <InfoWindow anchor={marker} onClose={handleInfoWindowClose}>
          <div className="flex flex-col text-center p-2">
            <Strong className="text-xl">{l.name}</Strong>
            <Text>{l.distance} away</Text>
            {!hideButton && (
              <Button color="indigo" className="cursor-pointer mt-2"
                      href={generatePath('/libraries/:libraryName', {libraryName: l.name})}>
                Details
              </Button>
            )}
          </div>
        </InfoWindow>
      )}
      <Pin background={l.color} glyphColor="#FFF" borderColor={l.color}/>
    </AdvancedMarker>
  )
}
