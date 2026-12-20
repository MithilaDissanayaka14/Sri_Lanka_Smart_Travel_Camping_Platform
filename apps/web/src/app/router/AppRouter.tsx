import { CampingExplorerPage } from '@/features/camping-explorer/CampingExplorerPage';
import { CampingGearPage } from '@/features/camping-gear/CampingGearPage';
import { BrowserRouter, Route, Routes } from 'react-router';
import { MainLayout } from '@/app/layouts/MainLayout';
import { AdminLayout } from '@/features/admin/components/AdminLayout';
import { AdminAnnouncementsPage } from '@/features/admin/pages/AdminAnnouncementsPage';
import { AdminAuditLogsPage } from '@/features/admin/pages/AdminAuditLogsPage';
import { AdminCampingFormPage } from '@/features/admin/pages/AdminCampingFormPage';
import { AdminCampingSitesPage } from '@/features/admin/pages/AdminCampingSitesPage';
import { AdminCategoriesPage } from '@/features/admin/pages/AdminCategoriesPage';
import { AdminDestinationFormPage } from '@/features/admin/pages/AdminDestinationFormPage';
import { AdminDestinationsPage } from '@/features/admin/pages/AdminDestinationsPage';
import { AdminLoginPage } from '@/features/admin/pages/AdminLoginPage';
import { AdminNearbyPlaceFormPage } from '@/features/admin/pages/AdminNearbyPlaceFormPage';
import { AdminNearbyPlacesPage } from '@/features/admin/pages/AdminNearbyPlacesPage';
import { AdminOverviewPage } from '@/features/admin/pages/AdminOverviewPage';
import { AdminResponsibleTourismPage } from '@/features/admin/pages/AdminResponsibleTourismPage';
import { AdminReviewsPage } from '@/features/admin/pages/AdminReviewsPage';
import { AdminSettingsPage } from '@/features/admin/pages/AdminSettingsPage';
import { AdminSubmissionsPage } from '@/features/admin/pages/AdminSubmissionsPage';
import { AdminUsersPage } from '@/features/admin/pages/AdminUsersPage';
import { AdminRoute, ProtectedRoute } from '@/features/auth/components/RouteGuards';
import { AccountPage } from '@/features/auth/pages/AccountPage';
import { LoginPage } from '@/features/auth/pages/LoginPage';
import { RegisterPage } from '@/features/auth/pages/RegisterPage';
import {
  DestinationDiscoveryRoute,
  LegacyExploreRedirect,
} from '@/features/destinations/LegacyExploreRedirect';
import { DestinationDetailsPage } from '@/features/destination-details/DestinationDetailsPage';
import { FeaturePlaceholderPage } from '@/features/home/FeaturePlaceholderPage';
import { HomePage } from '@/features/home/HomePage';
import { InteractiveMapPage } from '@/features/map/InteractiveMapPage';

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="admin/login" element={<AdminLoginPage />} />

        <Route element={<AdminRoute />}>
          <Route path="admin" element={<AdminLayout />}>
            <Route index element={<AdminOverviewPage />} />
            <Route path="destinations" element={<AdminDestinationsPage />} />
            <Route path="destinations/new" element={<AdminDestinationFormPage />} />
            <Route path="destinations/:id/edit" element={<AdminDestinationFormPage />} />
            <Route path="camping-sites" element={<AdminCampingSitesPage />} />
            <Route path="camping-sites/new" element={<AdminCampingFormPage />} />
            <Route path="camping-sites/:id/edit" element={<AdminCampingFormPage />} />
            <Route path="nearby-places" element={<AdminNearbyPlacesPage />} />
            <Route path="nearby-places/new" element={<AdminNearbyPlaceFormPage />} />
            <Route path="nearby-places/:id/edit" element={<AdminNearbyPlaceFormPage />} />
            <Route path="categories" element={<AdminCategoriesPage />} />
            <Route path="responsible-tourism" element={<AdminResponsibleTourismPage />} />
            <Route path="submissions" element={<AdminSubmissionsPage />} />
            <Route path="reviews" element={<AdminReviewsPage />} />
            <Route path="users" element={<AdminUsersPage />} />
            <Route path="announcements" element={<AdminAnnouncementsPage />} />
            <Route path="audit-logs" element={<AdminAuditLogsPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>
        </Route>

        <Route element={<MainLayout />}>
          <Route index element={<HomePage />} />
          <Route path="destinations" element={<DestinationDiscoveryRoute />} />
          <Route path="destinations/:slug" element={<DestinationDetailsPage />} />
          <Route path="explore" element={<LegacyExploreRedirect />} />
          <Route path="camping" element={<CampingExplorerPage />} />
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
          <Route path="map" element={<InteractiveMapPage />} />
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
            <Route path="camping-gear" element={<CampingGearPage />} />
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
