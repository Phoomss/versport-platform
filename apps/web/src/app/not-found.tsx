import Link from 'next/link';

export default function NotFound() {
  return (
    <main id="main-content" className="vs-public vs-stack">
      <h1>ไม่พบหน้าที่ต้องการ</h1>
      <Link href="/" className="vs-button">
        กลับหน้าแรก
      </Link>
    </main>
  );
}
