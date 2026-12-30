import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import OfferBanner from '../components/OfferBanner';

const PublicLayout = () => (
  <div className="d-flex flex-column min-vh-100">
    <Navbar />
    <OfferBanner />
    <main className="flex-grow-1">
      <Outlet />
    </main>
    <Footer />
  </div>
);

export default PublicLayout;
