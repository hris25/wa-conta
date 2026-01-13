export function getMissingFields(action, parsed) {
    const missing = []
  
    if (action === 'turnover') {
      return missing
    }

    // clientName obligatoire SEULEMENT pour payment et balance
    if ((action === 'payment' || action === 'balance') && !parsed.clientName) {
      missing.push('le nom du client')
    }
  
    if (action === 'payment' && !parsed.amount) {
      missing.push('le montant')
    }
  
    if (action === 'sale') {
      if (!parsed.productName) missing.push('le produit')
      // Quantité par défaut à 1 si non spécifiée
      if (!parsed.quantity && parsed.quantity !== 0) {
        parsed.quantity = 1
      }
      if (!parsed.amount) missing.push('le montant')
    }
  
    return missing
  }