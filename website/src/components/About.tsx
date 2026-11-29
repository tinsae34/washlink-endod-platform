"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { ArrowRight, Check, ChevronLeft, ChevronRight } from "lucide-react"

export default function AboutUs() {
  const [currentSlide, setCurrentSlide] = useState(0)
  const [isMobile, setIsMobile] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const touchStartX = useRef(0)
  const touchEndX = useRef(0)

  const slides = [
    {
      title: "Executive Summary",
      content:
        'With a motto of "start small, aspire big" Washlink GCS is a startup based in Addis Ababa, Ethiopia. We envision revolutionizing the washing/cleaning industry through automating the laundry services such that customers can easily find the nearest laundry shop for better quality and convenience.',
      image: "/6.png?height=400&width=500&text=Washlink+Vision",
    },
    {
      title: "Our Approach",
      content:
        "To implement this, we have developed an app called Endode and provided a short-call number. Endode is inspired by the traditional cleaning plant pokeweed which is known as Phytolacca dodecandrian by its scientific name. The plant was discovered to be killing Bilharzia by Ethiopian scientist Dr. Aklilu Lemma.",
      image: "/6.png?height=400&width=500&text=Washlink+Vision",
    },
    {
      title: "Our Impact",
      content:
        "Due to socio-economic and infrastructure factors there are almost no laundry centers which are affordable and easy to navigate to the customers. Thus, we have reached the conclusion that customers find it very hard to find locations of the laundry houses and shops.",
      image: "/6.png?height=400&width=500&text=Washlink+Vision",
    },
  ]

  const services = [
    {
      title: "Easy",
      description: "Our app simplifies the booking process, making it accessible to all.",
    },
    {
      title: "Convenient",
      description: "By optimizing operations and providing free pickup and delivery, we make laundry hassle-free.",
    },
    {
      title: "Reliable",
      description: "Our vetted team of cleaners ensures consistent and dependable service quality.",
    },
  ]

  // Check if device is mobile
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768)
    }
    checkMobile()
    window.addEventListener("resize", checkMobile)
    return () => {
      window.removeEventListener("resize", checkMobile)
    }
  }, [])

  // Touch handlers for mobile swipe
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX
  }
  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.touches[0].clientX
  }
  const handleTouchEnd = () => {
    const difference = touchStartX.current - touchEndX.current
    if (Math.abs(difference) > 50) {
      if (difference > 0) {
        nextSlide()
      } else {
        prevSlide()
      }
    }
  }
  const nextSlide = () => {
    setCurrentSlide((prev) => (prev === slides.length - 1 ? 0 : prev + 1))
  }
  const prevSlide = () => {
    setCurrentSlide((prev) => (prev === 0 ? slides.length - 1 : prev - 1))
  }

  return (
    <div
      ref={containerRef}
      className="overflow-hidden bg-white rounded-2xl shadow-2xl border border-gray-100"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Header */}
      <div className="text-center py-6 px-4 sm:px-6">
        <div className="inline-flex items-center gap-2 text-blue-400 font-medium mb-2 text-sm sm:text-base">
          <div className="w-5 h-5 sm:w-6 sm:h-6 bg-blue-400 text-white flex items-center justify-center rounded-md">
            <span className="text-xs font-bold">W</span>
          </div>
          ABOUT WASHLINK CLEANING SERVICE
        </div>
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2 px-2">
          Preparing For Your Cleaning Needs
          <span className="block text-blue-400">Provide Best Laundry Solution</span>
        </h1>
        <div className="max-w-3xl mx-auto text-gray-600 mt-4 text-sm sm:text-base px-2">
          <p>
            Our mission is to empower customers by providing innovative and effective laundry solutions that deliver
            measurable results. We strive to understand your unique needs and tailor our services to ensure your
            satisfaction in a competitive environment.
          </p>
        </div>
      </div>

      {/* Main Content with One Advanced Image */}
      <div className="relative px-4 sm:px-6 py-8 md:py-12 overflow-hidden">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center gap-10">
          {/* Image Section - Only One Image, Advanced UI */}
          <div className="w-full md:w-1/2 flex justify-center items-center mb-8 md:mb-0">
            <div className="relative group rounded-3xl overflow-hidden shadow-xl border border-blue-100 bg-gradient-to-br from-blue-50 to-green-50">
              <img
                src={slides[currentSlide].image}
                alt="Washlink Service"
                className="w-full h-80 md:h-[420px] object-cover transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
              />
              {/* Overlay for advanced effect */}
              <div className="absolute inset-0 bg-gradient-to-t from-blue-900/40 via-transparent to-transparent group-hover:from-blue-700/50 transition-all duration-500" />
              {/* Decorative ring */}
              <div className="absolute -inset-2 rounded-3xl border-4 border-blue-200/30 group-hover:border-blue-400/50 pointer-events-none transition-all duration-500" />
              {/* Floating badge */}
              <div className="absolute top-4 left-4 bg-gradient-to-r from-green-500 to-blue-500 text-white px-4 py-1 rounded-full shadow-lg text-xs font-semibold uppercase tracking-wider">
                Trusted by 10,000+ Users
              </div>
            </div>
          </div>

          {/* Right Side - Content */}
          <div className="w-full md:w-1/2 md:pl-10">
            <div className="mb-8">
              <h2 className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">{slides[currentSlide].title}</h2>
              <p className="text-gray-600 mb-6 text-sm sm:text-base">{slides[currentSlide].content}</p>
            </div>
            {/* Slide Navigation */}
            <div className="flex items-center justify-center sm:justify-start mb-8">
              <button
                onClick={prevSlide}
                className="mr-2 w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 hover:bg-blue-200 transition-colors"
                aria-label="Previous slide"
              >
                <ChevronLeft className="w-5 h-5 text-blue-400" />
              </button>
              {/* Dots */}
              <div className="flex space-x-2">
                {slides.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentSlide(index)}
                    className={`w-3 h-3 rounded-full transition-colors ${
                      index === currentSlide ? "bg-blue-400" : "bg-gray-300"
                    }`}
                    aria-label={`Go to slide ${index + 1}`}
                  />
                ))}
              </div>
              <button
                onClick={nextSlide}
                className="ml-2 w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 hover:bg-blue-200 transition-colors"
                aria-label="Next slide"
              >
                <ChevronRight className="w-5 h-5 text-blue-400" />
              </button>
            </div>
            {/* Services */}
            <div className="space-y-4">
              {services.map((service, index) => (
                <div key={index} className="flex items-start">
                  <div className="flex-shrink-0 mt-1">
                    <div className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center">
                      <Check className="w-3 h-3 text-blue-400" />
                    </div>
                  </div>
                  <div className="ml-3">
                    <h3 className="font-medium text-sm sm:text-base">{service.title}:</h3>
                    <p className="text-gray-600 text-sm sm:text-base">{service.description}</p>
                  </div>
                </div>
              ))}
            </div>
            <button className="mt-8 px-5 py-3 sm:px-6 sm:py-3 bg-blue-400 text-white rounded-md flex items-center font-medium hover:bg-green-700 transition-colors text-sm sm:text-base shadow-lg">
              DISCOVER MORE
              <ArrowRight className="ml-2 w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
      {/* Mobile swipe indicator - only show on mobile */}
      {isMobile && (
        <div className="py-4 text-center text-gray-500 text-sm flex items-center justify-center">
          <ChevronLeft className="w-4 h-4 mr-1" />
          <span>Swipe to navigate</span>
          <ChevronRight className="w-4 h-4 ml-1" />
        </div>
      )}
    </div>
  )
}
