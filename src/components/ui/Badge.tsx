import { HTMLAttributes } from 'react'

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: 'primary' | 'secondary' | 'accent'
}

function classNames(...classes: Array<string | undefined | false>) {
  return classes.filter(Boolean).join(' ')
}

const toneStyles: Record<NonNullable<BadgeProps['tone']>, string> = {
  primary: 'bg-primary-soft text-primary',
  secondary: 'bg-secondary-soft text-secondary-foreground',
  accent: 'bg-accent-soft text-accent-strong',
}

export default function Badge({ className, tone = 'primary', ...props }: BadgeProps) {
  return (
    <span
      className={classNames(
        'inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold shadow-sm ring-1 ring-white/70 transition hover:-translate-y-0.5',
        toneStyles[tone],
        className
      )}
      {...props}
    />
  )
}
