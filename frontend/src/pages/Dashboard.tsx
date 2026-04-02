import { useOverviewStats, useTrends } from '@/hooks/use-stats'
import { FadeIn, Stagger } from '@/components/MotionPrimitives'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { FileText, Settings2, Layers, HardDrive, TrendingUp, AlertCircle } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts'

export default function Dashboard() {
  const { data: statsData, isLoading: statsLoading } = useOverviewStats()
  const { data: trendsData, isLoading: trendsLoading } = useTrends(7)

  const stats = statsData?.data
  const trends = trendsData?.data

  if (statsLoading || trendsLoading) {
    return (
      <div className="flex items-center justify-center min-h-[600px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2" style={{ borderColor: 'var(--primary)' }}></div>
      </div>
    )
  }

  const statCards = [
    {
      title: '总日志数',
      value: stats?.logs.total || 0,
      icon: FileText,
      color: 'var(--primary)',
      subtext: `${stats?.logs.pending || 0} 待处理`,
    },
    {
      title: '规则数量',
      value: stats?.rules.total || 0,
      icon: Settings2,
      color: 'var(--info)',
      subtext: `${stats?.rules.enabled || 0} 已启用`,
    },
    {
      title: '问题聚类',
      value: stats?.clusters.total || 0,
      icon: Layers,
      color: 'var(--warning)',
      subtext: '自动归类',
    },
    {
      title: '存储使用',
      value: stats?.storage.totalSizeFormatted || '0 B',
      icon: HardDrive,
      color: 'var(--theme-blue)',
      subtext: '总大小',
    },
  ]

  const statusData = [
    { name: '成功', value: stats?.logs.success || 0, color: 'var(--success)' },
    { name: '失败', value: stats?.logs.failed || 0, color: 'var(--destructive)' },
    { name: '处理中', value: stats?.logs.processing || 0, color: 'var(--warning)' },
    { name: '待处理', value: stats?.logs.pending || 0, color: 'var(--muted-foreground)' },
  ]

  return (
    <div className="space-y-6" style={{ padding: 'var(--spacing-xl)' }}>
      {/* Page Title */}
      <FadeIn>
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--foreground)' }}>
            系统概览
          </h1>
          <p className="mt-1" style={{ color: 'var(--muted-foreground)', fontSize: 'var(--font-size-body)' }}>
            鸿蒙Arm64复位日志分析系统运行状态
          </p>
        </div>
      </FadeIn>

      {/* Stat Cards */}
      <Stagger className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, index) => (
          <Card key={index}>
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium" style={{ color: 'var(--muted-foreground)' }}>
                    {card.title}
                  </p>
                  <p className="text-3xl font-bold mt-2" style={{ color: 'var(--foreground)' }}>
                    {card.value}
                  </p>
                  <p className="text-xs mt-2" style={{ color: 'var(--muted-foreground)' }}>
                    {card.subtext}
                  </p>
                </div>
                <div
                  className="w-12 h-12 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: `${card.color}20` }}
                >
                  <card.icon className="w-6 h-6" style={{ color: card.color }} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </Stagger>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Trend Chart */}
        <FadeIn>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" style={{ color: 'var(--primary)' }} />
                近7日上传趋势
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={trends || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="date" stroke="var(--muted-foreground)" />
                  <YAxis stroke="var(--muted-foreground)" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--popover)',
                      border: '1px solid var(--border)',
                      borderRadius: '8px',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="uploads"
                    stroke="var(--primary)"
                    strokeWidth={2}
                    dot={{ fill: 'var(--primary)', strokeWidth: 2 }}
                    name="上传数"
                  />
                  <Line
                    type="monotone"
                    dataKey="success"
                    stroke="var(--success)"
                    strokeWidth={2}
                    dot={{ fill: 'var(--success)', strokeWidth: 2 }}
                    name="成功数"
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </FadeIn>

        {/* Status Distribution */}
        <FadeIn>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5" style={{ color: 'var(--info)' }} />
                分析状态分布
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                    label={({ name, value }) => `${name}: ${value}`}
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--popover)',
                      border: '1px solid var(--border)',
                      borderRadius: '8px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </FadeIn>
      </div>

      {/* Category Distribution */}
      <FadeIn>
        <Card>
          <CardHeader>
            <CardTitle>问题类别分布</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={stats?.categoryDistribution || []} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis type="number" stroke="var(--muted-foreground)" />
                <YAxis dataKey="category" type="category" stroke="var(--muted-foreground)" width={120} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--popover)',
                    border: '1px solid var(--border)',
                    borderRadius: '8px',
                  }}
                />
                <Bar dataKey="count" fill="var(--primary)" name="问题数" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </FadeIn>

      {/* Recent Logs */}
      <FadeIn>
        <Card>
          <CardHeader>
            <CardTitle>最近上传的日志</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 text-sm font-medium" style={{ color: 'var(--muted-foreground)' }}>
                      文件名
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium" style={{ color: 'var(--muted-foreground)' }}>
                      设备型号
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium" style={{ color: 'var(--muted-foreground)' }}>
                      系统版本
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium" style={{ color: 'var(--muted-foreground)' }}>
                      状态
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium" style={{ color: 'var(--muted-foreground)' }}>
                      上传时间
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {stats?.recentLogs.map((log) => (
                    <tr key={log.id} className="border-b border-border hover:bg-[var(--muted)]">
                      <td className="py-3 px-4" style={{ fontFamily: 'Fira Code, monospace', fontSize: 'var(--font-size-small)' }}>
                        {log.fileName}
                      </td>
                      <td className="py-3 px-4" style={{ fontSize: 'var(--font-size-small)' }}>
                        {log.deviceModel || '-'}
                      </td>
                      <td className="py-3 px-4" style={{ fontFamily: 'Fira Code, monospace', fontSize: 'var(--font-size-small)' }}>
                        {log.osVersion || '-'}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className="px-2 py-1 rounded-full text-xs font-medium"
                          style={{
                            backgroundColor: log.status === 'success' ? 'var(--success)' : log.status === 'failed' ? 'var(--destructive)' : 'var(--warning)',
                            color: log.status === 'success' ? 'var(--success-foreground)' : log.status === 'failed' ? 'white' : 'var(--warning-foreground)',
                          }}
                        >
                          {log.status}
                        </span>
                      </td>
                      <td className="py-3 px-4" style={{ fontSize: 'var(--font-size-small)', color: 'var(--muted-foreground)' }}>
                        {new Date(log.createdAt).toLocaleString('zh-CN')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </FadeIn>
    </div>
  )
}
