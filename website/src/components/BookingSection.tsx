"use client"

import { useState, useMemo } from "react"

const serviceCategories = [
  {
    name: "Home Cleaning",
    icon: "🏠",
    description: "Professional home cleaning services for every need",
    features: ["Eco-friendly products", "Insured & bonded staff", "Flexible scheduling", "100% satisfaction guarantee"],
    services: [
      {
        id: "home_standard_clean",
        name: "Standard Cleaning",
        description: "Perfect for regular upkeep and maintaining a tidy, comfortable home environment.",
        duration: "2-4 hours",
        includes: [
          "Dusting all surfaces",
          "Vacuuming carpets & mopping floors",
          "Kitchen & bathroom cleaning",
          "Trash removal",
        ],
      },
      {
        id: "home_deep_clean",
        name: "Deep Cleaning",
        description: "A comprehensive, top-to-bottom clean that reaches every corner of your home.",
        duration: "4-8 hours",
        includes: [
          "Everything in standard clean",
          "Inside appliances",
          "Baseboards & window sills",
          "Light fixtures & ceiling fans",
        ],
      },
      {
        id: "home_move_out_clean",
        name: "Move-Out Cleaning",
        description: "Thorough cleaning for empty homes, ensuring they're spotless for the next chapter.",
        duration: "3-6 hours",
        includes: ["Complete deep clean", "Inside cabinets & drawers", "Wall spot cleaning", "Final walkthrough"],
      },
    ],
  },
  {
    name: "Car Wash",
    icon: "🚗",
    description: "Premium automotive care and detailing services",
    features: ["Mobile service available", "Premium products", "Paint protection", "Interior sanitization"],
    services: [
      {
        id: "car_exterior_wash",
        name: "Exterior Wash",
        description: "A spotless shine for your vehicle's exterior with premium wash and wax.",
        duration: "45-60 minutes",
        includes: ["Hand wash & dry", "Wheel & tire cleaning", "Window cleaning", "Protective wax application"],
      },
      {
        id: "car_interior_detailing",
        name: "Interior Detailing",
        description: "Meticulous cleaning and conditioning of your vehicle's interior cabin.",
        duration: "60-90 minutes",
        includes: ["Vacuum seats & carpets", "Dashboard & console cleaning", "Leather conditioning", "Air freshening"],
      },
      {
        id: "car_full_service",
        name: "Full Service Wash",
        description: "Complete interior and exterior cleaning for the ultimate vehicle care experience.",
        duration: "2-3 hours",
        includes: ["Complete exterior wash", "Full interior detailing", "Engine bay cleaning", "Paint protection"],
      },
    ],
  },
  {
    name: "Office Services",
    icon: "🏢",
    description: "Professional commercial cleaning for productive workspaces",
    features: [
      "After-hours service",
      "Commercial grade equipment",
      "Customized schedules",
      "Health & safety compliant",
    ],
    services: [
      {
        id: "office_regular_clean",
        name: "Regular Office Cleaning",
        description: "Maintain a professional, clean, and healthy workspace for your team.",
        duration: "1-3 hours",
        includes: ["Desk & surface cleaning", "Restroom sanitization", "Floor care", "Trash & recycling"],
      },
      {
        id: "office_post_event_clean",
        name: "Post-Event Cleanup",
        description: "Comprehensive cleanup after meetings, parties, or special events.",
        duration: "2-4 hours",
        includes: ["Complete venue reset", "Deep sanitization", "Furniture rearrangement", "Waste management"],
      },
    ],
  },

]

const SelectionCard = ({ icon, title, subtitle, onClick, isSelected, features, duration, includes }) => (
  <div
    onClick={onClick}
    className={`p-6 border-2 rounded-2xl cursor-pointer transition-all duration-300 hover:shadow-lg active:scale-95 ${
      isSelected
        ? "bg-white border-blue-500 shadow-xl scale-[1.02] ring-2 ring-blue-200"
        : "bg-white/80 border-gray-200 hover:border-gray-300 hover:shadow-md hover:scale-[1.01]"
    }`}
  >
    {icon && <div className="text-4xl mb-3 text-center">{icon}</div>}
    <h3 className="text-lg font-bold text-gray-800 mb-2 text-center">{title}</h3>
    {subtitle && <p className="text-sm text-gray-600 mb-3 text-center leading-relaxed">{subtitle}</p>}

    {duration && (
      <div className="mb-3 flex justify-center">
        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
          ⏱️ {duration}
        </span>
      </div>
    )}

    {features && (
      <div className="space-y-1 mb-3">
        {features.slice(0, 3).map((feature, idx) => (
          <div key={idx} className="flex items-center text-xs text-gray-600">
            <span className="text-green-500 mr-2 font-bold">✓</span>
            {feature}
          </div>
        ))}
      </div>
    )}

    {includes && (
      <div className="space-y-1">
        <p className="text-xs font-semibold text-gray-700 mb-2">Includes:</p>
        {includes.slice(0, 3).map((item, idx) => (
          <div key={idx} className="flex items-start text-xs text-gray-600">
            <span className="text-blue-500 mr-2 mt-0.5">•</span>
            {item}
          </div>
        ))}
        {includes.length > 3 && <p className="text-xs text-gray-500 italic mt-1">+{includes.length - 3} more...</p>}
      </div>
    )}
  </div>
)

