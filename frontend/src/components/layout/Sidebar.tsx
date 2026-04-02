import { Link, useLocation } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { FadeIn } from '@/components/MotionPrimitives'
import {
  LayoutDashboard,
  FileUp,
  FileText,
  Settings2,
  Layers,
  Activity,
  HardDrive,
  Cpu,
} from 'lucide-react'

const navigation = [
  { name: '仪表盘', href: '/', icon: LayoutDashboard },
  { name: '日志上传', href: '/logs/upload', icon: FileUp },
  { name: '日志列表', href: '/logs', icon: FileText },
  { name: '规则配置', href: '/rules', icon: Settings2 },
  { name: '问题聚类', href: '/clusters', icon: Layers },
]

export function Sidebar() {
  const location = useLocation()

  return (
    <FadeIn className="w-64 min-h-screen flex flex-col border-r border-border" style={{ backgroundColor: 'var(--sidebar)' }}>
      {/* Logo */}
      <div className="p-6 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: 'var(--primary)' }}>
            <Cpu className="w-5 h-5" style={{ color: 'var(--primary-foreground)' }} />
          </div>
          <div>
            <h1 className="font-semibold text-sm" style={{ color: 'var(--sidebar-foreground)' }}>
              HarmonyOS Log
            </h1>
            <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
              复位日志分析系统
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        {navigation.map((item) => {
          const isActive = location.pathname === item.href
          return (
            <Link
              key={item.name}
              to={item.href}
              className={cn(
                'flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors',
                isActive
                  ? 'text-[var(--sidebar-primary-foreground)]'
                  : 'text-[var(--sidebar-foreground)] hover:bg-[var(--sidebar-accent)]'
              )}
              style={{
                backgroundColor: isActive ? 'var(--sidebar-primary)' : 'transparent',
              }}
            >
              <item.icon className="w-5 h-5" />
              {item.name}
            </Link>
          )
        })}
      </nav>

      {/* System Status */}
      <div className="p-4 border-t border-border">
        <div className="rounded-lg p-4" style={{ backgroundColor: 'var(--sidebar-accent)' }}>
          <div className="flex items-center gap-2 mb-3">
            <Activity className="w-4 h-4" style={{ color: 'var(--success)' }} />
            <span className="text-xs font-medium" style={{ color: 'var(--sidebar-foreground)' }}>
              系统状态
            </span>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span style={{ color: 'var(--muted-foreground)' }}>数据库</span>
              <span style={{ color: 'var(--success)' }}>在线</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span style={{ color: 'var(--muted-foreground)' }}>存储</span>
              <span style={{ color: 'var(--success)' }}>正常</span>
            </div>
          </div>
        </div>
      </div>
    </FadeIn>
  )
}
