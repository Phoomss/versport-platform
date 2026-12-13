import { notFound } from 'next/navigation';

export default function LegacyManagerPage() {
  // The readonly workspace lives at /e/:slug/team-manager.
  notFound();
}
