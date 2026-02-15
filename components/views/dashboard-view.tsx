"use client"

import { useData } from "@/contexts/data-context"
import { useAuth } from "@/contexts/auth-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { DateFilter, getDateRange } from "@/components/ui/date-filter"
import {
  Package,
  ShoppingCart,
  TrendingUp,
  AlertTriangle,
  DollarSign,
  Clock,
  Loader2,
} from "lucide-react"

export function DashboardView() {
  const { user } = useAuth()
  const { stats, products, sales, isLoading, dateFilter, setDateFilter } = useData()

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("es-MX", {
      style: "currency",
      currency: "MXN",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const recentSales = sales.slice(0, 5)
  const lowStockProducts = products.filter((p) => p.stock <= 5)
  const pendingSales = sales.filter((s) => !s.isPaid)
  const range = getDateRange(dateFilter.preset, dateFilter.customRange)

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Welcome Header */}
      <div className="bg-primary/10 rounded-xl sm:rounded-2xl p-4 sm:p-6 border border-primary/20">
        <div className="flex flex-col gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-foreground mb-1">
              Hola, {user?.name?.split(" ")[0]}
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground">
              Bienvenida a {user?.businessName}
            </p>
          </div>
          <DateFilter
            value={dateFilter.preset}
            customRange={dateFilter.customRange}
            onChange={(preset, customRange) => setDateFilter({ preset, customRange })}
          />
        </div>
      </div>

      {/* Period Badge */}
      <div className="flex items-center gap-2">
        <Badge variant="outline" className="text-xs font-normal">
          {range.label}
        </Badge>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-2 sm:gap-4">
        <Card className="border-0 shadow-md">
          <CardContent className="p-3 sm:pt-6 sm:pb-6 sm:px-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
              <div className="w-8 h-8 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Package className="w-4 h-4 sm:w-6 sm:h-6 text-primary" />
              </div>
              <div className="min-w-0">
                <p className="text-lg sm:text-2xl font-bold text-foreground truncate">{stats.totalProducts}</p>
                <p className="text-xs sm:text-sm text-muted-foreground">Productos</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md">
          <CardContent className="p-3 sm:pt-6 sm:pb-6 sm:px-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
              <div className="w-8 h-8 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl bg-accent/10 flex items-center justify-center flex-shrink-0">
                <ShoppingCart className="w-4 h-4 sm:w-6 sm:h-6 text-accent" />
              </div>
              <div className="min-w-0">
                <p className="text-lg sm:text-2xl font-bold text-foreground truncate">{stats.totalSales}</p>
                <p className="text-xs sm:text-sm text-muted-foreground">Ventas</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md">
          <CardContent className="p-3 sm:pt-6 sm:pb-6 sm:px-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
              <div className="w-8 h-8 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl bg-success/10 flex items-center justify-center flex-shrink-0">
                <DollarSign className="w-4 h-4 sm:w-6 sm:h-6 text-success" />
              </div>
              <div className="min-w-0">
                <p className="text-base sm:text-2xl font-bold text-foreground truncate">
                  {formatCurrency(stats.totalRevenue)}
                </p>
                <p className="text-xs sm:text-sm text-muted-foreground">Ingresos</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md">
          <CardContent className="p-3 sm:pt-6 sm:pb-6 sm:px-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
              <div className="w-8 h-8 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl bg-success/10 flex items-center justify-center flex-shrink-0">
                <TrendingUp className="w-4 h-4 sm:w-6 sm:h-6 text-success" />
              </div>
              <div className="min-w-0">
                <p className="text-base sm:text-2xl font-bold text-foreground truncate">
                  {formatCurrency(stats.totalProfit)}
                </p>
                <p className="text-xs sm:text-sm text-muted-foreground">Ganancia</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md col-span-2 lg:col-span-1">
          <CardContent className="p-3 sm:pt-6 sm:pb-6 sm:px-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
              <div className="w-8 h-8 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl bg-warning/10 flex items-center justify-center flex-shrink-0">
                <Clock className="w-4 h-4 sm:w-6 sm:h-6 text-warning" />
              </div>
              <div className="min-w-0">
                <p className="text-base sm:text-2xl font-bold text-foreground truncate">
                  {formatCurrency(stats.totalPendingDebt)}
                </p>
                <p className="text-xs sm:text-sm text-muted-foreground">Fiados</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Content Grid */}
      <div className="grid lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Recent Sales */}
        <Card className="border-0 shadow-md">
          <CardHeader className="pb-3">
            <CardTitle className="text-base sm:text-lg">Ventas Recientes</CardTitle>
          </CardHeader>
          <CardContent>
            {recentSales.length === 0 ? (
              <div className="text-center py-6 sm:py-8 text-muted-foreground">
                <ShoppingCart className="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-3 opacity-30" />
                <p className="text-sm sm:text-base">No hay ventas en este periodo</p>
              </div>
            ) : (
              <div className="space-y-2 sm:space-y-3 max-h-[300px] sm:max-h-[350px] overflow-y-auto pr-1 sm:pr-2">
                {recentSales.map((sale) => (
                  <div
                    key={sale.id}
                    className="flex items-center justify-between p-2 sm:p-3 bg-muted/50 rounded-lg sm:rounded-xl gap-2"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1 sm:gap-2 mb-1 flex-wrap">
                        <p className="font-medium text-sm sm:text-base text-foreground truncate">
                          {sale.items.length === 1
                            ? sale.items[0].productName
                            : `${sale.items.length} productos`}
                        </p>
                        {sale.isPaid ? (
                          <Badge variant="secondary" className="bg-success/10 text-success text-[10px] sm:text-xs px-1.5 py-0">
                            Pagado
                          </Badge>
                        ) : (
                          <Badge variant="secondary" className="bg-warning/10 text-warning text-[10px] sm:text-xs px-1.5 py-0">
                            Fiado
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs sm:text-sm text-muted-foreground">
                        {sale.items.reduce((sum, item) => sum + item.quantity, 0)} unid. -{" "}
                        {new Date(sale.createdAt).toLocaleDateString("es-MX")}
                      </p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="font-semibold text-sm sm:text-base text-foreground">
                        {formatCurrency(sale.totalPrice)}
                      </p>
                      <p className="text-xs sm:text-sm text-success">+{formatCurrency(sale.totalProfit)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Alerts Section */}
        <div className="space-y-4 sm:space-y-6">
          {/* Pending Debts */}
          {pendingSales.length > 0 && (
            <Card className="border-0 shadow-md border-l-4 border-l-warning">
              <CardHeader className="pb-3">
                <CardTitle className="text-base sm:text-lg flex items-center gap-2">
                  <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-warning" />
                  Fiados Pendientes
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 sm:space-y-3">
                  {pendingSales.slice(0, 3).map((sale) => (
                    <div
                      key={sale.id}
                      className="flex items-center justify-between p-2 sm:p-3 bg-warning/10 border border-warning/20 rounded-lg sm:rounded-xl gap-2"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-sm sm:text-base text-foreground truncate">
                          {sale.customerName || "Sin cliente"}
                        </p>
                        <p className="text-xs sm:text-sm text-muted-foreground">
                          {new Date(sale.createdAt).toLocaleDateString("es-MX")}
                        </p>
                      </div>
                      <div className="px-2 py-1 bg-warning/20 text-warning rounded-full text-xs sm:text-sm font-medium flex-shrink-0">
                        {formatCurrency(sale.totalPrice)}
                      </div>
                    </div>
                  ))}
                  {pendingSales.length > 3 && (
                    <p className="text-xs sm:text-sm text-muted-foreground text-center">
                      +{pendingSales.length - 3} fiados mas
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Low Stock Alert */}
          <Card className="border-0 shadow-md">
            <CardHeader className="pb-3">
              <CardTitle className="text-base sm:text-lg flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 sm:w-5 sm:h-5 text-warning" />
                Stock Bajo
              </CardTitle>
            </CardHeader>
            <CardContent>
              {lowStockProducts.length === 0 ? (
                <div className="text-center py-6 sm:py-8 text-muted-foreground">
                  <Package className="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-3 opacity-30" />
                  <p className="text-sm sm:text-base">Todo en orden</p>
                </div>
              ) : (
                <div className="space-y-2 sm:space-y-3 max-h-[200px] sm:max-h-[250px] overflow-y-auto pr-1 sm:pr-2">
                  {lowStockProducts.slice(0, 5).map((product) => (
                    <div
                      key={product.id}
                      className="flex items-center justify-between p-2 sm:p-3 bg-warning/10 border border-warning/20 rounded-lg sm:rounded-xl gap-2"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-sm sm:text-base text-foreground truncate">{product.name}</p>
                        <p className="text-xs sm:text-sm text-muted-foreground truncate">{product.category}</p>
                      </div>
                      <div className="px-2 py-1 bg-warning/20 text-warning rounded-full text-xs sm:text-sm font-medium flex-shrink-0 whitespace-nowrap">
                        {product.stock} unid.
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
