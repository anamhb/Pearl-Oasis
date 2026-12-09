import React from 'react';
import ExperienceSection from './ExperienceSection.jsx';
import TestimonialsSection from './TestimonialsSection.jsx';
import CeoVisionSection from './CeoVisionSection.jsx';
import LocationHoursSection from './LocationHoursSection.jsx';

export default function BelowFoldLanding({
  onOpenReservation,
  onNavigateToBookTable,
}) {
  return (
    <>
      {/* 6. Restaurant Experience & Visual Gallery */}
      <ExperienceSection
        onOpenReservation={onOpenReservation}
        onNavigateToBookTable={onNavigateToBookTable}
      />

      {/* 7. Testimonials */}
      <TestimonialsSection />

      {/* 7b. The Person Behind It / Our Vision */}
      <CeoVisionSection />

      {/* 8. Location and Contact */}
      <LocationHoursSection />
    </>
  );
}
