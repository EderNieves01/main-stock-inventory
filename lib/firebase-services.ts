import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  getDoc,
  query,
  where,
  onSnapshot,
  serverTimestamp,
  Timestamp,
  writeBatch,
} from "firebase/firestore"
import { db } from "./firebase"
import type { Product, Sale, Customer } from "./types"

// Helper to convert Firestore timestamp to ISO string
const toISOString = (timestamp: Timestamp | null | undefined): string => {
  if (!timestamp) return new Date().toISOString()
  return timestamp.toDate().toISOString()
}

// Helper to remove undefined values from object (Firebase doesn't accept undefined)
const cleanUndefined = <T extends Record<string, unknown>>(obj: T): T => {
  const cleaned = { ...obj }
  for (const key of Object.keys(cleaned)) {
    if (cleaned[key] === undefined) {
      delete cleaned[key]
    }
  }
  return cleaned
}

// Helper to sort by createdAt descending
const sortByCreatedAtDesc = <T extends { createdAt: string }>(items: T[]): T[] => {
  return items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
}

// Helper to filter by date range (client-side)
const filterByDateRange = <T extends { createdAt: string }>(
  items: T[],
  fromDate?: Date,
  toDate?: Date
): T[] => {
  if (!fromDate && !toDate) return items
  
  return items.filter((item) => {
    const itemDate = new Date(item.createdAt)
    if (fromDate && itemDate < fromDate) return false
    if (toDate && itemDate > toDate) return false
    return true
  })
}

// ============ PRODUCTS ============

export async function getProducts(userId: string): Promise<Product[]> {
  const q = query(collection(db, "products"), where("userId", "==", userId))
  const snapshot = await getDocs(q)
  const products = snapshot.docs.map((docSnap) => ({
    id: docSnap.id,
    ...docSnap.data(),
    createdAt: toISOString(docSnap.data().createdAt),
    updatedAt: toISOString(docSnap.data().updatedAt),
  })) as Product[]
  return sortByCreatedAtDesc(products)
}

export function subscribeToProducts(
  userId: string,
  callback: (products: Product[]) => void
) {
  const q = query(collection(db, "products"), where("userId", "==", userId))
  return onSnapshot(
    q,
    (snapshot) => {
      const products = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
        createdAt: toISOString(docSnap.data().createdAt),
        updatedAt: toISOString(docSnap.data().updatedAt),
      })) as Product[]
      callback(sortByCreatedAtDesc(products))
    },
    (error) => {
      console.error("Error subscribing to products:", error)
      callback([])
    }
  )
}

export async function addProduct(
  product: Omit<Product, "id" | "createdAt" | "updatedAt">
): Promise<string> {
  const docRef = await addDoc(collection(db, "products"), {
    ...product,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
  return docRef.id
}

export async function updateProduct(
  id: string,
  updates: Partial<Product>
): Promise<void> {
  const docRef = doc(db, "products", id)
  await updateDoc(docRef, {
    ...updates,
    updatedAt: serverTimestamp(),
  })
}

export async function deleteProduct(id: string): Promise<void> {
  await deleteDoc(doc(db, "products", id))
}

// ============ SALES ============

export async function getSales(
  userId: string,
  fromDate?: Date,
  toDate?: Date
): Promise<Sale[]> {
  const q = query(collection(db, "sales"), where("userId", "==", userId))
  const snapshot = await getDocs(q)
  let sales = snapshot.docs.map((docSnap) => ({
    id: docSnap.id,
    ...docSnap.data(),
    createdAt: toISOString(docSnap.data().createdAt),
    paidAt: docSnap.data().paidAt ? toISOString(docSnap.data().paidAt) : undefined,
  })) as Sale[]

  // Filter by date range client-side
  sales = filterByDateRange(sales, fromDate, toDate)
  return sortByCreatedAtDesc(sales)
}

export function subscribeToSales(
  userId: string,
  callback: (sales: Sale[]) => void,
  dateRange?: { from: Date; to: Date }
) {
  const q = query(collection(db, "sales"), where("userId", "==", userId))
  
  return onSnapshot(
    q,
    (snapshot) => {
      let sales = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
        createdAt: toISOString(docSnap.data().createdAt),
        paidAt: docSnap.data().paidAt ? toISOString(docSnap.data().paidAt) : undefined,
      })) as Sale[]

      // Filter by date range client-side
      if (dateRange) {
        sales = filterByDateRange(sales, dateRange.from, dateRange.to)
      }
      
      callback(sortByCreatedAtDesc(sales))
    },
    (error) => {
      console.error("Error subscribing to sales:", error)
      callback([])
    }
  )
}

