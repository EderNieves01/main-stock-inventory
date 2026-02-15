"use client"

import { useState } from "react"
import { useData } from "@/contexts/data-context"
import { useAuth } from "@/contexts/auth-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Mail, Send, Users, Loader2, CheckCircle2, AlertCircle } from "lucide-react"
import { sendBulkEmails } from "@/lib/email-service"

export function EmailsView() {
  const { user } = useAuth()
  const { customers, products } = useData()
  const [subject, setSubject] = useState("")
  const [message, setMessage] = useState("")
  const [selectedCustomers, setSelectedCustomers] = useState<string[]>([])
  const [isSending, setIsSending] = useState(false)
  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null)

  const customersWithEmail = customers.filter((c) => c.email)

  const handleSelectAll = () => {
    if (selectedCustomers.length === customersWithEmail.length) {
      setSelectedCustomers([])
    } else {
      setSelectedCustomers(customersWithEmail.map((c) => c.id))
    }
  }

  const handleSelectCustomer = (customerId: string) => {
    setSelectedCustomers((prev) =>
      prev.includes(customerId) ? prev.filter((id) => id !== customerId) : [...prev, customerId]
    )
  }

  const handleSendEmails = async () => {
    if (!subject || !message || selectedCustomers.length === 0) {
      setResult({
        success: false,
        message: "Por favor completa todos los campos y selecciona al menos un cliente",
      })
      return
    }

    setIsSending(true)
    setResult(null)

    const recipients = customersWithEmail
      .filter((c) => selectedCustomers.includes(c.id) && c.email)
      .map((c) => ({ email: c.email as string, name: c.name }))

    try {
      const results = await sendBulkEmails(
        recipients,
        subject,
        message,
        user?.businessName || user?.name
      )

      if (results.success > 0 && results.failed === 0) {
        setResult({
          success: true,
          message: `Email enviado exitosamente a ${results.success} cliente(s)`,
        })
        setSubject("")
        setMessage("")
        setSelectedCustomers([])
      } else if (results.success > 0 && results.failed > 0) {
        setResult({
          success: true,
          message: `Email enviado a ${results.success} cliente(s). Fallaron ${results.failed}.`,
        })
      } else {
        setResult({
          success: false,
          message: "Error al enviar los emails. Intenta de nuevo.",
        })
      }
    } catch {
      setResult({ success: false, message: "Error de conexion. Intenta de nuevo." })
    } finally {
      setIsSending(false)
    }
  }

  const lowStockProducts = products.filter((p) => p.stock <= 5)

  const templates = [
    {
      name: "Nuevos productos",
      subject: "Nuevos productos disponibles",
      message:
        "Hola!\n\nTenemos nuevos productos que te van a encantar. Visitanos para conocer las novedades.\n\nGracias por tu preferencia!",
    },
    {
      name: "Promocion especial",
      subject: "Promocion especial para ti",
      message:
        "Hola!\n\nTenemos una promocion especial solo para ti. No te la pierdas!\n\nContactanos para mas informacion.",
    },
    {
      name: "Stock limitado",
      subject: "Ultimas unidades disponibles",
      message: `Hola!\n\nQuedan pocas unidades de los siguientes productos:\n${lowStockProducts.map((p) => `- ${p.name} (${p.stock} disponibles)`).join("\n")}\n\nAprovecha antes de que se agoten!`,
    },
  ]

  const applyTemplate = (template: { subject: string; message: string }) => {
    setSubject(template.subject)
    setMessage(template.message)
  }

  return (
    <div className="space-y-6 h-full">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Enviar Emails</h1>
        <p className="text-muted-foreground">Comunicate con tus clientes</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Email Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Templates */}
          <Card className="border-0 shadow-md">
            <CardHeader>
              <CardTitle className="text-lg">Plantillas rapidas</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {templates.map((template, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    size="sm"
                    onClick={() => applyTemplate(template)}
                    className="text-sm bg-transparent"
                  >
                    {template.name}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Compose Email */}
          <Card className="border-0 shadow-md">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Mail className="w-5 h-5" />
                Redactar Email
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {result && (
                <div
                  className={`flex items-center gap-2 p-3 rounded-lg text-sm ${
                    result.success
                      ? "bg-success/10 text-success"
                      : "bg-destructive/10 text-destructive"
                  }`}
                >
                  {result.success ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0" />
                  )}
                  {result.message}
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="subject">Asunto</Label>
                <Input
                  id="subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Asunto del email"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="message">Mensaje</Label>
                <Textarea
                  id="message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Escribe tu mensaje aqui..."
                  rows={8}
                />
              </div>

              <Button
                onClick={handleSendEmails}
                disabled={isSending || selectedCustomers.length === 0 || !subject || !message}
                className="w-full gap-2"
              >
                {isSending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Enviando...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Enviar a {selectedCustomers.length} cliente(s)
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Recipients */}
        <div>
          <Card className="border-0 shadow-md">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Destinatarios
                </CardTitle>
                {customersWithEmail.length > 0 && (
                  <Button variant="ghost" size="sm" onClick={handleSelectAll}>
                    {selectedCustomers.length === customersWithEmail.length
                      ? "Deseleccionar"
                      : "Seleccionar todos"}
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {customersWithEmail.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p>No hay clientes con email</p>
                  <p className="text-sm">Agrega clientes primero</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2">
                  {customersWithEmail.map((customer) => (
                    <label
                      key={customer.id}
                      className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-colors ${
                        selectedCustomers.includes(customer.id)
                          ? "bg-primary/10 border border-primary/20"
                          : "bg-muted/50 hover:bg-muted"
                      }`}
                    >
                      <Checkbox
                        checked={selectedCustomers.includes(customer.id)}
                        onCheckedChange={() => handleSelectCustomer(customer.id)}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-foreground text-sm truncate">
                          {customer.name}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">{customer.email}</p>
                      </div>
                    </label>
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
