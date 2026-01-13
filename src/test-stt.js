import { transcribeAudio } from './services/stt.service.js'
import { config } from 'dotenv'
config()

async function testSTT() {
  console.log('🚀 Test STT lancé...\n')

  const result = await transcribeAudio(
    './src/audio/test.mp3',
    {
      language: 'fr',
      // responseFormat: 'text', // recommandé pour MVP
    }
  )

  console.log('\n📦 Résultat brut :')
  console.dir(result, { depth: null })

  if (result.success) {
    console.log('\n📝 TEXTE FINAL :')
    console.log(result.text)
  } else {
    console.error('\n❌ ERREUR STT :', result.error)
  }
}

testSTT()
