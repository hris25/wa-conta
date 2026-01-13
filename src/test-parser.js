import { parseCommand } from './services/parser.service.js'

async function testParser() {
  const text = 'Paul a payé'

  const result = await parseCommand(text)

  console.log('🧠 Résultat parser :')
  console.dir(result, { depth: null })
}

testParser()
