'use client'

import { useMemo } from 'react'
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  Target,
  Activity,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react'
import { Card, CardHeader, StatCard } from '@/components/ui'
import { PerformanceChart, MonthlyChart } from '@/components/charts'
import {
  generateDailyPerformance,
  generateMonthlyPerformance,
  generatePortfolioSummary,
  generateTrades,
} from '@/data/mockData'
import { formatCurrency, formatPercent, formatDate } from '@/lib/utils'

export default function Dashboard() {
  const summary = useMemo(() => generatePortfolioSummary(), [])
  const dailyData = useMemo(() => generateDailyPerformance(1000000, 180), [])
  const monthlyData = useMemo(() => generateMonthlyPerformance(), [])
  const recentTrades = useMemo(() => generateTrades(5), [])

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">ダッシュボード</h1>
          <p className="text-sm text-gray-500 mt-1">
            運用開始: {formatDate(summary.startDate)} | 稼働日数: {summary.tradingDays}日
          </p>
        </div>
        <div className="mt-4 sm:mt-0 flex items-center gap-2 text-sm text-gray-500">
          <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
          システム稼働中
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="総資産"
          value={formatCurrency(summary.totalBalance)}
          change={summary.totalProfitPercent}
          changeLabel="運用開始から"
          trend="up"
          icon={<Wallet className="w-5 h-5" />}
        />
        <StatCard
          title="今月の損益"
          value={formatCurrency(summary.monthlyProfit)}
          change={summary.monthlyProfitPercent}
          changeLabel="前月比"
          trend={summary.monthlyProfit >= 0 ? 'up' : 'down'}
          icon={<TrendingUp className="w-5 h-5" />}
        />
        <StatCard
          title="勝率"
          value={`${summary.winRate}%`}
          change={2.3}
          changeLabel="前月比"
          trend="up"
          icon={<Target className="w-5 h-5" />}
        />
        <StatCard
          title="総取引数"
          value={summary.totalTrades.toLocaleString()}
          icon={<Activity className="w-5 h-5" />}
        />
      </div>

      {/* Performance Chart */}
      <Card>
        <CardHeader
          title="資産推移"
          subtitle="過去6ヶ月のパフォーマンス"
          action={
            <div className="flex gap-2 text-xs">
              <span className="px-2 py-1 bg-primary-100 text-primary-700 rounded-full">
                6ヶ月
              </span>
            </div>
          }
        />
        <PerformanceChart data={dailyData} showEquity height={350} />
      </Card>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Performance */}
        <Card>
          <CardHeader title="月次損益" subtitle="2023年 - 2024年" />
          <MonthlyChart data={monthlyData.slice(-12)} height={280} />
        </Card>

        {/* Key Metrics */}
        <Card>
          <CardHeader title="主要指標" subtitle="システムパフォーマンス" />
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <TrendingUp className="w-4 h-4 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">プロフィットファクター</p>
                  <p className="text-xs text-gray-500">総利益 / 総損失</p>
                </div>
              </div>
              <span className="text-lg font-bold text-gray-900">
                {summary.profitFactor.toFixed(2)}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <Activity className="w-4 h-4 text-green-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">シャープレシオ</p>
                  <p className="text-xs text-gray-500">リスク調整後リターン</p>
                </div>
              </div>
              <span className="text-lg font-bold text-gray-900">
                {summary.sharpeRatio.toFixed(2)}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-red-100 rounded-lg">
                  <TrendingDown className="w-4 h-4 text-red-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">最大ドローダウン</p>
                  <p className="text-xs text-gray-500">ピークからの最大下落</p>
                </div>
              </div>
              <span className="text-lg font-bold text-red-600">
                -{summary.maxDrawdownPercent.toFixed(2)}%
              </span>
            </div>

            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Wallet className="w-4 h-4 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">平均損益</p>
                  <p className="text-xs text-gray-500">1取引あたり</p>
                </div>
              </div>
              <span className="text-lg font-bold text-gray-900">
                {formatCurrency(summary.avgTradeProfit)}
              </span>
            </div>
          </div>
        </Card>
      </div>

      {/* Recent Trades */}
      <Card>
        <CardHeader
          title="直近の取引"
          subtitle="最新5件の取引履歴"
          action={
            <a
              href="/trades"
              className="text-sm text-primary-600 hover:text-primary-700 font-medium"
            >
              すべて表示 →
            </a>
          }
        />
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left text-xs font-semibold text-gray-500 uppercase py-3 px-2">
                  日時
                </th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase py-3 px-2">
                  通貨ペア
                </th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase py-3 px-2">
                  種別
                </th>
                <th className="text-right text-xs font-semibold text-gray-500 uppercase py-3 px-2">
                  ロット
                </th>
                <th className="text-right text-xs font-semibold text-gray-500 uppercase py-3 px-2">
                  Pips
                </th>
                <th className="text-right text-xs font-semibold text-gray-500 uppercase py-3 px-2">
                  損益
                </th>
              </tr>
            </thead>
            <tbody>
              {recentTrades.map((trade) => (
                <tr
                  key={trade.id}
                  className="border-b border-gray-50 hover:bg-gray-50 transition-colors"
                >
                  <td className="py-3 px-2 text-sm text-gray-600">
                    {new Date(trade.date).toLocaleDateString('ja-JP', {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </td>
                  <td className="py-3 px-2">
                    <span className="text-sm font-medium text-gray-900">
                      {trade.pair}
                    </span>
                  </td>
                  <td className="py-3 px-2">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                        trade.type === 'BUY'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {trade.type === 'BUY' ? (
                        <ArrowUpRight className="w-3 h-3 mr-1" />
                      ) : (
                        <ArrowDownRight className="w-3 h-3 mr-1" />
                      )}
                      {trade.type}
                    </span>
                  </td>
                  <td className="py-3 px-2 text-sm text-gray-600 text-right">
                    {trade.lots}
                  </td>
                  <td className="py-3 px-2 text-right">
                    <span
                      className={`text-sm font-medium ${
                        trade.pips >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}
                    >
                      {trade.pips > 0 ? '+' : ''}
                      {trade.pips}
                    </span>
                  </td>
                  <td className="py-3 px-2 text-right">
                    <span
                      className={`text-sm font-semibold ${
                        trade.profit >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}
                    >
                      {trade.profit >= 0 ? '+' : ''}
                      {formatCurrency(trade.profit)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-4 text-white">
          <p className="text-sm opacity-80">平均利益</p>
          <p className="text-xl font-bold mt-1">
            {formatCurrency(summary.avgWinAmount)}
          </p>
        </div>
        <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-xl p-4 text-white">
          <p className="text-sm opacity-80">平均損失</p>
          <p className="text-xl font-bold mt-1">
            {formatCurrency(summary.avgLossAmount)}
          </p>
        </div>
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-4 text-white">
          <p className="text-sm opacity-80">連勝記録</p>
          <p className="text-xl font-bold mt-1">{summary.consecutiveWins}連勝</p>
        </div>
        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-4 text-white">
          <p className="text-sm opacity-80">連敗記録</p>
          <p className="text-xl font-bold mt-1">{summary.consecutiveLosses}連敗</p>
        </div>
      </div>
    </div>
  )
}
