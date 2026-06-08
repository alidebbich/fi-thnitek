"use client"
import { useEffect, useRef, useState } from 'react'

export default function SplashAnimation() {
  const videoRef  = useRef<HTMLVideoElement>(null)
  const [visible, setVisible] = useState(true)
  const [fading,  setFading]  = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (sessionStorage.getItem('hasSeenSplash')) {
      setVisible(false)
      return
    }

    const video = videoRef.current
    if (!video) return

    const dismiss = () => {
      setFading(true)
      setTimeout(() => {
        sessionStorage.setItem('hasSeenSplash', 'true')
        setVisible(false)
      }, 900)
    }

    video.addEventListener('ended', dismiss)
    const fallback = setTimeout(dismiss, 20000)

    return () => {
      video.removeEventListener('ended', dismiss)
      clearTimeout(fallback)
    }
  }, [])

  if (!visible) return null

  return (
    <div
      style={{
        position:   'fixed',
        inset:       0,
        zIndex:      9999,
        background: '#000',
        opacity:     fading ? 0 : 1,
        transition: 'opacity 900ms ease',
        overflow:   'hidden',
      }}
    >
      <video
        ref={videoRef}
        src="/splash_ultra.mp4"
        autoPlay
        muted
        playsInline
        style={{
          position:  'absolute',
          inset:      0,
          width:     '100%',
          height:    '100%',
          objectFit: 'cover',
        }}
      />
    </div>
  )
}
