import { startWhatsApp } from './whatsapp/baileys.js'
import { handleIncomingMessage } from './flows/message.flow.js'

startWhatsApp(handleIncomingMessage)
