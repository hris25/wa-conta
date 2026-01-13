import groq from '../config/groq.config.js'

/**
 * Analyse un texte et retourne une commande structurée
 */
export async function parseCommand(text) {
  const prompt = `
Tu es un assistant qui analyse des messages de commerçants africains.

Transforme le message suivant en JSON STRICT.
AUCUN texte hors JSON.

Actions possibles :
- sale (vente/achat d'un produit)
- payment (paiement d'argent SANS produit, pour rembourser une dette)
- balance (demande de solde/dette)
- turnover (CA/caisse/total : résumé global sur une période)
- greeting (salutation : bonjour, salut, hello, bonsoir, hey, coucou, etc.)
- help (demande d'aide : aide, comment ça marche, que peux-tu faire, etc.)
- unknown (message incompréhensible ou hors sujet)

⚠️ RÈGLES pour TURNOVER (CA / CA du jour / CA du mois) :
- Si le message demande un total global du commerce ("CA", "chiffre d'affaires", "caisse", "total", "bilan", "recette", "combien j'ai vendu") → action = turnover
- period = "day" si le message contient : "aujourd'hui", "ce jour", "la journée"
- period = "month" si le message contient : "ce mois", "du mois"
- sinon period = "all"
- Exemples :
  - "Mon CA" → turnover, period="all"
  - "CA d'aujourd'hui" → turnover, period="day"
  - "Total du mois" → turnover, period="month"

⚠️ RÈGLES CRITIQUES pour distinguer SALE vs PAYMENT :
- Si un PRODUIT est mentionné (banane, riz, ciment, pain, etc.) → c'est une SALE
- "Paul a payé 2 bananes" → SALE (produit mentionné)
- "Paul a acheté 3 sacs de riz" → SALE
- "Paul a pris 5 pains à 100f" → SALE
- "Paul a payé 1500f" → PAYMENT (juste de l'argent, pas de produit)
- "Paul m'a donné 2000" → PAYMENT
- "Paul a versé 5000" → PAYMENT

⚠️ VENTES SANS NOM DE CLIENT (ventes anonymes) :
- Si aucun nom de client n'est mentionné, clientName = null
- "J'ai vendu 4 pommes" → sale, clientName = null
- "Vendu 2 sacs à 1000f" → sale, clientName = null
- "J'ai vendu 3 pains et il me doit 500f" → sale, clientName = null, isCredit = true

⚠️ RÈGLES pour isCredit (vente à crédit vs cash) :
- Par défaut isCredit = false (vente cash, paiement immédiat)
- isCredit = true SEULEMENT si le message mentionne explicitement :
  - "à crédit", "crédit", "il me doit", "elle me doit", "me doit", "doit"
  - "pas payé", "n'a pas payé", "sans payer"
- Exemples :
  - "Paul a pris 2 bananes" → isCredit = false (cash)
  - "Paul a pris 2 bananes à crédit" → isCredit = true
  - "Paul me doit 2 bananes" → isCredit = true
  - "J'ai vendu à Paul 3 sacs, il n'a pas payé" → isCredit = true

Règles de calcul :
- Si "X produits à Yf l'unité" → amount = X * Y
- Si "X produits à Yf" (total) → amount = Y
- quantity = nombre d'unités du produit
- amount = montant TOTAL en FCFA (nombre entier)

Exemples complets :
- "Mamadou a pris 2 bananes à 500f" → sale, quantity=2, amount=1000, isCredit=false
- "Fatou a pris 3 sacs à crédit" → sale, quantity=3, isCredit=true
- "Ali a payé 2000" → payment, amount=2000
- "Solde de Koffi" → balance
- "Mon chiffre d'affaires" → turnover, period="all"
- "Caisse aujourd'hui" → turnover, period="day"

Message :
"${text}"

Format JSON exact :
{
  "action": "",
  "clientName": "",
  "productName": "",
  "quantity": null,
  "amount": null,
  "isCredit": false,
  "period": "all"
}
`;

  const response = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: [
      { role: 'system', content: 'Tu réponds uniquement en JSON valide.' },
      { role: 'user', content: prompt }
    ],
    temperature: 0
  })

  const content = response.choices[0].message.content
  console.log(content)

  try {
    return JSON.parse(content)
  } catch (err) {
    throw new Error('Réponse IA invalide : ' + content)
  }
}
