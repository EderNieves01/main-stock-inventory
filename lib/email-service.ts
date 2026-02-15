import emailjs from "@emailjs/browser"

const SERVICE_ID = "service_6tegyri"
const TEMPLATE_ID = "template_k50nfb4"
const PUBLIC_KEY = "zMtDzPQMOc6-i9elw"

// Template params must match your EmailJS template variables
interface EmailParams {
  email: string // recipient email - matches {{email}} in template
  to_name: string // recipient name - matches {{to_name}} in template
  subject: string // email subject - matches {{subject}} in template
  message: string // email body - matches {{message}} in template
  from_name?: string // sender name - matches {{from_name}} in template
  [key: string]: string | undefined
}

export const sendEmail = async (templateParams: EmailParams) => {
  try {
    // Validate email before sending
    if (!templateParams.email || templateParams.email.trim() === "") {
      console.error("FAILED: Email address is empty")
      return { ok: false, msg: "La direccion de email esta vacia" }
    }

    const response = await emailjs.send(SERVICE_ID, TEMPLATE_ID, templateParams, PUBLIC_KEY)
    console.log("SUCCESS!", response.status, response.text)
    return { ok: true, msg: "Mensaje enviado exitosamente!" }
  } catch (error) {
    console.error("FAILED...", error)
    return { ok: false, msg: "Error al enviar el mensaje. Intenta de nuevo." }
  }
}

export const sendBulkEmails = async (
  recipients: Array<{ email: string; name: string }>,
  subject: string,
  message: string,
  fromName?: string
) => {
  const results = {
    success: 0,
    failed: 0,
    errors: [] as string[],
  }

  for (const recipient of recipients) {
    // Skip if no valid email
    if (!recipient.email || recipient.email.trim() === "") {
      results.failed++
      results.errors.push(`${recipient.name}: Email vacio`)
      continue
    }

    const templateParams: EmailParams = {
      email: recipient.email.trim(),
      to_name: recipient.name || "Cliente",
      subject,
      message,
      from_name: fromName || "StockInventory",
    }

    const res = await sendEmail(templateParams)
    if (res.ok) {
      results.success++
    } else {
      results.failed++
      results.errors.push(`${recipient.email}: ${res.msg}`)
    }
  }

  return results
}