export async function addSale(
  sale: Omit<Sale, "id" | "createdAt">,
  products: Product[]
): Promise<string> {
  const batch = writeBatch(db)

  // Create the sale - clean undefined values
  const saleRef = doc(collection(db, "sales"))
  const saleData = cleanUndefined({
    ...sale,
    customerId: sale.customerId || null,
    customerName: sale.customerName || null,
    customerEmail: sale.customerEmail || null,
    customerPhone: sale.customerPhone || null,
    notes: sale.notes || null,
    createdAt: serverTimestamp(),
    paidAt: sale.isPaid ? serverTimestamp() : null,
  })
  batch.set(saleRef, saleData)

  // Update product stock for each item
  for (const item of sale.items) {
    const product = products.find((p) => p.id === item.productId)
    if (product) {
      const productRef = doc(db, "products", product.id)
      batch.update(productRef, {
        stock: product.stock - item.quantity,
        updatedAt: serverTimestamp(),
      })
    }
  }

  // Update customer stats if applicable
  if (sale.customerId) {
    const customerRef = doc(db, "customers", sale.customerId)
    const customerSnap = await getDoc(customerRef)
    if (customerSnap.exists()) {
      const customerData = customerSnap.data()
      const updates: Record<string, number> = {
        totalPurchases: (customerData.totalPurchases || 0) + 1,
      }
      if (!sale.isPaid) {
        updates.totalDebt = (customerData.totalDebt || 0) + sale.totalPrice
      }
      batch.update(customerRef, updates)
    }
  }

  await batch.commit()
  return saleRef.id
}

export async function markSaleAsPaid(
  saleId: string,
  customerId?: string,
  totalPrice?: number
): Promise<void> {
  const batch = writeBatch(db)

  const saleRef = doc(db, "sales", saleId)
  batch.update(saleRef, {
    isPaid: true,
    paidAt: serverTimestamp(),
  })

  // Update customer debt
  if (customerId && totalPrice) {
    const customerRef = doc(db, "customers", customerId)
    const customerSnap = await getDoc(customerRef)
    if (customerSnap.exists()) {
      const customerData = customerSnap.data()
      batch.update(customerRef, {
        totalDebt: Math.max(0, (customerData.totalDebt || 0) - totalPrice),
      })
    }
  }

  await batch.commit()
}

export async function deleteSale(id: string): Promise<void> {
  await deleteDoc(doc(db, "sales", id))
}

// ============ CUSTOMERS ============

export async function getCustomers(userId: string): Promise<Customer[]> {
  const q = query(collection(db, "customers"), where("userId", "==", userId))
  const snapshot = await getDocs(q)
  const customers = snapshot.docs.map((docSnap) => ({
    id: docSnap.id,
    ...docSnap.data(),
    createdAt: toISOString(docSnap.data().createdAt),
  })) as Customer[]
  return sortByCreatedAtDesc(customers)
}

export function subscribeToCustomers(
  userId: string,
  callback: (customers: Customer[]) => void
) {
  const q = query(collection(db, "customers"), where("userId", "==", userId))
  return onSnapshot(
    q,
    (snapshot) => {
      const customers = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
        createdAt: toISOString(docSnap.data().createdAt),
      })) as Customer[]
      callback(sortByCreatedAtDesc(customers))
    },
    (error) => {
      console.error("Error subscribing to customers:", error)
      callback([])
    }
  )
}

export async function getCustomerById(id: string): Promise<Customer | null> {
  const docRef = doc(db, "customers", id)
  const docSnap = await getDoc(docRef)
  if (!docSnap.exists()) return null
  return {
    id: docSnap.id,
    ...docSnap.data(),
    createdAt: toISOString(docSnap.data().createdAt),
  } as Customer
}

export async function addCustomer(
  customer: Omit<Customer, "id" | "createdAt" | "totalPurchases" | "totalDebt">
): Promise<string> {
  const docRef = await addDoc(collection(db, "customers"), {
    ...customer,
    totalPurchases: 0,
    totalDebt: 0,
    createdAt: serverTimestamp(),
  })
  return docRef.id
}

export async function updateCustomer(
  id: string,
  updates: Partial<Customer>
): Promise<void> {
  const docRef = doc(db, "customers", id)
  await updateDoc(docRef, updates)
}

export async function deleteCustomer(id: string): Promise<void> {
  await deleteDoc(doc(db, "customers", id))
}
