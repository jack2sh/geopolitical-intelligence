import { useState } from 'react'
import { useUploadLog } from '@/hooks/use-logs'
import { FadeIn, Stagger } from '@/components/MotionPrimitives'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Upload, FileText, CheckCircle, AlertCircle } from 'lucide-react'
import { toast } from 'sonner'

export default function LogUpload() {
  const [file, setFile] = useState<File | null>(null)
  const [deviceModel, setDeviceModel] = useState('')
  const [deviceSn, setDeviceSn] = useState('')
  const [osVersion, setOsVersion] = useState('')
  const [resetType, setResetType] = useState('')
  const uploadMutation = useUploadLog()

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      setFile(selectedFile)
    }
  }

  const handleUpload = async () => {
    if (!file) {
      toast.error('请选择要上传的文件')
      return
    }

    const formData = new FormData()
    formData.append('file', file)
    if (deviceModel) formData.append('deviceModel', deviceModel)
    if (deviceSn) formData.append('deviceSn', deviceSn)
    if (osVersion) formData.append('osVersion', osVersion)
    if (resetType) formData.append('resetType', resetType)

    try {
      await uploadMutation.mutateAsync(formData)
      toast.success('文件上传成功！')
      // Reset form
      setFile(null)
      setDeviceModel('')
      setDeviceSn('')
      setOsVersion('')
      setResetType('')
    } catch (error) {
      toast.error('上传失败，请重试')
    }
  }

  const resetTypes = [
    '看门狗复位',
    '数据中止',
    '指令中止',
    '未定义指令',
    '软件复位',
    '硬件复位',
    '电源异常',
    '其他',
  ]

  return (
    <div className="max-w-4xl mx-auto" style={{ padding: 'var(--spacing-xl)' }}>
      <FadeIn>
        <div className="mb-8">
          <h1 className="text-2xl font-bold" style={{ color: 'var(--foreground)' }}>
            日志上传
          </h1>
          <p className="mt-1" style={{ color: 'var(--muted-foreground)', fontSize: 'var(--font-size-body)' }}>
            上传鸿蒙设备复位日志文件进行分析
          </p>
        </div>
      </FadeIn>

      <Stagger className="space-y-6">
        {/* File Upload Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="w-5 h-5" style={{ color: 'var(--primary)' }} />
              选择文件
            </CardTitle>
            <CardDescription>
              支持 .log、.txt、.zip、.tar.gz 格式，最大 500MB
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div
                className="border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors hover:border-[var(--primary)]"
                style={{ borderColor: 'var(--border)' }}
                onClick={() => document.getElementById('file-input')?.click()}
              >
                <input
                  id="file-input"
                  type="file"
                  className="hidden"
                  accept=".log,.txt,.zip,.tar.gz,.gz"
                  onChange={handleFileChange}
                />
                <Upload className="w-12 h-12 mx-auto mb-4" style={{ color: 'var(--muted-foreground)' }} />
                {file ? (
                  <div>
                    <div className="flex items-center justify-center gap-2 mb-2">
                      <FileText className="w-5 h-5" style={{ color: 'var(--primary)' }} />
                      <span className="font-medium" style={{ color: 'var(--foreground)' }}>
                        {file.name}
                      </span>
                    </div>
                    <p style={{ color: 'var(--muted-foreground)', fontSize: 'var(--font-size-small)' }}>
                      文件大小: {(file.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                ) : (
                  <div>
                    <p className="font-medium" style={{ color: 'var(--foreground)' }}>
                      点击或拖拽文件到此处上传
                    </p>
                    <p style={{ color: 'var(--muted-foreground)', fontSize: 'var(--font-size-small)' }}>
                      支持 .log、.txt、.zip、.tar.gz 格式
                    </p>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Device Info Card */}
        <Card>
          <CardHeader>
            <CardTitle>设备信息（可选）</CardTitle>
            <CardDescription>
              填写设备信息可以帮助更好地分类和分析日志
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--foreground)' }}>
                  设备型号
                </label>
                <Input
                  placeholder="例如: Mate 60 Pro"
                  value={deviceModel}
                  onChange={(e) => setDeviceModel(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--foreground)' }}>
                  设备序列号
                </label>
                <Input
                  placeholder="设备SN号"
                  value={deviceSn}
                  onChange={(e) => setDeviceSn(e.target.value)}
                  style={{ fontFamily: 'Fira Code, monospace' }}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--foreground)' }}>
                  系统版本
                </label>
                <Input
                  placeholder="例如: HarmonyOS 4.0.0"
                  value={osVersion}
                  onChange={(e) => setOsVersion(e.target.value)}
                  style={{ fontFamily: 'Fira Code, monospace' }}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--foreground)' }}>
                  复位类型
                </label>
                <select
                  className="w-full px-3 py-2 rounded-md border"
                  style={{
                    backgroundColor: 'var(--input)',
                    borderColor: 'var(--border)',
                    color: 'var(--foreground)',
                  }}
                  value={resetType}
                  onChange={(e) => setResetType(e.target.value)}
                >
                  <option value="">选择复位类型</option>
                  {resetTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Upload Button */}
        <div className="flex justify-end gap-4">
          <Button
            variant="outline"
            onClick={() => {
              setFile(null)
              setDeviceModel('')
              setDeviceSn('')
              setOsVersion('')
              setResetType('')
            }}
          >
            重置
          </Button>
          <Button
            onClick={handleUpload}
            disabled={!file || uploadMutation.isPending}
            style={{ backgroundColor: 'var(--primary)', color: 'var(--primary-foreground)' }}
          >
            {uploadMutation.isPending ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 mr-2" style={{ borderColor: 'var(--primary-foreground)' }}></div>
                上传中...
              </>
            ) : (
              <>
                <Upload className="w-4 h-4 mr-2" />
                开始上传
              </>
            )}
          </Button>
        </div>
      </Stagger>
    </div>
  )
}
