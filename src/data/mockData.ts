// FXポートフォリオのモックデータ

export interface Trade {
  id: string
  date: string
  pair: string
  type: 'BUY' | 'SELL'
  lots: number
  entryPrice: number
  exitPrice: number
  profit: number
  pips: number
  duration: string
}

export interface DailyPerformance {
  date: string
  balance: number
  equity: number
  profit: number
  trades: number
  winRate: number
}

export interface MonthlyPerformance {
  month: string
  profit: number
  profitPercent: number
  trades: number
  winRate: number
  maxDrawdown: number
}

// 過去2年分の日次パフォーマンスデータを生成
export function generateDailyPerformance(
  startBalance: number = 1000000,
  days: number = 730
): DailyPerformance[] {
  const data: DailyPerformance[] = []
  let balance = startBalance
  const startDate = new Date()
  startDate.setDate(startDate.getDate() - days)

  for (let i = 0; i < days; i++) {
    const date = new Date(startDate)
    date.setDate(date.getDate() + i)

    // Skip weekends
    if (date.getDay() === 0 || date.getDay() === 6) continue

    // Random daily performance (slightly positive bias for realistic FX system)
    const dailyReturn = (Math.random() - 0.45) * 0.02 // -0.9% to +1.1%
    const dailyProfit = balance * dailyReturn
    balance += dailyProfit

    const trades = Math.floor(Math.random() * 8) + 1
    const winRate = 55 + Math.random() * 20 // 55-75% win rate

    data.push({
      date: date.toISOString().split('T')[0],
      balance: Math.round(balance),
      equity: Math.round(balance * (1 + (Math.random() - 0.5) * 0.01)),
      profit: Math.round(dailyProfit),
      trades,
      winRate: Math.round(winRate * 10) / 10,
    })
  }

  return data
}

// 月次パフォーマンスデータを生成
export function generateMonthlyPerformance(): MonthlyPerformance[] {
  const months = [
    '2023-01', '2023-02', '2023-03', '2023-04', '2023-05', '2023-06',
    '2023-07', '2023-08', '2023-09', '2023-10', '2023-11', '2023-12',
    '2024-01', '2024-02', '2024-03', '2024-04', '2024-05', '2024-06',
    '2024-07', '2024-08', '2024-09', '2024-10', '2024-11', '2024-12',
  ]

  return months.map((month, index) => {
    const baseProfit = 20000 + Math.random() * 80000
    const isNegative = Math.random() < 0.15 // 15% chance of negative month
    const profit = isNegative ? -baseProfit * 0.5 : baseProfit

    return {
      month,
      profit: Math.round(profit),
      profitPercent: Math.round((profit / 1000000) * 100 * 100) / 100,
      trades: Math.floor(Math.random() * 100) + 50,
      winRate: Math.round((55 + Math.random() * 15) * 10) / 10,
      maxDrawdown: Math.round((2 + Math.random() * 6) * 100) / 100,
    }
  })
}

// 取引履歴データを生成
export function generateTrades(count: number = 100): Trade[] {
  const pairs = ['USD/JPY', 'EUR/USD', 'GBP/USD', 'EUR/JPY', 'AUD/USD', 'USD/CHF']
  const trades: Trade[] = []

  for (let i = 0; i < count; i++) {
    const pair = pairs[Math.floor(Math.random() * pairs.length)]
    const type = Math.random() > 0.5 ? 'BUY' : 'SELL'
    const isWin = Math.random() > 0.35 // 65% win rate
    const pips = isWin
      ? Math.floor(Math.random() * 50) + 10
      : -(Math.floor(Math.random() * 30) + 5)

    const lots = [0.1, 0.2, 0.5, 1.0][Math.floor(Math.random() * 4)]
    const profit = pips * lots * 1000 * (pair.includes('JPY') ? 0.01 : 1)

    const date = new Date()
    date.setDate(date.getDate() - Math.floor(Math.random() * 90))
    date.setHours(Math.floor(Math.random() * 24))
    date.setMinutes(Math.floor(Math.random() * 60))

    const entryPrice = pair === 'USD/JPY'
      ? 148 + Math.random() * 4
      : pair === 'EUR/USD'
        ? 1.05 + Math.random() * 0.05
        : 1.2 + Math.random() * 0.1

    const exitPrice = type === 'BUY'
      ? entryPrice + (pips * 0.01 * (pair.includes('JPY') ? 1 : 0.0001))
      : entryPrice - (pips * 0.01 * (pair.includes('JPY') ? 1 : 0.0001))

    const durationMinutes = Math.floor(Math.random() * 480) + 5
    const hours = Math.floor(durationMinutes / 60)
    const minutes = durationMinutes % 60

    trades.push({
      id: `TRD-${String(i + 1).padStart(5, '0')}`,
      date: date.toISOString(),
      pair,
      type,
      lots,
      entryPrice: Math.round(entryPrice * 10000) / 10000,
      exitPrice: Math.round(exitPrice * 10000) / 10000,
      profit: Math.round(profit),
      pips,
      duration: `${hours}h ${minutes}m`,
    })
  }

  return trades.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
}

// ポートフォリオサマリー
export interface PortfolioSummary {
  totalBalance: number
  totalEquity: number
  totalProfit: number
  totalProfitPercent: number
  monthlyProfit: number
  monthlyProfitPercent: number
  totalTrades: number
  winRate: number
  profitFactor: number
  sharpeRatio: number
  maxDrawdown: number
  maxDrawdownPercent: number
  avgTradeProfit: number
  avgWinAmount: number
  avgLossAmount: number
  consecutiveWins: number
  consecutiveLosses: number
  tradingDays: number
  startDate: string
}

export function generatePortfolioSummary(): PortfolioSummary {
  return {
    totalBalance: 2847350,
    totalEquity: 2852100,
    totalProfit: 1847350,
    totalProfitPercent: 184.74,
    monthlyProfit: 127500,
    monthlyProfitPercent: 4.68,
    totalTrades: 1847,
    winRate: 67.3,
    profitFactor: 2.14,
    sharpeRatio: 1.87,
    maxDrawdown: 215000,
    maxDrawdownPercent: 8.23,
    avgTradeProfit: 1000,
    avgWinAmount: 8500,
    avgLossAmount: 4200,
    consecutiveWins: 12,
    consecutiveLosses: 4,
    tradingDays: 485,
    startDate: '2023-01-02',
  }
}

// シミュレーション用の過去リターンデータ（日次リターン率）
export function getHistoricalReturns(): number[] {
  const returns: number[] = []
  for (let i = 0; i < 500; i++) {
    // 若干プラスにバイアスをかけた日次リターン
    returns.push((Math.random() - 0.45) * 0.02)
  }
  return returns
}
