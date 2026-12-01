import { Routes, Route, Navigate } from "react-router-dom";
import SignInPage from "./pages/SignInPage.jsx";
import ChooseAccountPage from "./pages/ChooseAccountPage.jsx";
import SignUpPage from "./pages/SignUpPage.jsx";
import PendingApprovalPage from "./pages/PendingApprovalPage.jsx";
import ForgotPasswordPage from "./pages/ForgotPasswordPage.jsx";
import AppLayout from "./components/app/AppLayout.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import FindDoctorPage from "./pages/patient/FindDoctorPage.jsx";
import BookingConfirmedPage from "./pages/patient/BookingConfirmedPage.jsx";
import MyAppointmentsPage from "./pages/patient/MyAppointmentsPage.jsx";
import FollowUpNotePage from "./pages/patient/FollowUpNotePage.jsx";
import ProfilePage from "./pages/patient/ProfilePage.jsx";
import NotificationsPage from "./pages/shared/NotificationsPage.jsx";
import ChatPage from "./pages/shared/ChatPage.jsx";
import SchedulePage from "./pages/doctor/SchedulePage.jsx";
import AppointmentsPage from "./pages/doctor/AppointmentsPage.jsx";
import SlotsPage from "./pages/doctor/SlotsPage.jsx";
import PatientDetailsPage from "./pages/doctor/PatientDetailsPage.jsx";
import NoteEditorPage from "./pages/doctor/NoteEditorPage.jsx";
import PendingDoctorsPage from "./pages/admin/PendingDoctorsPage.jsx";
import UsersPage from "./pages/admin/UsersPage.jsx";

export default function App() {
  return (
    <AuthProvider>
    <Routes>
      <Route path="/" element={<Navigate to="/sign-in" replace />} />
      <Route path="/sign-in" element={<SignInPage />} />
      <Route path="/sign-up" element={<ChooseAccountPage />} />
      <Route path="/sign-up/patient" element={<SignUpPage role="patient" />} />
      <Route path="/sign-up/doctor" element={<SignUpPage role="doctor" />} />
      <Route path="/pending" element={<PendingApprovalPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />

      <Route path="/patient" element={<ProtectedRoute roles={["patient"]}><AppLayout role="patient" /></ProtectedRoute>}>
        <Route index element={<Navigate to="doctors" replace />} />
        <Route path="doctors" element={<FindDoctorPage />} />
        <Route path="doctors/booked" element={<BookingConfirmedPage />} />
        <Route path="appointments" element={<MyAppointmentsPage />} />
        <Route path="appointments/:id" element={<ChatPage />} />
        <Route path="appointments/:id/note" element={<FollowUpNotePage />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="profile" element={<ProfilePage />} />
      </Route>

      <Route path="/doctor" element={<ProtectedRoute roles={["doctor"]}><AppLayout role="doctor" /></ProtectedRoute>}>
        <Route index element={<Navigate to="schedule" replace />} />
        <Route path="schedule" element={<SchedulePage />} />
        <Route path="schedule/:id" element={<ChatPage />} />
        <Route path="appointments" element={<AppointmentsPage />} />
        <Route path="appointments/:id/chat" element={<ChatPage />} />
        <Route path="appointments/:id/patient" element={<PatientDetailsPage />} />
        <Route path="appointments/:id/note" element={<NoteEditorPage />} />
        <Route path="slots" element={<SlotsPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
      </Route>

      <Route path="/admin" element={<ProtectedRoute roles={["admin"]}><AppLayout role="admin" /></ProtectedRoute>}>
        <Route index element={<Navigate to="pending" replace />} />
        <Route path="pending" element={<PendingDoctorsPage />} />
        <Route path="users" element={<UsersPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/sign-in" replace />} />
    </Routes>
    </AuthProvider>
  );
}
