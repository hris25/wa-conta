export function buildResponse(action, result, context = {}) {
    const { clientName, productName, period } = context
  
    switch (action) {
      case 'payment':
        return `✅ Paiement de ${result.amount} FCFA enregistré pour ${clientName}.`
  
      case 'sale': {
        let msg
        const displayClient = result.isAnonymous ? 'Comptoir' : clientName
        
        if (result.isAnonymous) {
          // Vente anonyme (comptoir)
          if (result.isCredit) {
            msg = `🧾 Vente à crédit — ${result.total_amount} FCFA.`
            msg += `\n⚠️ Dette de ${result.total_amount} FCFA (client inconnu).`
          } else {
            msg = `✅ Vente comptoir — ${result.total_amount} FCFA (payé).`
          }
        } else if (result.isCredit) {
          // Vente à crédit avec client
          msg = `🧾 Vente à crédit pour ${clientName} — ${result.total_amount} FCFA.`
          msg += `\n⚠️ ${clientName} te doit ${result.total_amount} FCFA.`
        } else {
          // Vente cash avec client
          msg = `✅ Vente cash pour ${clientName} — ${result.total_amount} FCFA (payé).`
        }
        
        // Si nouveau produit créé, informer
        if (result.isNewProduct) {
          msg += `\n\n📦 Nouveau produit "${result.product?.name || productName}" ajouté.`
        }
        return msg
      }
  
      case 'balance':
        return `💰 Solde de ${clientName} : ${result.balance} FCFA
📊 Total achats : ${result.totalSales} FCFA
💵 Total paiements : ${result.totalPayments} FCFA`
  
      case 'turnover': {
        const label = result.periodLabel || (period === 'day' ? "Aujourd'hui" : period === 'month' ? 'Ce mois' : 'Total')
        return `📒 *Résumé de caisse — ${label}*

🧾 Ventes (CA) : ${result.totalSales} FCFA
💵 Encaissements : ${result.totalPayments} FCFA
📌 Solde clients (dettes) : ${result.balance} FCFA`
      }
  
      default:
        return 'Action effectuée avec succès.'
    }
  }