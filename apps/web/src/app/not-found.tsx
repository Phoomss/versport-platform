import { ArrowLeft, Compass, LayoutGrid } from 'lucide-react';
import Link from 'next/link';
import { ShadcnButton } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ThemeScope } from '@/features/versport/theme-scope';

export default function NotFound() {
  return (
    <ThemeScope
      theme={{ preset: 'Athletic', mode: 'light' }}
      className="flex min-h-dvh items-center justify-center bg-background p-4 font-sans text-foreground"
    >
      <main id="main-content" className="w-full max-w-lg">
        <Card className="grid justify-items-center gap-4 border-border bg-card p-6 text-center shadow-sm sm:p-8">
          <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
            <Compass size={26} aria-hidden="true" />
          </span>
          <div className="space-y-1.5">
            <h1 className="text-2xl font-bold text-foreground">ไม่พบหน้าที่ต้องการ</h1>
            <p className="text-sm text-muted-foreground">
              ลิงก์นี้อาจถูกย้าย เปลี่ยนชื่อ หรือไม่มีอยู่ในระบบ กรุณากลับไปยังหน้าหลักหรือศูนย์รวมพื้นที่ทำงาน
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2.5 pt-2">
            <ShadcnButton asChild variant="default">
              <Link href="/">
                <ArrowLeft size={16} aria-hidden="true" />
                กลับหน้าสาธารณะ
              </Link>
            </ShadcnButton>
            <ShadcnButton asChild variant="outline">
              <Link href="/me/workspaces">
                <LayoutGrid size={16} aria-hidden="true" />
                ศูนย์รวมพื้นที่ทำงาน
              </Link>
            </ShadcnButton>
          </div>
        </Card>
      </main>
    </ThemeScope>
  );
}
