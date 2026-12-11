import { useState } from 'react'
import { MoonStar } from 'lucide-react'

interface LoadingImageProps {
  src: string
  alt: string
  className: string
  placeholderClassName: string
}

export function LoadingImage({ src, alt, className, placeholderClassName }: LoadingImageProps) {
  const [loaded, setLoaded] = useState(false)

  return (
    <div className="relative">
      {!loaded && (
        <div
          className={`flex animate-pulse items-center justify-center rounded-[2px] bg-parchment ${placeholderClassName}`}
        >
          <MoonStar className="animate-flicker h-8 w-8 text-honey" aria-hidden="true" />
        </div>
      )}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
        className={`${className} transition-opacity duration-500 ${loaded ? 'opacity-100' : 'absolute inset-0 opacity-0'}`}
      />
    </div>
  )
}
