'use client'

import { useState, useMemo } from 'react'
import { Calculator, TrendingUp, Calendar, DollarSign, AlertTriangle } from 'lucide-react'
import { Card, CardHeader, Button, Input, Select } from '@/components/ui'
import { PerformanceChart } from '@/components/charts'
import { formatCurrency, formatPercent } from '@/lib/utils'
import { getHistoricalReturns } from '@/data/mockData'

interface SimulationResult {
  date: string
  balance: number
  profit: number
}

export default function SimulatorPage() {
  const [initialCapital, setInitialCapital] = useState('1000000')
  const [startYear, setStartYear] = useState('2023')
  const [startMonth, setStartMonth] = useState('01')
  const [monthlyDeposit, setMonthlyDeposit] = useState('0')
  const [simulationData, setSimulationData] = useState<SimulationResult[] | null>(null)

  const historicalReturns = useMemo(() => getHistoricalReturns(), [])

  const years = ['2022', '2023', '2024']
  const months = Array.from({ length: 12 }, (_, i) => ({
    value: String(i + 1).padStart(2, '0'),
    label: `${i + 1}月`,
  }))

  const runSimulation = () => {
    const capital = parseInt(initialCapital) || 1000000
    const deposit = parseInt(monthlyDeposit) || 0
    const startDate = new Date(`${startYear}-${startMonth}-01`)
    const endDate = new Date()

    const results: SimulationResult[] = []
    let balance = capital
    let currentDate = new Date(startDate)
    let dayIndex = 0
    let lastMonth = currentDate.getMonth()

    while (currentDate <= endDate && dayIndex < historicalReturns.length) {
      // Skip weekends
      if (currentDate.getDay() === 0 || currentDate.getDay() === 6) {
        currentDate.setDate(currentDate.getDate() + 1)
        continue
      }

      // Add monthly deposit
      if (deposit > 0 && currentDate.getMonth() !== lastMonth) {
        balance += deposit
        lastMonth = currentDate.getMonth()
      }

      // Apply daily return
      const dailyReturn = historicalReturns[dayIndex % historicalReturns.length]
      const dailyProfit = balance * dailyReturn
      balance += dailyProfit

      results.push({
        date: currentDate.toISOString().split('T')[0],
        balance: Math.round(balance),
        profit: Math.round(dailyProfit),
      })

      currentDate.setDate(currentDate.getDate() + 1)
      dayIndex++
    }

    setSimulationData(results)
  }

  // Calculate simulation summary
  const summary = useMemo(() => {
    if (!simulationData || simulationData.length < 2) return null

    const capital = parseInt(initialCapital) || 1000000
    const deposit = parseInt(monthlyDeposit) || 0
    const finalBalance = simulationData[simulationData.length - 1].balance

    // Calculate total deposits
    const startDate = new Date(`${startYear}-${startMonth}-01`)
    const endDate = new Date()
    const monthsDiff =
      (endDate.getFullYear() - startDate.getFullYear()) * 12 +
      endDate.getMonth() -
      startDate.getMonth()
    const totalDeposits = capital + deposit * monthsDiff

    const totalProfit = finalBalance - totalDeposits
    const totalReturn = (totalProfit / capital) * 100

    // Calculate max drawdown
    let maxDrawdown = 0
    let peak = simulationData[0].balance
    for (const d of simulationData) {
      if (d.balance > peak) peak = d.balance
      const drawdown = ((peak - d.balance) / peak) * 100
      if (drawdown > maxDrawdown) maxDrawdown = drawdown
    }

    // Monthly average return
    const dailyReturns = simulationData.slice(1).map((d, i) => {
      const prevBalance = simulationData[i].balance
      return (d.balance - prevBalance) / prevBalance
    })
    const avgDailyReturn =
      dailyReturns.reduce((a, b) => a + b, 0) / dailyReturns.length
    const annualizedReturn = avgDailyReturn * 252 * 100

    return {
      finalBalance,
      totalProfit,
      totalReturn,
      totalDeposits,
      maxDrawdown,
      annualizedReturn,
      tradingDays: simulationData.length,
    }
  }, [simulationData, initialCapital, monthlyDeposit, startYear, startMonth])

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">運用シミュレーター</h1>
        <p className="text-sm text-gray-500 mt-1">
          過去の実績をもとに、資金運用をシミュレーション
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Simulation Settings */}
        <Card className="lg:col-span-1">
          <CardHeader
            title="シミュレーション設定"
            subtitle="運用条件を入力してください"
          />
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                <DollarSign className="w-4 h-4 inline mr-1" />
                初期投資額
              </label>
              <Input
                type="number"
                value={initialCapital}
                onChange={(e) => setInitialCapital(e.target.value)}
                placeholder="1000000"
              />
              <p className="text-xs text-gray-500 mt-1">
                運用開始時の資金額
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  <Calendar className="w-4 h-4 inline mr-1" />
                  開始年
                </label>
                <Select
                  value={startYear}
                  onChange={(e) => setStartYear(e.target.value)}
                  options={years.map((y) => ({ value: y, label: `${y}年` }))}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  開始月
                </label>
                <Select
                  value={startMonth}
                  onChange={(e) => setStartMonth(e.target.value)}
                  options={months}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                毎月の追加投資額（任意）
              </label>
              <Input
                type="number"
                value={monthlyDeposit}
                onChange={(e) => setMonthlyDeposit(e.target.value)}
                placeholder="0"
              />
              <p className="text-xs text-gray-500 mt-1">
                毎月定額で追加投資する場合
              </p>
            </div>

            <Button className="w-full" onClick={runSimulation}>
              <Calculator className="w-4 h-4 mr-2" />
              シミュレーション実行
            </Button>

            <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-yellow-600 mt-0.5" />
                <div className="text-xs text-yellow-800">
                  <p className="font-medium">ご注意</p>
                  <p className="mt-1">
                    このシミュレーションは過去の実績に基づく参考値です。
                    将来の運用成績を保証するものではありません。
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Simulation Results */}
        <Card className="lg:col-span-2">
          <CardHeader
            title="シミュレーション結果"
            subtitle={
              simulationData
                ? `${simulationData.length}営業日の運用シミュレーション`
                : '設定を入力してシミュレーションを実行してください'
            }
          />

          {simulationData ? (
            <div className="space-y-6">
              {/* Summary Cards */}
              {summary && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-500">最終資産</p>
                    <p className="text-lg font-bold text-gray-900">
                      {formatCurrency(summary.finalBalance)}
                    </p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-500">総損益</p>
                    <p
                      className={`text-lg font-bold ${
                        summary.totalProfit >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}
                    >
                      {summary.totalProfit >= 0 ? '+' : ''}
                      {formatCurrency(summary.totalProfit)}
                    </p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-500">総リターン</p>
                    <p
                      className={`text-lg font-bold ${
                        summary.totalReturn >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}
                    >
                      {formatPercent(summary.totalReturn)}
                    </p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-500">最大DD</p>
                    <p className="text-lg font-bold text-red-600">
                      -{summary.maxDrawdown.toFixed(2)}%
                    </p>
                  </div>
                </div>
              )}

              {/* Performance Chart */}
              <PerformanceChart
                data={simulationData.map((d) => ({
                  date: d.date,
                  balance: d.balance,
                }))}
                height={300}
              />

              {/* Additional Stats */}
              {summary && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <TrendingUp className="w-4 h-4 text-blue-600" />
                      <span className="text-sm font-medium text-gray-700">
                        年率換算リターン
                      </span>
                    </div>
                    <p
                      className={`text-2xl font-bold ${
                        summary.annualizedReturn >= 0
                          ? 'text-green-600'
                          : 'text-red-600'
                      }`}
                    >
                      {formatPercent(summary.annualizedReturn)}
                    </p>
                  </div>

                  <div className="p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <DollarSign className="w-4 h-4 text-blue-600" />
                      <span className="text-sm font-medium text-gray-700">
                        総入金額
                      </span>
                    </div>
                    <p className="text-2xl font-bold text-gray-900">
                      {formatCurrency(summary.totalDeposits)}
                    </p>
                  </div>

                  <div className="p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Calendar className="w-4 h-4 text-blue-600" />
                      <span className="text-sm font-medium text-gray-700">
                        シミュレーション期間
                      </span>
                    </div>
                    <p className="text-2xl font-bold text-gray-900">
                      {summary.tradingDays}日
                    </p>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-gray-400">
              <Calculator className="w-16 h-16 mb-4" />
              <p className="text-lg font-medium">シミュレーション未実行</p>
              <p className="text-sm mt-1">
                左の設定パネルから条件を入力してください
              </p>
            </div>
          )}
        </Card>
      </div>

      {/* Scenario Comparison */}
      <Card>
        <CardHeader
          title="シナリオ比較"
          subtitle="異なる初期投資額での運用比較"
        />
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="text-left text-xs font-semibold text-gray-500 uppercase py-3 px-4">
                  初期投資額
                </th>
                <th className="text-right text-xs font-semibold text-gray-500 uppercase py-3 px-4">
                  1年後
                </th>
                <th className="text-right text-xs font-semibold text-gray-500 uppercase py-3 px-4">
                  2年後
                </th>
                <th className="text-right text-xs font-semibold text-gray-500 uppercase py-3 px-4">
                  3年後
                </th>
                <th className="text-right text-xs font-semibold text-gray-500 uppercase py-3 px-4">
                  5年後
                </th>
              </tr>
            </thead>
            <tbody>
              {[500000, 1000000, 2000000, 5000000, 10000000].map((amount) => {
                // Simplified projection based on historical average return
                const avgReturn = 0.15 // 15% annual return assumption
                return (
                  <tr key={amount} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium text-gray-900">
                      {formatCurrency(amount)}
                    </td>
                    <td className="py-3 px-4 text-right text-sm text-gray-600">
                      {formatCurrency(amount * Math.pow(1 + avgReturn, 1))}
                    </td>
                    <td className="py-3 px-4 text-right text-sm text-gray-600">
                      {formatCurrency(amount * Math.pow(1 + avgReturn, 2))}
                    </td>
                    <td className="py-3 px-4 text-right text-sm text-gray-600">
                      {formatCurrency(amount * Math.pow(1 + avgReturn, 3))}
                    </td>
                    <td className="py-3 px-4 text-right text-sm font-medium text-green-600">
                      {formatCurrency(amount * Math.pow(1 + avgReturn, 5))}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-gray-500 mt-3 px-4">
          ※ 年率15%の想定リターンで計算。実際の運用成績は異なる場合があります。
        </p>
      </Card>
    </div>
  )
}
