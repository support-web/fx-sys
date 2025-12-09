'use client'

import { useMemo } from 'react'
import {
  TrendingUp,
  Target,
  Clock,
  BarChart2,
  PieChart as PieIcon,
  Activity,
} from 'lucide-react'
import { Card, CardHeader } from '@/components/ui'
import { PieChart, MonthlyChart } from '@/components/charts'
import {
  generateTrades,
  generateMonthlyPerformance,
  generatePortfolioSummary,
} from '@/data/mockData'
import { formatCurrency, formatPercent } from '@/lib/utils'

export default function AnalyticsPage() {
  const trades = useMemo(() => generateTrades(500), [])
  const monthlyData = useMemo(() => generateMonthlyPerformance(), [])
  const summary = useMemo(() => generatePortfolioSummary(), [])

  // Calculate pair distribution
  const pairDistribution = useMemo(() => {
    const counts: Record<string, number> = {}
    trades.forEach((t) => {
      counts[t.pair] = (counts[t.pair] || 0) + 1
    })

    const colors = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4']
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .map(([name, value], i) => ({
        name,
        value,
        color: colors[i % colors.length],
      }))
  }, [trades])

  // Calculate win/loss by pair
  const pairPerformance = useMemo(() => {
    const performance: Record<
      string,
      { wins: number; losses: number; profit: number; trades: number }
    > = {}

    trades.forEach((t) => {
      if (!performance[t.pair]) {
        performance[t.pair] = { wins: 0, losses: 0, profit: 0, trades: 0 }
      }
      performance[t.pair].trades++
      performance[t.pair].profit += t.profit
      if (t.profit > 0) {
        performance[t.pair].wins++
      } else {
        performance[t.pair].losses++
      }
    })

    return Object.entries(performance)
      .map(([pair, data]) => ({
        pair,
        ...data,
        winRate: (data.wins / data.trades) * 100,
      }))
      .sort((a, b) => b.profit - a.profit)
  }, [trades])

  // Calculate hourly distribution
  const hourlyDistribution = useMemo(() => {
    const hours = Array(24).fill(0)
    trades.forEach((t) => {
      const hour = new Date(t.date).getHours()
      hours[hour]++
    })
    return hours
  }, [trades])

  // Calculate trade duration stats
  const durationStats = useMemo(() => {
    const durations = trades.map((t) => {
      const match = t.duration.match(/(\d+)h\s*(\d+)m/)
      if (match) {
        return parseInt(match[1]) * 60 + parseInt(match[2])
      }
      return 0
    })

    const sortedDurations = [...durations].sort((a, b) => a - b)
    const avg = durations.reduce((a, b) => a + b, 0) / durations.length
    const median = sortedDurations[Math.floor(durations.length / 2)]
    const max = Math.max(...durations)
    const min = Math.min(...durations)

    return { avg, median, max, min }
  }, [trades])

  // Win rate by day of week
  const dayOfWeekStats = useMemo(() => {
    const days = ['日', '月', '火', '水', '木', '金', '土']
    const stats = Array(7)
      .fill(null)
      .map(() => ({ wins: 0, losses: 0, total: 0 }))

    trades.forEach((t) => {
      const day = new Date(t.date).getDay()
      stats[day].total++
      if (t.profit > 0) {
        stats[day].wins++
      } else {
        stats[day].losses++
      }
    })

    return stats.map((s, i) => ({
      day: days[i],
      ...s,
      winRate: s.total > 0 ? (s.wins / s.total) * 100 : 0,
    }))
  }, [trades])

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">統計分析</h1>
        <p className="text-sm text-gray-500 mt-1">
          取引データの詳細な統計分析
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <Target className="w-4 h-4 text-blue-600" />
            <span className="text-xs text-gray-500">勝率</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{summary.winRate}%</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4 text-green-600" />
            <span className="text-xs text-gray-500">PF</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {summary.profitFactor.toFixed(2)}
          </p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <Activity className="w-4 h-4 text-purple-600" />
            <span className="text-xs text-gray-500">シャープ</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {summary.sharpeRatio.toFixed(2)}
          </p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <BarChart2 className="w-4 h-4 text-orange-600" />
            <span className="text-xs text-gray-500">最大DD</span>
          </div>
          <p className="text-2xl font-bold text-red-600">
            {summary.maxDrawdownPercent.toFixed(1)}%
          </p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-4 h-4 text-cyan-600" />
            <span className="text-xs text-gray-500">平均保有</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {Math.floor(durationStats.avg / 60)}h{Math.round(durationStats.avg % 60)}m
          </p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <PieIcon className="w-4 h-4 text-pink-600" />
            <span className="text-xs text-gray-500">総取引数</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{trades.length}</p>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pair Distribution */}
        <Card>
          <CardHeader title="通貨ペア別取引分布" subtitle="取引数の内訳" />
          <PieChart data={pairDistribution} height={280} />
        </Card>

        {/* Monthly Returns */}
        <Card>
          <CardHeader title="月次リターン分布" subtitle="過去24ヶ月" />
          <MonthlyChart data={monthlyData} height={280} />
        </Card>
      </div>

      {/* Pair Performance Table */}
      <Card>
        <CardHeader title="通貨ペア別パフォーマンス" subtitle="各通貨ペアの詳細統計" />
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="text-left text-xs font-semibold text-gray-500 uppercase py-3 px-4">
                  通貨ペア
                </th>
                <th className="text-right text-xs font-semibold text-gray-500 uppercase py-3 px-4">
                  取引数
                </th>
                <th className="text-right text-xs font-semibold text-gray-500 uppercase py-3 px-4">
                  勝ち
                </th>
                <th className="text-right text-xs font-semibold text-gray-500 uppercase py-3 px-4">
                  負け
                </th>
                <th className="text-right text-xs font-semibold text-gray-500 uppercase py-3 px-4">
                  勝率
                </th>
                <th className="text-right text-xs font-semibold text-gray-500 uppercase py-3 px-4">
                  総損益
                </th>
              </tr>
            </thead>
            <tbody>
              {pairPerformance.map((p) => (
                <tr
                  key={p.pair}
                  className="border-b border-gray-100 hover:bg-gray-50"
                >
                  <td className="py-3 px-4 font-medium text-gray-900">{p.pair}</td>
                  <td className="py-3 px-4 text-right text-sm text-gray-600">
                    {p.trades}
                  </td>
                  <td className="py-3 px-4 text-right text-sm text-green-600">
                    {p.wins}
                  </td>
                  <td className="py-3 px-4 text-right text-sm text-red-600">
                    {p.losses}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <div className="w-16 bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-blue-500 h-2 rounded-full"
                          style={{ width: `${p.winRate}%` }}
                        />
                      </div>
                      <span className="text-sm text-gray-900">
                        {p.winRate.toFixed(1)}%
                      </span>
                    </div>
                  </td>
                  <td
                    className={`py-3 px-4 text-right text-sm font-medium ${
                      p.profit >= 0 ? 'text-green-600' : 'text-red-600'
                    }`}
                  >
                    {p.profit >= 0 ? '+' : ''}
                    {formatCurrency(p.profit)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Additional Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Day of Week Performance */}
        <Card>
          <CardHeader title="曜日別勝率" subtitle="曜日ごとの取引パフォーマンス" />
          <div className="space-y-3">
            {dayOfWeekStats
              .filter((d) => d.total > 0)
              .map((d) => (
                <div key={d.day} className="flex items-center gap-4">
                  <span className="w-8 text-sm font-medium text-gray-700">
                    {d.day}
                  </span>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-gray-200 rounded-full h-3">
                        <div
                          className={`h-3 rounded-full ${
                            d.winRate >= 60
                              ? 'bg-green-500'
                              : d.winRate >= 50
                                ? 'bg-blue-500'
                                : 'bg-red-500'
                          }`}
                          style={{ width: `${d.winRate}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium text-gray-900 w-12 text-right">
                        {d.winRate.toFixed(0)}%
                      </span>
                    </div>
                  </div>
                  <span className="text-xs text-gray-500 w-16 text-right">
                    {d.wins}W / {d.losses}L
                  </span>
                </div>
              ))}
          </div>
        </Card>

        {/* Hourly Distribution */}
        <Card>
          <CardHeader title="時間帯別取引分布" subtitle="取引が多い時間帯" />
          <div className="h-[200px] flex items-end gap-1">
            {hourlyDistribution.map((count, hour) => {
              const maxCount = Math.max(...hourlyDistribution)
              const height = maxCount > 0 ? (count / maxCount) * 100 : 0
              return (
                <div key={hour} className="flex-1 flex flex-col items-center">
                  <div
                    className="w-full bg-blue-500 rounded-t transition-all hover:bg-blue-600"
                    style={{ height: `${height}%`, minHeight: count > 0 ? '4px' : '0' }}
                    title={`${hour}時: ${count}件`}
                  />
                  {hour % 4 === 0 && (
                    <span className="text-[10px] text-gray-500 mt-1">{hour}</span>
                  )}
                </div>
              )
            })}
          </div>
          <p className="text-xs text-gray-500 mt-2 text-center">
            時間（0-23時）
          </p>
        </Card>
      </div>

      {/* Risk Analysis */}
      <Card>
        <CardHeader title="リスク分析" subtitle="リスク指標の詳細" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-500 mb-1">最大ドローダウン</p>
            <p className="text-2xl font-bold text-red-600">
              {formatCurrency(summary.maxDrawdown)}
            </p>
            <p className="text-xs text-gray-400 mt-1">
              {summary.maxDrawdownPercent.toFixed(2)}% of peak
            </p>
          </div>

          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-500 mb-1">リスクリワード比</p>
            <p className="text-2xl font-bold text-gray-900">
              1 : {(summary.avgWinAmount / summary.avgLossAmount).toFixed(2)}
            </p>
            <p className="text-xs text-gray-400 mt-1">
              平均利益 / 平均損失
            </p>
          </div>

          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-500 mb-1">最大連敗</p>
            <p className="text-2xl font-bold text-orange-600">
              {summary.consecutiveLosses}連敗
            </p>
            <p className="text-xs text-gray-400 mt-1">
              過去最大の連続負け
            </p>
          </div>

          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-500 mb-1">最大連勝</p>
            <p className="text-2xl font-bold text-green-600">
              {summary.consecutiveWins}連勝
            </p>
            <p className="text-xs text-gray-400 mt-1">
              過去最大の連続勝ち
            </p>
          </div>
        </div>
      </Card>
    </div>
  )
}
