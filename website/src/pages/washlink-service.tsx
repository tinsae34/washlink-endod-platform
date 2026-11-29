import React from 'react';
import BookingSection from '../components/BookingSection'; // 1. Import the new component

export default function WashLinkPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 p-6 sm:p-12 lg:p-24">
      {/* Hero Section */}
      <section /* ... your hero section code ... */ >
        {/* ... */}
      </section>

      {/* Premium Laundry Services */}
      <section /* ... your laundry services section ... */ >
        {/* ... */}
      </section>

      {/* Specialized Laundry Care */}
      <section /* ... your specialized care section ... */ >
        {/* ... */}
      </section>

      {/* Pickup & Delivery Services */}
      <section /* ... your pickup & delivery section ... */ >
        {/* ... */}
      </section>

      {/* Why Choose WashLink */}
      <section /* ... your why choose us section ... */ >
        {/* ... */}
      </section>

      {/* 2. Replace the old CTA section with your new BookingSection component */}
      <BookingSection />

    </div>
  );
}