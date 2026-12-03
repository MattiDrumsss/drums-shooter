/** Logo ufficiale (public/logo.png, con sfondo trasparente). */
export default function Logo({ className = '' }: { className?: string }) {
  return (
    <img
      className={`logo ${className}`}
      src="/logo.png"
      alt="DRUMS SHOOTER"
      width={463}
      height={373}
      draggable={false}
    />
  )
}
