import React, { useState } from 'react';
import { Phone, Mail, MapPin, Send, CheckCircle2, MessageSquare, Globe } from 'lucide-react';

const socials = [
  { name: 'Twitter / X', handle: '@Endode_', url: 'https://x.com/Endode_', color: 'from-sky-500/20 to-sky-600/10', border: 'border-sky-500/20', text: 'text-sky-400' },
  { name: 'Instagram', handle: '@endodeapps', url: 'https://www.instagram.com/endodeapps/', color: 'from-pink-500/20 to-purple-600/10', border: 'border-pink-500/20', text: 'text-pink-400' },
  { name: 'TikTok', handle: '@endode2', url: 'https://www.tiktok.com/@endode2/', color: 'from-white/10 to-white/5', border: 'border-white/15', text: 'text-white/70' },
  { name: 'LinkedIn', handle: 'Endode', url: 'https://www.linkedin.com/company/endode/', color: 'from-blue-500/20 to-blue-600/10', border: 'border-blue-500/20', text: 'text-blue-400' },
  { name: 'Facebook', handle: 'Washlink', url: 'https://web.facebook.com/profile.php?id=61558986118724', color: 'from-blue-600/20 to-indigo-600/10', border: 'border-blue-600/20', text: 'text-blue-300' },
  { name: 'Telegram', handle: '@Washlinkbot', url: 'https://t.me/Washlinkbot', color: 'from-cyan-500/20 to-cyan-600/10', border: 'border-cyan-500/20', text: 'text-cyan-400' },
];

