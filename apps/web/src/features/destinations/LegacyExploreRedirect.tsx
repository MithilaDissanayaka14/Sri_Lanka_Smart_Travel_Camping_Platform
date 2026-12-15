import { Navigate, useLocation } from 'react-router';
import { DestinationsPage } from './DestinationsPage';

function legacyDetailTarget(location: ReturnType<typeof useLocation>) {
  const params = new URLSearchParams(location.search);
  const slug = params.get('place');
  if (!slug) return null;
  params.delete('place');
  const returnTo = `/destinations${params.size ? `?${params}` : ''}`;
  const supplied = (location.state as { returnTo?: unknown } | null)?.returnTo;
  return (
    <Navigate
      replace
      to={`/destinations/${encodeURIComponent(slug)}`}
      state={{
        returnTo:
          typeof supplied === 'string' && /^\/destinations(?:\?|$)/.test(supplied)
            ? supplied
            : returnTo,
      }}
    />
  );
}

export function DestinationDiscoveryRoute() {
  const location = useLocation();
  return legacyDetailTarget(location) ?? <DestinationsPage />;
}

// Preserve existing category/search links and the API's /explore?place=slug contract.
export function LegacyExploreRedirect() {
  const location = useLocation();
  const detail = legacyDetailTarget(location);
  if (detail) return detail;
  return (
    <Navigate
      replace
      to={`/destinations${location.search}${location.hash}`}
      state={location.state}
    />
  );
}
