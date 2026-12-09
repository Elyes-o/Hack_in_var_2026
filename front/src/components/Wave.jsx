// La vague blanche en bas des visuels, comme sur var.fr.
export default function Wave({ className = '', fill = '#ffffff' }) {
  return (
    <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className={className} aria-hidden="true">
      <path d="M0 64 C240 120 480 120 720 80 C960 40 1200 8 1440 48 L1440 120 L0 120Z" fill={fill} />
    </svg>
  )
}
