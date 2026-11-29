"use client"

import { useState, useEffect } from "react"
import { ChevronLeft, ChevronRight, Linkedin, Twitter, Mail, Github, Instagram } from "lucide-react"

export default function TeamSimple() {
  // Team members data
  const teamMembers = [
    {
      name: "Yonatan Wube",
      position: "CEO & Co-Founder",
      image: "/yo.jpg?height=400&width=300",
      bio: "Visionary leader with extensive experience in business development and strategic planning for laundry services.",
      linkedin: "#",
      twitter: "https://x.com/Endode_",
      email: "mailto:info@washlinnk.com",
      github: "#",
      instagram: "#",
      skills: ["Leadership", "Strategy", "Innovation"],
    },
    {
      name: "Kaleb Eyasu",
      position: "Technology Developer",
      image: "/kaleb.jpeg?height=400&width=300",
      bio: "Technology developer with expertise in creating user-friendly laundry service applications.",
      linkedin: "#",
      twitter: "_",
      email: "mailto:info@washlinnk.com",
      github: "#",
      instagram: "#",
      skills: ["App Development", "User Experience", "Technology"],
    },
   
  ]

  // State for current slide
  const [currentIndex, setCurrentIndex] = useState(0)
  const [visibleCards, setVisibleCards] = useState(4)

  // Autoplay state
  const [autoplay, setAutoplay] = useState(true)
  const autoplayInterval = 5000 // 5 seconds

  // Autoplay effect
  useEffect(() => {
    if (!autoplay) return

    const interval = setInterval(() => {
      nextSlide()
    }, autoplayInterval)

    return () => clearInterval(interval)
  }, [autoplay, currentIndex])

  // Pause autoplay on user interaction
  const pauseAutoplay = () => {
    setAutoplay(false)
    // Resume autoplay after 10 seconds of inactivity
    setTimeout(() => setAutoplay(true), 10000)
  }

  // Navigation functions
  const nextSlide = () => {
    setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1))
  }

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev <= 0 ? maxIndex : prev - 1))
    pauseAutoplay()
  }

  // Go to specific slide
  const goToSlide = (index) => {
    setCurrentIndex(index)
    pauseAutoplay()
  }

  // Update visible cards based on screen size
  useEffect(() => {
    function updateVisibleCards() {
      if (window.innerWidth < 640) {
        setVisibleCards(1)
      } else if (window.innerWidth < 1024) {
        setVisibleCards(2)
      } else if (window.innerWidth < 1280) {
        setVisibleCards(3)
      } else {
        setVisibleCards(4)
      }
    }

    // Set initial value
    updateVisibleCards()

    // Add event listener
    window.addEventListener("resize", updateVisibleCards)

    // Cleanup
    return () => window.removeEventListener("resize", updateVisibleCards)
  }, [])

  // Calculate max index
  const maxIndex = Math.max(0, teamMembers.length - visibleCards)

  // Get visible team members
  const visibleTeamMembers = teamMembers.slice(currentIndex, currentIndex + visibleCards)

  return (
    <section id="team" className="py-20 md:py-28 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#3B82F6]/5 to-transparent pointer-events-none" />

      <div className="container mx-auto px-4 relative z-10">
        {/* Header */}
        <div className="text-center mb-16">
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-[#3B82F6]/20 to-[#8B5CF6]/20 text-[#3B82F6] font-bold text-sm mb-6 border border-[#3B82F6]/30">
            👥 MEET THE TEAM
          </span>
          <h2 className="text-4xl md:text-6xl font-bold text-white mb-5 leading-tight">
            The People Behind{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#10B981] to-[#3B82F6]">Washlink</span>
          </h2>
          <p className="text-lg text-white/60 max-w-2xl mx-auto">
            Talented professionals working tirelessly to build the future of service booking in Ethiopia.
          </p>
        </div>

        {/* Carousel container */}
        <div className="relative px-10 md:px-14">
          {/* Prev arrow */}
          <button onClick={() => { prevSlide(); pauseAutoplay(); }}
            className="absolute left-0 top-1/2 -translate-y-1/2 z-10 w-12 h-12 bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl flex items-center justify-center text-white/70 hover:text-white hover:bg-white/20 transition-all shadow-lg"
            aria-label="Previous">
            <ChevronLeft className="h-5 w-5" />
          </button>

          {/* Next arrow */}
          <button onClick={() => { nextSlide(); pauseAutoplay(); }}
            className="absolute right-0 top-1/2 -translate-y-1/2 z-10 w-12 h-12 bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl flex items-center justify-center text-white/70 hover:text-white hover:bg-white/20 transition-all shadow-lg"
            aria-label="Next">
            <ChevronRight className="h-5 w-5" />
          </button>

          {/* Cards grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {visibleTeamMembers.map((member, index) => (
              <div key={index}
                className="group relative bg-white/5 backdrop-blur-sm border border-white/10 rounded-3xl overflow-hidden hover:border-white/25 hover:bg-white/8 transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl">
                {/* Gradient top border */}
                <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#10B981] via-[#3B82F6] to-[#8B5CF6] opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                {/* Photo */}
                <div className="h-56 md:h-64 overflow-hidden relative">
                  <img src={member.image || "/placeholder.svg"} alt={member.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  <div className="absolute inset-0 bg-gradient-to-t from-gray-900/80 via-gray-900/20 to-transparent" />
                  {/* Role badge on image */}
                  <div className="absolute bottom-3 left-3 right-3">
                    <span className="inline-block px-3 py-1 bg-gradient-to-r from-[#10B981]/80 to-[#3B82F6]/80 backdrop-blur-sm text-white text-xs font-bold rounded-xl border border-white/20">
                      {member.position}
                    </span>
                  </div>
                </div>

                {/* Info */}
                <div className="p-5">
                  <h3 className="text-white font-bold text-lg mb-1">{member.name}</h3>
                  <p className="text-white/60 text-sm mb-4 leading-relaxed line-clamp-2">{member.bio}</p>

                  {/* Skills */}
                  <div className="flex flex-wrap gap-1.5 mb-5">
                    {member.skills.map((skill, idx) => (
                      <span key={idx} className="bg-white/5 border border-white/10 text-white/70 text-xs px-2.5 py-1 rounded-lg">
                        {skill}
                      </span>
                    ))}
                  </div>

                  {/* Social links */}
                  <div className="flex gap-2 pt-4 border-t border-white/10">
                    {[
                      { href: member.linkedin, Icon: Linkedin, color: 'hover:text-blue-400 hover:bg-blue-500/10' },
                      { href: member.twitter, Icon: Twitter, color: 'hover:text-sky-400 hover:bg-sky-500/10' },
                      { href: member.github, Icon: Github, color: 'hover:text-white hover:bg-white/10' },
                      { href: member.email, Icon: Mail, color: 'hover:text-[#10B981] hover:bg-[#10B981]/10' },
                      { href: member.instagram, Icon: Instagram, color: 'hover:text-pink-400 hover:bg-pink-500/10' },
                    ].map(({ href, Icon, color }, i) => (
                      <a key={i} href={href}
                        className={`w-8 h-8 flex items-center justify-center rounded-lg text-white/40 ${color} transition-all duration-300`}>
                        <Icon className="h-4 w-4" />
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Pagination dots */}
        <div className="flex justify-center mt-10 gap-2">
          {Array.from({ length: maxIndex + 1 }).map((_, idx) => (
            <button key={idx} onClick={() => goToSlide(idx)}
              className={`rounded-full transition-all duration-500 ${
                currentIndex === idx
                  ? "w-8 h-2.5 bg-gradient-to-r from-[#10B981] to-[#3B82F6]"
                  : "w-2.5 h-2.5 bg-white/20 hover:bg-white/40"
              }`}
              aria-label={`Go to slide ${idx + 1}`} />
          ))}
        </div>

        {/* Autoplay toggle */}
        <div className="flex justify-center mt-5">
          <button onClick={() => setAutoplay(!autoplay)}
            className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-medium transition-all border ${
              autoplay
                ? "bg-[#10B981]/10 text-[#10B981] border-[#10B981]/30"
                : "bg-white/5 text-white/50 border-white/10"
            }`}>
            <span className={`w-1.5 h-1.5 rounded-full ${autoplay ? "bg-[#10B981] animate-pulse" : "bg-white/30"}`} />
            {autoplay ? "Autoplay On" : "Autoplay Off"}
          </button>
        </div>
      </div>
    </section>
  )
}
