import { useState } from "react"
import { Shirt, Check, ChevronRight, ChevronLeft, ArrowRight } from "lucide-react"

const Services = () => {
  const [activeService, setActiveService] = useState(0)
  const [activeTab, setActiveTab] = useState(0)

  const services = [
    {
      icon: <Shirt size={60} className="text-white" />,
      title: "Laundry Services",
      shortDescription: "Premium laundry services with convenient pick-up and delivery options.",
      description:
        "At Washlink, we strive to provide the best laundry services with convenient delivery. Our professional service ensures your clothes are treated with care and returned in pristine condition.",
      features: [
        "By Hand Washing",
        "Machine Washing",
        "Premium Service",
        "Delivery Options",
        "Express Service",
        "Eco-friendly Products",
      ],
      color: "from-[#2BA8D1] to-[#2BA8D1]/80",
      buttonText: "Book Now",
      image: "https://images.unsplash.com/photo-1610557892470-55d9e80c0bce?q=80&w=1139&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D?auto=format&fit=crop&w=600&q=80", // Laundry Services
      tabs: [
        {
          title: "Regular Laundry",
          content:
            "Our regular laundry service includes washing, drying, and folding of your everyday clothes. We use high-quality detergents and fabric softeners to ensure your clothes are clean and fresh.",
          turnaround: "48 hours",
        },
        {
          title: "Premium Laundry",
          content:
            "Our premium service includes special treatment for delicate fabrics, stain removal, and premium packaging. Perfect for your special garments that require extra care.",
          turnaround: "72 hours",
        },
        {
          title: "Express Service",
          content:
            "Need your clothes in a hurry? Our express service ensures your laundry is processed and delivered within 24 hours. Available for both regular and premium services.",
          turnaround: "24 hours",
        },
        {
          title: "Subscription Plans",
          content:
            "Save with our weekly or monthly subscription plans. We'll pick up and deliver your laundry on a regular schedule, so you never have to worry about it again.",
          turnaround: "As per schedule",
        },
      ],
    },
  ]

  const nextService = () => {
    setActiveService((prev) => (prev === services.length - 1 ? 0 : prev + 1))
    setActiveTab(0)
  }

  const prevService = () => {
    setActiveService((prev) => (prev === 0 ? services.length - 1 : prev - 1))
    setActiveTab(0)
  }

  return (
    <section id="services" className="py-16 md:py-24 relative overflow-hidden">
      {/* Background elements */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-[#2BA8D1]/5 rounded-full filter blur-3xl"></div>
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-[#1A9379]/5 rounded-full filter blur-3xl"></div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center mb-16">
          <span className="inline-block px-4 py-1 rounded-full bg-[#2BA8D1]/10 text-[#2BA8D1] font-medium text-sm mb-4">
            OUR SERVICES
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">What We Offer</h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            We provide comprehensive laundry solutions to meet your needs with excellence and
            innovation.
          </p>
        </div>

        {/* Service Navigation */}
        <div className="flex justify-center mb-12">
          <div className="inline-flex bg-gray-100 rounded-full p-1">
            {services.map((service, index) => (
              <button
                key={index}
                onClick={() => {
                  setActiveService(index)
                  setActiveTab(0)
                }}
                className={`px-6 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                  activeService === index
                    ? `bg-gradient-to-r ${service.color} text-white shadow-md`
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                {service.title}
              </button>
            ))}
          </div>
        </div>

        {/* Active Service Display */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100 transition-all duration-500">
          <div className="grid grid-cols-1 lg:grid-cols-2">
            {/* Service Image */}
            <div className="relative h-64 lg:h-auto overflow-hidden">
              <img
                src={services[activeService].image || "/placeholder.svg"}
                alt={services[activeService].title}
                className="absolute inset-0 w-full h-full object-cover"
              />
            </div>

            {/* Service Details */}
            <div className="p-8">
              <div className="mb-6">
                <h3 className="text-2xl font-semibold text-gray-900 mb-3">{services[activeService].title}</h3>
                <p className="text-gray-600 mb-6">{services[activeService].description}</p>

                <div className="grid grid-cols-2 gap-3 mb-6">
                  {services[activeService].features.map((feature, idx) => (
                    <div key={idx} className="flex items-center">
                      <div
                        className={`w-5 h-5 rounded-full bg-gradient-to-r ${services[activeService].color} flex items-center justify-center mr-3 flex-shrink-0`}
                      >
                        <Check size={12} className="text-white" />
                      </div>
                      <span className="text-gray-700">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tabs Navigation */}
              <div className="border-b border-gray-200 mb-6">
                <div className="flex overflow-x-auto hide-scrollbar space-x-4">
                  {services[activeService].tabs.map((tab, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveTab(idx)}
                      className={`pb-2 px-1 text-sm font-medium whitespace-nowrap transition-all duration-300 ${
                        activeTab === idx
                          ? "text-[#2BA8D1] border-b-2 border-[#2BA8D1]"
                          : "text-gray-500 hover:text-gray-700"
                      }`}
                    >
                      {tab.title}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tab Content */}
              <div className="min-h-[200px]">
                {services[activeService].tabs.map((tab, idx) => (
                  <div
                    key={idx}
                    className={`transition-all duration-300 ${
                      activeTab === idx ? "opacity-100" : "opacity-0 absolute -z-10"
                    }`}
                  >
                    <p className="text-gray-600 mb-4">{tab.content}</p>
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Turnaround:</span>
                        <span className="font-medium text-gray-900">{tab.turnaround}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8 flex justify-between items-center">
                <button
                  className={`bg-gradient-to-r ${services[activeService].color} text-white px-6 py-3 rounded-full hover:opacity-90 transition-all shadow-md hover:shadow-lg flex items-center`}
                >
                  {services[activeService].buttonText}
                  <ArrowRight size={16} className="ml-2" />
                </button>

                <div className="flex space-x-2">
                  <button
                    onClick={prevService}
                    className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-gray-50 hover:text-[#2BA8D1] transition-all"
                    aria-label="Previous service"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    onClick={nextService}
                    className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-gray-50 hover:text-[#2BA8D1] transition-all"
                    aria-label="Next service"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Service Cards - Mobile Friendly View */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 lg:hidden">
          {services.map((service, index) => (
            <div
              key={index}
              className={`bg-white rounded-2xl overflow-hidden shadow-lg transform transition-all duration-300 hover:shadow-xl hover:-translate-y-2 border border-gray-100 ${
                activeService === index ? "ring-2 ring-[#2BA8D1]" : ""
              }`}
              onClick={() => {
                setActiveService(index)
                setActiveTab(0)
              }}
            >
              <div
                className={`h-32 bg-gradient-to-r ${service.color} flex items-center justify-center relative overflow-hidden`}
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2"></div>
                <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2"></div>
                <div className="relative z-10">{service.icon}</div>
              </div>
              <div className="p-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-3">{service.title}</h3>
                <p className="text-gray-600 mb-6">{service.shortDescription}</p>
                <div className="space-y-3">
                  {service.features.slice(0, 3).map((feature, idx) => (
                    <div key={idx} className="flex items-center">
                      <div
                        className={`w-5 h-5 rounded-full bg-gradient-to-r ${service.color} flex items-center justify-center mr-3`}
                      >
                        <Check size={12} className="text-white" />
                      </div>
                      <span className="text-gray-700">{feature}</span>
                    </div>
                  ))}
                </div>
                <button
                  className={`mt-8 bg-gradient-to-r ${service.color} text-white px-6 py-3 rounded-full hover:opacity-90 transition-all w-full shadow-md hover:shadow-lg`}
                >
                  {service.buttonText}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Custom CSS for hiding scrollbar */}
      <style>{`
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </section>
  )
}

export default Services
