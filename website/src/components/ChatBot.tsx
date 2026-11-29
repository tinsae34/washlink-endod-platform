"use client"

import type React from "react"
import { useState, useEffect, useRef } from "react"
import { MessageSquare, X, Send, Loader2 } from "lucide-react"

function getBotResponse(message: string): string {
    const lowerMessage = message.toLowerCase().trim();

    // --- Laundry Services ---
    if (lowerMessage.includes('laundry') || lowerMessage.includes('service') || lowerMessage.includes('wash')) {
        return 'We offer a range of professional laundry services tailored to your needs:\n\n' +
             '1. **By Hand Wash:** For delicate items requiring special care.\n' +
             '2. **Machine Wash:** Standard washing for everyday garments.\n' +
             '3. **Premium Laundry Service:** Includes specialized treatments, pressing, and folding for a top-quality finish.\n\n' +
             'You can easily book your preferred service through the order form on our homepage or via the Endode App!';
    }
    // --- Booking ---
    else if (lowerMessage.includes('book') || lowerMessage.includes('order') || lowerMessage.includes('schedule')) {
        return 'Booking your laundry service is simple! You can:\n\n' +
             '1. Use the online booking form on our homepage.\n' +
             '2. Download and use the Endode App for convenient booking and tracking.\n' +
             '3. Call us directly at 9008 if you need assistance.';
    }
    // --- Contact Information ---
    else if (lowerMessage.includes('contact') || lowerMessage.includes('phone') || lowerMessage.includes('email') || lowerMessage.includes('reach')) {
        return 'You can reach our customer support team through the following channels:\n\n' +
             '**Phone:** 9008\n' +
             '**Email:** info@washlinnk.com\n\n' +
             'We are available during our business hours to assist you.';
    }
    // --- App Download ---
    else if (lowerMessage.includes('app') || lowerMessage.includes('apk') || lowerMessage.includes('application') || lowerMessage.includes('download') || lowerMessage.includes('mobile')) {
        return 'Enhance your laundry experience with the Endode App! You can download it directly from the link provided in the navigation bar at the top of our website or within the "Our Services" section. The app allows for easy booking, order tracking, and exclusive offers.';
    }
    // --- Address / Location ---
    else if (lowerMessage.includes('address') || lowerMessage.includes('location') || lowerMessage.includes('where are you')) {
        return 'Our main office is located at:\n\n' +
             'Bole, around Ednamall, on the road to 22,\n' +
             'In front of Tirusena Mosque,\n' +
             'Tsinat Building, 3rd floor.\n\n' +
             'We look forward to welcoming you!';
    }
    // --- Pricing ---
    else if (lowerMessage.includes('price') || lowerMessage.includes('cost') || lowerMessage.includes('rate') || lowerMessage.includes('how much')) {
        return 'We strive to offer competitive and transparent pricing for our high-quality laundry services. For detailed pricing information based on your specific needs (service type, garment count, etc.), please:\n\n' +
             '1. Check the pricing section on our website.\n' +
             '2. Start a booking process on our homepage or via the Endode App to see an estimated cost.\n' +
             '3. Contact us directly at 9008 for a personalized quote.';
    }
    // --- Operating Hours ---
    else if (lowerMessage.includes('hour') || lowerMessage.includes('open') || lowerMessage.includes('timing') || lowerMessage.includes('business hours')) {
        return 'Our standard operating hours are 9:00 AM to 6:00 PM, Monday to Saturday. Please note that hours may vary on public holidays. For the most up-to-date information, please check our website or contact us.';
    }
    // --- Payment Methods ---
    else if (lowerMessage.includes('payment') || lowerMessage.includes('pay') || lowerMessage.includes('card') || lowerMessage.includes('cash')) {
        return 'We accept various payment methods for your convenience, including Cash, Mobile Banking, Telebirr, Bank Transfer, and Credit/Debit Cards. You can confirm available payment options when placing your order.';
    }
    // --- How to Start (Amharic) ---
    else if (lowerMessage.includes('እንዴት') || lowerMessage.includes('መጀመር')) {
        return 'በቤትዎ የልብስ ማጠቢያ ማሽን ካሎት ወይም በእጅ ልብስ አጥቦ ማስረከብ የሚችሉ ከሆነ አሁኑኑ በ9008 ይደውሉ ይመዝገቡ፣ስራ ይጀምሩ። ለበለጠ መረጃ ድረገጻችንን ይጎብኙ ወይም መተግበሪያችንን ይጠቀሙ።';
    }
    // --- Outside Addis Ababa (Amharic) ---
    else if (lowerMessage.includes('ክፍለሀገር') || lowerMessage.includes('ከ አዲስ አበባ ዉጪ')) {
        return 'ከአዲስ አበባ ዉጪ ከሆኑ በአቅራቢያዎ ዩኒቨርሲቲ ካለ ከእኛ ጋር በመተባበር ስራውን መጀመር ይችላሉ። ለዝርዝር መረጃ በ9008 ይደውሉልን ወይም በ info@washlinnk.com ኢሜይል ያድርጉልን።';
    }
    // --- General Help / Fallback ---
    else if (lowerMessage.includes('help') || lowerMessage.includes('support')) {
         return 'I\'m here to assist you! You can ask me about:\n\n' +
             '- Our laundry services (By Hand, Machine Wash, Premium)\n' +
             '- How to book an order\n' +
             '- Pricing information\n' +
             '- Our location and contact details\n' +
             '- Downloading the Endode App\n' +
             '- Operating hours\n\n' +
             'How can I help you further?';
    }
    // --- Default Fallback ---
    else {
        return 'I apologize, I\'m not sure how to respond to that. Could you please rephrase your question, or try asking about our services, booking, pricing, location, or the Endode app? For more complex inquiries, feel free to contact us directly at 9008 or info@washlinnk.com.';
    }
}

