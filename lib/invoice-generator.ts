import type { Sale, User } from '@/lib/types'

interface InvoiceOptions {
  businessName: string
  businessPhone?: string
  businessEmail?: string
  businessAddress?: string
  businessRNC?: string
  saleId: string
  user?: User
}

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')

const formatAmount = (amount: number) => amount.toFixed(2)

const buildTicketHtml = (sale: Sale, options: InvoiceOptions) => {
  const date = new Date(sale.createdAt).toLocaleDateString('es-DO')
  const invoiceId = options.saleId.slice(-8).toUpperCase()

  const itemsRows = sale.items
    .map((item) => {
      return `
        <div class="row" key="${escapeHtml(item.productId)}">
          <span>${escapeHtml(item.quantity.toFixed(2))}</span>
          <span>${escapeHtml(item.productName.slice(0, 10))}</span>
          <span>${escapeHtml(formatAmount(item.unitPrice))}</span>
          <span>${escapeHtml(formatAmount(item.subtotal))}</span>
        </div>
      `
    })
    .join('')

  return `
    <!doctype html>
    <html lang="es">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Ticket ${escapeHtml(invoiceId)}</title>
        <style>
          * { box-sizing: border-box; }
          body {
            margin: 0;
            padding: 0;
            background: white;
          }

          .ticket {
            width: 80mm;
            font-family: monospace;
            font-size: 12px;
            color: #000;
            padding: 4mm 3mm;
          }

          .divider {
            border-top: 1px dashed black;
            margin: 6px 0;
          }

          .center { text-align: center; }
          .bold { font-weight: bold; }

          .row {
            display: flex;
            justify-content: space-between;
            gap: 4px;
          }

          .row span {
            width: 25%;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: clip;
          }

          .header span {
            font-weight: bold;
          }

          @page {
            size: 80mm auto;
            margin: 0;
          }

          @media print {
            body {
              margin: 0;
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }

            .ticket {
              width: 80mm;
              font-family: monospace;
              font-size: 12px;
            }

            .divider {
              border-top: 1px dashed black;
              margin: 6px 0;
            }

            .center { text-align: center; }
            .bold { font-weight: bold; }

            .row {
              display: flex;
              justify-content: space-between;
            }

            .row span {
              width: 25%;
            }

            .header span {
              font-weight: bold;
            }
          }
        </style>
      </head>
      <body>
        <div class="ticket">
          <div class="center bold">${escapeHtml(options.businessName.toUpperCase())}</div>
          ${options.businessEmail ? `<div class="center">${escapeHtml(options.businessEmail)}</div>` : ''}
          ${options.businessPhone ? `<div class="center">Tel: ${escapeHtml(options.businessPhone)}</div>` : ''}
          ${options.businessRNC ? `<div class="center">RNC: ${escapeHtml(options.businessRNC)}</div>` : ''}

          <div class="divider"></div>

          <div>Fecha: ${escapeHtml(date)}</div>
          <div>Factura: ${escapeHtml(invoiceId)}</div>
          ${sale.customerName ? `<div>Cliente: ${escapeHtml(sale.customerName)}</div>` : ''}

          <div class="divider"></div>

          <div class="center bold">${sale.isPaid ? '[X] PAGADO' : '[ ] FIADO'}</div>

          <div class="divider"></div>

          <div class="row header">
            <span>CANT</span>
            <span>PROD</span>
            <span>PREC</span>
            <span>IMP</span>
          </div>

          ${itemsRows}

          <div class="divider"></div>

          <div class="row bold">
            <span></span>
            <span></span>
            <span>TOTAL:</span>
            <span>${escapeHtml(formatAmount(sale.totalPrice))}</span>
          </div>

          <div class="divider"></div>

          <div class="center bold">Gracias por su compra!</div>
          <div class="center">Vuelva pronto!</div>
        </div>
      </body>
    </html>
  `
}

export const printTicket = (sale: Sale, options: InvoiceOptions) => {
  const html = buildTicketHtml(sale, options)
  const printWindow = window.open('', '_blank', 'width=420,height=700')

  if (!printWindow) {
    throw new Error('No se pudo abrir la ventana de impresion')
  }

  printWindow.document.open()
  printWindow.document.write(html)
  printWindow.document.close()

  const runPrint = () => {
    printWindow.focus()
    printWindow.print()
    printWindow.close()
  }

  if (printWindow.document.readyState === 'complete') {
    runPrint()
  } else {
    printWindow.onload = runPrint
  }
}

// Backward compatibility with existing calls
export async function generateInvoicePDF(sale: Sale, options: InvoiceOptions) {
  printTicket(sale, options)
}
