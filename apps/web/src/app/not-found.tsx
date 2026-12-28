import Link from 'next/link';
import { ShadcnButton } from '@/components/ui/button';

export default function NotFound() {
  return (
    <main
      id="main-content"
      className="mx-auto grid w-full max-w-[880px] content-start gap-4 px-4 pb-[calc(6.5rem+env(safe-area-inset-bottom))] pt-8"
    >
      <h1 className="text-2xl font-bold">ไม่พบหน้าที่ต้องการ</h1>
      <ShadcnButton asChild variant="outline" className="justify-self-start">
        <Link href="/">กลับหน้าแรก</Link>
      </ShadcnButton>
    </main>
  );
}
