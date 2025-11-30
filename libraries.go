package main

import (
	"cmp"
	"fmt"
	"math"
	"math/rand/v2"
	"slices"
	"strings"
	"time"

	"github.com/moby/moby/pkg/namesgenerator"
)

type book struct {
	author  string
	title   string
	year    string
	status  string
	updated string
}

type library struct {
	id      string
	color   string
	books   []book
	name    string
	updated string
	lat     float64
	lng     float64
}

func main() {
	const mile = 1.0 / 69
	// r := rand.New(rand.NewPCG(1230872345678, 2309571))
	r := rand.New(rand.NewPCG(uint64(time.Now().UnixNano()), uint64(time.Now().UnixNano()+1234567)))
	colors := []string{
		// "oklch(63.7% 0.237 25.331)",
		"oklch(76.9% 0.188 70.08)",
		"oklch(76.8% 0.233 130.85)",
		"oklch(69.6% 0.17 162.48)",
		"oklch(71.5% 0.143 215.221)",
		"oklch(62.3% 0.214 259.815)",
		"oklch(60.6% 0.25 292.717)",
		"oklch(66.7% 0.295 322.15)",
		"oklch(64.5% 0.246 16.439)",
		"oklch(70.5% 0.213 47.604)",
		"oklch(79.5% 0.184 86.047)",
		"oklch(72.3% 0.219 149.579)",
		"oklch(70.4% 0.14 182.503)",
		"oklch(68.5% 0.169 237.323)",
		"oklch(58.5% 0.233 277.117)",
		"oklch(62.7% 0.265 303.9)",
		"oklch(65.6% 0.241 354.308)",
	}
	libraries := make([]library, 0)
	for i := 0; i < 13; i++ {
		lat := r.Float64() * mile * 0.3 * float64(i+1)
		if r.Int64()%2 == 0 {
			lat = -lat
		}
		lng := r.Float64() * mile * 0.3 * float64(i+1)
		if r.Int64()%2 == 0 {
			lng = -lng
		}
		l := library{
			name: namesgenerator.GetRandomName(0),
			lat:  lat,
			lng:  lng,
		}
		var updated time.Time
		for j := 0; j < r.IntN(24)+3; j++ {
			chosen := books[r.IntN(len(books))]
			u := time.Now().Add(-time.Duration(r.IntN(720*3)) * time.Hour)
			status := statuses[0]
			v := r.IntN(100)
			switch {
			case v <= 10:
				status = statuses[1]
			case v <= 40:
				status = statuses[2]
			}
			b := book{
				author:  chosen.author,
				title:   chosen.title,
				year:    chosen.year,
				status:  status,
				updated: u.Format(time.RFC3339),
			}
			if updated.IsZero() || u.After(updated) {
				updated = u
			}
			l.books = append(l.books, b)
		}
		slices.SortFunc(l.books, func(a, b book) int {
			return cmp.Compare(a.title, b.title)
		})
		l.updated = updated.Format(time.RFC3339)
		libraries = append(libraries, l)
	}
	slices.SortFunc(libraries, func(a, b library) int {
		return cmp.Compare(distance(a), distance(b))
	})
	for i := range libraries {
		libraries[i].id = fmt.Sprintf("%d", i+2)
		libraries[i].color = colors[i]
	}
	s := strings.Builder{}
	s.WriteString(`[
  {
    id: 1,
    color: 'oklch(63.7% 0.237 25.331)',
    name: 'Home',
    distance: '0 miles',
    updated: '',
    diff: {lat: 0, lng: 0},
    books: [],
  },`)
	for _, l := range libraries {
		s.WriteString(fmt.Sprintf(`  {
    id: %s,
    color: '%s',
    name: '%s',
    distance: '%.2f miles',
    updated: '%s',
    diff: {lat: %.8f, lng: %.8f},`, l.id, l.color, l.name, distance(l), l.updated, l.lat, l.lng))
		s.WriteString(`
    books: [`)
		for _, b := range l.books {
			s.WriteString(fmt.Sprintf(`
      {
         author: '%s',
         title: "%s",
         year: '%s',
         status: '%s',
         updated: '%s',
      },`, b.author, b.title, b.year, b.status, b.updated))
		}
		s.WriteString(`
    ],
  },`)
	}
	s.WriteString("\n]")
	fmt.Println(s.String())
}

func distance(l library) float64 {
	return math.Sqrt(math.Pow(l.lat, 2)+math.Pow(l.lng, 2)) * 69
}

