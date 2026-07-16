import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '求职仪表盘 — Kunlin Zhao',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh">
      <body className="bg-gray-50 min-h-screen">
        <nav className="bg-white border-b border-gray-100 sticky top-0 z-10">
          <div className="max-w-6xl mx-auto px-6 py-4 flex items-center gap-8">
            <a href="/" className="text-base font-bold text-gray-900">求职仪表盘</a>
            <div className="flex gap-6 text-sm font-medium">
              <a href="/" className="text-gray-500 hover:text-gray-900 transition-colors">首页</a>
              <a href="/pipeline" className="text-gray-500 hover:text-gray-900 transition-colors">Pipeline</a>
              <a href="/add" className="text-gray-500 hover:text-gray-900 transition-colors">+ 添加职位</a>
            </div>
          </div>
        </nav>
        <main className="max-w-6xl mx-auto px-6 py-8">{children}</main>
      </body>
    </html>
  );
}
