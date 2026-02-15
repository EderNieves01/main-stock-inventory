"use client"

import { useState } from "react"
import { useData } from "@/contexts/data-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  Search,
  Clock,
  CreditCard,
  User,
  Phone,
  Mail,
  DollarSign,
  Check,
  ChevronDown,
  ChevronUp,
} from "lucide-react"
import { DateFilter, getDateRange } from "@/components/ui/date-filter"

export function DebtsView() {
  const { sales, customers, markSaleAsPaid, dateFilter, setDateFilter } = useData()
  const range = getDateRange(dateFilter.preset, dateFilter.customRange)
  const [searchTerm, setSearchTerm] = useState("")
  const [expandedCustomer, setExpandedCustomer] = useState<string | null>(null)
  const [confirmPayment, setConfirmPayment] = useState<{
    saleId: string
    customerId?: string
    totalPrice: number
    customerName?: string
  } | null>(null)

  // Get pending sales grouped by customer
  const pendingSales = sales.filter((s) => !s.isPaid)
  
  // Group by customer
  const debtsByCustomer = pendingSales.reduce((acc, sale) => {
    const key = sale.customerId || "unknown"
    if (!acc[key]) {
      acc[key] = {
        customerId: sale.customerId,
        customerName: sale.customerName || "Cliente sin registro",
        customerEmail: sale.customerEmail,
        customerPhone: sale.customerPhone,
        sales: [],
        totalDebt: 0,
      }
    }
    acc[key].sales.push(sale)
    acc[key].totalDebt += sale.totalPrice
    return acc
  }, {} as Record<string, {
    customerId?: string
    customerName: string
    customerEmail?: string
    customerPhone?: string
    sales: typeof pendingSales
    totalDebt: number
  }>)

  const debtorsList = Object.values(debtsByCustomer).filter((debtor) =>
    debtor.customerName.toLowerCase().includes(searchTerm.toLowerCase())
  )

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
    })
  }

  const handleMarkAsPaid = async () => {
    if (confirmPayment) {
      await markSaleAsPaid(
        confirmPayment.saleId,
        confirmPayment.customerId,
        confirmPayment.totalPrice
      )
      setConfirmPayment(null)
    }
  }

  const totalDebt = pendingSales.reduce((sum, s) => sum + s.totalPrice, 0)
  const totalDebtors = Object.keys(debtsByCustomer).length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Fiados / Deudas</h1>
          <p className="text-muted-foreground">Mostrando: {range.label}</p>
        </div>
        <DateFilter
          value={dateFilter.preset}
          customRange={dateFilter.customRange}
          onChange={(preset, customRange) => setDateFilter({ preset, customRange })}
        />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="border-0 shadow-md">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-warning/10 flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-warning" />
              </div>
              <div>
                <p className="text-xl font-bold text-foreground">{formatCurrency(totalDebt)}</p>
                <p className="text-xs text-muted-foreground">Total Pendiente</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-destructive/10 flex items-center justify-center">
                <User className="w-5 h-5 text-destructive" />
              </div>
              <div>
                <p className="text-xl font-bold text-foreground">{totalDebtors}</p>
                <p className="text-xs text-muted-foreground">Clientes con Deuda</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Buscar por nombre de cliente..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Debtors List */}
      {debtorsList.length === 0 ? (
        <Card className="border-0 shadow-md">
          <CardContent className="py-16 text-center">
            <Check className="w-16 h-16 mx-auto mb-4 text-success/30" />
            <h3 className="text-lg font-medium text-foreground mb-1">
              {searchTerm ? "No se encontraron resultados" : "Sin deudas pendientes"}
            </h3>
            <p className="text-muted-foreground">
              {searchTerm
                ? "Intenta con otro nombre"
                : "Todas las ventas han sido pagadas"}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {debtorsList.map((debtor) => {
            const isExpanded = expandedCustomer === (debtor.customerId || "unknown")
            const customer = debtor.customerId
              ? customers.find((c) => c.id === debtor.customerId)
              : null

            return (
              <Card key={debtor.customerId || "unknown"} className="border-0 shadow-md overflow-hidden">
                <CardHeader
                  className="cursor-pointer hover:bg-muted/50 transition-colors"
                  onClick={() =>
                    setExpandedCustomer(isExpanded ? null : debtor.customerId || "unknown")
                  }
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-warning/10 flex items-center justify-center">
                        <User className="w-6 h-6 text-warning" />
                      </div>
                      <div>
                        <CardTitle className="text-lg flex items-center gap-2">
                          {debtor.customerName}
                          <Badge variant="secondary" className="bg-warning/20 text-warning">
                            {debtor.sales.length} fiado{debtor.sales.length > 1 ? "s" : ""}
                          </Badge>
                        </CardTitle>
                        <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
                          {debtor.customerPhone && (
                            <span className="flex items-center gap-1">
                              <Phone className="w-3 h-3" />
                              {debtor.customerPhone}
                            </span>
                          )}
                          {debtor.customerEmail && (
                            <span className="flex items-center gap-1">
                              <Mail className="w-3 h-3" />
                              {debtor.customerEmail}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <p className="text-xl font-bold text-warning">
                          {formatCurrency(debtor.totalDebt)}
                        </p>
                        <p className="text-xs text-muted-foreground">deuda total</p>
                      </div>
                      {isExpanded ? (
                        <ChevronUp className="w-5 h-5 text-muted-foreground" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-muted-foreground" />
                      )}
                    </div>
                  </div>
                </CardHeader>

                {isExpanded && (
                  <CardContent className="border-t border-border pt-4">
                    <div className="space-y-3">
                      {debtor.sales.map((sale) => (
                        <div
                          key={sale.id}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-muted/50 rounded-xl"
                        >
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <Clock className="w-4 h-4 text-warning" />
                              <span className="text-sm text-muted-foreground">
                                {formatDate(sale.createdAt)}
                              </span>
                            </div>
                            <div className="space-y-1">
                              {sale.items.map((item, idx) => (
                                <p key={idx} className="text-sm text-foreground">
                                  {item.productName}
                                  <span className="text-muted-foreground ml-2">
                                    x{item.quantity} - {formatCurrency(item.subtotal)}
                                  </span>
                                </p>
                              ))}
                            </div>
                            {sale.notes && (
                              <p className="text-sm text-muted-foreground italic mt-2">
                                "{sale.notes}"
                              </p>
                            )}
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="text-right">
                              <p className="font-semibold text-foreground">
                                {formatCurrency(sale.totalPrice)}
                              </p>
                            </div>
                            <Button
                              size="sm"
                              className="gap-1"
                              onClick={(e) => {
                                e.stopPropagation()
                                setConfirmPayment({
                                  saleId: sale.id,
                                  customerId: sale.customerId,
                                  totalPrice: sale.totalPrice,
                                  customerName: sale.customerName,
                                })
                              }}
                            >
                              <CreditCard className="w-4 h-4" />
                              Cobrar
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                )}
              </Card>
            )
          })}
        </div>
      )}

      {/* Confirmation Dialog */}
      <Dialog open={!!confirmPayment} onOpenChange={() => setConfirmPayment(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmar Pago</DialogTitle>
            <DialogDescription>
              Estas a punto de marcar esta venta como pagada
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-3">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Cliente:</span>
              <span className="font-medium text-foreground">
                {confirmPayment?.customerName || "Sin nombre"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Monto:</span>
              <span className="font-bold text-success">
                {formatCurrency(confirmPayment?.totalPrice || 0)}
              </span>
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setConfirmPayment(null)} className="bg-transparent">
              Cancelar
            </Button>
            <Button onClick={handleMarkAsPaid} className="gap-2">
              <Check className="w-4 h-4" />
              Confirmar Pago
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
