import { recordSale } from './sales.service.js'
import { recordPayment, getClientBalance } from './payments.service.js'
import { getTurnoverSummary } from './turnover.service.js'
import { getMissingFields } from '../utils/missing-fields.helper.js'
import { buildResponse } from '../utils/response.builder.js'

const GREETING_MESSAGE = `👋 Salut ! Je t'aide à *tenir la comptabilité de ton commerce*.

🎤 *Envoie-moi un vocal* ou écris, comme tu veux !

Dis-moi par exemple :
_"Mamadou a acheté 2 sacs de riz à 5000f"_`

const HELP_MESSAGE = `📖 *WhatsCompta — Comptabilité simplifiée*

🎤 *PARLE-MOI !* Envoie un message vocal, c'est plus rapide.

📦 *Vente cash*
→ "Paul a acheté 2 bananes à 500f"

🧾 *Vente à crédit*
→ "Fatou a pris 3 sacs à crédit"

💰 *Paiement reçu*
→ "Paul m'a versé 3000f"

📊 *Consulter un solde*
→ "Combien me doit Fatou ?"

💡 Par défaut, vente = payé cash.`

const UNKNOWN_MESSAGE = `🤔 Je n'ai pas compris.

Je t'aide à *tenir la comptabilité de ton commerce*.

🎤 *Envoie un vocal* ou écris :
• "Paul a acheté 2 bananes à 500f"
• "Fatou m'a versé 1000f"
• "Solde de Paul"`

export async function dispatchAction(parsed, userId) {
  const { action } = parsed

  // Actions sans validation de champs
  if (action === 'greeting') {
    return { action, success: true, message: GREETING_MESSAGE }
  }

  if (action === 'help') {
    return { action, success: true, message: HELP_MESSAGE }
  }

  if (action === 'unknown') {
    return { action, success: false, message: UNKNOWN_MESSAGE }
  }

  // Actions nécessitant des champs
  const missing = getMissingFields(action, parsed)

  if (missing.length > 0) {
    return {
      action,
      success: false,
      message: `❓ Il me manque ${missing.join(' et ')} pour continuer.`
    }
  }

  let result

  switch (action) {
    case 'payment':
      result = await recordPayment(userId, parsed.clientName, parsed.amount)
      break

    case 'sale':
      result = await recordSale(
        userId,
        parsed.clientName,
        parsed.productName,
        parsed.quantity,
        parsed.amount,
        parsed.isCredit || false
      )
      break

    case 'balance':
      result = await getClientBalance(userId, parsed.clientName)
      break

    case 'turnover':
      result = await getTurnoverSummary(userId, parsed.period || 'all')
      break
      
    default:
      return {
        action,
        success: false,
        message: UNKNOWN_MESSAGE
      }
      
  }

  return {
    action,
    success: true,
    data: result,
    message: buildResponse(action, result, {
      clientName: parsed.clientName,
      productName: parsed.productName,
      period: parsed.period
    })
  }
}
