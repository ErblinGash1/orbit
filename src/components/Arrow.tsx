export default function Arrow({ down = false }: { down?: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d={down ? 'M8 2v11m-4-4 4 4 4-4' : 'M4 12 12 4M4 4h8v8'} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
