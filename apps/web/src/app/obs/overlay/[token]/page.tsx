/**
 * OBS Studio Transparent Browser Source Overlay (SRS-IF-UI-04, FR-07.2)
 * Route: /obs/overlay/:token (Read-only 256-bit token, <= 1s Socket.IO updates, transparent bg)
 */
export default function ObsOverlayPage({ params }: { params: { token: string } }) {
  return (
    <main className="min-h-screen bg-transparent p-4">
      <div className="inline-block rounded bg-black/75 px-4 py-2 text-white">
        OBS Overlay Ready ({params.token.slice(0, 8)}…)
      </div>
    </main>
  );
}
