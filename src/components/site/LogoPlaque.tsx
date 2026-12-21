import { cn } from '@/lib/utils'

export function LogoPlaque({
  className,
  alt = 'AHOTON SERVICES',
}: {
  className?: string
  alt?: string
}) {
  return (
    <span className={cn('logo-plaque shrink-0', className)}>
      <img src="/ahoton-logo.webp" alt={alt} />
    </span>
  )
}
