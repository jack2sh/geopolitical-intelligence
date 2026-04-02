import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useClusters } from '@/hooks/use-stats'
import { FadeIn, Stagger } from '@/components/MotionPrimitives'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Layers, ChevronRight, TrendingUp, Calendar, Monitor, Package } from 'lucide-react'

export default function ClustersPage() {
  const [page, setPage] = useState(1)
  const [categoryFilter, setCategoryFilter] = useState<string>('')
  const { data, isLoading } = useClusters({ page, limit: 20, category: categoryFilter || undefined })

  const clusters = data?.data || []
  const pagination = data?.pagination

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      '看门狗复位': 'var(--destructive)',
      '数据中止': 'var(--warning)',
      '指令中止': 'var(--info)',
      '内存异常': 'var(--theme-blue)',
      '驱动异常': 'var(--theme-gold)',
      '死锁检测': 'var(--theme-red)',
      '电源异常': 'var(--warning)',
    }
    return colors[category] || 'var(--primary)'
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[600px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2" style={{ borderColor: 'var(--primary)' }}></div>
      </div>
    )
  }

  return (
    <div className="space-y-6" style={{ padding: 'var(--spacing-xl)' }}>
      {/* Header */}
      <FadeIn>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold" style={{ color: 'var(--foreground)' }}>
              问题聚类
            </h1>
            <p className="mt-1" style={{ color: 'var(--muted-foreground)', fontSize: 'var(--font-size-body)' }}>
              相似问题自动聚类，帮助识别高频问题
            </p>
          </div>
          <select
            className="px-4 py-2 rounded-md border"
            style={{
              backgroundColor: 'var(--input)',
              borderColor: 'var(--border)',
              color: 'var(--foreground)',
            }}
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value)
              setPage(1)
            }}
          >
            <option value="">全部类别</option>
            <option value="看门狗复位">看门狗复位</option>
            <option value="数据中止">数据中止</option>
            <option value="指令中止">指令中止</option>
            <option value="内存异常">内存异常</option>
            <option value="驱动异常">驱动异常</option>
            <option value="死锁检测">死锁检测</option>
          </select>
        </div>
      </FadeIn>

      {/* Clusters Grid */}
      <Stagger className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {clusters.map((cluster) => (
          <Card key={cluster.id} className="hover:border-[var(--primary)] transition-colors cursor-pointer">
            <CardContent className="p-6">
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: `${getCategoryColor(cluster.category)}20` }}
                  >
                    <Layers className="w-5 h-5" style={{ color: getCategoryColor(cluster.category) }} />
                  </div>
                  <div>
                    <h3 className="font-semibold" style={{ color: 'var(--foreground)' }}>
                      {cluster.category}
                    </h3>
                    <span
                      className="px-2 py-0.5 rounded text-xs"
                      style={{
                        backgroundColor: getCategoryColor(cluster.category),
                        color: 'white',
                      }}
                    >
                      {cluster.count} 次出现
                    </span>
                  </div>
                </div>
              </div>

              {/* Description */}
              <p className="mb-4 line-clamp-2" style={{ fontSize: 'var(--font-size-small)', color: 'var(--muted-foreground)' }}>
                {cluster.description}
              </p>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" style={{ color: 'var(--muted-foreground)' }} />
                  <span style={{ fontSize: 'var(--font-size-small)', color: 'var(--muted-foreground)' }}>
                    首次: {new Date(cluster.firstSeen).toLocaleDateString('zh-CN')}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4" style={{ color: 'var(--muted-foreground)' }} />
                  <span style={{ fontSize: 'var(--font-size-small)', color: 'var(--muted-foreground)' }}>
                    最近: {new Date(cluster.lastSeen).toLocaleDateString('zh-CN')}
                  </span>
                </div>
              </div>

              {/* Affected */}
              <div className="flex flex-wrap gap-2 mb-4">
                {cluster.affectedVersions.slice(0, 3).map((version) => (
                  <span
                    key={version}
                    className="px-2 py-1 rounded text-xs"
                    style={{ backgroundColor: 'var(--muted)', color: 'var(--foreground)', fontFamily: 'Fira Code, monospace' }}
                  >
                    <Package className="w-3 h-3 inline mr-1" />
                    {version}
                  </span>
                ))}
                {cluster.affectedVersions.length > 3 && (
                  <span className="px-2 py-1 rounded text-xs" style={{ color: 'var(--muted-foreground)' }}>
                    +{cluster.affectedVersions.length - 3} 更多
                  </span>
                )}
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between pt-4 border-t border-border">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1">
                    <Monitor className="w-4 h-4" style={{ color: 'var(--muted-foreground)' }} />
                    <span style={{ fontSize: 'var(--font-size-small)', color: 'var(--muted-foreground)' }}>
                      {cluster.affectedDevices.length} 设备
                    </span>
                  </div>
                </div>
                <Button variant="ghost" size="sm">
                  查看详情
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </Stagger>

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <FadeIn>
          <div className="flex items-center justify-center gap-4 mt-8">
            <Button
              variant="outline"
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
            >
              上一页
            </Button>
            <span style={{ color: 'var(--muted-foreground)' }}>
              第 {pagination.page} 页，共 {pagination.totalPages} 页
            </span>
            <Button
              variant="outline"
              disabled={page === pagination.totalPages}
              onClick={() => setPage(page + 1)}
            >
              下一页
            </Button>
          </div>
        </FadeIn>
      )}

      {clusters.length === 0 && (
        <FadeIn>
          <Card>
            <CardContent className="p-12 text-center">
              <Layers className="w-12 h-12 mx-auto mb-4" style={{ color: 'var(--muted-foreground)' }} />
              <p style={{ color: 'var(--muted-foreground)' }}>
                暂无问题聚类数据，上传日志后系统将自动分析
              </p>
            </CardContent>
          </Card>
        </FadeIn>
      )}
    </div>
  )
}
