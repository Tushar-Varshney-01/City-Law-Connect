import { HTMLAttributes } from 'react'

interface SectionProps extends HTMLAttributes<HTMLDivElement> {}

function classNames(...classes: Array<string | undefined | false>) {
  return classes.filter(Boolean).join(' ')
}

export default function Section({ className, ...props }: SectionProps) {
  return (
    <section
      className={classNames('mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8', className)}
      {...props}
    />
  )
}
