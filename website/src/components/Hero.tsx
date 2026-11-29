"use client"

import { useState, useEffect, useCallback } from "react"
import { Download, ChevronLeft, ChevronRight } from "lucide-react"

const Hero = () => {
  const [currentSlide, setCurrentSlide] = useState(0)
  const [isAnimating, setIsAnimating] = useState(false)

  const heroSlides = [
    {
      title: "Welcome to <span>Washlink</span>",
      description:
        "Delivering innovative solutions for your laundry needs with premium quality and convenience.",
      image: "/hero/Google_AI_Studio_2025-12-22T08_58_38.807Z.png",
      imageAlt: "Laundry service",
      badge: "Professional Service",
    },
    {
      title: "Premium <span>Laundry</span> Services",
      description:
        "Experience the convenience of our premium laundry services with free pickup and delivery. We treat your clothes with care.",
      image: "/hero/Google_AI_Studio_2025-12-22T08_58_42.838Z.png",
      imageAlt: "Laundry delivery",
      badge: "Free Delivery",
    },
    {
      title: "Quality <span>Care</span> for Your Clothes",
      description:
        "Our expert team ensures your garments receive the best treatment with eco-friendly products and professional care.",
      image: "/hero/Google_AI_Studio_2025-12-22T08_58_45.951Z.png",
      imageAlt: "Quality care",
      badge: "Expert Care",
    },
  ]

  const nextSlide = useCallback(() => {
    if (isAnimating) return
    setIsAnimating(true)
    setCurrentSlide((prev) => (prev === heroSlides.length - 1 ? 0 : prev + 1))
    setTimeout(() => setIsAnimating(false), 500)
  }, [isAnimating, heroSlides.length])

  const prevSlide = useCallback(() => {
    if (isAnimating) return
    setIsAnimating(true)
    setCurrentSlide((prev) => (prev === 0 ? heroSlides.length - 1 : prev - 1))
    setTimeout(() => setIsAnimating(false), 500)
  }, [isAnimating, heroSlides.length])

  const goToSlide = (index: number) => {
    if (isAnimating || index === currentSlide) return
    setIsAnimating(true)
    setCurrentSlide(index)
    setTimeout(() => setIsAnimating(false), 500)
  }

  const handleDownloadApp = () => {
    window.open('https://play.google.com/store/apps/details?id=com.kaleb.endodewashlink123newapp', '_blank')
  }

  // Auto-slide effect
  useEffect(() => {
    const interval = setInterval(() => {
      nextSlide()
    }, 5000)
    return () => clearInterval(interval)
  }, [nextSlide])

  return (
    <section id="home" className="relative pt-16 md:pt-20 pb-20 md:pb-28">
      {/* Simplified background */}
      <div className="absolute inset-0 bg-gradient-to-b from-gray-50 to-white"></div>

      {/* Hero slider */}
      <div className="relative w-full mb-20">
        <div className="aspect-video w-full max-w-7xl mx-auto px-4">
          {heroSlides.map((slide, index) => (
            <div
              key={index}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${index === currentSlide ? "opacity-100" : "opacity-0"
                }`}
            >
              {/* Banner image with simple overlay */}
              <div className="relative w-full h-full rounded-xl overflow-hidden shadow-2xl">
                <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent z-10"></div>
                <img
                  src={slide.image || "/placeholder.svg"}
                  alt={slide.imageAlt}
                  className="w-full h-full object-cover"
                />

                {/* Text overlay */}
                <div className="absolute inset-0 z-20 flex items-center">
                  <div className="container mx-auto px-8 md:px-16">
                    <div className="max-w-2xl">
                      <span className="inline-block px-5 py-2 mb-4 bg-[#2BA8D1] text-white text-sm font-medium rounded-full">
                        {slide.badge}
                      </span>
                      <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight mb-5">
                        <span
                          dangerouslySetInnerHTML={{
                            __html: slide.title.replace(
                              /<span>(.*?)<\/span>/g,
                              `<span class="text-[#2BA8D1]">$1</span>`,
                            ),
                          }}
                        />
                      </h1>
                      <p className="text-lg md:text-xl text-white/95 mb-8 leading-relaxed">{slide.description}</p>

                      <div className="flex flex-col sm:flex-row gap-4">
                        <button
                          onClick={handleDownloadApp}
                          className="bg-[#2BA8D1] text-white px-8 py-3.5 rounded-lg font-medium hover:bg-[#2BA8D1]/90 transition-all duration-200 shadow-lg flex items-center justify-center"
                        >
                          <Download size={18} className="mr-2" />
                          Download Endode App
                        </button>
                        <a
                          href="/booking"
                          className="bg-white text-gray-800 px-8 py-3.5 rounded-lg font-medium hover:bg-gray-100 transition-all duration-200 flex items-center justify-center"
                        >
                          Book Your Order
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Slider navigation dots */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2">
          {heroSlides.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`h-2 rounded-full transition-all duration-300 ${index === currentSlide ? "bg-white w-8" : "bg-white/60 w-2 hover:bg-white/80"
                }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>

        {/* Slider arrows */}
        <button
          onClick={prevSlide}
          className="absolute left-8 top-1/2 -translate-y-1/2 z-30 w-10 h-10 bg-white/20 rounded-full flex items-center justify-center text-white hover:bg-white/30 transition-all duration-200"
          aria-label="Previous slide"
        >
          <ChevronLeft size={20} />
        </button>
        <button
          onClick={nextSlide}
          className="absolute right-8 top-1/2 -translate-y-1/2 z-30 w-10 h-10 bg-white/20 rounded-full flex items-center justify-center text-white hover:bg-white/30 transition-all duration-200"
          aria-label="Next slide"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      {/* Feature cards */}

    </section>
  )
}

export default Hero
