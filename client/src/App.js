import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PublicLayout from './layouts/PublicLayout';
import StudentLayout from './layouts/StudentLayout';
import AdminLayout from './layouts/AdminLayout';
import ProtectedRoute from './components/ProtectedRoute';
import PwaInstallPrompt from './components/PwaInstallPrompt';

import Home from './pages/Home';
import About from './pages/About';
import Courses from './pages/Courses';
import CourseDetails from './pages/CourseDetails';
import Membership from './pages/Membership';
import Contact from './pages/Contact';
import Login from './pages/Login';
import Register from './pages/Register';
import VerifyCertificate from './pages/VerifyCertificate';

import StudentDashboard from './pages/student/StudentDashboard';
import MyCourses from './pages/student/MyCourses';
import CoursePlayer from './pages/student/CoursePlayer';
import ProgressPage from './pages/student/ProgressPage';
import LiveClasses from './pages/student/LiveClasses';
import Announcements from './pages/student/Announcements';
import Certificates from './pages/student/Certificates';
import Profile from './pages/student/Profile';
import Checkout from './pages/student/Checkout';

import AdminOverview from './pages/admin/AdminOverview';
import AdminStudents from './pages/admin/AdminStudents';
import AdminCourses from './pages/admin/AdminCourses';
import AdminCourseEditor from './pages/admin/AdminCourseEditor';
import AdminEnrollments from './pages/admin/AdminEnrollments';
import AdminPayments from './pages/admin/AdminPayments';
import AdminAnnouncements from './pages/admin/AdminAnnouncements';
import AdminLiveClasses from './pages/admin/AdminLiveClasses';
import AdminCertificates from './pages/admin/AdminCertificates';
import AdminPricing from './pages/admin/AdminPricing';
import AdminOffers from './pages/admin/AdminOffers';

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ScrollToTop />
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/courses" element={<Courses />} />
            <Route path="/courses/:slug" element={<CourseDetails />} />
            <Route path="/membership" element={<Membership />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/verify/:verificationCode" element={<VerifyCertificate />} />
          </Route>

          {/* Student portal — students only. Admins are redirected to /admin */}
          <Route
            path="/student"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<StudentDashboard />} />
            <Route path="courses" element={<MyCourses />} />
            <Route path="courses/:courseId" element={<CoursePlayer />} />
            <Route path="progress" element={<ProgressPage />} />
            <Route path="live-classes" element={<LiveClasses />} />
            <Route path="announcements" element={<Announcements />} />
            <Route path="certificates" element={<Certificates />} />
            <Route path="profile" element={<Profile />} />
            <Route path="checkout" element={<Checkout />} />
          </Route>

          {/* Admin portal — admins only */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminOverview />} />
            <Route path="students" element={<AdminStudents />} />
            <Route path="courses" element={<AdminCourses />} />
            <Route path="courses/:id" element={<AdminCourseEditor />} />
            <Route path="enrollments" element={<AdminEnrollments />} />
            <Route path="payments" element={<AdminPayments />} />
            <Route path="announcements" element={<AdminAnnouncements />} />
            <Route path="live-classes" element={<AdminLiveClasses />} />
            <Route path="certificates" element={<AdminCertificates />} />
            <Route path="pricing" element={<AdminPricing />} />
            <Route path="offers" element={<AdminOffers />} />
            <Route path="profile" element={<Profile />} />
          </Route>

          <Route
            path="*"
            element={
              <div className="container stub-page text-center">
                <h1 className="section-title">Page not found</h1>
                <p className="section-subtitle mx-auto mb-4">The page you are looking for does not exist.</p>
                <a href="/" className="btn btn-dwa-navy">Back to Home</a>
              </div>
            }
          />
        </Routes>
        <PwaInstallPrompt />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
