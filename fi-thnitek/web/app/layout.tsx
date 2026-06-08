import type { Metadata } from 'next'
import { Geist } from 'next/font/google'
import './globals.css'
import Providers from '../lib/providers'
import Navbar from './components/Navbar'
import SplashAnimation from './components/SplashAnimation'

const geist = Geist({ variable: '--font-geist-sans', subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Fi Thnitek — Carpooling Tunisia',
  description: 'Share the ride, share the cost. Tunisia\'s trusted carpooling platform.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geist.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[#18191C] text-[#F7F8F8]">
        <SplashAnimation />
        <Providers>
          <Navbar />
          <main className="flex-1">{children}</main>
        </Providers>
      </body>
    </html>
  )
}
