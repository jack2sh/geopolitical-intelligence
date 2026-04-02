import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useLogs, useDeleteLog } from '@/hooks/use-logs'
import { FadeIn, Stagger } from '@/components/MotionPrimitives'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { FileText, Trash2, Eye, RefreshCw, Filter } from 'lucide-react'
import { toast } from 'sonner'

export default function LogsList() {
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState<string>('')
  const { data, isLoading, refetch } = useLogs({ page, limit: 20, status: statusFilter || undefined })
  const deleteMutation = useDeleteLog()

  const logs = data?.data || []
  const pagination = data?.pagination

  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除这个日志吗？')) return

    try {
      await deleteMutation.mutateAsync(id)
      toast.success('删除成功')
    } catch (error) {
      toast.error('删除失败')
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success':
        return { bg: 'var(--success)', color: 'var(--success-foreground)' }
      case 'failed':
        return { bg: 'var(--destructive)', color: 'white' }
      case 'processing':
        return { bg: 'var(--warning)', color: 'var(--warning-foreground)' }
      default:
        return { bg: 'var(--muted)', color: 'var(--muted-foreground)' }
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`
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
              日志列表
            </h1>
            <p className="mt-1" style={{ color: 'var(--muted-foreground)', fontSize: 'var(--font-size-body)' }}>
              共 {pagination?.total || 0} 份日志文件
            </p>
          </div>
          <div className="flex items-center gap-3">
            <select
              className="px-4 py-2 rounded-md border"
              style={{
                backgroundColor: 'var(--input)',
                borderColor: 'var(--border)',
                color: 'var(--foreground)',
              }}
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value)
                setPage(1)
              }}
            >
              <option value="">全部状态</option>
              <option value="pending">待处理</option>
              <option value="processing">处理中</option>
              <option value="success">成功</option>
              <option value="failed">失败</option>
            </select>
            <Button variant="outline" onClick={() => refetch()}>
              <RefreshCw className="w-4 h-4 mr-2" />
              刷新
            </Button>
          </div>
        </div>
      </FadeIn>

      {/* Logs Table */}
      <FadeIn>
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-4 px-6 text-sm font-medium" style={{ color: 'var(--muted-foreground)' }}>
                      文件名
                    </th>
                    <th className="text-left py-4 px-6 text-sm font-medium" style={{ color: 'var(--muted-foreground)' }}>
                      设备型号
                    </th>
                    <th className="text-left py-4 px-6 text-sm font-medium" style={{ color: 'var(--muted-foreground)' }}>
                      系统版本
                    </th>
                    <th className="text-left py-4 px-6 text-sm font-medium" style={{ color: 'var(--muted-foreground)' }}>
                      文件大小
                    </th>
                    <th className="text-left py-4 px-6 text-sm font-medium" style={{ color: 'var(--muted-foreground)' }}>
                      状态
                    </th>
                    <th className="text-left py-4 px-6 text-sm font-medium" style={{ color: 'var(--muted-foreground)' }}>
                      上传时间
                    </th>
                    <th className="text-left py-4 px-6 text-sm font-medium" style={{ color: 'var(--muted-foreground)' }}>
                      操作
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log) => {
                    const statusColor = getStatusColor(log.status)
                    return (
                      <tr key={log.id} className="border-b border-border hover:bg-[var(--muted)] transition-colors">
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-2">
                            <FileText className="w-4 h-4" style={{ color: 'var(--muted-foreground)' }} />
                            <span style={{ fontFamily: 'Fira Code, monospace', fontSize: 'var(--font-size-small)' }}>
                              {log.fileName}
                            </span>
                          </div>
                        </td>
                        <td className="py-4 px-6" style={{ fontSize: 'var(--font-size-small)' }}>
                          {log.deviceModel || '-'}
                        </td>
                        <td className="py-4 px-6" style={{ fontFamily: 'Fira Code, monospace', fontSize: 'var(--font-size-small)' }}>
                          {log.osVersion || '-'}
                        </td>
                        <td className="py-4 px-6" style={{ fontSize: 'var(--font-size-small)' }}>
                          {formatFileSize(log.fileSize)}
                        </td>
                        <td className="py-4 px-6">
                          <span
                            className="px-3 py-1 rounded-full text-xs font-medium"
                            style={{
                              backgroundColor: statusColor.bg,
                              color: statusColor.color,
                            }}
                          >
                            {log.status}
                          </span>
                        </td>
                        <td className="py-4 px-6" style={{ fontSize: 'var(--font-size-small)', color: 'var(--muted-foreground)' }}>
                          {new Date(log.createdAt).toLocaleString('zh-CN')}
                        </td>
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-2">
                            <Link to={`/logs/${log.id}`}>
                              <Button variant="ghost" size="sm">
                                <Eye className="w-4 h-4" />
                              </Button>
                            </Link>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDelete(log.id)}
                            >
                              <Trash2 className="w-4 h-4" style={{ color: 'var(--destructive)' }} />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {pagination && pagination.totalPages > 1 && (
              <div className="flex items-center justify-between py-4 px-6 border-t border-border">
                <div style={{ fontSize: 'var(--font-size-small)', color: 'var(--muted-foreground)' }}>
                  第 {pagination.page} 页，共 {pagination.totalPages} 页
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page === 1}
                    onClick={() => setPage(page - 1)}
                  >
                    上一页
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page === pagination.totalPages}
                    onClick={() => setPage(page + 1)}
                  >
                    下一页
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </FadeIn>
    </div>
  )
}