const CategoryCard = ({ category, onClick, isSelected }) => (
  <div
    onClick={onClick}
    className={`p-6 border-2 rounded-2xl cursor-pointer transition-all duration-300 hover:shadow-lg active:scale-95 ${
      isSelected
        ? "bg-white border-blue-500 shadow-xl scale-[1.02] ring-2 ring-blue-200"
        : "bg-white/80 border-gray-200 hover:border-gray-300 hover:shadow-md hover:scale-[1.01]"
    }`}
  >
    <div className="text-center">
      <div className="text-5xl mb-4">{category.icon}</div>
      <h3 className="text-xl font-bold text-gray-800 mb-2">{category.name}</h3>
      <p className="text-sm text-gray-600 mb-4 leading-relaxed">{category.description}</p>

      <div className="space-y-2">
        {category.features.map((feature, idx) => (
          <div key={idx} className="flex items-center justify-center text-xs text-gray-600">
            <span className="text-green-500 mr-2 font-bold">✓</span>
            {feature}
          </div>
        ))}
      </div>

      <div className="mt-4 pt-4 border-t border-gray-200">
        <p className="text-xs text-gray-500 font-medium">{category.services.length} services available</p>
      </div>
    </div>
  </div>
)

export default function AdvancedBooking() {
  const [step, setStep] = useState(1)
  const [selectedCategory, setSelectedCategory] = useState(null)
  const [selectedService, setSelectedService] = useState(null)

  const [formData, setFormData] = useState({
    phone: "",
    email: "",
    full_name: "",
    company_name: "",
    service_id: "",
    service_name: "",
    scheduled_date: "",
    booking_type: "personal",
    location: "",
    notes: "",
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)

  const currentServices = useMemo(() => {
    return serviceCategories.find((cat) => cat.name === selectedCategory)?.services || []
  }, [selectedCategory])

  const currentCategoryData = useMemo(() => {
    return serviceCategories.find((cat) => cat.name === selectedCategory)
  }, [selectedCategory])

  const handleCategorySelect = (category) => {
    setSelectedCategory(category.name)
    setStep(2)
  }

  const handleServiceSelect = (service) => {
    setSelectedService(service)
    setFormData((prev) => ({
      ...prev,
      service_id: service.id,
      service_name: service.name,
    }))
    setStep(3)
  }

  const handleBack = () => {
    setError(null)
    if (step > 1) {
      setStep(step - 1)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const scheduledDateTime = new Date(formData.scheduled_date)
    if (isNaN(scheduledDateTime.getTime())) {
      setError("Please select a valid date.")
      setLoading(false)
      return
    }

    try {
      const response = await fetch("https://api.washlinnk.com/api/v1/washlink-packages/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          booking_type: formData.booking_type,
          company_name: formData.booking_type === "company" ? formData.company_name : undefined,
          scheduled_date: scheduledDateTime.toISOString(),
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.detail || "An error occurred.")
      }
      setSuccess(true)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <section className="min-h-screen py-8 sm:py-16 md:py-20 px-4 text-center bg-gradient-to-br from-blue-50 to-green-50">
        <div className="max-w-2xl mx-auto">
          <div className="w-20 h-20 sm:w-24 sm:h-24 bg-green-100 rounded-full mx-auto flex items-center justify-center text-4xl sm:text-5xl mb-4 sm:mb-6">
            ✅
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-5xl font-bold mb-3 sm:mb-4 text-gray-800 leading-tight px-4">
            Booking Request Sent!
          </h2>
          <p className="text-base sm:text-lg md:text-xl text-gray-600 mb-6 sm:mb-8 max-w-2xl mx-auto leading-relaxed px-4">
            Thank you for choosing WashLink! We've received your request and our team will contact you shortly to
            confirm the details and provide a quote.
          </p>
          <button
            onClick={() => {
              // Reset all state to start over
              setStep(1)
              setSelectedCategory(null)
              setSelectedService(null)
              setSuccess(false)
            }}
            className="bg-gradient-to-r from-blue-600 to-green-600 text-white px-6 sm:px-8 py-3 rounded-full font-semibold text-base sm:text-lg hover:from-blue-700 hover:to-green-700 transition-all duration-300 shadow-lg active:scale-95 touch-manipulation"
          >
            Book Another Service
          </button>
        </div>
      </section>
    )
  }

  return (
    <section className="min-h-screen py-8 px-4 bg-gradient-to-br from-blue-50 to-green-50">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <h2 className="text-2xl md:text-4xl lg:text-5xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent leading-tight">
            Book Your Service in 3 Easy Steps
          </h2>
          <p className="text-base md:text-lg lg:text-xl text-gray-600 leading-relaxed">
            Select a category, choose a service, and tell us when and where.
          </p>

          <div className="flex justify-center items-center mt-6 space-x-2 md:space-x-4">
            {[1, 2, 3].map((stepNum) => (
              <div key={stepNum} className="flex items-center">
                <div
                  className={`w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center font-semibold text-sm transition-all duration-300 ${
                    step >= stepNum ? "bg-blue-600 text-white shadow-lg scale-110" : "bg-gray-200 text-gray-500"
                  }`}
                >
                  {stepNum}
                </div>
                {stepNum < 3 && (
                  <div
                    className={`w-8 md:w-12 h-1 mx-1 md:mx-2 transition-all duration-300 ${
                      step > stepNum ? "bg-blue-600" : "bg-gray-200"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>

          <div className="flex justify-center mt-3 space-x-4 md:space-x-8 text-xs md:text-sm text-gray-600">
            <span className={`transition-all duration-300 ${step >= 1 ? "font-semibold text-blue-600" : ""}`}>
              Category
            </span>
            <span className={`transition-all duration-300 ${step >= 2 ? "font-semibold text-blue-600" : ""}`}>
              Service
            </span>
            <span className={`transition-all duration-300 ${step >= 3 ? "font-semibold text-blue-600" : ""}`}>
              Details
            </span>
          </div>
        </div>

        {/* STEP 1: CATEGORY SELECTION */}
        {step === 1 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            {serviceCategories.map((category) => (
              <CategoryCard key={category.name} category={category} onClick={() => handleCategorySelect(category)} />
            ))}
          </div>
        )}

        {/* STEP 2: SERVICE SELECTION */}
        {step === 2 && currentCategoryData && (
          <div>
            <div className="text-center mb-6 md:mb-8">
              <button
                onClick={handleBack}
                className="inline-flex items-center text-blue-600 font-semibold mb-4 hover:text-blue-700 transition-colors text-sm md:text-base active:scale-95"
              >
                ← Back to Categories
              </button>
              <h3 className="text-xl md:text-2xl lg:text-3xl font-bold text-gray-800 mb-2">
                Choose a {selectedCategory} Service
              </h3>
              <p className="text-gray-600 text-sm md:text-base leading-relaxed">{currentCategoryData.description}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              {currentServices.map((service) => (
                <SelectionCard
                  key={service.id}
                  title={service.name}
                  subtitle={service.description}
                  duration={service.duration}
                  includes={service.includes}
                  onClick={() => handleServiceSelect(service)}
                />
              ))}
            </div>
          </div>
        )}

        {/* STEP 3: DETAILS & BOOKING */}
        {step === 3 && selectedService && (
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-6 md:mb-8">
              <button
                onClick={handleBack}
                className="inline-flex items-center text-blue-600 font-semibold mb-4 hover:text-blue-700 transition-colors text-sm md:text-base active:scale-95"
              >
                ← Change Service
              </button>
              <h3 className="text-xl md:text-2xl lg:text-3xl font-bold text-gray-800">Confirm Your Details</h3>
            </div>

            <div className="grid lg:grid-cols-2 gap-6 md:gap-8">
              {/* Left side: Booking Summary */}
              <div className="bg-white rounded-2xl border-2 border-gray-200 shadow-lg h-fit">
                <div className="p-4 md:p-6">
                  <h4 className="text-lg md:text-xl font-bold text-gray-700 border-b pb-3 mb-4">
                    Your Booking Summary
                  </h4>

                  <div className="space-y-4">
                    <div>
                      <p className="text-gray-500 text-xs md:text-sm">Category</p>
                      <p className="font-semibold text-base md:text-lg">{selectedCategory}</p>
                    </div>

                    <div>
                      <p className="text-gray-500 text-xs md:text-sm">Service</p>
                      <p className="font-semibold text-base md:text-lg">{selectedService.name}</p>
                      <p className="text-gray-600 text-xs md:text-sm mt-1 leading-relaxed">
                        {selectedService.description}
                      </p>
                    </div>

                    {selectedService.duration && (
                      <div>
                        <p className="text-gray-500 text-xs md:text-sm">Estimated Duration</p>
                        <p className="font-semibold text-sm md:text-base">{selectedService.duration}</p>
                      </div>
                    )}

                    {selectedService.includes && (
                      <div>
                        <p className="text-gray-500 text-xs md:text-sm mb-2">What's Included</p>
                        <div className="space-y-1">
                          {selectedService.includes.map((item, idx) => (
                            <div key={idx} className="flex items-start text-xs md:text-sm text-gray-600">
                              <span className="text-green-500 mr-2 mt-0.5 font-bold">✓</span>
                              {item}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="bg-blue-50 border border-blue-200 text-blue-800 p-3 md:p-4 rounded-lg mt-6">
                    <div className="flex items-start">
                      <span className="text-blue-500 mr-2 text-lg">ℹ️</span>
                      <div>
                        <p className="font-semibold text-xs md:text-sm">Next Steps</p>
                        <p className="text-xs md:text-sm leading-relaxed">
                          Our team will contact you to confirm your schedule and provide a final quote based on your
                          specific needs.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right side: Form */}
              <div className="bg-white rounded-2xl border-2 border-gray-200 shadow-lg">
                <div className="p-4 md:p-6">
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-3 md:gap-4">
                      {["personal", "company"].map((type) => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setFormData((p) => ({ ...p, booking_type: type }))}
                          className={`p-3 rounded-lg font-semibold transition-all text-sm capitalize active:scale-95 ${
                            formData.booking_type === type
                              ? "bg-blue-600 text-white shadow-md"
                              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                          }`}
                        >
                          {type} Booking
                        </button>
                      ))}
                    </div>

                    <div className="grid md:grid-cols-2 gap-3 md:gap-4">
                      <input
                        required
                        type="text"
                        name="full_name"
                        placeholder="Full Name"
                        onChange={handleChange}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-base"
                        style={{ fontSize: "16px" }}
                      />
                      <input
                        required
                        type="tel"
                        name="phone"
                        placeholder="Phone Number"
                        onChange={handleChange}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-base"
                        style={{ fontSize: "16px" }}
                      />
                    </div>

                    <input
                      type="email"
                      name="email"
                      placeholder="Email Address (Optional)"
                      onChange={handleChange}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-base"
                      style={{ fontSize: "16px" }}
                    />

                    {formData.booking_type === "company" && (
                      <input
                        required
                        type="text"
                        name="company_name"
                        placeholder="Company Name"
                        onChange={handleChange}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-base"
                        style={{ fontSize: "16px" }}
                      />
                    )}

                    <div className="grid md:grid-cols-2 gap-3 md:gap-4">
                      <input
                        required
                        type="date"
                        name="scheduled_date"
                        onChange={handleChange}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-base"
                        style={{ fontSize: "16px" }}
                      />
                      <input
                        required
                        type="text"
                        name="location"
                        placeholder="Service Address"
                        onChange={handleChange}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-base"
                        style={{ fontSize: "16px" }}
                      />
                    </div>

                    <textarea
                      name="notes"
                      placeholder="Additional notes or special requests (Optional)"
                      onChange={handleChange}
                      rows={3}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-base"
                      style={{ fontSize: "16px" }}
                    />

                    {error && (
                      <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg">
                        <p className="text-sm font-medium">{error}</p>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full bg-gradient-to-r from-blue-600 to-green-600 text-white py-3 md:py-4 rounded-full font-semibold text-base md:text-lg disabled:opacity-50 hover:from-blue-700 hover:to-green-700 transition-all duration-300 shadow-lg active:scale-95"
                    >
                      {loading ? "Submitting..." : "Request Booking"}
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
