export function Badge({ text, className = "" }: { text: string; className?: string }) {
  return (
    <span className={`inline-flex items-center justify-center rounded-full px-6 py-2 text-lg font-semibold leading-none shadow-[0_6px_16px_rgba(5,10,40,0.25)] bg-white/90 text-[#050b2e] ${className}`}>
      {text}
    </span>
  )
}
