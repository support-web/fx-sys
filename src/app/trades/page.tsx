'use client'

import { useMemo, useState } from 'react'
import { Search, Filter, ArrowUpRight, ArrowDownRight, Download } from 'lucide-react'
import { Card, CardHeader, Button, Input, Select, Badge } from '@/components/ui'
import { generateTrades, Trade } from '@/data/mockData'
import { formatCurrency, formatDateTime } from '@/lib/utils'

export default function TradesPage() {
  const allTrades = useMemo(() => generateTrades(100), [])
  const [searchTerm, setSearchTerm] = useState('')
  const [filterPair, setFilterPair] = useState('ALL')
  const [filterType, setFilterType] = useState('ALL')
  const [filterResult, setFilterResult] = useState('ALL')
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 15

  const pairs = ['ALL', 'USD/JPY', 'EUR/USD', 'GBP/USD', 'EUR/JPY', 'AUD/USD', 'USD/CHF']

  const filteredTrades = useMemo(() => {
    return allTrades.filter((trade) => {
      const matchesSearch =
        trade.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        trade.pair.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesPair = filterPair === 'ALL' || trade.pair === filterPair
      const matchesType = filterType === 'ALL' || trade.type === filterType
      const matchesResult =
        filterResult === 'ALL' ||
        (filterResult === 'WIN' && trade.profit > 0) ||
        (filterResult === 'LOSS' && trade.profit < 0)

      return matchesSearch && matchesPair && matchesType && matchesResult
    })
  }, [allTrades, searchTerm, filterPair, filterType, filterResult])

  const totalPages = Math.ceil(filteredTrades.length / itemsPerPage)
  const paginatedTrades = filteredTrades.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  // Summary stats for filtered trades
  const stats = useMemo(() => {
    const wins = filteredTrades.filter((t) => t.profit > 0)
    const losses = filteredTrades.filter((t) => t.profit < 0)
    const totalProfit = filteredTrades.reduce((sum, t) => sum + t.profit, 0)
    const totalPips = filteredTrades.reduce((sum, t) => sum + t.pips, 0)

    return {
      total: filteredTrades.length,
      wins: wins.length,
      losses: losses.length,
      winRate: filteredTrades.length > 0 ? (wins.length / filteredTrades.length) * 100 : 0,
      totalProfit,
      totalPips,
      avgProfit: filteredTrades.length > 0 ? totalProfit / filteredTrades.length : 0,
    }
  }, [filteredTrades])

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">取引履歴</h1>
          <p className="text-sm text-gray-500 mt-1">
            過去の全取引記録を確認
          </p>
        </div>
        <Button variant="outline" className="mt-4 sm:mt-0">
          <Download className="w-4 h-4 mr-2" />
          CSVエクスポート
        </Button>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4">
        <Card className="p-3">
          <p className="text-xs text-gray-500">総取引数</p>
          <p className="text-lg font-bold text-gray-900">{stats.total}</p>
        </Card>
        <Card className="p-3">
          <p className="text-xs text-gray-500">勝ち</p>
          <p className="text-lg font-bold text-green-600">{stats.wins}</p>
        </Card>
        <Card className="p-3">
          <p className="text-xs text-gray-500">負け</p>
          <p className="text-lg font-bold text-red-600">{stats.losses}</p>
        </Card>
        <Card className="p-3">
          <p className="text-xs text-gray-500">勝率</p>
          <p className="text-lg font-bold text-gray-900">{stats.winRate.toFixed(1)}%</p>
        </Card>
        <Card className="p-3">
          <p className="text-xs text-gray-500">総損益</p>
          <p
            className={`text-lg font-bold ${
              stats.totalProfit >= 0 ? 'text-green-600' : 'text-red-600'
            }`}
          >
            {formatCurrency(stats.totalProfit)}
          </p>
        </Card>
        <Card className="p-3">
          <p className="text-xs text-gray-500">総Pips</p>
          <p
            className={`text-lg font-bold ${
              stats.totalPips >= 0 ? 'text-green-600' : 'text-red-600'
            }`}
          >
            {stats.totalPips > 0 ? '+' : ''}{stats.totalPips}
          </p>
        </Card>
        <Card className="p-3">
          <p className="text-xs text-gray-500">平均損益</p>
          <p
            className={`text-lg font-bold ${
              stats.avgProfit >= 0 ? 'text-green-600' : 'text-red-600'
            }`}
          >
            {formatCurrency(stats.avgProfit)}
          </p>
        </Card>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="取引ID・通貨ペアで検索..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value)
                setCurrentPage(1)
              }}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>
          <Select
            value={filterPair}
            onChange={(e) => {
              setFilterPair(e.target.value)
              setCurrentPage(1)
            }}
            options={pairs.map((p) => ({ value: p, label: p === 'ALL' ? '全通貨ペア' : p }))}
          />
          <Select
            value={filterType}
            onChange={(e) => {
              setFilterType(e.target.value)
              setCurrentPage(1)
            }}
            options={[
              { value: 'ALL', label: '全種別' },
              { value: 'BUY', label: 'BUY' },
              { value: 'SELL', label: 'SELL' },
            ]}
          />
          <Select
            value={filterResult}
            onChange={(e) => {
              setFilterResult(e.target.value)
              setCurrentPage(1)
            }}
            options={[
              { value: 'ALL', label: '全結果' },
              { value: 'WIN', label: '勝ち' },
              { value: 'LOSS', label: '負け' },
            ]}
          />
          <Button
            variant="outline"
            onClick={() => {
              setSearchTerm('')
              setFilterPair('ALL')
              setFilterType('ALL')
              setFilterResult('ALL')
              setCurrentPage(1)
            }}
          >
            フィルターリセット
          </Button>
        </div>
      </Card>

      {/* Trades Table */}
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="text-left text-xs font-semibold text-gray-500 uppercase py-3 px-4">
                  取引ID
                </th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase py-3 px-4">
                  日時
                </th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase py-3 px-4">
                  通貨ペア
                </th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase py-3 px-4">
                  種別
                </th>
                <th className="text-right text-xs font-semibold text-gray-500 uppercase py-3 px-4">
                  ロット
                </th>
                <th className="text-right text-xs font-semibold text-gray-500 uppercase py-3 px-4">
                  エントリー
                </th>
                <th className="text-right text-xs font-semibold text-gray-500 uppercase py-3 px-4">
                  決済
                </th>
                <th className="text-right text-xs font-semibold text-gray-500 uppercase py-3 px-4">
                  Pips
                </th>
                <th className="text-right text-xs font-semibold text-gray-500 uppercase py-3 px-4">
                  損益
                </th>
                <th className="text-right text-xs font-semibold text-gray-500 uppercase py-3 px-4">
                  保有時間
                </th>
              </tr>
            </thead>
            <tbody>
              {paginatedTrades.map((trade) => (
                <tr
                  key={trade.id}
                  className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                >
                  <td className="py-3 px-4">
                    <span className="text-sm font-mono text-gray-600">{trade.id}</span>
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-600">
                    {formatDateTime(trade.date)}
                  </td>
                  <td className="py-3 px-4">
                    <span className="text-sm font-medium text-gray-900">{trade.pair}</span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <Badge
                      variant={trade.type === 'BUY' ? 'success' : 'danger'}
                      size="sm"
                    >
                      {trade.type === 'BUY' ? (
                        <ArrowUpRight className="w-3 h-3 mr-1" />
                      ) : (
                        <ArrowDownRight className="w-3 h-3 mr-1" />
                      )}
                      {trade.type}
                    </Badge>
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-600 text-right">
                    {trade.lots}
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-600 text-right font-mono">
                    {trade.entryPrice.toFixed(trade.pair.includes('JPY') ? 3 : 5)}
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-600 text-right font-mono">
                    {trade.exitPrice.toFixed(trade.pair.includes('JPY') ? 3 : 5)}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <span
                      className={`text-sm font-medium ${
                        trade.pips >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}
                    >
                      {trade.pips > 0 ? '+' : ''}
                      {trade.pips}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <span
                      className={`text-sm font-semibold ${
                        trade.profit >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}
                    >
                      {trade.profit >= 0 ? '+' : ''}
                      {formatCurrency(trade.profit)}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-500 text-right">
                    {trade.duration}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
            <p className="text-sm text-gray-500">
              {filteredTrades.length}件中 {(currentPage - 1) * itemsPerPage + 1}-
              {Math.min(currentPage * itemsPerPage, filteredTrades.length)}件を表示
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
              >
                前へ
              </Button>
              <div className="flex items-center gap-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum: number
                  if (totalPages <= 5) {
                    pageNum = i + 1
                  } else if (currentPage <= 3) {
                    pageNum = i + 1
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i
                  } else {
                    pageNum = currentPage - 2 + i
                  }

                  return (
                    <Button
                      key={pageNum}
                      variant={currentPage === pageNum ? 'primary' : 'ghost'}
                      size="sm"
                      onClick={() => setCurrentPage(pageNum)}
                      className="w-8"
                    >
                      {pageNum}
                    </Button>
                  )
                })}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
              >
                次へ
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  )
}
