/**
 * Event Admin Backoffice (SRS-IF-UI-03, ROLE-04)
 * Route: /e/:slug/admin (Theme Studio, CMS, Sports/Divisions, Schedule, Verify/Unlock, Audit)
 */
export default function EventAdminPage({ params }: { params: { slug: string } }) {
  return (
    <main className="p-4">
      <h1 className="text-xl font-semibold">Event Admin Console: {params.slug}</h1>
    </main>
  );
}
