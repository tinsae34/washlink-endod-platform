"use client"
import { motion } from "framer-motion"
import { Sparkles, Droplets, Zap, Star } from "lucide-react"
import { useEffect, useState } from "react"

// Animation variants for Framer Motion
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2,
      delayChildren: 0.3,
    },
  },
}

const titleVariants = {
  hidden: {
    y: 50,
    opacity: 0,
    scale: 0.8,
  },
  visible: {
    y: 0,
    opacity: 1,
    scale: 1,
    transition: {
      duration: 1.2,
      ease: [0.6, 0.01, -0.05, 0.95],
    },
  },
}

const subtitleVariants = {
  hidden: {
    y: 30,
    opacity: 0,
    x: -20,
  },
  visible: {
    y: 0,
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.8,
      ease: "easeOut",
      delay: 0.5,
    },
  },
}

const floatingVariants = {
  animate: {
    y: [-10, 10, -10],
    rotate: [0, 5, -5, 0],
    transition: {
      duration: 4,
      repeat: Number.POSITIVE_INFINITY,
      ease: "easeInOut",
    },
  },
}

const sparkleVariants = {
  animate: {
    scale: [1, 1.5, 1],
    opacity: [0.5, 1, 0.5],
    rotate: [0, 180, 360],
    transition: {
      duration: 3,
      repeat: Number.POSITIVE_INFINITY,
      ease: "easeInOut",
    },
  },
}

const pulseVariants = {
  animate: {
    scale: [1, 1.1, 1],
    opacity: [0.3, 0.6, 0.3],
    transition: {
      duration: 2,
      repeat: Number.POSITIVE_INFINITY,
      ease: "easeInOut",
    },
  },
}

