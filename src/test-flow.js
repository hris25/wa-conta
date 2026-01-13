import { dispatchAction } from './services/action.dispatcher.js'

const parsed = {
  action: 'payment',
  clientName: 'Paul',
  productName: 'oranges',
  quantity: 3,
  amount: 1550
}

const userId = '2924d496-4b8f-4578-8792-d6c486b93c61'

const result = await dispatchAction(parsed, userId)
console.log(result)
