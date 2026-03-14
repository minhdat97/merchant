export interface BalanceChangePayload {
  merchantId: string
  amount: number
  description: string
  change: '+' | '-'
}
