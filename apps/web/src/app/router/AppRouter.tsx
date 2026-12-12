import { BrowserRouter, Route, Routes } from 'react-router';
import { MainLayout } from '@/app/layouts/MainLayout';
import { AdminRoute, ProtectedRoute } from '@/features/auth/components/RouteGuards';
import { AccountPage } from '@/features/auth/pages/AccountPage';
import { AdminDashboardPage } from '@/features/auth/pages/AdminDashboardPage';
import { LoginPage } from '@/features/auth/pages/LoginPage';
import { RegisterPage } from '@/features/auth/pages/RegisterPage';
import { FeaturePlaceholderPage } from '@/features/home/FeaturePlaceholderPage';
import { HomePage } from '@/features/home/HomePage';

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />

        <Route element={<MainLayout />}>
          <Route index element={<HomePage />} />
          <Route
            path="explore"
            element={
              <FeaturePlaceholderPage
                title="Explore Destinations"
                description="Full destination discovery, search filtering, sorting, and verified place insights will be implemented on this screen."
              />
            }
          />
          <Route
            path="camping"
            element={
              <FeaturePlaceholderPage
                title="Camping Explorer"
                description="Full camping site discovery, permit requirements, facilities, and verified pricing status will be implemented on this screen."
              />
            }
          />
          <Route
            path="routes"
            element={
              <FeaturePlaceholderPage
                title="Intelligent Route Planner"
                description="Route comparison, vehicle suitability, scenic corridors, and verified road condition notices will be implemented here."
              />
            }
          />
          <Route
            path="planner"
            element={
              <FeaturePlaceholderPage
                title="AI Smart Trip Planner"
                description="Complete day-by-day itinerary generation, budget modeling, and saved trip management will be implemented here."
              />
            }
          />
          <Route
            path="map"
            element={
              <FeaturePlaceholderPage
                title="Interactive Sri Lanka Map"
                description="Full-screen Mapbox map with destination, camping, essential service, and network coverage layers will be implemented here."
              />
            }
          />
          <Route
            path="transport"
            element={
              <FeaturePlaceholderPage
                title="Public Transport Planner"
                description="Sri Lanka rail corridor and intercity bus journey guides will be implemented here."
              />
            }
          />
          <Route
            path="responsible-tourism"
            element={
              <FeaturePlaceholderPage
                title="Responsible Tourism Guide"
                description="Leave No Trace practices, wildlife protection guidelines, waste rules, and campfire regulations across Sri Lanka."
              />
            }
          />

          <Route element={<ProtectedRoute />}>
            <Route path="account" element={<AccountPage />} />
            <Route
              path="notifications"
              element={
                <FeaturePlaceholderPage
                  title="Notifications"
                  description="Account trip reminders and safety alerts will appear here for authenticated users."
                />
              }
            />
          </Route>

          <Route element={<AdminRoute />}>
            <Route path="admin" element={<AdminDashboardPage />} />
          </Route>

          <Route
            path="about"
            element={
              <FeaturePlaceholderPage
                title="About Sri Lanka Smart Travel"
                description="Platform mission, data verification standards, and open travel intelligence principles."
              />
            }
          />
          <Route
            path="support"
            element={
              <FeaturePlaceholderPage
                title="Help & Support"
                description="Support guides and platform assistance resources."
              />
            }
          />
          <Route
            path="contact"
            element={
              <FeaturePlaceholderPage
                title="Contact Us"
                description="Reach the platform team for data corrections or community inquiries."
              />
            }
          />
          <Route
            path="faq"
            element={
              <FeaturePlaceholderPage
                title="Frequently Asked Questions"
                description="Answers on camping permits, verification labels, and route planning."
              />
            }
          />
          <Route
            path="privacy"
            element={
              <FeaturePlaceholderPage
                title="Privacy Policy"
                description="How account, location, and trip planning data are protected."
              />
            }
          />
          <Route
            path="terms"
            element={
              <FeaturePlaceholderPage
                title="Terms & Conditions"
                description="Platform terms of use and responsible outdoor travel disclaimers."
              />
            }
          />
          <Route
            path="*"
            element={
              <FeaturePlaceholderPage
                title="Page Not Found"
                description="The requested route does not exist in this workspace."
              />
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
