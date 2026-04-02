import { useState } from 'react'
import { useRules, useCreateRule, useUpdateRule, useDeleteRule } from '@/hooks/use-rules'
import { FadeIn, Stagger } from '@/components/MotionPrimitives'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Settings2, Plus, Trash2, Edit2, Check, X } from 'lucide-react'
import { toast } from 'sonner'

export default function RulesConfig() {
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    type: 'keyword' as 'keyword' | 'regex' | 'field',
    pattern: '',
    category: '',
    priority: 0,
    enabled: true,
  })

  const { data, isLoading, refetch } = useRules({ limit: 100 })
  const createMutation = useCreateRule()
  const updateMutation = useUpdateRule()
  const deleteMutation = useDeleteRule()

  const rules = data?.data || []

  const handleSubmit = async () => {
    if (!formData.name || !formData.pattern || !formData.category) {
      toast.error('请填写完整信息')
      return
    }

    try {
      if (editingId) {
        await updateMutation.mutateAsync({ id: editingId, input: formData })
        toast.success('规则更新成功')
      } else {
        await createMutation.mutateAsync(formData)
        toast.success('规则创建成功')
      }
      resetForm()
      refetch()
    } catch (error) {
      toast.error('操作失败')
    }
  }

  const handleEdit = (rule: any) => {
    setEditingId(rule.id)
    setFormData({
      name: rule.name,
      type: rule.type,
      pattern: rule.pattern,
      category: rule.category,
      priority: rule.priority,
      enabled: rule.enabled,
    })
    setShowForm(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除这条规则吗？')) return

    try {
      await deleteMutation.mutateAsync(id)
      toast.success('删除成功')
      refetch()
    } catch (error) {
      toast.error('删除失败')
    }
  }

  const resetForm = () => {
    setShowForm(false)
    setEditingId(null)
    setFormData({
      name: '',
      type: 'keyword',
      pattern: '',
      category: '',
      priority: 0,
      enabled: true,
    })
  }

  const categories = [
    '看门狗复位',
    '数据中止',
    '指令中止',
    '内存异常',
    '驱动异常',
    '死锁检测',
    '电源异常',
    '其他',
  ]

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
              规则配置
            </h1>
            <p className="mt-1" style={{ color: 'var(--muted-foreground)', fontSize: 'var(--font-size-body)' }}>
              配置规则引擎的匹配规则
            </p>
          </div>
          <Button
            onClick={() => setShowForm(true)}
            style={{ backgroundColor: 'var(--primary)', color: 'var(--primary-foreground)' }}
          >
            <Plus className="w-4 h-4 mr-2" />
            新增规则
          </Button>
        </div>
      </FadeIn>

      {/* Create/Edit Form */}
      {showForm && (
        <FadeIn>
          <Card>
            <CardHeader>
              <CardTitle>{editingId ? '编辑规则' : '创建规则'}</CardTitle>
              <CardDescription>
                {editingId ? '修改现有规则配置' : '添加新的匹配规则'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'var(--foreground)' }}>
                    规则名称 *
                  </label>
                  <Input
                    placeholder="规则名称"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'var(--foreground)' }}>
                    规则类型 *
                  </label>
                  <select
                    className="w-full px-3 py-2 rounded-md border"
                    style={{
                      backgroundColor: 'var(--input)',
                      borderColor: 'var(--border)',
                      color: 'var(--foreground)',
                    }}
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                  >
                    <option value="keyword">关键词匹配</option>
                    <option value="regex">正则表达式</option>
                    <option value="field">字段匹配</option>
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium mb-2" style={{ color: 'var(--foreground)' }}>
                    匹配模式 *
                  </label>
                  <Input
                    placeholder={formData.type === 'regex' ? '正则表达式' : formData.type === 'keyword' ? '关键词' : '字段名=值'}
                    value={formData.pattern}
                    onChange={(e) => setFormData({ ...formData, pattern: e.target.value })}
                    style={{ fontFamily: 'Fira Code, monospace' }}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'var(--foreground)' }}>
                    分类 *
                  </label>
                  <select
                    className="w-full px-3 py-2 rounded-md border"
                    style={{
                      backgroundColor: 'var(--input)',
                      borderColor: 'var(--border)',
                      color: 'var(--foreground)',
                    }}
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  >
                    <option value="">选择分类</option>
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'var(--foreground)' }}>
                    优先级
                  </label>
                  <Input
                    type="number"
                    min="0"
                    max="100"
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: parseInt(e.target.value) || 0 })}
                  />
                </div>
                <div className="md:col-span-2 flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="enabled"
                    checked={formData.enabled}
                    onChange={(e) => setFormData({ ...formData, enabled: e.target.checked })}
                    className="w-4 h-4"
                  />
                  <label htmlFor="enabled" className="text-sm" style={{ color: 'var(--foreground)' }}>
                    启用规则
                  </label>
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <Button variant="outline" onClick={resetForm}>
                  <X className="w-4 h-4 mr-2" />
                  取消
                </Button>
                <Button
                  onClick={handleSubmit}
                  disabled={createMutation.isPending || updateMutation.isPending}
                  style={{ backgroundColor: 'var(--primary)', color: 'var(--primary-foreground)' }}
                >
                  <Check className="w-4 h-4 mr-2" />
                  {editingId ? '更新' : '创建'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </FadeIn>
      )}

      {/* Rules List */}
      <Stagger className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {rules.map((rule) => (
          <Card key={rule.id}>
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Settings2 className="w-5 h-5" style={{ color: 'var(--primary)' }} />
                  <h3 className="font-semibold" style={{ color: 'var(--foreground)' }}>
                    {rule.name}
                  </h3>
                </div>
                <span
                  className="px-2 py-1 rounded text-xs font-medium"
                  style={{
                    backgroundColor: rule.enabled ? 'var(--success)' : 'var(--muted)',
                    color: rule.enabled ? 'var(--success-foreground)' : 'var(--muted-foreground)',
                  }}
                >
                  {rule.enabled ? '启用' : '禁用'}
                </span>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex items-center justify-between text-sm">
                  <span style={{ color: 'var(--muted-foreground)' }}>类型</span>
                  <span style={{ color: 'var(--foreground)' }}>{rule.type}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span style={{ color: 'var(--muted-foreground)' }}>分类</span>
                  <span style={{ color: 'var(--foreground)' }}>{rule.category}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span style={{ color: 'var(--muted-foreground)' }}>优先级</span>
                  <span style={{ color: 'var(--foreground)' }}>{rule.priority}</span>
                </div>
              </div>

              <div className="rounded p-3 mb-4" style={{ backgroundColor: 'var(--muted)' }}>
                <p style={{ fontFamily: 'Fira Code, monospace', fontSize: 'var(--font-size-small)', color: 'var(--foreground)' }}>
                  {rule.pattern}
                </p>
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="ghost" size="sm" onClick={() => handleEdit(rule)}>
                  <Edit2 className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="sm" onClick={() => handleDelete(rule.id)}>
                  <Trash2 className="w-4 h-4" style={{ color: 'var(--destructive)' }} />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </Stagger>

      {rules.length === 0 && (
        <FadeIn>
          <Card>
            <CardContent className="p-12 text-center">
              <Settings2 className="w-12 h-12 mx-auto mb-4" style={{ color: 'var(--muted-foreground)' }} />
              <p style={{ color: 'var(--muted-foreground)' }}>
                暂无规则，点击上方按钮创建
              </p>
            </CardContent>
          </Card>
        </FadeIn>
      )}
    </div>
  )
}
