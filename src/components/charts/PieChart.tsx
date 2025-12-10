'use client'

import {
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from 'recharts'

interface PieData {
  name: string
  value: number
  color: string
}

interface PieChartProps {
  data: PieData[]
  height?: number
}

export function PieChart({ data, height = 250 }: PieChartProps) {
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const entry = payload[0]
      return (
        <div className="bg-white p-2 rounded-lg shadow-lg border border-gray-100">
          <p className="text-sm font-medium" style={{ color: entry.payload.color }}>
            {entry.name}: {entry.value}件 ({entry.payload.percent}%)
          </p>
        </div>
      )
    }
    return null
  }

  const total = data.reduce((sum, item) => sum + item.value, 0)
  const dataWithPercent = data.map((item) => ({
    ...item,
    percent: ((item.value / total) * 100).toFixed(1),
  }))

  return (
    <ResponsiveContainer width="100%" height={height}>
      <RechartsPieChart>
        <Pie
          data={dataWithPercent}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={80}
          paddingAngle={2}
          dataKey="value"
        >
          {dataWithPercent.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
        <Legend
          formatter={(value) => (
            <span className="text-sm text-gray-600">{value}</span>
          )}
        />
      </RechartsPieChart>
    </ResponsiveContainer>
  )
}
