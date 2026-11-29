"use client"

import { useState, useEffect, useRef } from "react"
import { Star, Quote, Users, Award, TrendingUp, MapPin, Clock, CheckCircle, ArrowLeft, ArrowRight, Play, Pause } from "lucide-react"

interface Testimonial {
  id: number
  name: string
  role: string
  location: string
  rating: number
  content: string
  image: string
  service: string
  date: string
  verified: boolean
}

interface SuccessMetric {
  icon: React.ReactNode
  value: string
  label: string
  description: string
  color: string
}

const SuccessStories = () => {
  const [activeTestimonial, setActiveTestimonial] = useState(0)
  const [isAutoPlaying, setIsAutoPlaying] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState("all")
  const autoPlayRef = useRef<number | null>(null)

  // Testimonials using gallery images
  const testimonials: Testimonial[] = [
    {
      id: 1,
      name: "Abebe Kebede",
      role: "Service Provider",
      location: "Bole, Addis Ababa",
      rating: 5,
      content: "Washlink has transformed my laundry business. I've increased my income by 40% and now serve customers from all over the city. The app makes everything so easy!",
      image: "/gallery/endode.jpg",
      service: "Laundry Service Provider",
      date: "2 months ago",
      verified: true
    },
    {
      id: 2,
      name: "Hirut Tesfaye",
      role: "Customer",
      location: "Kazanchis, Addis Ababa",
      rating: 5,
      content: "As a busy professional, I was struggling to find reliable laundry services. Washlink solved this completely. The quality is excellent and delivery is always on time.",
      image: "/gallery/endod  26.jpg",
      service: "Regular Customer",
      date: "1 month ago",
      verified: true
    },
    {
      id: 3,
      name: "Yohannes Alemu",
      role: "Service Provider",
      location: "Piazza, Addis Ababa",
      rating: 5,
      content: "I started with just one washing machine. Now I have three machines and employ two people. Washlink helped me scale my business beyond my expectations.",
      image: "/gallery/endod  Dec 5.jpg",
      service: "Laundry Business Owner",
      date: "3 months ago",
      verified: true
    },
    {
      id: 4,
      name: "Martha Haile",
      role: "Customer",
      location: "Saris, Addis Ababa",
      rating: 5,
      content: "The convenience is amazing! I can schedule pickups around my work schedule, and the app keeps me updated on the progress. Highly recommended!",
      image: "/gallery/endod sep 23 file 2.jpg",
      service: "Premium Customer",
      date: "2 weeks ago",
      verified: true
    },
    {
      id: 5,
      name: "Dawit Mengistu",
      role: "Service Provider",
      location: "Meskel Square, Addis Ababa",
      rating: 5,
      content: "Washlink's platform is incredibly user-friendly. I've been able to reach customers I never would have found otherwise. My business has grown 60% since joining.",
      image: "/gallery/endod oct file.jpg",
      service: "Laundry Service Provider",
      date: "1 month ago",
      verified: true
    },
    {
      id: 6,
      name: "Sara Ahmed",
      role: "Customer",
      location: "Kebena, Addis Ababa",
      rating: 5,
      content: "The quality of service is outstanding. My clothes come back looking better than ever, and the prices are very reasonable. I'm a loyal customer now!",
      image: "/gallery/endod  oct 11 file 2.jpg",
      service: "Regular Customer",
      date: "3 weeks ago",
      verified: true
    }
  ]

  const successMetrics: SuccessMetric[] = [
    {
      icon: <Users size={32} className="text-white" />,
      value: "1000+",
      label: "Service Providers",
      description: "Trusted laundry professionals across Addis Ababa",
      color: "from-green-500 to-blue-500"
    },
    {
      icon: <Award size={32} className="text-white" />,
      value: "3000+",
      label: "Happy Customers",
      description: "Satisfied customers using our platform",
      color: "from-blue-500 to-green-500"
    },
    {
      icon: <TrendingUp size={32} className="text-white" />,
      value: "95%",
      label: "Satisfaction Rate",
      description: "Customer satisfaction and retention rate",
      color: "from-green-500 to-blue-600"
    },
    {
      icon: <MapPin size={32} className="text-white" />,
      value: "10+",
      label: "Service Areas",
      description: "Neighborhoods covered in Addis Ababa",
      color: "from-blue-500 to-green-600"
    }
  ]

  const categories = [
    { id: "all", name: "All Stories", count: testimonials.length },
    { id: "providers", name: "Service Providers", count: testimonials.filter(t => t.role.includes("Provider")).length },
    { id: "customers", name: "Customers", count: testimonials.filter(t => t.role === "Customer").length }
  ]

  const filteredTestimonials = selectedCategory === "all" 
    ? testimonials 
    : selectedCategory === "providers" 
    ? testimonials.filter(t => t.role.includes("Provider"))
    : testimonials.filter(t => t.role === "Customer")

  // Auto-play functionality
  useEffect(() => {
    if (isAutoPlaying) {
      autoPlayRef.current = window.setInterval(() => {
        setActiveTestimonial(prev => (prev + 1) % filteredTestimonials.length)
      }, 4000)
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
  }, [isAutoPlaying, filteredTestimonials.length])

  const nextTestimonial = () => {
    setActiveTestimonial(prev => (prev + 1) % filteredTestimonials.length)
  }

  const prevTestimonial = () => {
    setActiveTestimonial(prev => (prev - 1 + filteredTestimonials.length) % filteredTestimonials.length)
  }

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        size={16}
        className={`${i < rating ? "text-yellow-400 fill-current" : "text-gray-300"}`}
      />
    ))
  }

  return (
    <section id="success-stories" className="py-20 md:py-28 relative overflow-hidden">
      {/* Section background tint */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#10B981]/5 to-transparent pointer-events-none" />

      <div className="container mx-auto px-4 relative z-10">
        {/* Header */}
        <div className="text-center mb-16">
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-[#10B981]/20 to-[#3B82F6]/20 text-[#10B981] font-bold text-sm mb-6 border border-[#10B981]/30">
            <Star size={14} className="fill-current" />
            SUCCESS STORIES
          </span>
          <h2 className="text-4xl md:text-6xl font-bold text-white mb-5 leading-tight">
            Real Stories from Our{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#10B981] to-[#3B82F6]">Community</span>
          </h2>
          <p className="text-lg md:text-xl text-white/60 max-w-3xl mx-auto leading-relaxed">
            Discover how Washlink is transforming lives and businesses across Addis Ababa.
          </p>
        </div>

        {/* Metrics — glassmorphism cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mb-16">
          {successMetrics.map((metric, index) => (
            <div key={index}
              className="group relative bg-white/5 backdrop-blur-sm border border-white/10 rounded-3xl p-6 text-center hover:bg-white/10 hover:border-white/20 transition-all duration-500 hover:scale-105 overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-[#10B981]/5 to-[#3B82F6]/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className={`w-14 h-14 md:w-16 md:h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-r ${metric.color} flex items-center justify-center shadow-lg group-hover:shadow-2xl group-hover:scale-110 transition-all duration-500 relative z-10`}>
                {metric.icon}
              </div>
              <h3 className="text-2xl md:text-4xl font-bold text-white mb-1 relative z-10">{metric.value}</h3>
              <p className="text-sm font-bold text-white/80 mb-1 relative z-10">{metric.label}</p>
              <p className="text-xs text-white/50 relative z-10 hidden md:block">{metric.description}</p>
            </div>
          ))}
        </div>

        {/* Filter tabs */}
        <div className="flex flex-wrap justify-center gap-3 mb-10">
          {categories.map((category) => (
            <button key={category.id}
              onClick={() => { setSelectedCategory(category.id); setActiveTestimonial(0); }}
              className={`px-5 py-2.5 rounded-2xl text-sm font-semibold transition-all duration-300 ${
                selectedCategory === category.id
                  ? "bg-gradient-to-r from-[#10B981] to-[#3B82F6] text-white shadow-lg shadow-[#10B981]/20 scale-105"
                  : "bg-white/5 text-white/60 hover:text-white hover:bg-white/10 border border-white/10"
              }`}>
              {category.name}
              <span className="ml-2 opacity-60">({category.count})</span>
            </button>
          ))}
        </div>

        {/* Testimonials Carousel */}
        <div className="relative max-w-5xl mx-auto">
          {/* Main card */}
          <div className="relative bg-white/5 backdrop-blur-xl border border-white/10 rounded-[2rem] p-8 md:p-12 shadow-2xl overflow-hidden">
            {/* Glow accent */}
            <div className="absolute top-0 left-0 w-64 h-64 bg-[#10B981]/10 rounded-full filter blur-3xl" />
            <div className="absolute bottom-0 right-0 w-64 h-64 bg-[#3B82F6]/10 rounded-full filter blur-3xl" />

            {/* Autoplay toggle */}
            <button onClick={() => setIsAutoPlaying(!isAutoPlaying)}
              className="absolute top-5 right-5 w-9 h-9 bg-white/10 backdrop-blur-sm rounded-xl flex items-center justify-center text-white/60 hover:text-white hover:bg-white/20 transition-all border border-white/10 z-20">
              {isAutoPlaying ? <Pause size={14} /> : <Play size={14} />}
            </button>

            <div className="relative z-10">
              {/* Quote */}
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#10B981] to-[#3B82F6] flex items-center justify-center mb-6 shadow-lg">
                <Quote size={22} className="text-white" />
              </div>

              {/* Content */}
              <p className="text-lg md:text-2xl text-white/90 leading-relaxed mb-8 font-light italic">
                "{filteredTestimonials[activeTestimonial].content}"
              </p>

              {/* Author row */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  {/* Avatar */}
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#10B981]/30 to-[#3B82F6]/30 border border-white/20 flex items-center justify-center flex-shrink-0">
                    <span className="text-white font-bold text-xl">
                      {filteredTestimonials[activeTestimonial].name[0]}
                    </span>
                  </div>
                  <div>
                    <h4 className="text-white font-bold text-lg">{filteredTestimonials[activeTestimonial].name}</h4>
                    <p className="text-[#10B981] text-sm font-medium">{filteredTestimonials[activeTestimonial].role}</p>
                    <div className="flex items-center gap-2 text-white/50 text-xs mt-1">
                      <MapPin size={11} />
                      <span>{filteredTestimonials[activeTestimonial].location}</span>
                      <span>·</span>
                      <Clock size={11} />
                      <span>{filteredTestimonials[activeTestimonial].date}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex gap-1">{renderStars(filteredTestimonials[activeTestimonial].rating)}</div>
                  {filteredTestimonials[activeTestimonial].verified && (
                    <span className="flex items-center gap-1 px-2 py-1 bg-[#10B981]/20 text-[#10B981] text-xs rounded-lg border border-[#10B981]/30">
                      <CheckCircle size={11} /> Verified
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Nav arrows */}
          <button onClick={prevTestimonial}
            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-5 md:-translate-x-7 w-12 h-12 bg-white/10 backdrop-blur-sm rounded-2xl flex items-center justify-center text-white/70 hover:text-white hover:bg-white/20 transition-all border border-white/10 shadow-lg">
            <ArrowLeft size={18} />
          </button>
          <button onClick={nextTestimonial}
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-5 md:translate-x-7 w-12 h-12 bg-white/10 backdrop-blur-sm rounded-2xl flex items-center justify-center text-white/70 hover:text-white hover:bg-white/20 transition-all border border-white/10 shadow-lg">
            <ArrowRight size={18} />
          </button>

          {/* Dots */}
          <div className="flex justify-center mt-8 gap-2">
            {filteredTestimonials.map((_, index) => (
              <button key={index} onClick={() => setActiveTestimonial(index)}
                className={`rounded-full transition-all duration-500 ${
                  index === activeTestimonial
                    ? "w-8 h-2.5 bg-gradient-to-r from-[#10B981] to-[#3B82F6]"
                    : "w-2.5 h-2.5 bg-white/20 hover:bg-white/40"
                }`} />
            ))}
          </div>
        </div>

        {/* CTA Banner */}
        <div className="mt-20 relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#10B981] via-[#3B82F6] to-[#8B5CF6] p-[1px] shadow-2xl">
          <div className="bg-gray-900/80 backdrop-blur-xl rounded-[2rem] p-8 md:p-14 text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-[#10B981]/10 via-transparent to-[#3B82F6]/10" />
            <h3 className="text-2xl md:text-4xl font-bold text-white mb-4 relative z-10">
              Join Our Success Story
            </h3>
            <p className="text-white/60 mb-8 max-w-2xl mx-auto relative z-10 md:text-lg">
              Whether you're a service provider looking to grow your business or a customer seeking quality services,
              Washlink is here to help you succeed.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center relative z-10">
              <button className="group px-8 py-4 bg-gradient-to-r from-[#10B981] to-[#3B82F6] text-white font-bold rounded-2xl hover:scale-105 hover:shadow-2xl transition-all duration-300 shadow-lg">
                Become a Provider
              </button>
              <button className="px-8 py-4 bg-white/10 backdrop-blur-sm border border-white/20 text-white font-bold rounded-2xl hover:bg-white/20 hover:scale-105 transition-all duration-300">
                Download Endode App
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default SuccessStories