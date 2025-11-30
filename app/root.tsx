import {InboxIcon, MagnifyingGlassIcon} from '@heroicons/react/16/solid'
import {APIProvider} from '@vis.gl/react-google-maps'
import {isRouteErrorResponse, Links, Meta, Outlet, Scripts, ScrollRestoration} from 'react-router'
import {Avatar} from '~/catalyst/avatar'
import {Navbar, NavbarDivider, NavbarItem, NavbarSection, NavbarSpacer} from '~/catalyst/navbar'
import {Sidebar} from '~/catalyst/sidebar'
import {StackedLayout} from '~/catalyst/stacked-layout'
import {Text} from '~/catalyst/text'

import type {Route} from './+types/root'
import './app.css'

export const links: Route.LinksFunction = () => [
  {rel: 'preconnect', href: 'https://fonts.googleapis.com'},
  {
    rel: 'preconnect',
    href: 'https://fonts.gstatic.com',
    crossOrigin: 'anonymous',
  },
  {
    rel: 'stylesheet',
    href: 'https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap',
  },
]

const navItems = [
  {label: 'Home', url: '/'},
  {label: 'Settings', url: '/settings'},
]

export function Layout({children}: { children: React.ReactNode }) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || ''
  return (
    <html lang="en">
    <head>
      <meta charSet="utf-8"/>
      <meta name="viewport" content="width=device-width, initial-scale=1"/>
      <Meta/>
      <Links/>
    </head>
    <body>
    <StackedLayout
      navbar={
        <Navbar>
          <Text>Local Librarian</Text>
          <NavbarDivider className="max-lg:hidden"/>
          <NavbarSection className="max-lg:hidden">
            {navItems.map(({label, url}) => (
              <NavbarItem key={label} href={url}>
                {label}
              </NavbarItem>
            ))}
          </NavbarSection>
          <NavbarSpacer/>
          <NavbarSection>
            <NavbarItem href="/search" aria-label="Search">
              <MagnifyingGlassIcon/>
            </NavbarItem>
            <NavbarItem href="/inbox" aria-label="Inbox">
              <InboxIcon/>
            </NavbarItem>
            <Avatar initials="AP" className="size-8 bg-white"/>
          </NavbarSection>
        </Navbar>
      }
      sidebar={
        <Sidebar>
        </Sidebar>
      }
    >
      <APIProvider apiKey={apiKey}>
        {children}
      </APIProvider>
    </StackedLayout>
    <ScrollRestoration/>
    <Scripts/>
    </body>
    </html>
  )
}

export default function App() {
  return <Outlet/>
}

export function ErrorBoundary({error}: Route.ErrorBoundaryProps) {
  let message = 'Oops!'
  let details = 'An unexpected error occurred.'
  let stack: string | undefined

  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? '404' : 'Error'
    details =
      error.status === 404
        ? 'The requested page could not be found.'
        : error.statusText || details
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message
    stack = error.stack
  }

  return (
    <main className="pt-16 p-4 container mx-auto">
      <h1>{message}</h1>
      <p>{details}</p>
      {stack && (
        <pre className="w-full p-4 overflow-x-auto">
          <code>{stack}</code>
        </pre>
      )}
    </main>
  )
}
