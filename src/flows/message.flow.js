import { parseCommand } from '../services/parser.service.js'
import { dispatchAction } from '../services/action.dispatcher.js'
import { findOrCreateUser } from '../services/users.service.js'
import { transcribeAudio } from '../services/stt.service.js'
import { downloadMediaMessage } from '@whiskeysockets/baileys'
import fs from 'fs'
import path from 'path'

const WELCOME_MESSAGE = `👋 Bienvenue sur *WhatsCompta* !

📒 *Tiens la comptabilité de ton commerce simplement, par message vocal ou texte.*

🎤 *PARLE-MOI !* Envoie un vocal comme si tu parlais à un ami :
_"Mamadou m'a pris 3 sacs de riz à 5000 francs"_

*Ce que je sais faire :*

📦 *Ventes* → "Paul a acheté 2 bananes à 500f"
💰 *Paiements* → "Fatou m'a versé 3000f"
📊 *Soldes* → "Combien me doit Paul ?"
🧾 *Crédit* → "Ali a pris 2 sacs à crédit"

💡 Par défaut, une vente = client a payé cash.

*Essaie maintenant* — envoie-moi un vocal ou écris ! 🚀`

export async function handleIncomingMessage(sock, msg) {
  const from = msg.key.remoteJid

  try {
    // 0️⃣ Récupérer ou créer l'utilisateur (commerçant)
    const { user, isNew } = await findOrCreateUser(from)
    console.log('👤 Utilisateur :', user.phone_number, isNew ? '(nouveau)' : '')

    // 1️⃣ Si nouvel utilisateur, envoyer message de bienvenue
    if (isNew) {
      await sock.sendMessage(from, { text: WELCOME_MESSAGE })
    }

    // 2️⃣ Extraire le texte (message texte ou vocal)
    let text = msg.message?.conversation || msg.message?.extendedTextMessage?.text

    // 3️⃣ Si message vocal, transcrire
    const audioMessage = msg.message?.audioMessage
    if (audioMessage) {
      console.log('🎤 Message vocal détecté, transcription...')
      
      try {
        // Télécharger le fichier audio
        const buffer = await downloadMediaMessage(msg, 'buffer', {})
        
        // Sauvegarder temporairement
        const tempDir = path.join(process.cwd(), 'temp')
        if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true })
        
        const tempFile = path.join(tempDir, `audio_${Date.now()}.ogg`)
        fs.writeFileSync(tempFile, buffer)
        
        // Transcrire
        const result = await transcribeAudio(tempFile)
        
        // Nettoyer le fichier temp
        fs.unlinkSync(tempFile)
        
        if (result.success) {
          text = result.text
          console.log('📝 Transcription :', text)
        } else {
          await sock.sendMessage(from, { text: '❌ Je n\'ai pas pu comprendre ton message vocal. Réessaie ou écris-moi.' })
          return
        }
      } catch (audioErr) {
        console.error('🔥 Erreur audio :', audioErr)
        await sock.sendMessage(from, { text: '❌ Erreur lors de la transcription. Réessaie ou écris-moi.' })
        return
      }
    }

    if (!text) return

    console.log('📩 Message reçu :', text)

    // 4️⃣ Parser
    const parsed = await parseCommand(text)

    // 5️⃣ Dispatcher
    const response = await dispatchAction(parsed, user.id)

    console.log('📤 Réponse envoyée :', response)

    if (!response?.message) {
      console.error('❌ Message vide retourné', response)
      return
    }

    // 6️⃣ Réponse WhatsApp
    await sock.sendMessage(from, { text: response.message })
  } catch (err) {
    console.error('🔥 ERREUR WHATSAPP FLOW', err)
    await sock.sendMessage(from, {
      text: '❌ Une erreur est survenue. Réessaie'
    })
  }
}
