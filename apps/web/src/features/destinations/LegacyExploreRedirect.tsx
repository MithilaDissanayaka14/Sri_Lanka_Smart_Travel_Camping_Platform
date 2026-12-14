import { Navigate, useLocation } from 'react-router';

// Preserve existing category/search links and the API's /explore?place=slug contract.
export function LegacyExploreRedirect() {
  const location = useLocation();
  return (
    <Navigate
      replace
      to={`/destinations${location.search}${location.hash}`}
      state={location.state}
    />
  );
}
