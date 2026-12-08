import { notFound } from 'next/navigation';

export default function ObsOverlayPage() {
  // FR-07.2 is gated until the authenticated Phase 2 transport is approved.
  notFound();
}
