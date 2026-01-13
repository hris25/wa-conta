# WhatsCompta

WhatsCompta est un bot WhatsApp conçu pour aider un commerçant à **tenir la comptabilité de son commerce** simplement, en envoyant des **messages texte ou vocaux**.

L’objectif : remplacer le cahier / la mémoire, et permettre d’enregistrer rapidement :

- **Ventes** (cash ou à crédit)
- **Paiements** (remboursement de dettes)
- **Soldes clients** (combien un client doit / a payé)
- **Résumé global (CA / caisse)** sur une période

## Fonctionnalité phare : le vocal

Tu peux parler naturellement au bot.  
Le bot transcrit le message vocal (Speech-to-Text) puis le traite exactement comme un message texte.

Exemple de vocal :

> "Mamadou m'a pris 3 sacs de riz à 5000 francs"

## Ce que le bot comprend

### 1) Enregistrer une vente

Vente cash (par défaut) :

- "J'ai vendu 4 pommes à 500f"
- "Paul a acheté 2 bananes à 500f"

Vente à crédit (si c’est explicitement dit) :

- "Fatou a pris 3 sacs à crédit"
- "Il me doit 1000f"
- "J'ai vendu 4 pommes et il me doit 1000f"

### 2) Enregistrer un paiement

Paiement = argent reçu sans produit (remboursement) :

- "Paul m'a versé 3000f"
- "Fatou a payé 1500"

### 3) Consulter le solde d’un client

- "Solde de Paul"
- "Combien me doit Fatou ?"

### 4) CA / caisse (résumé global)

Le bot peut donner le total sur :

- **Tout** (si rien n’est précisé)
- **Aujourd’hui**
- **Ce mois**

Exemples :

- "Mon CA"
- "Caisse aujourd'hui"
- "Total du mois"

La réponse précise toujours la période, par exemple :
