export interface User {
  id: string
  email: string
  name: string
  businessName: string
  createdAt: string
}

export interface Product {
  id: string
  userId: string
  name: string
  description: string
  purchasePrice: number
  salePrice: number
  stock: number
  category: string
  imageUrl?: string
  createdAt: string
  updatedAt: string
}

export interface SaleItem {
  productId: string
  productName: string
  quantity: number
  unitPrice: number
  purchasePrice: number
  subtotal: number
  profit: number
}

export interface Sale {
  id: string
  userId: string
  items: SaleItem[]
  totalPrice: number
  totalProfit: number
  customerId?: string
  customerName?: string
  customerEmail?: string
  customerPhone?: string
  notes?: string
  isPaid: boolean
  paidAt?: string
  createdAt: string
}

export interface Customer {
  id: string
  userId: string
  name: string
  email: string
  phone?: string
  notes?: string
  totalPurchases: number
  totalDebt: number
  createdAt: string
}

export interface DashboardStats {
  totalProducts: number
  totalSales: number
  totalRevenue: number
  totalProfit: number
  totalPendingDebt: number
  lowStockProducts: number
}

// Legacy Sale type for backward compatibility
export interface LegacySale {
  id: string
  productId: string
  productName: string
  quantity: number
  unitPrice: number
  totalPrice: number
  profit: number
  customerName?: string
  customerEmail?: string
  notes?: string
  createdAt: string
}
