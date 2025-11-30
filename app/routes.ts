import {index, route, type RouteConfig} from '@react-router/dev/routes'

export default [
  index('routes/index.tsx'),
  route('/search', 'routes/search.tsx'),
  route('libraries/:libraryName', 'routes/details.tsx'),
] satisfies RouteConfig
