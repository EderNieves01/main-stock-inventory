"use client"

import { useState } from "react"
import { AuthProvider, useAuth } from "@/contexts/auth-context"
import { DataProvider } from "@/contexts/data-context"
import { LoginForm } from "@/components/auth/login-form"
import { RegisterForm } from "@/components/auth/register-form"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { DashboardView } from "@/components/views/dashboard-view"
import { ProductsView } from "@/components/views/products-view"
import { SalesView } from "@/components/views/sales-view"
import { CustomersView } from "@/components/views/customers-view"
import { EmailsView } from "@/components/views/emails-view"
import { DebtsView } from "@/components/views/debts-view"
import { Loader2 } from "lucide-react"

type View = "dashboard" | "products" | "sales" | "debts" | "customers" | "emails"

function AppContent() {
  const { user, isLoading } = useAuth()
  const [authMode, setAuthMode] = useState<"login" | "register">("login")
  const [currentView, setCurrentView] = useState<View>("dashboard")

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Cargando...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    if (authMode === "login") {
      return <LoginForm onSwitchToRegister={() => setAuthMode("register")} />
    }
    return <RegisterForm onSwitchToLogin={() => setAuthMode("login")} />
  }

  const renderView = () => {
    switch (currentView) {
      case "dashboard":
        return <DashboardView />
      case "products":
        return <ProductsView />
      case "sales":
        return <SalesView />
      case "debts":
        return <DebtsView />
      case "customers":
        return <CustomersView />
      case "emails":
        return <EmailsView />
      default:
        return <DashboardView />
    }
  }

  return (
    <DataProvider>
      <div className="h-screen bg-background flex overflow-hidden">
        <AppSidebar currentView={currentView} onViewChange={setCurrentView} />
        <main className="flex-1 lg:ml-0 pt-16 lg:pt-0 overflow-y-auto">
          <div className="p-4 lg:p-8 max-w-7xl mx-auto pb-8">{renderView()}</div>
        </main>
      </div>
    </DataProvider>
  )
}

export default function Home() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}
