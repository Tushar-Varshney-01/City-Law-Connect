import { HTMLAttributes } from 'react'

interface CardProps extends HTMLAttributes<HTMLDivElement> {}

function classNames(...classes: Array<string | undefined | false>) {
  return classes.filter(Boolean).join(' ')
}

export function Card({ className, ...props }: CardProps) {
  return (
    <div
      className={classNames('rounded-2xl bg-card/95 p-6 shadow-card ring-1 ring-white/60 backdrop-blur-sm', className)}
      {...props}
    />
  )
}

export function CardHeader({ className, ...props }: CardProps) {
  return <div className={classNames('mb-4 space-y-2', className)} {...props} />
}

export function CardTitle({ className, ...props }: CardProps) {
  return <h3 className={classNames('text-lg font-semibold text-foreground', className)} {...props} />
}

export function CardContent({ className, ...props }: CardProps) {
  return <div className={classNames('space-y-3 text-sm text-muted-foreground', className)} {...props} />
}
