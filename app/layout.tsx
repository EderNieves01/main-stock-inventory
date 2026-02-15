import type React from "react"
import type { Metadata, Viewport } from "next"
import { Inter } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import "./globals.css"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "StockInventory - Gestion de Inventario y Ventas",
  description: "Aplicacion elegante para gestionar tu inventario, registrar ventas, calcular ganancias y comunicarte con tus clientes",
  generator: "v0.app",
  icons: {
    icon: [
      {
        url: "/logoStockInv.png",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/logoStockInv.png",
        media: "(prefers-color-scheme: dark)",
      },
      {
        url: "/logoStockInv.png",
        type: "image/svg+xml",
      },
    ],
    apple: "/apple-icon.png",
  },
}

export const viewport: Viewport = {
  themeColor: "#7c3aed",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es">
      <body className={`${inter.className} font-sans antialiased`}>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