var books = []book{
	{author: "George Orwell", title: "1984", year: "1949"},
	{author: "Harper Lee", title: "To Kill a Mockingbird", year: "1960"},
	{author: "J.R.R. Tolkien", title: "The Hobbit", year: "1937"},
	{author: "J.R.R. Tolkien", title: "The Lord of the Rings", year: "1954"},
	{author: "F. Scott Fitzgerald", title: "The Great Gatsby", year: "1925"},
	{author: "Jane Austen", title: "Pride and Prejudice", year: "1813"},
	{author: "Mary Shelley", title: "Frankenstein", year: "1818"},
	{author: "Aldous Huxley", title: "Brave New World", year: "1932"},
	{author: "Ray Bradbury", title: "Fahrenheit 451", year: "1953"},
	{author: "Herman Melville", title: "Moby-Dick", year: "1851"},
	{author: "Mark Twain", title: "Adventures of Huckleberry Finn", year: "1884"},
	{author: "Leo Tolstoy", title: "War and Peace", year: "1869"},
	{author: "Leo Tolstoy", title: "Anna Karenina", year: "1877"},
	{author: "Fyodor Dostoevsky", title: "Crime and Punishment", year: "1866"},
	{author: "Fyodor Dostoevsky", title: "The Brothers Karamazov", year: "1880"},
	{author: "Gabriel García Márquez", title: "One Hundred Years of Solitude", year: "1967"},
	{author: "Gabriel García Márquez", title: "Love in the Time of Cholera", year: "1985"},
	{author: "Ernest Hemingway", title: "The Old Man and the Sea", year: "1952"},
	{author: "Ernest Hemingway", title: "A Farewell to Arms", year: "1929"},
	{author: "John Steinbeck", title: "The Grapes of Wrath", year: "1939"},
	{author: "John Steinbeck", title: "Of Mice and Men", year: "1937"},
	{author: "J.D. Salinger", title: "The Catcher in the Rye", year: "1951"},
	{author: "H.G. Wells", title: "The War of the Worlds", year: "1898"},
	{author: "H.G. Wells", title: "The Time Machine", year: "1895"},
	{author: "Franz Kafka", title: "The Metamorphosis", year: "1915"},
	{author: "Joseph Heller", title: "Catch-22", year: "1961"},
	{author: "Kurt Vonnegut", title: "Slaughterhouse-Five", year: "1969"},
	{author: "Jules Verne", title: "Twenty Thousand Leagues Under the Sea", year: "1870"},
	{author: "Jules Verne", title: "Journey to the Center of the Earth", year: "1864"},
	{author: "George R.R. Martin", title: "A Game of Thrones", year: "1996"},
	{author: "Douglas Adams", title: "The Hitchhiker's Guide to the Galaxy", year: "1979"},
	{author: "C.S. Lewis", title: "The Lion, the Witch and the Wardrobe", year: "1950"},
	{author: "Stephen King", title: "The Shining", year: "1977"},
	{author: "Stephen King", title: "It", year: "1986"},
	{author: "William Golding", title: "Lord of the Flies", year: "1954"},
	{author: "Homer", title: "The Odyssey", year: "8th Century BC"},
	{author: "Homer", title: "The Iliad", year: "8th Century BC"},
	{author: "Miguel de Cervantes", title: "Don Quixote", year: "1605"},
	{author: "Dante Alighieri", title: "The Divine Comedy", year: "1320"},
	{author: "Victor Hugo", title: "Les Misérables", year: "1862"},
	{author: "Victor Hugo", title: "The Hunchback of Notre-Dame", year: "1831"},
	{author: "Lewis Carroll", title: "Alice's Adventures in Wonderland", year: "1865"},
	{author: "George Eliot", title: "Middlemarch", year: "1871"},
	{author: "Charlotte Brontë", title: "Jane Eyre", year: "1847"},
	{author: "Emily Brontë", title: "Wuthering Heights", year: "1847"},
	{author: "Bram Stoker", title: "Dracula", year: "1897"},
	{author: "Arthur Conan Doyle", title: "The Hound of the Baskervilles", year: "1902"},
	{author: "Thomas Hardy", title: "Tess of the d'Urbervilles", year: "1891"},
	{author: "Haruki Murakami", title: "Norwegian Wood", year: "1987"},
	{author: "Kazuo Ishiguro", title: "Never Let Me Go", year: "2005"},
}

var statuses = []string{
	"Available",
	"Checked Out",
	"Reserved",
}
