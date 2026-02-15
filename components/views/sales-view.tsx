"use client"

import React from "react"
import { useState } from "react"
import { useData } from "@/contexts/data-context"
import { useAuth } from "@/contexts/auth-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import {
  Plus,
  Search,
  ShoppingCart,
  TrendingUp,
  DollarSign,
  Package,
  Trash2,
  CreditCard,
  Clock,
  Check,
  User,
  AlertCircle,
  FileText,
} from "lucide-react"
import type { Product, Customer, SaleItem } from "@/lib/types"
import { DateFilter, getDateRange } from "@/components/ui/date-filter"
import { printTicket } from "../../lib/invoice-generator"

export function SalesView() {
  const { products, sales, customers, addSale, markSaleAsPaid, stats, dateFilter, setDateFilter } = useData()
  const { user } = useAuth()
  const [loadingInvoice, setLoadingInvoice] = useState<string | null>(null)
  const range = getDateRange(dateFilter.preset, dateFilter.customRange)
  const [searchTerm, setSearchTerm] = useState("")
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [filterStatus, setFilterStatus] = useState<"all" | "paid" | "pending">("all")

  const filteredSales = sales.filter((sale) => {
    const matchesSearch =
      sale.items.some((item) =>
        item.productName.toLowerCase().includes(searchTerm.toLowerCase())
      ) || sale.customerName?.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus =
      filterStatus === "all" ||
      (filterStatus === "paid" && sale.isPaid) ||
      (filterStatus === "pending" && !sale.isPaid)

    return matchesSearch && matchesStatus
  })

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("es-MX", {
      style: "currency",
      currency: "MXN",
    }).format(amount)
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("es-MX", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const pendingCount = sales.filter((s) => !s.isPaid).length
  const pendingTotal = sales
    .filter((s) => !s.isPaid)
    .reduce((sum, s) => sum + s.totalPrice, 0)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Ventas</h1>
          <p className="text-muted-foreground">Mostrando: {range.label}</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <DateFilter
            value={dateFilter.preset}
            customRange={dateFilter.customRange}
            onChange={(preset, customRange) => setDateFilter({ preset, customRange })}
          />
          <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2" disabled={products.length === 0}>
                <Plus className="w-4 h-4" />
                Nueva Venta
              </Button>
            </DialogTrigger>
            <DialogContent className="w-[95vw] max-w-2xl max-h-[85vh] overflow-y-auto p-4 sm:p-6">
              <DialogHeader>
                <DialogTitle>Registrar Venta</DialogTitle>
              </DialogHeader>
              <SaleForm
                products={products}
                customers={customers}
                onSubmit={async (data) => {
                  await addSale(data)
                  setIsAddOpen(false)
                }}
                onCancel={() => setIsAddOpen(false)}
              />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4">
        <Card className="border-0 shadow-md">
          <CardContent className="p-3 sm:p-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-accent/10 flex items-center justify-center flex-shrink-0">
                <ShoppingCart className="w-4 h-4 sm:w-5 sm:h-5 text-accent" />
              </div>
              <div className="min-w-0">
                <p className="text-lg sm:text-xl font-bold text-foreground">{stats.totalSales}</p>
                <p className="text-[10px] sm:text-xs text-muted-foreground">Ventas Pagadas</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md">
          <CardContent className="p-3 sm:p-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                <DollarSign className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
              </div>
              <div className="min-w-0">
                <p className="text-sm sm:text-xl font-bold text-foreground truncate">
                  {formatCurrency(stats.totalRevenue)}
                </p>
                <p className="text-[10px] sm:text-xs text-muted-foreground">Ingresos</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md">
          <CardContent className="p-3 sm:p-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-success/10 flex items-center justify-center flex-shrink-0">
                <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-success" />
              </div>
              <div className="min-w-0">
                <p className="text-sm sm:text-xl font-bold text-foreground truncate">
                  {formatCurrency(stats.totalProfit)}
                </p>
                <p className="text-[10px] sm:text-xs text-muted-foreground">Ganancia</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md">
          <CardContent className="p-3 sm:p-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-warning/10 flex items-center justify-center flex-shrink-0">
                <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-warning" />
              </div>
              <div className="min-w-0">
                <p className="text-lg sm:text-xl font-bold text-foreground">{pendingCount}</p>
                <p className="text-[10px] sm:text-xs text-muted-foreground truncate">
                  Fiados ({formatCurrency(pendingTotal)})
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por producto o cliente..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select
          value={filterStatus}
          onValueChange={(v) => setFilterStatus(v as typeof filterStatus)}
        >
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="Estado" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas las ventas</SelectItem>
            <SelectItem value="paid">Pagadas</SelectItem>
            <SelectItem value="pending">Fiados</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Sales List */}
      {products.length === 0 ? (
        <Card className="border-0 shadow-md">
          <CardContent className="py-16 text-center">
            <Package className="w-16 h-16 mx-auto mb-4 text-muted-foreground/30" />
            <h3 className="text-lg font-medium text-foreground mb-1">
              Agrega productos primero
            </h3>
            <p className="text-muted-foreground">
              Necesitas tener productos en tu inventario para registrar ventas
            </p>
          </CardContent>
        </Card>
      ) : filteredSales.length === 0 ? (
        <Card className="border-0 shadow-md">
          <CardContent className="py-16 text-center">
            <ShoppingCart className="w-16 h-16 mx-auto mb-4 text-muted-foreground/30" />
            <h3 className="text-lg font-medium text-foreground mb-1">No hay ventas</h3>
            <p className="text-muted-foreground mb-4">
              {searchTerm || filterStatus !== "all"
                ? "No se encontraron ventas con esos criterios"
                : "Registra tu primera venta para comenzar"}
            </p>
            {!searchTerm && filterStatus === "all" && (
              <Button onClick={() => setIsAddOpen(true)} className="gap-2">
                <Plus className="w-4 h-4" />
                Nueva Venta
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card className="border-0 shadow-md">
          <CardHeader>
            <CardTitle className="text-lg">Historial de Ventas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
              {filteredSales.map((sale) => (
                <div
                  key={sale.id}
                  className="flex flex-col gap-3 p-4 bg-muted/50 rounded-xl"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        {sale.isPaid ? (
                          <Badge
                            variant="default"
                            className="bg-success text-success-foreground gap-1"
                          >
                            <Check className="w-3 h-3" />
                            Pagado
                          </Badge>
                        ) : (
                          <Badge
                            variant="secondary"
                            className="bg-warning/20 text-warning gap-1"
                          >
                            <Clock className="w-3 h-3" />
                            Fiado
                          </Badge>
                        )}
                        {sale.customerName && (
                          <span className="text-sm text-muted-foreground flex items-center gap-1">
                            <User className="w-3 h-3" />
                            {sale.customerName}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(sale.createdAt)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-foreground">
                        {formatCurrency(sale.totalPrice)}
                      </p>
                      <p className="text-sm text-success">
                        +{formatCurrency(sale.totalProfit)}
                      </p>
                    </div>
                  </div>

                  {/* Products in sale */}
                  <div className="border-t border-border pt-3 space-y-2">
                    {sale.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between text-sm">
                        <span className="text-foreground">
                          {item.productName}
                          <span className="text-muted-foreground ml-2">
                            x{item.quantity}
                          </span>
                        </span>
                        <span className="text-muted-foreground">
                          {formatCurrency(item.subtotal)}
                        </span>
                      </div>
                    ))}
                  </div>

                  {sale.notes && (
                    <p className="text-sm text-muted-foreground italic border-t border-border pt-2">
                      &quot;{sale.notes}&quot;
                    </p>
                  )}

                  {/* Action buttons */}
                  <div className="border-t border-border pt-3 space-y-2">
                    <Button
                      size="sm"
                      className="w-full gap-2"
                      variant="outline"
                      disabled={loadingInvoice === sale.id}
                      onClick={async () => {
                        if (!user) return
                        setLoadingInvoice(sale.id)
                        try {
                          await printTicket(sale, {
                            businessName: user.businessName || user.name || "Mi Negocio",
                            businessPhone: undefined,
                            businessEmail: user.email,
                            saleId: sale.id,
                          })
                        } finally {
                          setLoadingInvoice(null)
                        }
                      }}
                    >
                      <FileText className="w-4 h-4" />
                      {loadingInvoice === sale.id ? 'Preparando...' : 'Imprimir Ticket'}
                    </Button>
                    {!sale.isPaid && (
                      <Button
                        size="sm"
                        className="w-full gap-2"
                        onClick={() =>
                          markSaleAsPaid(sale.id, sale.customerId, sale.totalPrice)
                        }
                      >
                        <CreditCard className="w-4 h-4" />
                        Marcar como Pagado
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

interface SaleFormProps {
  products: Product[]
  customers: Customer[]
  onSubmit: (data: {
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
  onCancel: () => void
}

function SaleForm({ products, customers, onSubmit, onCancel }: SaleFormProps) {
  const { addCustomer } = useData()
  const [items, setItems] = useState<Array<{ productId: string; quantity: number }>>([
    { productId: "", quantity: 1 },
  ])
  const [customerId, setCustomerId] = useState("")
  const [isNewCustomer, setIsNewCustomer] = useState(false)
  const [newCustomerName, setNewCustomerName] = useState("")
  const [newCustomerEmail, setNewCustomerEmail] = useState("")
  const [newCustomerPhone, setNewCustomerPhone] = useState("")
  const [notes, setNotes] = useState("")
  const [isPaid, setIsPaid] = useState(true)
  const [error, setError] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const availableProducts = products.filter((p) => p.stock > 0)

  const getAvailableStock = (productId: string, currentIndex: number) => {
    const product = products.find((p) => p.id === productId)
    if (!product) return 0

    const usedInOtherItems = items.reduce((sum, item, idx) => {
      if (idx !== currentIndex && item.productId === productId) {
        return sum + item.quantity
      }
      return sum
    }, 0)

    return product.stock - usedInOtherItems
  }

  const calculateTotals = () => {
    let totalPrice = 0
    let totalProfit = 0
    const saleItems: SaleItem[] = []

    for (const item of items) {
      if (!item.productId || item.quantity <= 0) continue
      const product = products.find((p) => p.id === item.productId)
      if (!product) continue

      const subtotal = product.salePrice * item.quantity
      const profit = (product.salePrice - product.purchasePrice) * item.quantity

      totalPrice += subtotal
      totalProfit += profit

      saleItems.push({
        productId: product.id,
        productName: product.name,
        quantity: item.quantity,
        unitPrice: product.salePrice,
        purchasePrice: product.purchasePrice,
        subtotal,
        profit,
      })
    }

    return { totalPrice, totalProfit, saleItems }
  }

  const { totalPrice, totalProfit, saleItems } = calculateTotals()

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("es-MX", {
      style: "currency",
      currency: "MXN",
    }).format(amount)
  }

  const addItem = () => {
    setItems([...items, { productId: "", quantity: 1 }])
  }

  const removeItem = (index: number) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index))
    }
  }

  const updateItem = (
    index: number,
    field: "productId" | "quantity",
    value: string | number
  ) => {
    const newItems = [...items]
    if (field === "productId") {
      newItems[index].productId = value as string
      newItems[index].quantity = 1
    } else {
      newItems[index].quantity = value as number
    }
    setItems(newItems)
  }

  const selectedCustomer = customers.find((c) => c.id === customerId)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (saleItems.length === 0) {
      setError("Agrega al menos un producto a la venta")
      return
    }

    for (const item of items) {
      if (!item.productId) continue
      const product = products.find((p) => p.id === item.productId)
      if (product && item.quantity > product.stock) {
        setError(`No hay suficiente stock de ${product.name}`)
        return
      }
    }

    if (!isPaid && !customerId && !newCustomerName) {
      setError("Para un fiado debes seleccionar o crear un cliente")
      return
    }

    setIsSubmitting(true)

    try {
      let finalCustomerId = customerId
      let customerName = selectedCustomer?.name
      let customerEmail = selectedCustomer?.email
      let customerPhone = selectedCustomer?.phone

      if (isNewCustomer && newCustomerName) {
        const newId = await addCustomer({
          name: newCustomerName,
          email: newCustomerEmail,
          phone: newCustomerPhone,
        })
        finalCustomerId = newId
        customerName = newCustomerName
        customerEmail = newCustomerEmail
        customerPhone = newCustomerPhone
      }

      await onSubmit({
        items: saleItems,
        totalPrice,
        totalProfit,
        customerId: finalCustomerId,
        customerName: customerName,
        customerEmail: customerEmail,
        customerPhone: customerPhone,
        notes: notes || undefined,
        isPaid,
      })
    } catch (err) {
      setError("Error al registrar la venta")
      console.error(err)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="p-3 bg-destructive/10 text-destructive rounded-lg text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          {error}
        </div>
      )}

      {/* Products */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label className="text-base font-semibold">Productos</Label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addItem}
            className="gap-1 bg-transparent"
          >
            <Plus className="w-4 h-4" />
            Agregar
          </Button>
        </div>

        {items.map((item, index) => {
          const product = products.find((p) => p.id === item.productId)
          const availableStock = item.productId
            ? getAvailableStock(item.productId, index)
            : 0

          return (
            <div key={index} className="flex gap-2 items-start">
              <div className="flex-1">
                <Select
                  value={item.productId}
                  onValueChange={(v) => updateItem(index, "productId", v)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar producto" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableProducts.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        <div className="flex items-center gap-2">
                          <span>{p.name}</span>
                          <span className="text-muted-foreground text-xs">
                            ({p.stock} disp. - {formatCurrency(p.salePrice)})
                          </span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="w-24">
                <Input
                  type="number"
                  min="1"
                  max={availableStock}
                  value={item.quantity}
                  onChange={(e) =>
                    updateItem(index, "quantity", parseInt(e.target.value) || 1)
                  }
                  disabled={!item.productId}
                />
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => removeItem(index)}
                disabled={items.length === 1}
                className="text-destructive hover:text-destructive hover:bg-destructive/10"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          )
        })}
      </div>

      {/* Customer Selection */}
      <div className="space-y-3">
        <Label className="text-base font-semibold">Cliente (opcional)</Label>

        <div className="flex items-center gap-2">
          <Checkbox
            id="newCustomer"
            checked={isNewCustomer}
            onCheckedChange={(checked) => {
              setIsNewCustomer(checked as boolean)
              if (checked) setCustomerId("")
            }}
          />
          <label htmlFor="newCustomer" className="text-sm cursor-pointer">
            Crear nuevo cliente
          </label>
        </div>

        {!isNewCustomer ? (
          <Select value={customerId || "no-client"} onValueChange={(v) => setCustomerId(v === "no-client" ? "" : v)}>
            <SelectTrigger>
              <SelectValue placeholder="Seleccionar cliente existente" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="no-client">Sin cliente</SelectItem>
              {customers.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name} {c.phone && `- ${c.phone}`}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : (
          <div className="space-y-3 p-3 bg-muted/50 rounded-lg">
            <div>
              <Label htmlFor="customerName" className="text-sm">
                Nombre *
              </Label>
              <Input
                id="customerName"
                value={newCustomerName}
                onChange={(e) => setNewCustomerName(e.target.value)}
                placeholder="Nombre del cliente"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label htmlFor="customerPhone" className="text-sm">
                  Telefono
                </Label>
                <Input
                  id="customerPhone"
                  value={newCustomerPhone}
                  onChange={(e) => setNewCustomerPhone(e.target.value)}
                  placeholder="809-000-0000"
                />
              </div>
              <div>
                <Label htmlFor="customerEmail" className="text-sm">
                  Email
                </Label>
                <Input
                  id="customerEmail"
                  type="email"
                  value={newCustomerEmail}
                  onChange={(e) => setNewCustomerEmail(e.target.value)}
                  placeholder="email@ejemplo.com"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Payment Status */}
      <div className="space-y-3">
        <Label className="text-base font-semibold">Estado de Pago</Label>
        <div className="flex gap-3">
          <Button
            type="button"
            variant={isPaid ? "default" : "outline"}
            className={`flex-1 gap-2 ${!isPaid ? "bg-transparent" : ""}`}
            onClick={() => setIsPaid(true)}
          >
            <CreditCard className="w-4 h-4" />
            Pagado
          </Button>
          <Button
            type="button"
            variant={!isPaid ? "default" : "outline"}
            className={`flex-1 gap-2 ${isPaid ? "bg-transparent" : ""}`}
            onClick={() => setIsPaid(false)}
          >
            <Clock className="w-4 h-4" />
            Fiado
          </Button>
        </div>
        {!isPaid && (
          <p className="text-sm text-warning flex items-center gap-1">
            <AlertCircle className="w-4 h-4" />
            Se requiere un cliente para registrar un fiado
          </p>
        )}
      </div>

      {/* Notes */}
      <div className="space-y-2">
        <Label htmlFor="notes">Notas (opcional)</Label>
        <Textarea
          id="notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Agregar una nota a esta venta..."
          rows={2}
        />
      </div>

      {/* Totals */}
      <div className="p-4 bg-primary/5 rounded-xl space-y-2 border border-primary/20">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Total:</span>
          <span className="font-bold text-xl text-foreground">
            {formatCurrency(totalPrice)}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Ganancia:</span>
          <span className="font-semibold text-success">
            +{formatCurrency(totalProfit)}
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          className="flex-1 bg-transparent"
        >
          Cancelar
        </Button>
        <Button
          type="submit"
          className="flex-1 gap-2"
          disabled={isSubmitting || saleItems.length === 0}
        >
          {isSubmitting ? (
            <>Guardando...</>
          ) : (
            <>
              <Check className="w-4 h-4" />
              Registrar Venta
            </>
          )}
        </Button>
      </div>
    </form>
  )
}