const ChatBot = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState([
    { sender: "bot" as const, text: "Hello! Welcome to Washlink Laundry Services. I'm your virtual assistant. How can I help you today with your laundry needs or questions about our services?" },
  ])
  const [inputValue, setInputValue] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" })
    }
  }, [messages])

  const toggleChatbot = () => {
    setIsOpen(!isOpen)
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value)
  }

  const sendMessage = () => {
    const trimmedInput = inputValue.trim()
    if (trimmedInput === "") return

    setMessages((prev) => [...prev, { sender: "user" as const, text: trimmedInput }])
    setInputValue("")
    setIsTyping(true)

    setTimeout(() => {
      const botResponse = getBotResponse(trimmedInput)
      setMessages((prev) => [...prev, { sender: "bot" as const, text: botResponse }])
      setIsTyping(false)
    }, 1500)
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !isTyping) {
      sendMessage()
    }
  }

  const suggestedQuestions = [
    "What services do you offer?",
    "How can I book an order?",
    "What are your prices?",
    "Where are you located?",
  ];

  const sendSuggestedQuestion = (question: string) => {
    setMessages((prev) => [...prev, { sender: "user" as const, text: question }]);
    setIsTyping(true);
    setTimeout(() => {
      const botResponse = getBotResponse(question);
      setMessages((prev) => [...prev, { sender: "bot" as const, text: botResponse }]);
      setIsTyping(false);
    }, 1500);
  };

  return (
    <div className="fixed bottom-6 left-6 z-50">
      {/* Chatbot toggle button */}
      <button
        onClick={toggleChatbot}
        className="bg-gradient-to-r from-[#2BA8D1] to-[#1A9379] text-white w-16 h-16 rounded-full shadow-xl flex items-center justify-center hover:from-[#1A9379] hover:to-[#2BA8D1] hover:shadow-2xl transition-all duration-300 group"
        aria-label={isOpen ? "Close chat" : "Open chat"}
      >
        {isOpen ? (
          <X size={30} className="group-hover:rotate-90 transition-transform duration-300" />
        ) : (
          <MessageSquare size={30} className="group-hover:scale-110 transition-transform duration-300" />
        )}
      </button>

      {/* Chatbot window */}
      {isOpen && (
        <div className="absolute bottom-24 left-0 w-80 sm:w-96 bg-white rounded-xl shadow-2xl overflow-hidden transition-all duration-300 border border-gray-200 flex flex-col">
          {/* Chatbot header */}
          <div className="bg-gradient-to-r from-[#2BA8D1] to-[#1A9379] text-white p-4 flex justify-between items-center">
            <h3 className="font-semibold text-lg flex items-center">
              <MessageSquare size={20} className="mr-2" />
              Washlink Assistant
            </h3>
            <button
              onClick={toggleChatbot}
              className="text-white hover:text-white/80 transition-colors"
              aria-label="Close chat"
            >
              <X size={20} />
            </button>
          </div>

          {/* Chat messages */}
          <div className="flex-grow h-80 overflow-y-auto p-4 space-y-4 bg-gray-50">
            {messages.map((message, index) => (
              <div key={index} className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`rounded-lg px-4 py-2.5 max-w-[85%] shadow-sm text-sm leading-relaxed ${
                    message.sender === "user"
                      ? "bg-gradient-to-r from-[#2BA8D1] to-[#1A9379] text-white rounded-br-none"
                      : "bg-white text-gray-800 border border-gray-200 rounded-bl-none"
                  }`}
                  style={{ whiteSpace: 'pre-line' }}
                >
                  {message.text}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex justify-start mb-4">
                <div className="bg-white shadow-md text-gray-800 rounded-lg p-3 max-w-[85%] border border-gray-100">
                  <div className="flex items-center space-x-1.5">
                    <span className="text-sm text-gray-600 mr-1">Typing</span>
                    <div className="w-1.5 h-1.5 rounded-full bg-[#2BA8D1] animate-bounce" style={{ animationDelay: "0s" }}></div>
                    <div className="w-1.5 h-1.5 rounded-full bg-[#2BA8D1] animate-bounce" style={{ animationDelay: "0.2s" }}></div>
                    <div className="w-1.5 h-1.5 rounded-full bg-[#2BA8D1] animate-bounce" style={{ animationDelay: "0.4s" }}></div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Suggested Questions */}
          {messages.length <= 2 && !isTyping && (
            <div className="p-2 border-t border-gray-100 bg-gray-50">
                <p className="text-xs text-gray-500 mb-1.5 px-2">Or try asking:</p>
                <div className="flex flex-wrap gap-1.5 px-1.5">
                    {suggestedQuestions.slice(0,2).map((q, i) => (
                        <button
                            key={i}
                            onClick={() => sendSuggestedQuestion(q)}
                            className="text-xs bg-gray-200 hover:bg-gray-300 text-gray-700 px-2 py-1 rounded-full transition-colors"
                        >
                            {q}
                        </button>
                    ))}
                </div>
            </div>
          )}

          {/* Chat input */}
          <div className="p-3 border-t border-gray-200 bg-white flex items-center">
            <input
              type="text"
              value={inputValue}
              onChange={handleInputChange}
              onKeyPress={handleKeyPress}
              placeholder="Ask a question..."
              className="flex-1 border border-gray-300 rounded-l-md px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2BA8D1] focus:border-transparent transition-shadow"
              disabled={isTyping}
            />
            <button
              onClick={sendMessage}
              disabled={isTyping || inputValue.trim() === ""}
              className={`text-white px-4 py-2.5 rounded-r-md transition-colors duration-200 flex items-center justify-center ${
                isTyping || inputValue.trim() === ""
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-gradient-to-r from-[#2BA8D1] to-[#1A9379] hover:from-[#1A9379] hover:to-[#2BA8D1]"
              }`}
              aria-label="Send message"
            >
              {isTyping ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default ChatBot