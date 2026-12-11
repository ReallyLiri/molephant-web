const stars = Array.from({ length: 90 }, () => ({
  left: Math.random() * 100,
  top: Math.random() * 55,
  size: Math.random() < 0.85 ? 2 : 3,
  delay: Math.random() * 4,
  duration: 2 + Math.random() * 3,
}))

const leafColors = ['#e2743b', '#f2b45a', '#a8322d', '#c9572f', '#d89a3c']

const leaves = Array.from({ length: 12 }, (_, index) => ({
  left: Math.random() * 100,
  size: 14 + Math.random() * 14,
  delay: -Math.random() * 20,
  duration: 14 + Math.random() * 12,
  color: leafColors[index % leafColors.length],
}))

function Leaf({ color, size }: { color: string; size: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
      <path
        fill={color}
        d="M12 2l1.6 3.6 3-1.4-.6 3.4 3.6-.4-1.8 3 3.2 1.6-3.4 1.4 1 3.2-3.4-.8-.6 3.4-2.6-2.4V22h-1v-4.4l-2.6 2.4-.6-3.4-3.4.8 1-3.2L2 12.8l3.2-1.6-1.8-3 3.6.4L6.4 5.2l3 1.4z"
      />
    </svg>
  )
}

export function Sky() {
  return (
    <div className="sky pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      {stars.map((star, index) => (
        <span
          key={index}
          className="animate-twinkle absolute rounded-full bg-cream"
          style={{
            left: `${star.left}%`,
            top: `${star.top}%`,
            width: star.size,
            height: star.size,
            animationDelay: `${star.delay}s`,
            animationDuration: `${star.duration}s`,
            boxShadow: '0 0 6px rgba(251,241,223,0.8)',
          }}
        />
      ))}
      <span
        className="animate-shoot absolute right-[8%] top-[10%] h-px w-40 origin-right bg-linear-to-l from-cream via-honey/70 to-transparent"
        style={{ animationDelay: '3s' }}
      />
      <span
        className="animate-shoot absolute right-[30%] top-[4%] h-px w-28 origin-right bg-linear-to-l from-cream via-honey/70 to-transparent"
        style={{ animationDelay: '8.5s' }}
      />
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-honey/30 to-transparent" />
      {leaves.map((leaf, index) => (
        <span
          key={index}
          className="animate-fall absolute top-0 opacity-80"
          style={{ left: `${leaf.left}%`, animationDelay: `${leaf.delay}s`, animationDuration: `${leaf.duration}s` }}
        >
          <Leaf color={leaf.color} size={leaf.size} />
        </span>
      ))}
    </div>
  )
}
