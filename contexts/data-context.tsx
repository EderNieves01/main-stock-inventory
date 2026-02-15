"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect, useCallback } from "react"
import type { Product, Sale, Customer, DashboardStats, SaleItem } from "@/lib/types"
import { useAuth } from "./auth-context"
import {
  subscribeToProducts,
  subscribeToSales,
  subscribeToCustomers,
  addProduct as addProductFB,
  updateProduct as updateProductFB,
  deleteProduct as deleteProductFB,
  addSale as addSaleFB,
  markSaleAsPaid as markSaleAsPaidFB,
  deleteSale as deleteSaleFB,
  addCustomer as addCustomerFB,
  updateCustomer as updateCustomerFB,
  deleteCustomer as deleteCustomerFB,
} from "../lib/firebase-services"
import { type DatePreset, getDateRange } from "@/components/ui/date-filter"

interface DateFilter {
  preset: DatePreset
  customRange?: { from: string; to: string }
}

interface DataContextType {
  products: Product[]
  sales: Sale[]
  customers: Customer[]
  stats: DashboardStats
  isLoading: boolean
  dateFilter: DateFilter
  setDateFilter: (filter: DateFilter) => void
  addProduct: (product: Omit<Product, "id" | "userId" | "createdAt" | "updatedAt">) => Promise<void>
  updateProduct: (id: string, product: Partial<Product>) => Promise<void>
  deleteProduct: (id: string) => Promise<void>
  addSale: (sale: {
    items: SaleItem[]
    totalPrice: number
    totalProfit: number
    customerId?: string
    customerName?: string
    customerEmail?: string
    customerPhone?: string
    notes?: string
    isPaid: boolean
  }) => Promise<void>
  markSaleAsPaid: (saleId: string, customerId?: string, totalPrice?: number) => Promise<void>
  deleteSale: (id: string) => Promise<void>
  addCustomer: (customer: Omit<Customer, "id" | "userId" | "createdAt" | "totalPurchases" | "totalDebt">) => Promise<string>
  updateCustomer: (id: string, customer: Partial<Customer>) => Promise<void>
  deleteCustomer: (id: string) => Promise<void>
  getProductById: (id: string) => Product | undefined
  getCustomerById: (id: string) => Customer | undefined
}

const DataContext = createContext<DataContextType | undefined>(undefined)

export function DataProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()
  const [products, setProducts] = useState<Product[]>([])
  const [sales, setSales] = useState<Sale[]>([])
  const [customers, setCustomers] = useState<Customer[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [dateFilter, setDateFilter] = useState<DateFilter>({ preset: "30days" })

  // Get date range from filter
  const getRange = useCallback(() => {
    return getDateRange(dateFilter.preset, dateFilter.customRange)
  }, [dateFilter])

  useEffect(() => {
    if (!user) {
      setProducts([])
      setSales([])
      setCustomers([])
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    const range = getRange()

    // Subscribe to real-time updates
    const unsubProducts = subscribeToProducts(user.id, (data: Product[]) => {
      setProducts(data)
      setIsLoading(false)
    })

    const unsubSales = subscribeToSales(user.id, (data: Sale[]) => {
      setSales(data)
    }, { from: range.from, to: range.to })

    const unsubCustomers = subscribeToCustomers(user.id, (data: Customer[]) => {
      setCustomers(data)
    })

    return () => {
      unsubProducts()
      unsubSales()
      unsubCustomers()
    }
  }, [user, getRange])

  const addProduct = async (product: Omit<Product, "id" | "userId" | "createdAt" | "updatedAt">) => {
    if (!user) return
    await addProductFB({ ...product, userId: user.id })
  }

  const updateProduct = async (id: string, updates: Partial<Product>) => {
    await updateProductFB(id, updates)
  }

  const deleteProduct = async (id: string) => {
    await deleteProductFB(id)
  }

  const addSale = async (saleData: {
    items: SaleItem[]
    totalPrice: number
    totalProfit: number
    customerId?: string
    customerName?: string
    customerEmail?: string
    customerPhone?: string
    notes?: string
    isPaid: boolean
  }) => {
    if (!user) return
    await addSaleFB(
      {
        ...saleData,
        userId: user.id,
        paidAt: saleData.isPaid ? new Date().toISOString() : undefined,
      },
      products
    )
  }

  const markSaleAsPaid = async (saleId: string, customerId?: string, totalPrice?: number) => {
    await markSaleAsPaidFB(saleId, customerId, totalPrice)
  }

  const deleteSale = async (id: string) => {
    await deleteSaleFB(id)
  }

  const addCustomer = async (customer: Omit<Customer, "id" | "userId" | "createdAt" | "totalPurchases" | "totalDebt">) => {
    if (!user) return ""
    return await addCustomerFB({ ...customer, userId: user.id })
  }

  const updateCustomer = async (id: string, updates: Partial<Customer>) => {
    await updateCustomerFB(id, updates)
  }

  const deleteCustomer = async (id: string) => {
    await deleteCustomerFB(id)
  }

  const getProductById = (id: string) => products.find((p) => p.id === id)
  const getCustomerById = (id: string) => customers.find((c) => c.id === id)

  // Calculate stats based on filtered sales
  const paidSales = sales.filter((s) => s.isPaid)
  const pendingSales = sales.filter((s) => !s.isPaid)

  const stats: DashboardStats = {
    totalProducts: products.length,
    totalSales: paidSales.length,
    totalRevenue: paidSales.reduce((sum, sale) => sum + sale.totalPrice, 0),
    totalProfit: paidSales.reduce((sum, sale) => sum + sale.totalProfit, 0),
    totalPendingDebt: pendingSales.reduce((sum, sale) => sum + sale.totalPrice, 0),
    lowStockProducts: products.filter((p) => p.stock <= 5).length,
  }

  return (
    <DataContext.Provider
      value={{
        products,
        sales,
        customers,
        stats,
        isLoading,
        dateFilter,
        setDateFilter,
        addProduct,
        updateProduct,
        deleteProduct,
        addSale,
        markSaleAsPaid,
        deleteSale,
        addCustomer,
        updateCustomer,
        deleteCustomer,
        getProductById,
        getCustomerById,
      }}
    >
      {children}
    </DataContext.Provider>
  )
}

export function useData() {
  const context = useContext(DataContext)
  if (context === undefined) {
    throw new Error("useData must be used within a DataProvider")
  }
  return context
}
