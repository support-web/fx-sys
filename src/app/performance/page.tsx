'use client'

import { useMemo, useState } from 'react'
import { Card, CardHeader, Button } from '@/components/ui'
import { PerformanceChart, MonthlyChart } from '@/components/charts'
import {
  generateDailyPerformance,
  generateMonthlyPerformance,
} from '@/data/mockData'
import { formatCurrency, formatPercent } from '@/lib/utils'

type TimeRange = '1M' | '3M' | '6M' | '1Y' | 'ALL'

export default function PerformancePage() {
  const [timeRange, setTimeRange] = useState<TimeRange>('6M')

  const daysMap: Record<TimeRange, number> = {
    '1M': 30,
    '3M': 90,
    '6M': 180,
    '1Y': 365,
    'ALL': 730,
  }

  const dailyData = useMemo(
    () => generateDailyPerformance(1000000, daysMap[timeRange]),
    [timeRange]
  )
  const monthlyData = useMemo(() => generateMonthlyPerformance(), [])

  // Calculate summary stats from daily data
  const summaryStats = useMemo(() => {
    if (dailyData.length < 2) return null

    const startBalance = dailyData[0].balance
    const endBalance = dailyData[dailyData.length - 1].balance
    const totalReturn = ((endBalance - startBalance) / startBalance) * 100

    const profits = dailyData.map((d) => d.profit)
    const positiveDays = profits.filter((p) => p > 0).length
    const negativeDays = profits.filter((p) => p < 0).length
    const totalProfit = profits.filter((p) => p > 0).reduce((a, b) => a + b, 0)
    const totalLoss = Math.abs(profits.filter((p) => p < 0).reduce((a, b) => a + b, 0))

    // Calculate max drawdown
    let maxDrawdown = 0
    let peak = dailyData[0].balance
    for (const d of dailyData) {
      if (d.balance > peak) peak = d.balance
      const drawdown = ((peak - d.balance) / peak) * 100
      if (drawdown > maxDrawdown) maxDrawdown = drawdown
    }

    return {
      startBalance,
      endBalance,
      totalReturn,
      positiveDays,
      negativeDays,
      winRate: (positiveDays / (positiveDays + negativeDays)) * 100,
      profitFactor: totalLoss > 0 ? totalProfit / totalLoss : 0,
      maxDrawdown,
      avgDailyReturn: totalReturn / dailyData.length,
    }
  }, [dailyData])

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">パフォーマンス</h1>
          <p className="text-sm text-gray-500 mt-1">
            詳細なパフォーマンス分析
          </p>
        </div>
        <div className="mt-4 sm:mt-0 flex gap-2">
          {(['1M', '3M', '6M', '1Y', 'ALL'] as TimeRange[]).map((range) => (
            <Button
              key={range}
              variant={timeRange === range ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setTimeRange(range)}
            >
              {range}
            </Button>
          ))}
        </div>
      </div>

      {/* Summary Stats */}
      {summaryStats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-4">
          <Card className="p-4">
            <p className="text-xs text-gray-500 uppercase font-medium">開始残高</p>
            <p className="text-lg font-bold text-gray-900 mt-1">
              {formatCurrency(summaryStats.startBalance)}
            </p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-gray-500 uppercase font-medium">現在残高</p>
            <p className="text-lg font-bold text-gray-900 mt-1">
              {formatCurrency(summaryStats.endBalance)}
            </p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-gray-500 uppercase font-medium">総リターン</p>
            <p
              className={`text-lg font-bold mt-1 ${
                summaryStats.totalReturn >= 0 ? 'text-green-600' : 'text-red-600'
              }`}
            >
              {formatPercent(summaryStats.totalReturn)}
            </p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-gray-500 uppercase font-medium">勝率</p>
            <p className="text-lg font-bold text-gray-900 mt-1">
              {summaryStats.winRate.toFixed(1)}%
            </p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-gray-500 uppercase font-medium">最大DD</p>
            <p className="text-lg font-bold text-red-600 mt-1">
              -{summaryStats.maxDrawdown.toFixed(2)}%
            </p>
          </Card>
        </div>
      )}

      {/* Main Performance Chart */}
      <Card>
        <CardHeader
          title="資産推移チャート"
          subtitle={`期間: ${timeRange === 'ALL' ? '全期間' : `過去${timeRange}`}`}
        />
        <PerformanceChart data={dailyData} showEquity height={400} />
      </Card>

      {/* Monthly Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader title="月次損益" subtitle="月ごとの損益推移" />
          <MonthlyChart data={monthlyData} height={300} />
        </Card>

        <Card>
          <CardHeader title="月次パフォーマンス詳細" />
          <div className="overflow-x-auto max-h-[340px] overflow-y-auto">
            <table className="w-full">
              <thead className="sticky top-0 bg-white">
                <tr className="border-b border-gray-100">
                  <th className="text-left text-xs font-semibold text-gray-500 py-2 px-2">
                    月
                  </th>
                  <th className="text-right text-xs font-semibold text-gray-500 py-2 px-2">
                    損益
                  </th>
                  <th className="text-right text-xs font-semibold text-gray-500 py-2 px-2">
                    リターン
                  </th>
                  <th className="text-right text-xs font-semibold text-gray-500 py-2 px-2">
                    取引数
                  </th>
                  <th className="text-right text-xs font-semibold text-gray-500 py-2 px-2">
                    勝率
                  </th>
                </tr>
              </thead>
              <tbody>
                {monthlyData
                  .slice()
                  .reverse()
                  .map((month) => (
                    <tr
                      key={month.month}
                      className="border-b border-gray-50 hover:bg-gray-50"
                    >
                      <td className="py-2 px-2 text-sm text-gray-900">
                        {month.month}
                      </td>
                      <td
                        className={`py-2 px-2 text-sm font-medium text-right ${
                          month.profit >= 0 ? 'text-green-600' : 'text-red-600'
                        }`}
                      >
                        {formatCurrency(month.profit)}
                      </td>
                      <td
                        className={`py-2 px-2 text-sm text-right ${
                          month.profitPercent >= 0 ? 'text-green-600' : 'text-red-600'
                        }`}
                      >
                        {formatPercent(month.profitPercent)}
                      </td>
                      <td className="py-2 px-2 text-sm text-gray-600 text-right">
                        {month.trades}
                      </td>
                      <td className="py-2 px-2 text-sm text-gray-600 text-right">
                        {month.winRate}%
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* Additional Stats */}
      {summaryStats && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">プロフィットファクター</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {summaryStats.profitFactor.toFixed(2)}
                </p>
              </div>
              <div
                className={`w-12 h-12 rounded-full flex items-center justify-center ${
                  summaryStats.profitFactor >= 1.5
                    ? 'bg-green-100 text-green-600'
                    : summaryStats.profitFactor >= 1
                      ? 'bg-yellow-100 text-yellow-600'
                      : 'bg-red-100 text-red-600'
                }`}
              >
                {summaryStats.profitFactor >= 1.5 ? '◎' : summaryStats.profitFactor >= 1 ? '○' : '△'}
              </div>
            </div>
            <p className="text-xs text-gray-400 mt-2">
              {summaryStats.profitFactor >= 1.5
                ? '優秀なパフォーマンス'
                : summaryStats.profitFactor >= 1
                  ? '収益性あり'
                  : '改善が必要'}
            </p>
          </Card>

          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">勝ち日 / 負け日</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {summaryStats.positiveDays} / {summaryStats.negativeDays}
                </p>
              </div>
              <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
                {summaryStats.winRate.toFixed(0)}%
              </div>
            </div>
            <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-green-500 h-2 rounded-full"
                style={{ width: `${summaryStats.winRate}%` }}
              />
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">平均日次リターン</p>
                <p
                  className={`text-2xl font-bold mt-1 ${
                    summaryStats.avgDailyReturn >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}
                >
                  {formatPercent(summaryStats.avgDailyReturn)}
                </p>
              </div>
              <div
                className={`w-12 h-12 rounded-full flex items-center justify-center ${
                  summaryStats.avgDailyReturn >= 0
                    ? 'bg-green-100 text-green-600'
                    : 'bg-red-100 text-red-600'
                }`}
              >
                {summaryStats.avgDailyReturn >= 0 ? '↑' : '↓'}
              </div>
            </div>
            <p className="text-xs text-gray-400 mt-2">
              年率換算: {formatPercent(summaryStats.avgDailyReturn * 252)}
            </p>
          </Card>
        </div>
      )}
    </div>
  )
}
