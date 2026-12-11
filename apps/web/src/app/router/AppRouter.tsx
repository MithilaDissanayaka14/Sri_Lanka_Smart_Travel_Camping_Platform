import { BrowserRouter, Route, Routes } from 'react-router';
import { MainLayout } from '@/app/layouts/MainLayout';
import { HomePage } from '@/features/home/HomePage';
import { FeaturePlaceholderPage } from '@/features/home/FeaturePlaceholderPage';

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route index element={<HomePage />} />
          <Route
            path="explore"
            element={
              <FeaturePlaceholderPage
                title="Destination Discovery"
                description="Curated destinations, interactive map layers, and verified location insights will be implemented here."
              />
            }
          />
          <Route
            path="camping"
            element={
              <FeaturePlaceholderPage
                title="Camping Intelligence"
                description="Camping sites, safety notes, network coverage, and seasonal weather readiness will be implemented here."
              />
            }
          />
          <Route
            path="planner"
            element={
              <FeaturePlaceholderPage
                title="Smart Trip Planner"
                description="Route planning, budget calculation, and AI-assisted trip workflows will be implemented here."
              />
            }
          />
          <Route
            path="*"
            element={
              <FeaturePlaceholderPage
                title="Page Not Found"
                description="The requested route does not exist in this starter workspace."
              />
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
