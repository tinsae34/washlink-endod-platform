import { useEffect, useState } from "react"
import { Phone, Mail, MapPin, ArrowRight, ExternalLink, Send } from "lucide-react"
import apiService from "../services/api"

const Footer = () => {
  const currentYear = new Date().getFullYear()
  const envTelegram =
    typeof import.meta !== "undefined" && import.meta.env?.VITE_TELEGRAM_BOT_URL
      ? String(import.meta.env.VITE_TELEGRAM_BOT_URL).trim()
      : ""
  const [telegramUrl, setTelegramUrl] = useState(envTelegram)

  useEffect(() => {
    apiService.getPublicMeta().then((res) => {
      const u = res.data?.telegram_bot_url
      if (u && typeof u === "string" && u.trim()) setTelegramUrl(u.trim())
    })
  }, [])

  return (
    <footer className="bg-gray-900 text-white pt-16 pb-8 relative overflow-hidden">
      {/* Background elements */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-[#2BA8D1]/10 rounded-full filter blur-3xl"></div>
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-[#1A9379]/10 rounded-full filter blur-3xl"></div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          <div>
            <h3 className="text-2xl font-bold mb-6 bg-gradient-to-r from-[#2BA8D1] to-[#1A9379] bg-clip-text text-transparent">
              Washlink
            </h3>
            <p className="text-gray-400 mb-6">
              Delivering innovative solutions for your laundry needs with premium quality and convenience.
            </p>
            <div className="flex space-x-4">
              {[
                { icon: "twitter", url: "https://x.com/Endode_", color: "bg-blue-400" },
                {
                  icon: "instagram",
                  url: "https://www.instagram.com/endodeapps/",
                  color: "bg-gradient-to-br from-purple-600 to-pink-500",
                },
                { icon: "linkedin", url: "https://www.linkedin.com/company/endode/", color: "bg-blue-700" },
                {
                  icon: "facebook",
                  url: "https://web.facebook.com/profile.php?id=61558986118724",
                  color: "bg-blue-600",
                },
              ].map((social, index) => (
                <a
                  key={index}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`w-10 h-10 ${social.color} rounded-full flex items-center justify-center hover:opacity-90 transition-opacity transform hover:scale-110 duration-300`}
                  aria-label={social.icon}
                >
                  {social.icon === "twitter" && (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"></path>
                    </svg>
                  )}
                  {social.icon === "instagram" && (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                    </svg>
                  )}
                  {social.icon === "linkedin" && (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path>
                      <rect x="2" y="9" width="4" height="12"></rect>
                      <circle cx="4" cy="4" r="2"></circle>
                    </svg>
                  )}
                  {social.icon === "facebook" && (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
                    </svg>
                  )}
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xl font-semibold mb-6 relative inline-block">
              Services
              <span className="absolute -bottom-1 left-0 w-1/2 h-0.5 bg-gradient-to-r from-[#2BA8D1] to-[#1A9379]"></span>
            </h3>
            <ul className="space-y-3">
              {[
                "Laundry Services",
                "Premium Care",
                "Express Service",
                "Free Pickup & Delivery",
                "Subscription Plans",
              ].map((service, index) => (
                <li key={index}>
                  <a
                    href="#services"
                    className="text-gray-400 hover:text-[#2BA8D1] transition-colors flex items-center group"
                  >
                    <ArrowRight size={14} className="mr-2 transform group-hover:translate-x-1 transition-transform" />
                    {service}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xl font-semibold mb-6 relative inline-block">
              Quick Links
              <span className="absolute -bottom-1 left-0 w-1/2 h-0.5 bg-gradient-to-r from-[#2BA8D1] to-[#1A9379]"></span>
            </h3>
            <ul className="space-y-3">
              {[
                { name: "Home", href: "#home" },
                { name: "Blog", href: "/blog", external: false },
                { name: "Services", href: "#services" },
                { name: "About Us", href: "#team" },
                { name: "Contact", href: "#contact" },
                { name: "Careers", href: "https://forms.gle/QsJrwbwtQSdmDqhJ6", external: true },
              ].map((link, index) => (
                <li key={index}>
                  <a
                    href={link.href}
                    target={link.external ? "_blank" : undefined}
                    rel={link.external ? "noopener noreferrer" : undefined}
                    className="text-gray-400 hover:text-[#2BA8D1] transition-colors flex items-center group"
                  >
                    <ArrowRight size={14} className="mr-2 transform group-hover:translate-x-1 transition-transform" />
                    {link.name}
                    {link.external && <ExternalLink size={12} className="ml-1" />}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xl font-semibold mb-6 relative inline-block">
              Contact Us
              <span className="absolute -bottom-1 left-0 w-1/2 h-0.5 bg-gradient-to-r from-[#2BA8D1] to-[#1A9379]"></span>
            </h3>
            <ul className="space-y-4">
              <li className="flex items-start group">
                <Phone
                  size={20}
                  className="text-[#2BA8D1] mr-3 mt-1 flex-shrink-0 group-hover:text-[#1A9379] transition-colors"
                />
                <div>
                  <p className="text-white font-medium">Call Us</p>
                  <a href="tel:9008" className="text-gray-400 hover:text-[#2BA8D1] transition-colors">
                    9008
                  </a>
                </div>
              </li>
              <li className="flex items-start group">
                <Mail
                  size={20}
                  className="text-[#2BA8D1] mr-3 mt-1 flex-shrink-0 group-hover:text-[#1A9379] transition-colors"
                />
                <div>
                  <p className="text-white font-medium">Email</p>
                  <a href="mailto:info@washlinnk.com" className="text-gray-400 hover:text-[#2BA8D1] transition-colors">
                    info@washlinnk.com
                  </a>
                </div>
              </li>
              <li className="flex items-start group">
                <MapPin
                  size={20}
                  className="text-[#2BA8D1] mr-3 mt-1 flex-shrink-0 group-hover:text-[#1A9379] transition-colors"
                />
                <div>
                  <p className="text-white font-medium">Location</p>
                  <a
                    href="https://www.google.com/maps/place/Washlink+GCS+PLC/@9.0018564,38.7854158,17z/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gray-400 hover:text-[#2BA8D1] transition-colors"
                  >
                    Addis Ababa, Ethiopia
                  </a>
                </div>
              </li>
              {telegramUrl && (
                <li className="flex items-start group">
                  <Send
                    size={20}
                    className="text-[#2BA8D1] mr-3 mt-1 flex-shrink-0 group-hover:text-[#1A9379] transition-colors"
                  />
                  <div>
                    <p className="text-white font-medium">Telegram</p>
                    <a
                      href={telegramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 mt-1 px-4 py-2 rounded-lg bg-[#229ED9] text-white text-sm font-semibold hover:bg-[#1b8ec4] transition-colors"
                    >
                      Open Telegram bot
                      <ExternalLink size={14} />
                    </a>
                  </div>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-8 mt-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-500 mb-4 md:mb-0">&copy; {currentYear} Washlink GCS PLC. All rights reserved.</p>
            <div className="flex space-x-6">
              {["Privacy Policy", "Terms of Service", "Cookie Policy"].map((item, index) => (
                <a key={index} href="#" className="text-gray-500 hover:text-[#2BA8D1] transition-colors">
                  {item}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
