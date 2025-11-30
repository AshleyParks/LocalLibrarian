import {faEllipsisVertical} from '@fortawesome/pro-solid-svg-icons/faEllipsisVertical'
import {faEnvelope} from '@fortawesome/pro-solid-svg-icons/faEnvelope'
import {faPaperPlaneTop} from '@fortawesome/pro-solid-svg-icons/faPaperPlaneTop'
import {faTruckFast} from '@fortawesome/pro-solid-svg-icons/faTruckFast'
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome'
import {Map} from '@vis.gl/react-google-maps'
import clsx from 'clsx'
import {formatDistanceToNow} from 'date-fns'
import {useEffect, useState} from 'react'
import {useParams} from 'react-router'
import {Badge} from '~/catalyst/badge'
import {Button} from '~/catalyst/button'
import {DescriptionDetails, DescriptionList, DescriptionTerm} from '~/catalyst/description-list'
import {Dialog, DialogActions, DialogBody, DialogDescription, DialogTitle} from '~/catalyst/dialog'
import {Field, Label} from '~/catalyst/fieldset'
import {Subheading} from '~/catalyst/heading'
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow} from '~/catalyst/table'
import {Strong} from '~/catalyst/text'
import {Textarea} from '~/catalyst/textarea'
import Marker, {type LatLng} from '~/components/marker'
import {libraries} from '~/lib/const'

export default function Details() {
  let params = useParams()
  let [isOpen, setIsOpen] = useState(false)
  let [confirmOpen, setConfirmOpen] = useState(false)
  const l = libraries.find((l) => l.name === params.libraryName)
  const [latLng, setLatLng] = useState<LatLng>({lat: 40.730610, lng: -73.935242})
  const [home, setHome] = useState<LatLng>({lat: 40.730610, lng: -73.935242})
  const [openLibraryId, setOpenLibraryId] = useState<number | null>(null)
  const [textAreaValue, setTextAreaValue] = useState('')

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (position: GeolocationPosition) => {
        setLatLng({lat: position.coords.latitude, lng: position.coords.longitude})
        setHome({lat: position.coords.latitude, lng: position.coords.longitude})
        if (l) {
          setOpenLibraryId(l.id)
          setLatLng({lat: position.coords.latitude + l.diff.lat, lng: position.coords.longitude + l.diff.lng})
        }
      })
  }, [l])
  if (!navigator.geolocation) {
    return <>Geolocation is not supported by this browser.</>
  }
  if (!l) {
    return <div>Library not found</div>
  }
  return (
    <>
      <div className="border-b border-gray-200 pb-5 dark:border-white/10">
        <h3 className="text-base font-semibold text-gray-900 dark:text-white">Local Library - {l.name}</h3>
        <p className="mt-2 max-w-4xl text-sm text-gray-500 dark:text-gray-400">
          Information about <Strong>{l.name}</Strong>'s collection and how to access it
        </p>
      </div>

      <div className="grid grid-cols-4 gap-4 mt-8 h-96">
        <div className="col-span-2">
          <Subheading>
            Details
          </Subheading>
          <div className="border border-gray-200 rounded-xl px-8 py-4 mt-2">
            <DescriptionList>
              <DescriptionTerm>
                Name
              </DescriptionTerm>
              <DescriptionDetails>
                {l.name}
              </DescriptionDetails>
              <DescriptionTerm>
                Distance
              </DescriptionTerm>
              <DescriptionDetails>
                {l.distance}
              </DescriptionDetails>
              <DescriptionTerm>
                Number of books
              </DescriptionTerm>
              <DescriptionDetails>
                {l.books.length}
              </DescriptionDetails>
              <DescriptionTerm>
                Last Updated
              </DescriptionTerm>
              <DescriptionDetails>
                {formatDistanceToNow(l.updated)} ago
              </DescriptionDetails>
            </DescriptionList>
          </div>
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
                hideButton={true}
              />
            ))}
          </Map>
        </div>
      </div>

      <Subheading className="mt-8">
        Collection
      </Subheading>
      <div className="border border-gray-200 p-2 rounded-xl mt-2 px-8 py-4">
        <Table>
          <TableHead>
            <TableRow>
              <TableHeader>Title</TableHeader>
              <TableHeader>Author</TableHeader>
              <TableHeader>Year</TableHeader>
              <TableHeader>Updated</TableHeader>
              <TableHeader>Status</TableHeader>
              <TableHeader><Button plain disabled><FontAwesomeIcon icon={faEllipsisVertical}/></Button></TableHeader>
            </TableRow>
          </TableHead>
          <TableBody>
            {l.books.map((book) => (
              <TableRow key={book.updated}>
                <TableCell className="font-semibold">
                  {book.title}
                </TableCell>
                <TableCell>
                  {book.author}
                </TableCell>
                <TableCell>
                  {book.year}
                </TableCell>
                <TableCell className="text-zinc-500">
                  {formatDistanceToNow(book.updated)} ago
                </TableCell>
                <TableCell>
                  <Badge color={statusColor(book.status)}>{book.status}</Badge>
                </TableCell>
                <TableCell>
                  <Button outline disabled={statusColor(book.status) !== 'green'} className={clsx({
                    'cursor-pointer': statusColor(book.status) === 'green',
                    'cursor-not-allowed': statusColor(book.status) !== 'green',
                  })} onClick={() => {
                    setTextAreaValue(
                      `I see you have a copy of "${book.title}" available. Would it be alright if I checked it out?`)
                    setIsOpen(true)
                  }}>
                    <FontAwesomeIcon icon={faEnvelope} data-slot="icon"/>
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isOpen} onClose={setIsOpen}>
        <DialogTitle>
          Request Book
        </DialogTitle>
        <DialogDescription>
          This message be sent to the librarian for consideration.
        </DialogDescription>
        <DialogBody>
          <Field>
            <Label>Message</Label>
            <Textarea
              value={textAreaValue}
              onChange={(e) => {setTextAreaValue(e.target.value)}}
              rows={6}
            />
          </Field>
        </DialogBody>
        <DialogActions>
          <Button plain onClick={() => setIsOpen(false)} className="cursor-pointer">
            Cancel
          </Button>
          <Button color="indigo" onClick={() => {
            setIsOpen(false)
            setConfirmOpen(true)
          }} className="cursor-pointer">
            Send
            <FontAwesomeIcon icon={faPaperPlaneTop} data-slot="icon"/>
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={confirmOpen} onClose={setConfirmOpen}>
        <DialogBody>
          <div>
            <div
              className="mx-auto flex size-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-500/10">
              <FontAwesomeIcon icon={faTruckFast} className="text-green-600" size="2xl"/>
            </div>
            <div className="mt-3 text-center sm:mt-5">
              <DialogTitle className="text-base font-semibold text-gray-900 dark:text-white">
                Message sent!
              </DialogTitle>
              <div className="mt-2">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  The librarian will get back to you soon. In the meantime, why not explore other books availible in
                  your area?
                </p>
              </div>
            </div>
          </div>
        </DialogBody>
        <DialogActions>
          <Button plain onClick={() => setConfirmOpen(false)} className="cursor-pointer">
            Dismiss
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

function statusColor(status: string) {
  switch (status) {
    case 'Available':
      return 'green'
    case 'Checked Out':
      return 'red'
    case 'Reserved':
      return 'yellow'
    default:
      return 'zinc'
  }
}