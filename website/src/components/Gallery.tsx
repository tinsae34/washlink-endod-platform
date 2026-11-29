"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { ChevronLeft, ChevronRight, X, Play, Pause, Download, Share2 } from "lucide-react"

interface GalleryImage {
  id: number
  src: string
  alt: string
  title: string
  category: string
}

const Gallery = () => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [isLightboxOpen, setIsLightboxOpen] = useState(false)
  const [isAutoPlaying, setIsAutoPlaying] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const autoPlayRef = useRef<number | null>(null)
  const touchStartRef = useRef<number>(0)
  const touchEndRef = useRef<number>(0)

  // Gallery images from the public/gallery folder
  const galleryImages: GalleryImage[] = [
    {
      id: 1,
      src: "/gallery/photo_2025-06-28_20-10-09.jpg",
      alt: "Photo 2025-06-28 20:10:09",
      title: "",
      category: ""
    },

    {
      id: 7,
      src: "/gallery/photo_2025-06-28_20-19-49.jpg",
      alt: "Photo 2025-06-28 20:19:49",
      title: "",
      category: ""
    },
    {
      id: 8,
      src: "/gallery/photo_2025-06-28_20-19-58.jpg",
      alt: "Photo 2025-06-28 20:19:58",
      title: "",
      category: ""
    },
    {
      id: 9,
      src: "/gallery/photo_2025-06-28_20-19-58 (2).jpg",
      alt: "Photo 2025-06-28 20:19:58 (2)",
      title: "",
      category: ""
    },
    {
      id: 10,
      src: "/gallery/photo_2025-06-28_20-20-04.jpg",
      alt: "Photo 2025-06-28 20:20:04",
      title: "",
      category: ""
    },
    {
      id: 11,
      src: "/gallery/photo_2025-06-28_20-20-05.jpg",
      alt: "Photo 2025-06-28 20:20:05",
      title: "",
      category: ""
    },
    {
      id: 12,
      src: "/gallery/photo_2025-06-28_20-20-06.jpg",
      alt: "Photo 2025-06-28 20:20:06",
      title: "",
      category: ""
    },
    {
      id: 13,
      src: "/gallery/photo_2025-06-28_20-45-37.jpg",
      alt: "Photo 2025-06-28 20:45:37",
      title: "",
      category: ""
    },
    {
      id: 14,
      src: "/gallery/photo_2025-06-28_20-45-43.jpg",
      alt: "Photo 2025-06-28 20:45:43",
      title: "",
      category: ""
    },
    {
      id: 15,
      src: "/gallery/photo_2025-06-28_20-45-44.jpg",
      alt: "Photo 2025-06-28 20:45:44",
      title: "",
      category: ""
    }
  ]

  const filteredImages = galleryImages

  // For mobile: improved auto-slide (reset timer on interaction)
  useEffect(() => {
    if (isAutoPlaying && !isLightboxOpen) {
      autoPlayRef.current = window.setInterval(() => {
        setCurrentImageIndex(prev => (prev + 1) % filteredImages.length)
      }, 3000)
    } else {
      if (autoPlayRef.current) {
        window.clearInterval(autoPlayRef.current)
        autoPlayRef.current = null
      }
    }
    return () => {
      if (autoPlayRef.current) {
        window.clearInterval(autoPlayRef.current)
      }
    }
  }, [isAutoPlaying, isLightboxOpen, filteredImages.length])

  // Reset auto-play timer on manual navigation (mobile)
  const handleMobileNav = (navFn: () => void) => {
    if (isAutoPlaying && autoPlayRef.current) {
      window.clearInterval(autoPlayRef.current)
      autoPlayRef.current = null
    }
    navFn();
    if (isAutoPlaying && !isLightboxOpen) {
      autoPlayRef.current = window.setInterval(() => {
        setCurrentImageIndex(prev => (prev + 1) % filteredImages.length)
      }, 3000)
    }
  }

  // Touch handlers for mobile swipe
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartRef.current = e.targetTouches[0].clientX
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndRef.current = e.targetTouches[0].clientX
  }

  const handleTouchEnd = () => {
    if (!touchStartRef.current || !touchEndRef.current) return

    const distance = touchStartRef.current - touchEndRef.current
    const isLeftSwipe = distance > 50
    const isRightSwipe = distance < -50

    if (isLeftSwipe) {
      nextImage()
    } else if (isRightSwipe) {
      previousImage()
    }
  }

  // Navigation functions
  const nextImage = useCallback(() => {
    setCurrentImageIndex(prev => (prev + 1) % filteredImages.length)
  }, [filteredImages.length])

  const previousImage = useCallback(() => {
    setCurrentImageIndex(prev => (prev - 1 + filteredImages.length) % filteredImages.length)
  }, [filteredImages.length])

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isLightboxOpen) return

      switch (e.key) {
        case "ArrowLeft":
          previousImage()
          break
        case "ArrowRight":
          nextImage()
          break
        case "Escape":
          setIsLightboxOpen(false)
          break
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [isLightboxOpen, nextImage, previousImage])

  // Image loading handler
  const handleImageLoad = () => {
    setIsLoading(false)
  }

  // Share functionality
  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: filteredImages[currentImageIndex].title,
          text: `Check out this amazing service from Endode!`,
          url: window.location.href
        })
      } catch (error) {
        console.log("Error sharing:", error)
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href)
      alert("Link copied to clipboard!")
    }
  }

  // Download functionality
  const handleDownload = () => {
    const link = document.createElement("a")
    link.href = filteredImages[currentImageIndex].src
    link.download = filteredImages[currentImageIndex].title
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <section id="gallery" className="py-20 bg-white">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
            Our Gallery
          </h2>
          <p className="text-base text-gray-600 max-w-xl mx-auto">
            Explore our professional services and quality results
          </p>
        </div>



        {/* Mobile Carousel */}
        <div className="md:hidden mb-8">
          <div className="relative">
            <div
              className="relative h-96 rounded-xl overflow-hidden shadow-lg"
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
            >
              {filteredImages.map((image, index) => (
                <div
                  key={image.id}
                  className={`absolute inset-0 transition-all duration-500 ease-in-out ${index === currentImageIndex ? "opacity-100 scale-100 z-10" : "opacity-0 scale-95 z-0"
                    }`}
                >
                  <img
                    src={image.src}
                    alt={image.alt}
                    className="w-full h-full object-cover"
                    onLoad={handleImageLoad}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                </div>
              ))}
              {/* Loading indicator */}
              {isLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-gray-200">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#2BA8D1]"></div>
                </div>
              )}
              {/* Navigation arrows */}
              <button
                onClick={() => handleMobileNav(previousImage)}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/25 rounded-full flex items-center justify-center text-white hover:bg-white/40 transition-all duration-200"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                onClick={() => handleMobileNav(nextImage)}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/25 rounded-full flex items-center justify-center text-white hover:bg-white/40 transition-all duration-200"
              >
                <ChevronRight size={18} />
              </button>
              {/* Auto-play controls */}
              <div className="absolute top-3 right-3">
                <button
                  onClick={() => setIsAutoPlaying(!isAutoPlaying)}
                  className="w-8 h-8 bg-white/25 rounded-full flex items-center justify-center text-white hover:bg-white/40 transition-all duration-200"
                >
                  {isAutoPlaying ? <Pause size={14} /> : <Play size={14} />}
                </button>
              </div>
            </div>
            {/* Dots indicator */}
            <div className="flex justify-center mt-5 gap-2">
              {filteredImages.map((_, index) => (
                <button
                  key={index}
                  onClick={() => handleMobileNav(() => setCurrentImageIndex(index))}
                  className={`h-1.5 rounded-full transition-all duration-300 ${index === currentImageIndex ? "bg-[#2BA8D1] w-8" : "bg-gray-300 w-1.5"
                    }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Desktop Grid */}
        <div className="hidden md:block">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 max-w-6xl mx-auto">
            {filteredImages.map((image, idx) => (
              <div
                key={image.id}
                className="aspect-[3/4] bg-white rounded-lg overflow-hidden cursor-pointer group shadow-sm hover:shadow-md transition-all duration-300"
                onClick={() => {
                  setCurrentImageIndex(idx)
                  setIsLightboxOpen(true)
                }}
              >
                <img
                  src={image.src}
                  alt={image.alt}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Lightbox */}
        {isLightboxOpen && (
          <div className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4">
            <div className="relative max-w-6xl max-h-full">
              {/* Close button */}
              <button
                onClick={() => setIsLightboxOpen(false)}
                className="absolute -top-14 right-0 w-10 h-10 bg-white/20 rounded-full flex items-center justify-center text-white hover:bg-white/30 transition-all duration-200"
              >
                <X size={20} />
              </button>

              {/* Image */}
              <div className="relative">
                <img
                  src={filteredImages[currentImageIndex].src}
                  alt={filteredImages[currentImageIndex].alt}
                  className="max-w-full max-h-[80vh] object-contain rounded-lg"
                />

                {/* Image actions */}
                <div className="absolute bottom-4 right-4 flex gap-2">
                  <button
                    onClick={handleDownload}
                    className="flex items-center gap-2 px-4 py-2 bg-white/20 rounded-lg text-white text-sm hover:bg-white/30 transition-all duration-200"
                  >
                    <Download size={16} />
                    Download
                  </button>
                  <button
                    onClick={handleShare}
                    className="flex items-center gap-2 px-4 py-2 bg-white/20 rounded-lg text-white text-sm hover:bg-white/30 transition-all duration-200"
                  >
                    <Share2 size={16} />
                    Share
                  </button>
                </div>
              </div>

              {/* Navigation arrows */}
              <button
                onClick={previousImage}
                className="absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 bg-white/20 rounded-full flex items-center justify-center text-white hover:bg-white/30 transition-all duration-200"
              >
                <ChevronLeft size={22} />
              </button>
              <button
                onClick={nextImage}
                className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 bg-white/20 rounded-full flex items-center justify-center text-white hover:bg-white/30 transition-all duration-200"
              >
                <ChevronRight size={22} />
              </button>

              {/* Image counter */}
              <div className="absolute top-4 left-4 bg-white/20 rounded-lg px-4 py-2 text-white text-sm font-medium">
                {currentImageIndex + 1} / {filteredImages.length}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

export default Gallery 