export default function BrandBanner() {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({
        x: (e.clientX / window.innerWidth) * 100,
        y: (e.clientY / window.innerHeight) * 100,
      })
    }

    window.addEventListener("mousemove", handleMouseMove)
    return () => window.removeEventListener("mousemove", handleMouseMove)
  }, [])

  return (
    <div className="relative w-full h-80 md:h-96 lg:h-[500px] rounded-3xl overflow-hidden shadow-2xl mb-6 lg:mb-8 group">
      {/* Animated Background Gradient */}
      <div
        className="absolute inset-0 bg-gradient-to-br from-blue-600 via-blue-500 to-green-500 animate-gradient-xy"
        style={{
          background: `radial-gradient(circle at ${mousePosition.x}% ${mousePosition.y}%, 
            rgba(59, 130, 246, 0.8) 0%, 
            rgba(16, 185, 129, 0.8) 50%, 
            rgba(6, 182, 212, 0.8) 100%)`,
        }}
      />

      {/* Animated Mesh Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-blue-400/30 via-green-400/30 to-blue-600/30 animate-pulse" />

      {/* Moving Gradient Orbs */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          className="absolute -top-20 -left-20 w-40 h-40 md:w-60 md:h-60 bg-gradient-to-r from-blue-300 to-green-300 rounded-full blur-3xl opacity-30"
          animate={{
            x: [0, 100, 0],
            y: [0, 50, 0],
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: 8,
            repeat: Number.POSITIVE_INFINITY,
            ease: "easeInOut",
          }}
        />
        <motion.div
          className="absolute -bottom-20 -right-20 w-60 h-60 md:w-80 md:h-80 bg-gradient-to-r from-green-300 to-blue-300 rounded-full blur-3xl opacity-20"
          animate={{
            x: [0, -80, 0],
            y: [0, -60, 0],
            scale: [1, 1.3, 1],
          }}
          transition={{
            duration: 10,
            repeat: Number.POSITIVE_INFINITY,
            ease: "easeInOut",
            delay: 2,
          }}
        />
        <motion.div
          className="absolute top-1/2 left-1/2 w-32 h-32 md:w-48 md:h-48 bg-gradient-to-r from-cyan-300 to-blue-400 rounded-full blur-2xl opacity-25"
          animate={{
            x: [-50, 50, -50],
            y: [-30, 30, -30],
            scale: [1, 1.4, 1],
          }}
          transition={{
            duration: 6,
            repeat: Number.POSITIVE_INFINITY,
            ease: "easeInOut",
            delay: 1,
          }}
        />
      </div>

      {/* Floating Particles */}
      <div className="absolute inset-0">
        {[...Array(12)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 bg-white/40 rounded-full"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [-20, -40, -20],
              opacity: [0.2, 0.8, 0.2],
              scale: [1, 1.5, 1],
            }}
            transition={{
              duration: 3 + Math.random() * 2,
              repeat: Number.POSITIVE_INFINITY,
              ease: "easeInOut",
              delay: Math.random() * 2,
            }}
          />
        ))}
      </div>

      {/* Geometric Shapes */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          className="absolute top-10 right-10 md:top-16 md:right-16"
          variants={floatingVariants}
          animate="animate"
        >
          <div className="w-16 h-16 md:w-24 md:h-24 border-2 border-white/30 rounded-full backdrop-blur-sm" />
        </motion.div>

        <motion.div
          className="absolute bottom-16 left-8 md:bottom-20 md:left-12"
          variants={sparkleVariants}
          animate="animate"
        >
          <Sparkles className="w-8 h-8 md:w-12 md:h-12 text-white/60" />
        </motion.div>

        <motion.div className="absolute top-1/3 right-1/4" variants={pulseVariants} animate="animate">
          <Droplets className="w-6 h-6 md:w-10 md:h-10 text-white/50" />
        </motion.div>

        <motion.div
          className="absolute bottom-1/3 left-1/4"
          animate={{
            rotate: [0, 360],
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: 8,
            repeat: Number.POSITIVE_INFINITY,
            ease: "linear",
          }}
        >
          <Star className="w-5 h-5 md:w-8 md:h-8 text-white/40" />
        </motion.div>
      </div>

      {/* Main Content */}
      <motion.div
        className="relative z-20 flex flex-col items-center justify-center h-full text-center text-white p-4 md:p-8"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Main Title */}
        <motion.div className="relative" variants={titleVariants}>
          <h1 className="text-3xl sm:text-4xl md:text-6xl lg:text-7xl font-black tracking-tight leading-tight">
            <span className="block bg-gradient-to-r from-white via-blue-100 to-green-100 bg-clip-text text-transparent animate-gradient-x">
              Simply Fresh,
            </span>
            <span className="block bg-gradient-to-r from-green-100 via-white to-blue-100 bg-clip-text text-transparent animate-gradient-x-reverse mt-2">
              Simply Clean.
            </span>
          </h1>

          {/* Glowing Effect */}
          <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-green-400 blur-3xl opacity-20 animate-pulse" />
        </motion.div>

        {/* Subtitle */}
        <motion.div variants={subtitleVariants} className="relative mt-6 md:mt-8">
          <p className="text-lg sm:text-xl md:text-2xl lg:text-3xl max-w-4xl text-white/90 font-medium leading-relaxed">
            Premium laundry and dry cleaning services,{" "}
            <span className="bg-gradient-to-r from-blue-200 to-green-200 bg-clip-text text-transparent font-bold">
              delivered to your fingertips.
            </span>
          </p>
        </motion.div>

        {/* Action Button */}
        <motion.div
          className="mt-8 md:mt-12"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2, duration: 0.8 }}
        >
          <motion.button
            className="group relative px-8 py-4 md:px-12 md:py-6 bg-gradient-to-r from-white/20 to-white/10 backdrop-blur-md border border-white/30 rounded-2xl font-bold text-lg md:text-xl text-white shadow-2xl overflow-hidden"
            whileHover={{
              scale: 1.05,
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5)",
            }}
            whileTap={{ scale: 0.95 }}
          >
            <span className="relative z-10 flex items-center gap-3">
              <Zap className="w-5 h-5 md:w-6 md:h-6" />
              Get Started Now
            </span>

            {/* Button Background Animation */}
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-blue-500 to-green-500 opacity-0 group-hover:opacity-100"
              transition={{ duration: 0.3 }}
            />

            {/* Shimmer Effect */}
            <div className="absolute inset-0 -skew-x-12 bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 group-hover:opacity-100 group-hover:animate-shimmer" />
          </motion.button>
        </motion.div>

        {/* Stats or Features */}
        <motion.div
          className="mt-8 md:mt-12 flex flex-wrap justify-center gap-6 md:gap-12"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5, duration: 0.8 }}
        >
          {[
            { number: "24/7", label: "Service" },
            { number: "99%", label: "Satisfaction" },
            { number: "1000+", label: "Happy Customers" },
          ].map((stat, index) => (
            <motion.div
              key={index}
              className="text-center"
              whileHover={{ scale: 1.1 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <div className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-white to-blue-100 bg-clip-text text-transparent">
                {stat.number}
              </div>
              <div className="text-sm md:text-base text-white/70 font-medium">{stat.label}</div>
            </motion.div>
          ))}
        </motion.div>
      </motion.div>

      {/* Bottom Glow Effect */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-blue-600/20 to-transparent" />
    </div>
  )
}
