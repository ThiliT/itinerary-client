import { Navigate, Route, Routes } from 'react-router-dom';
import PrivateRoute from './routes/PrivateRoute';
import RoleRoute from './routes/RoleRoute';
import Login from './pages/auth/Login';
import ForgotPassword from './pages/auth/ForgotPassword';
import RegisterCompany from './pages/auth/RegisterCompany';
import AcceptInvite from './pages/auth/AcceptInvite';
import Dashboard from './pages/dashboard/Dashboard';
import ItineraryDetails from './pages/itinerary/ItineraryDetails';
import DayPlanning from './pages/itinerary/DayPlanning';
import DayEditorArea from './pages/itinerary/DayEditorArea';
import DayEditorPlaces from './pages/itinerary/DayEditorPlaces';
import DayEditorStay from './pages/itinerary/DayEditorStay';
import Costing from './pages/itinerary/Costing';
import TripSummary from './pages/itinerary/TripSummary';
import AdminPanel from './pages/admin/AdminPanel';
import TeamManagement from './pages/team/TeamManagement';
import NotFound from './pages/NotFound';
import Forbidden from './pages/Forbidden';
import AppLayout from './components/layout/AppLayout';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/register-company" element={<RegisterCompany />} />
      <Route path="/accept-invite/:token" element={<AcceptInvite />} />
      <Route path="/forbidden" element={<Forbidden />} />

      <Route element={<PrivateRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/itinerary/new" element={<ItineraryDetails />} />
          <Route path="/itinerary/:id/details" element={<ItineraryDetails />} />
          <Route path="/itinerary/:id/days" element={<DayPlanning />} />
          <Route path="/itinerary/:id/days/:dayNumber/area" element={<DayEditorArea />} />
          <Route path="/itinerary/:id/days/:dayNumber/places" element={<DayEditorPlaces />} />
          <Route path="/itinerary/:id/days/:dayNumber/stay" element={<DayEditorStay />} />
          <Route path="/itinerary/:id/costing" element={<Costing />} />
          <Route path="/itinerary/:id/summary" element={<TripSummary />} />
        </Route>
      </Route>

      <Route element={<PrivateRoute />}>
        <Route element={<RoleRoute allowedRoles={['owner']} />}>
          <Route element={<AppLayout />}>
            <Route path="/admin" element={<AdminPanel />} />
            <Route path="/team" element={<TeamManagement />} />
          </Route>
        </Route>
      </Route>

      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