const Contact = () => {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [formStatus, setFormStatus] = useState({ isSubmitting: false, isSubmitted: false, error: null as string | null });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormStatus({ isSubmitting: true, isSubmitted: false, error: null });
    setTimeout(() => {
      setFormStatus({ isSubmitting: false, isSubmitted: true, error: null });
      setFormData({ name: '', email: '', message: '' });
    }, 1000);
  };

  return (
    <section id="contact" className="py-20 md:py-28 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#8B5CF6]/5 to-transparent pointer-events-none" />

      <div className="container mx-auto px-4 relative z-10">
        {/* Header */}
        <div className="text-center mb-16">
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-[#8B5CF6]/20 to-[#3B82F6]/20 text-[#8B5CF6] font-bold text-sm mb-6 border border-[#8B5CF6]/30">
            <MessageSquare size={14} />
            GET IN TOUCH
          </span>
          <h2 className="text-4xl md:text-6xl font-bold text-white mb-5 leading-tight">
            Contact{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#10B981] to-[#3B82F6]">Our Team</span>
          </h2>
          <p className="text-lg text-white/60 max-w-2xl mx-auto">
            Have questions? We'd love to hear from you. Send us a message and we'll get back to you shortly.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
          {/* Left: Form */}
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[2rem] p-7 md:p-10 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-48 h-48 bg-[#10B981]/10 rounded-full filter blur-3xl pointer-events-none" />
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#10B981] to-[#3B82F6] flex items-center justify-center shadow-lg">
                  <Mail size={18} className="text-white" />
                </div>
                <h3 className="text-white text-xl font-bold">Send a Message</h3>
              </div>

              {formStatus.isSubmitted ? (
                <div className="text-center py-12">
                  <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-br from-[#10B981]/20 to-[#3B82F6]/20 border border-[#10B981]/30 flex items-center justify-center mb-6">
                    <CheckCircle2 size={36} className="text-[#10B981]" />
                  </div>
                  <h4 className="text-white text-2xl font-bold mb-3">Message Sent!</h4>
                  <p className="text-white/60 mb-6">We'll get back to you as soon as possible.</p>
                  <button onClick={() => setFormStatus({ isSubmitting: false, isSubmitted: false, error: null })}
                    className="px-6 py-3 bg-white/10 hover:bg-white/15 text-white rounded-2xl font-medium transition-all border border-white/10">
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  {[
                    { id: 'name', label: 'Your Name', type: 'text', placeholder: 'Abebe Kebede' },
                    { id: 'email', label: 'Email Address', type: 'email', placeholder: 'abebe@example.com' },
                  ].map(field => (
                    <div key={field.id}>
                      <label htmlFor={field.id} className="block text-white/70 text-sm font-medium mb-2">{field.label}</label>
                      <input
                        type={field.type} id={field.id} name={field.id}
                        value={formData[field.id as keyof typeof formData]}
                        onChange={handleChange}
                        placeholder={field.placeholder} required
                        className="w-full px-4 py-3.5 bg-white/5 border border-white/10 rounded-2xl text-white placeholder-white/30 outline-none focus:border-[#10B981]/50 focus:bg-white/8 focus:ring-2 focus:ring-[#10B981]/20 transition-all text-sm"
                      />
                    </div>
                  ))}
                  <div>
                    <label htmlFor="message" className="block text-white/70 text-sm font-medium mb-2">Message</label>
                    <textarea id="message" name="message" value={formData.message} onChange={handleChange}
                      rows={5} required placeholder="Tell us how we can help..."
                      className="w-full px-4 py-3.5 bg-white/5 border border-white/10 rounded-2xl text-white placeholder-white/30 outline-none focus:border-[#10B981]/50 focus:bg-white/8 focus:ring-2 focus:ring-[#10B981]/20 transition-all text-sm resize-none" />
                  </div>
                  <button type="submit" disabled={formStatus.isSubmitting}
                    className="group w-full relative overflow-hidden flex items-center justify-center gap-3 py-4 bg-gradient-to-r from-[#10B981] to-[#3B82F6] text-white font-bold rounded-2xl hover:scale-[1.02] hover:shadow-2xl hover:shadow-[#10B981]/20 transition-all duration-300 disabled:opacity-70">
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                    {formStatus.isSubmitting ? (
                      <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                    ) : <Send size={18} className="group-hover:translate-x-1 transition-transform relative z-10" />}
                    <span className="relative z-10">{formStatus.isSubmitting ? 'Sending...' : 'Send Message'}</span>
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Right: Contact info + Socials */}
          <div className="flex flex-col gap-6">
            {/* Contact info card */}
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[2rem] p-7 md:p-10 relative overflow-hidden flex-1">
              <div className="absolute bottom-0 right-0 w-48 h-48 bg-[#3B82F6]/10 rounded-full filter blur-3xl pointer-events-none" />
              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-8">
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#3B82F6] to-[#8B5CF6] flex items-center justify-center shadow-lg">
                    <Globe size={18} className="text-white" />
                  </div>
                  <h3 className="text-white text-xl font-bold">Contact Info</h3>
                </div>

                <div className="space-y-5">
                  {[
                    { Icon: Phone, label: 'Phone', value: '9008', href: 'tel:9008', sub: 'Available anytime', color: '#10B981' },
                    { Icon: Mail, label: 'Email', value: 'info@washlinnk.com', href: 'mailto:info@washlinnk.com', sub: 'We reply within 24h', color: '#3B82F6' },
                    { Icon: MapPin, label: 'Location', value: 'Addis Ababa, Ethiopia', href: 'https://www.google.com/maps/place/Washlink+GCS+PLC/@9.0018564,38.7854158,17z/', sub: 'Visit our office', color: '#8B5CF6' },
                  ].map(({ Icon, label, value, href, sub, color }) => (
                    <a key={label} href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer"
                      className="group flex items-center gap-4 p-4 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 hover:border-white/20 transition-all duration-300">
                      <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-110"
                        style={{ backgroundColor: `${color}20`, boxShadow: `0 0 20px ${color}20` }}>
                        <Icon size={20} style={{ color }} />
                      </div>
                      <div>
                        <p className="text-white/50 text-xs font-medium mb-0.5">{label}</p>
                        <p className="text-white font-bold text-base">{value}</p>
                        <p className="text-white/40 text-xs">{sub}</p>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            </div>

            {/* Socials grid */}
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[2rem] p-7">
              <h3 className="text-white font-bold text-lg mb-5">Follow Us</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {socials.map((s, i) => (
                  <a key={i} href={s.url} target="_blank" rel="noopener noreferrer"
                    className={`group p-4 rounded-2xl bg-gradient-to-br ${s.color} border ${s.border} hover:scale-105 hover:shadow-lg transition-all duration-300 text-center`}>
                    <p className="text-white font-semibold text-sm mb-1">{s.name}</p>
                    <p className={`text-xs ${s.text} truncate`}>{s.handle}</p>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
