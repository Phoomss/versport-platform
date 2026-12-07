/**
 * Field Scorekeeper Offline-First PWA (SRS-IF-UI-02, ROLE-02, FR-06.1..06.3)
 * Route: /e/:slug/scorekeeper
 * Requires >= 44px touch targets, High-Contrast, QR Check-in, Dexie.js Offline Queue.
 */
export default function ScorekeeperPage({ params }: { params: { slug: string } }) {
  return (
    <main className="p-4">
      <h1 className="text-xl font-semibold">Scorekeeper Console: {params.slug}</h1>
    </main>
  );
}
