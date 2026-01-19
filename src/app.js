import dotenv from 'dotenv'
import express from 'express'
import path from 'path'
import { fileURLToPath } from 'url'

dotenv.config({ path: '.env.local' })

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
const PORT = process.env.PORT || 3000

const publicDir = path.join(__dirname, '..', 'public')
app.use(express.static(publicDir))

app.get('/config.js', (req, res) => {
  const raw = process.env.WHATSAPP_PHONE || ''
  const phoneDigits = raw.replace(/\D/g, '')
  const whatsappUrl = phoneDigits ? `https://wa.me/${phoneDigits}` : ''

  res.type('application/javascript')
  res.send(
    `window.__WHATSCOMPTA__ = Object.freeze({ whatsappUrl: ${JSON.stringify(whatsappUrl)} });`
  )
})

app.get('/', (req, res) => {
  res.sendFile(path.join(publicDir, 'index.html'))
})

app.listen(PORT, () => {
  console.log(`Landing page running on http://localhost:${PORT}`)
})
