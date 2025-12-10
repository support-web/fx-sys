import type { Metadata } from 'next'
import './globals.css'
import { Navigation } from '@/components/ui/Navigation'

export const metadata: Metadata = {
  title: 'FX Portfolio Dashboard',
  description: 'FXシステムトレードのポートフォリオダッシュボード',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ja">
      <body className="font-sans antialiased">
        <div className="min-h-screen bg-gray-50">
          <Navigation />
          <main className="lg:pl-64">
            <div className="pt-16 lg:pt-0">
              <div className="px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
                {children}
              </div>
            </div>
          </main>
        </div>
      </body>
    </html>
  )
}
