import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4">
      <h1 className="text-3xl font-semibold">404 找不到頁面</h1>
      <Button asChild>
        <Link to="/">回首頁</Link>
      </Button>
    </div>
  )
}
