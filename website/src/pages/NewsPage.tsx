import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Globe, BookOpen } from 'lucide-react';
import Blog from '../components/Blog';

const NewsPage = () => {
  const [language, setLanguage] = useState<'en' | 'am'>('en');

  useEffect(() => {
    document.title = language === 'am' ? 'ብሎግ | ዋሽሊንክ' : 'Blog | WashLink';
    return () => {
      document.title = 'WashLink';
    };
  }, [language]);

  const t = {
    backToHome: language === 'am' ? 'ወደ መነሻ ተመለስ' : 'Back to home',
    blog: language === 'am' ? 'ብሎግ እና ዜና' : 'Blog & News',
    subtitle: language === 'am' 
      ? 'ከዋሽሊንክ የቅርብ መረጃዎች፣ ጠቃሚ ምክሮች እና ታሪኮች'
      : 'Latest updates, tips, and stories from WashLink',
    languageToggle: language === 'am' ? 'English' : 'አማርኛ',
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-900 to-gray-800 pt-24 pb-20">
      {/* Background Effects */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-[#10B981]/10 rounded-full filter blur-[150px]" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-[#3B82F6]/10 rounded-full filter blur-[120px]" />
      </div>

      <div className="container mx-auto px-4 max-w-6xl relative z-10">
        {/* Header Navigation */}
        <div className="flex items-center justify-between mb-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-white/60 hover:text-[#10B981] font-medium transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            {t.backToHome}
          </Link>

          {/* Language Toggle */}
          <button
            onClick={() => setLanguage(language === 'en' ? 'am' : 'en')}
            className="flex items-center gap-2 px-4 py-2 bg-white/5 backdrop-blur-sm border border-white/10 rounded-full text-white/80 hover:text-white hover:border-[#10B981]/30 hover:bg-white/10 transition-all"
          >
            <Globe className="w-4 h-4" />
            <span className="font-medium">{t.languageToggle}</span>
          </button>
        </div>

        {/* Page Header */}
        <div className="text-center mb-12">
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-[#10B981]/10 to-[#3B82F6]/10 text-[#10B981] font-bold text-sm border border-[#10B981]/20 mb-6">
            <BookOpen className="w-4 h-4" />
            {language === 'am' ? 'የቅርብ ጊዜ' : 'Latest'}
          </span>
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4">
            {language === 'am' ? (
              <>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#10B981] to-[#3B82F6]">ብሎግ</span> እና ዜና
              </>
            ) : (
              <>
                Blog & <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#10B981] to-[#3B82F6]">News</span>
              </>
            )}
          </h1>
          <p className="text-lg text-white/60 max-w-2xl mx-auto">
            {t.subtitle}
          </p>
        </div>

        {/* Blog Component with Static Fallback */}
        <Blog language={language} showHeader={false} />

        {/* Static Links for SEO */}
        <div className="mt-16 pt-10 border-t border-white/10">
          <p className="text-center text-white/40 text-sm">
            {language === 'am' 
              ? 'ለተጨማሪ መረጃ info@washlink.com ላይ ያግኙን'
              : 'For more information, contact us at info@washlink.com'}
          </p>
        </div>
      </div>
    </div>
  );
};

export default NewsPage;
