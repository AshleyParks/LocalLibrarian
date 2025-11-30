import {faMagnifyingGlass} from '@fortawesome/pro-solid-svg-icons/faMagnifyingGlass'
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome'
import Fuse from 'fuse.js'
import {useMemo, useState} from 'react'
import {Badge} from '~/catalyst/badge'
import {Field, Label} from '~/catalyst/fieldset'
import {Input, InputGroup} from '~/catalyst/input'
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow} from '~/catalyst/table'
import {type Book} from '~/components/marker'
import {libraries} from '~/lib/const'

interface BookWithLibrary extends Book {
  library: string
}

export default function Index() {
  const [searchQuery, setSearchQuery] = useState('')
  const books: BookWithLibrary[] = []
  for (let l of libraries) {
    for (let book of l.books) {
      const exists = books.find((b) => b.title === book.title)
      if (!exists) {
        books.push({library: l.name, ...book})
      } else {
        if (exists.status !== 'Available') {
          books.splice(books.indexOf(exists), 1)
          books.push({library: l.name, ...book})
        }
      }
    }
  }
  books.sort((a, b) => a.title.localeCompare(b.title))
  const filtered = useMemo(() => {
    if (!searchQuery) {
      return books
    }
    const fuse = new Fuse(books, {
      keys: [
        'title',
        'author',
      ],
    })
    return fuse.search(searchQuery).map((r) => r.item)
  }, [searchQuery])
  return (
    <>
      <div className="border-b border-gray-200 pb-5 dark:border-white/10">
        <h3 className="text-base font-semibold text-gray-900 dark:text-white">Book Search</h3>
        <p className="mt-2 max-w-4xl text-sm text-gray-500 dark:text-gray-400">
          Search for nearby books available in local libraries.
        </p>
      </div>
      <Field className="mt-8 mx-auto max-w-md">
        <Label>
          Search
        </Label>
        <InputGroup>
          <FontAwesomeIcon icon={faMagnifyingGlass} data-slot="icon"/>
          <Input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}/>
        </InputGroup>
      </Field>
      <Table className="mt-8 mx-auto max-w-3xl py-2 px-4 border border-gray-200 rounded-xl">
        <TableHead>
          <TableRow>
            <TableHeader>Title</TableHeader>
            <TableHeader>Author</TableHeader>
            <TableHeader>Status</TableHeader>
          </TableRow>
        </TableHead>
        <TableBody>
          {filtered.map((book) => (
            <TableRow key={book.updated} href={`/libraries/${book.library}`}>
              <TableCell className="font-semibold">
                {book.title}
              </TableCell>
              <TableCell>
                {book.author}
              </TableCell>
              <TableCell>
                <Badge color={statusColor(book.status)}>{book.status}</Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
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