import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import '../globals.css'
import MainLayout from '@/components/Layout/MainLayout'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Sistema de Controle de Estoque',
  description: 'Sistema completo para controle de estoque empresarial',
  keywords: 'estoque, controle, empresa, produtos, movimentação, relatórios',
  authors: [{ name: 'Sistema de Estoque' }],
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR">
      <head>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
      </head>
      <body className={inter.className}>
        <MainLayout>
          {children}
        </MainLayout>
      </body>
    </html>
  )
}