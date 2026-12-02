export default function BrandLogo({ light = false, size = 'md' }) {
  const heightClass = size === 'sm' ? 'h-8' : 'h-9'

  return (
    <div className="inline-flex items-center gap-1 select-none">
      <svg viewBox="0 0 210 48" fill="none" className={`${heightClass} w-auto`}>
        {/* Gold left bar behind D */}
        <rect x="4" y="6" width="12" height="36" rx="2" fill={light ? '#D4AF37' : '#B4975A'} />
        {/* Deep purple D shape */}
        <path
          d="M8 6h14c12.5 0 21 7.8 21 18s-8.5 18-21 18H8V6Z"
          fill={light ? '#FFFFFF' : '#260E69'}
        />
        {/* White leaping dolphin cutout inside the D */}
        <path
          d="M9 11c5-2 13-1 18 4 5 5 6 12 2 18-2 3-5 5-7 7 1-3 2-6 0-9-2-3-5-2-7-1 2-3 2-7-1-10-2-2-4-2-5-2v-7Z"
          fill={light ? '#260E69' : '#FFFFFF'}
        />
        <path
          d="M27 25c3 1 5 3 6 6-3-1-5-2-7-4l1-2Z"
          fill={light ? '#260E69' : '#FFFFFF'}
        />
        {/* Wordmark "ealsapply" */}
        <text
          x="45"
          y="35"
          fontFamily="Poppins, Inter, sans-serif"
          fontWeight="800"
          fontSize="27"
          letterSpacing="-0.8"
          fill={light ? '#FFFFFF' : '#260E69'}
        >
          ealsapply
        </text>
        {/* Gold accent dot inside the 'a' */}
        <circle cx="132" cy="26.5" r="3" fill={light ? '#FBBF24' : '#B4975A'} />
      </svg>
    </div>
  )
}
