import { handleIncomingWhatsAppMessage } from './services/whatsapp.service.js'

// Numéro test du client (WhatsApp international)
const testNumber = '+22962703515' 
const userId = '2924d496-4b8f-4578-8792-d6c486b93c61'

async function test() {
  console.log('💬 Test message "Paul a payé 1550"')
  const result = await handleIncomingWhatsAppMessage(testNumber, 'Paul a payé 1550', userId)
  console.log('✅ Réponse envoyée sur WhatsApp :', result.message)
}

test()
