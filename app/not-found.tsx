import { Empty } from '@/components/ui'

export const metadata = { title: 'Page not found' }

export default function NotFound() {
  return <Empty page title="Page not found" body="There is nothing at this address." href="/" cta="Go home" />
}
