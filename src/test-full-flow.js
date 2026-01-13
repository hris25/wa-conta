import { parseCommand } from './services/parser.service.js'
import { dispatchAction } from './services/action.dispatcher.js'

async function testFlow(text) {
  const userId = '2924d496-4b8f-4578-8792-d6c486b93c61'

  console.log('\n🎤 TEXTE ENTRÉ :', text)

  // 1️⃣ Parser
  const parsed = await parseCommand(text)
  console.log('\n🧠 RÉSULTAT PARSER :')
  console.log(parsed)

  // 2️⃣ Dispatcher
  const result = await dispatchAction(parsed, userId)
  console.log('\n📨 RÉPONSE FINALE :')
  console.log(result.message)
}

// TESTS
await testFlow('Paul a payé')
await testFlow('Paul a payé 1550')
await testFlow('Solde de Paul')
