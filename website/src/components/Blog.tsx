import { useState, useEffect, useRef } from 'react';
import { Calendar, Clock, ArrowRight, BookOpen, User, Tag, ChevronLeft, ChevronRight } from 'lucide-react';

interface BlogPost {
  id: string;
  slug: string;
  title: string;
  titleAm: string;
  excerpt: string;
  excerptAm: string;
  content: string;
  contentAm: string;
  image: string;
  category: string;
  categoryAm: string;
  author: string;
  date: string;
  readTime: string;
  tags: string[];
  gradient?: string;
}

const blogPosts: BlogPost[] = [
  {
    id: '1',
    slug: 'washlink-launches-super-app',
    title: 'WashLink Launches Revolutionary Super App for Home Services',
    titleAm: 'ዋሽሊንክ ለቤት ኃላፊነቶች አብቃኝ መተግበሪያ አስጀመረ',
    excerpt: 'Discover how WashLink is transforming the home services industry in Ethiopia with our new all-in-one super app.',
    excerptAm: 'ዋሽሊንክ በኢትዮጵያው ቤት ኃላፊነቶች ኢንዱስትሪ ለውጥ እያመጣ ያለውን አዲሱን አብቃኝ መተግበሪያ ይወቁ።',
    content: `WashLink is proud to announce the launch of our revolutionary super app, bringing together laundry, home cleaning, car wash, and office maintenance services under one seamless platform.

Our mission has always been to make life easier for busy professionals and families. With the new WashLink app, customers can now:

• Book multiple services with a single tap
• Track their service provider in real-time
• Schedule recurring services automatically
• Pay securely through integrated payment options
• Rate and review service quality

"We built WashLink because we saw a genuine need in our community," says Yonatan Wube, Founder and CEO. "People were spending hours coordinating different services. Now they can manage everything from their phone."

The app features an intuitive interface designed specifically for the Ethiopian market, with support for both English and Amharic languages. Service providers undergo rigorous verification and training to ensure the highest quality standards.

Download the WashLink app today from Google Play Store and experience the future of home services.`,
    contentAm: `ዋሽሊንክ አብቃኝ መተግበሪያውን በይፋ ለማስጀመር ደስተኛ ነው። ይህ መተግበሪያ የአልባሳ መጠገኛ፣ የቤት ጽዳት፣ የመኪና ማጠቢያ እና የቢሮ ጥገና አገልግሎቶችን በአንድ ወደብ ያመጣል።

ተልእኮአችን ለተጠባባቂ ሙያተኞች እና ቤተሰቦች ሕይወትን ቀላል ማድረግ ነው። በአዲሱ ዋሽሊንክ መተግበሪያ ደንበኞች አሁን ማድረግ ይችላሉ፡

• በአንድ መታ በርካታ አገልግሎቶችን ይያዙ
• የአገልግሎት አቅራቢያቸውን በእውነተኛ ጊዜ ይከታተሉ
• የተደጋጋሚ አገልግሎቶችን በራስ-ሰር ይፃፃፉ
• በተዋሃዱ የክፍያ አማራጮች ደህንነቱ የተጠበቀ ይክፈሉ
• የአገልግሎት ጥራትን ያረጋግጡ እና ይገምግሙ

"ዋሽሊንክን ገንብተነዋል ምክንያቱም በማህበረሰባችን ትክክለኛ ፍላጎት ስለተመለከትን" ይላል ዮናታን ውቤ፣ መስራች እና ዋና ስራ አስኪያጅ። "ሰዎች የተለያዩ አገልግሎቶችን ለማስተባበር ሰዓታትን ያጠፉ ነበር። አሁን ሁሉንም ነገር ከስልካቸው ማስተዳደር ይችላሉ።"

መተግበሪያው በኢትዮጵያ ገበያ ታሳቢ በማድረግ የተነደፈ አስተዋዋይ ገጽታ አለው፣ በእንግሊዝኛ እና በአማርኛ ቋንቋዎች ድጋፍ አለው። የአገልግሎት አቅራቢዎች ከፍተኛውን ጥራት ደረጃዎች ለማረጋገጥ ጥብቅ ማረጋገጥ እና ስልጠና ያረጋገጡ ናቸው።

ዛሬውኑ ዋሽሊንክ መተግበሪያውን ከGoogle Play Store ያውርዱ እና የቤት አገልግሎቶችን እወዳጅ ይመለከቱ።`,
    image: 'https://images.pexels.com/photos/5591581/pexels-photo-5591581.jpeg?auto=compress&w=800',
    category: 'Company News',
    categoryAm: 'የኩባንያ ዜና',
    author: 'WashLink Team',
    date: 'Jan 15, 2026',
    readTime: '5 min',
    tags: ['Launch', 'App', 'Technology', 'Ethiopia'],
    gradient: 'from-[#10B981] to-[#3B82F6]'
  },
  {
    id: '2',
    slug: 'professional-laundry-tips',
    title: '5 Professional Laundry Tips to Make Your Clothes Last Longer',
    titleAm: 'ልብሶችዎ ረዥም ጊዚ እንዲቆዩ 5 የሙያዊ አልባሳ ጠበቃ ምክሮች',
    excerpt: 'Learn expert techniques for proper garment care from WashLink professional laundry specialists.',
    excerptAm: 'ከዋሽሊንክ የሙያዊ አልባሳ ጠባቂዎች የተለያዩ የልብስ ጥበቃ ዘዴዎችን ይማሩ።',
    content: `Taking care of your clothes properly not only keeps them looking fresh but also extends their lifespan significantly. Here are five professional tips from our WashLink laundry experts:

1. **Sort by Fabric Type, Not Just Color**
   Different fabrics require different care. Delicate items like silk and wool should always be washed separately from sturdy cottons and linens.

2. **Don't Overload the Machine**
   Overcrowding prevents proper cleaning and causes excessive wear. Leave enough space for clothes to move freely during the wash cycle.

3. **Use Cold Water for Most Items**
   Modern detergents work effectively in cold water, and it's gentler on fabrics. Reserve hot water for heavily soiled items and bedding only.

4. **Air Dry When Possible**
   The dryer is often the most damaging part of laundry care. Whenever possible, hang clothes to air dry, especially delicate items.

5. **Invest in Quality Hangers**
   Wire hangers can distort the shape of your clothes. Use padded or wooden hangers to maintain proper garment structure.

At WashLink, our professional laundry service incorporates all these best practices and more. We use premium, eco-friendly detergents and state-of-the-art equipment to ensure your clothes receive the best care possible.

Schedule your first pickup today and experience the difference professional care makes.`,
    contentAm: `ልብሶችዎን በትክክል መንከባከብ የሚያድሱ ከማድረግ በተጨማሪ ዘመናቸውን በእጅጉ ያራዘማል። ከዋሽሊንክ አልባሳ ጠባቂ ባለሙያዎቻችን የሚከተሉት አምስት ሙያዊ ምክሮች አሉ፡

1. **በቀለም ብቻ ሳይሆን በአልባሳ ዓይነት ያድሉ**
   የተለያዩ አልባሳዎች የተለያየ እንክብካቤ ይፈልጋሉ። ጥሩ ጥንቃቄ የሚጠየቅባቸው እቃዎች እንደ ሰገን እና ጥጥ ከጠንካራ ኮተኖች እና ጎመናዎች ጋር ሁልግዜ በነጠላ ይታጠባሉ።

2. **ማሽኑን በዝቅተኛ ጭነት አጠቁ**
   በጣም በብዙ ሸቀጣቸው የተሞላ የማሽኑ ልብሶች በትክክል እንዳይታጠቡ ያደርጋል እና በጣም ጥሩ እንቅስቃሴውን ያጠፋል። ለልብሶች በነፃ እንዲንቀሳቀሱ በቂ ቦታ ይተዉ።

3. **ለብዙ ዕቃዎች ቀዝቃዛ ውሃ ይጠቀሙ**
    የአሁኑ ዘመናዊ ዲተርጀንቶች በቀዝቃዛ ውሃ በደንብ ያገለግላሉ፣ እናም ለአልባሳዎች ጥሩ ነው። ለብርድ በረድ ያሉ ብዙ ቆሻሻ ለጠቡት ዕቃዎች ብቻ ትኩስ ውሃ ይጠቀሙ።

4. **ሲቻል በአየር ያድሩ**
   ማድረሻው ብዙውን ጊዜ የአልባሳ እንክብካቤው የሚያጠፋው ክፍል ነው። ሲቻል ልብሶችን በአየር ለማደር ስላስቡ፣ በተለያየ የሚያስፈልጉ እቃዎች።

5. **በጥራት ተሃድገው ላንገራቢዎች ይግዙ**
   የብረት ተሃድገው ላንገራቢዎች የልብሶች ቅርጽ ሊያጠላሉ ይችላሉ። የተለፈፉ ወይም የእንጨት ተሃድገው ላንገራቢዎችን ተጠቀሙ።

በዋሽሊንክ፣ የሙያችን አልባሳ ጠበቃ አገልግሎት እነዚህን ምርጥ ዘዴዎችን እና የበለጠውን ያካትታል። ለልብሶችዎ ምርጥ እንክብካቤ እንዲያገኙ ከፍተኛ ጥራት ያለው አካባቢ ተስሚነ ጸደቅ እና ዘመናዊ መሳሪያዎችን እንጠቀማለን።

የመጀመሪያዎን መውሰጃ ዛሬ ይመዝግቡ እና ሙያዊ እንክብካቤ የሚያደርገውን ልዩነት ይመለከቱ።`,
    image: 'https://images.pexels.com/photos/6064476/pexels-photo-6064476.jpeg?auto=compress&w=800',
    category: 'Tips & Guides',
    categoryAm: 'ጠቃሚ ምክሮች',
    author: 'WashLink Laundry Team',
    date: 'Jan 10, 2026',
    readTime: '4 min',
    tags: ['Laundry', 'Tips', 'Fabric Care', 'Maintenance'],
    gradient: 'from-[#F59E0B] to-[#EF4444]'
  },
  {
    id: '3',
    slug: 'eco-friendly-cleaning',
    title: 'Eco-Friendly Cleaning: How WashLink Protects the Environment',
    titleAm: 'የአካባቢ ተስሚነ ጽዳት፡ ዋሽሊንክ አካባቢውን እንዴት ይጠብቃል',
    excerpt: 'Discover our commitment to sustainable practices and eco-friendly cleaning solutions.',
    excerptAm: 'ስለ ዘላቂ ዘዴዎች እና የአካባቢ ተስሚነ ጽዳት መፍትሄዎች ቁርጠኝነታችንን ይወቁ።',
    content: `At WashLink, we believe that exceptional service shouldn't come at the cost of our environment. That's why we've implemented comprehensive eco-friendly practices across all our operations.

**Biodegradable Cleaning Products**
We exclusively use cleaning agents that break down naturally without harming soil or water systems. Our products are free from phosphates, chlorine, and other harmful chemicals commonly found in conventional cleaners.

**Water Conservation Technology**
Our state-of-the-art washing machines use up to 70% less water than traditional home washing machines while delivering superior cleaning results. We also implement water recycling systems in our facilities.

**Energy-Efficient Operations**
All our equipment meets strict energy efficiency standards. From high-speed extractors that reduce drying time to LED lighting in our facilities, we're committed to minimizing our carbon footprint.

**Sustainable Packaging**
We're eliminating single-use plastics from our operations. Your cleaned items are returned in reusable garment bags, and we encourage customers to return these bags for continued use.

**Supporting Local Communities**
By choosing WashLink, you're supporting local service providers who follow our environmental guidelines. Together, we're building a greener future for Ethiopia.

Join us in our mission to keep both your home and our planet clean. Every service you book with WashLink contributes to a more sustainable future.`,
    contentAm: `በዋሽሊንክ፣ ጥሩ አገልግሎት የአካባቢያችንን ዋጋ ሊከፍል እንደማይገባ እናምናለን። በዚህ ምክንያት በሁሉም ስራዎቻችን ዙሪያ ውስብስብ የአካባቢ ተስሚነ ዘዴዎችን አስተግተናል።

**የራስ-በራስ የሚበላሸ የጽዳት ውጤቶች**
   የአፈርን ወይም የውሃ ስርዓቶችን ሳይጎድን በተፈጥሮ የሚበላሹ የጽዳት መሳሪያዎችን ብቻ እንጠቀማለን። ምርቶቻችን ከፎስፌቶች፣ ከክሎሪን እና ከተለመዱ ጽዳቶች ሌሎች ጎጂ ኬሚካሎች ነጻ ናቸው።

**የውሃ መቆጠብ ቴክኖሎጂ**
   ዘመናዊ የማሽኖቻችን ባህሪ ብዙ ቤት የማሽኖች ከ70% ያነሰ ውሃ ይጠቀማሉ፣ እናም የላቀ የጽዳት ውጤቶችን ያመጣሉ። እኛ ደግሞ በመሰረታችን የውሃ ዳግም መጠቀም ስርዓቶችን እናስተግብራለን።

**የኃይል ቆጠብ ስራዎች**
   ሁሉም መሳሪያዎቻችን ጠቅላላ የኃይል ቆጠብ ደረጃዎችን ያሟላሉ። ከከፍተኛ ፍጥነት ማድረሻዎች እስከ መሰረታችን የLED መብራቶች ድረስ፣ የካርቦን እግረኛችንን ለመቀነስ ቁርጠኞች ነን።

**የሚታገድ ማሸግ**
   ከስራዎቻችን ብቸኛ-አጠቃቀም ፕላስቲኮችን እያስወገድን ነው። የረጁ ዕቃዎችዎ በድጋሚ ጥቅም ሊደረግባቸው በሚችል የልብስ ቦርሳ ይመለሳሉ። እናም ይህንን ቦርሳ ለቀጣይ ጥቅም እንዲመለስ እንመክራለን።

**የአካባቢ ማህበረሰቦችን መደገፍ**
   ዋሽሊንክን በመምረጥ፣ የአካባቢ ተስሚነ መመሪያዎቻችንን የሚከተሉ የአካባቢ አገልግሎት አቅራቢዎችን እየደገፉ ነው። አብረን ለኢትዮጵያ የበለጠ አረንጓዴ አስተማማኝ ወደፊት እንገነባለን።

ቤትዎን እና ሰላማችንን ለማጽዳት በተልእኮች መተባበር። በዋሽሊንክ ከያዙት እያንዳንዱ አገልግሎት ለበለጠ ተስሚነ ወደፊት ያግዛል።`,
    image: 'https://images.pexels.com/photos/4107282/pexels-photo-4107282.jpeg?auto=compress&w=800',
    category: 'Sustainability',
    categoryAm: 'ዘላቂነት',
    author: 'WashLink Sustainability Team',
    date: 'Jan 5, 2026',
    readTime: '6 min',
    tags: ['Eco-Friendly', 'Green', 'Sustainability', 'Environment'],
    gradient: 'from-[#10B981] to-[#06B6D4]'
  }
];

interface BlogProps {
  language?: 'en' | 'am';
  showHeader?: boolean;
}

export default function Blog({ language = 'en', showHeader = true }: BlogProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const isAmharic = language === 'am';

  const postsPerPage = 3;
  const totalPages = Math.ceil(blogPosts.length / postsPerPage);
  const currentPosts = blogPosts.slice(
    currentPage * postsPerPage,
    (currentPage + 1) * postsPerPage
  );

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.1 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const t = {
    title: isAmharic ? 'ብሎግ እና ዜና' : 'Blog & News',
    subtitle: isAmharic 
      ? 'ከዋሽሊንክ የቅርብ መረጃዎች፣ ጠቃሚ ምክሮች እና መረጃዎች'
      : 'Latest updates, tips, and stories from WashLink',
    readMore: isAmharic ? 'ተጨማሪ ያንብቡ' : 'Read More',
    by: isAmharic ? 'በ' : 'By',
    minRead: isAmharic ? 'ደቂቃ ያነብባል' : 'min read',
    latest: isAmharic ? 'የቅርብ ጊዜ' : 'Latest',
    viewAll: isAmharic ? 'ሁሉንም ይመልከቱ' : 'View All',
    back: isAmharic ? 'ወደ ኋላ' : 'Back to Blog',
    prev: isAmharic ? 'ያለፈው' : 'Previous',
    next: isAmharic ? 'ቀጣይ' : 'Next'
  };

  if (selectedPost) {
    return (
      <div className="min-h-screen bg-gray-900/50 py-8 md:py-16">
        <div className="container mx-auto px-4 max-w-4xl">
          <button
            onClick={() => setSelectedPost(null)}
            className="mb-6 flex items-center gap-2 text-white/60 hover:text-[#10B981] transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
            {t.back}
          </button>

          <article className="bg-white/5 backdrop-blur-xl rounded-[2rem] border border-white/10 overflow-hidden">
            <div className="h-[250px] md:h-[400px] relative">
              <img
                src={selectedPost.image}
                alt={isAmharic ? selectedPost.titleAm : selectedPost.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/50 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10">
                <span className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r ${selectedPost.gradient || 'from-[#10B981] to-[#3B82F6]'} text-white text-sm font-bold mb-4`}>
                  {isAmharic ? selectedPost.categoryAm : selectedPost.category}
                </span>
                <h1 className="text-2xl md:text-4xl font-bold text-white leading-tight">
                  {isAmharic ? selectedPost.titleAm : selectedPost.title}
                </h1>
              </div>
            </div>

            <div className="p-6 md:p-10">
              <div className="flex items-center gap-6 text-white/50 text-sm mb-8 pb-8 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4" />
                  <span>{t.by} {selectedPost.author}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  <span>{selectedPost.date}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  <span>{selectedPost.readTime} {t.minRead}</span>
                </div>
              </div>

              <div className="prose prose-invert prose-lg max-w-none">
                <div className="text-white/80 leading-relaxed whitespace-pre-line">
                  {isAmharic ? selectedPost.contentAm : selectedPost.content}
                </div>
              </div>

              <div className="mt-10 pt-8 border-t border-white/10">
                <div className="flex items-center gap-2 flex-wrap">
                  <Tag className="w-4 h-4 text-white/40" />
                  {selectedPost.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 rounded-full bg-white/5 text-white/60 text-sm border border-white/10"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </article>
        </div>
      </div>
    );
  }

  return (
    <section
      ref={sectionRef}
      id="blog"
      className="py-16 md:py-24 relative overflow-hidden"
    >
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#10B981]/5 to-transparent" />

      <div className="container mx-auto px-4 relative z-10">
        {/* Header - only show when showHeader is true */}
        {showHeader && (
          <div className={`text-center mb-12 md:mb-16 transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-[#10B981]/10 to-[#3B82F6]/10 text-[#10B981] font-bold text-sm border border-[#10B981]/20 mb-6">
              <BookOpen className="w-4 h-4" />
              {t.latest}
            </span>
            <h2 className="text-3xl md:text-5xl font-bold text-white mb-4">
              {isAmharic ? (
                <>
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#10B981] to-[#3B82F6]">ብሎግ</span> እና ዜና
                </>
              ) : (
                <>
                  Blog & <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#10B981] to-[#3B82F6]">News</span>
                </>
              )}
            </h2>
            <p className="text-white/60 max-w-2xl mx-auto">
              {t.subtitle}
            </p>
          </div>
        )}

        {/* Blog Grid */}
        <div className={`grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10 transition-all duration-1000 delay-200 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
          {currentPosts.map((post, index) => (
            <article
              key={post.id}
              className="group relative bg-white/5 backdrop-blur-sm rounded-[1.5rem] border border-white/10 overflow-hidden hover:border-white/20 transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl cursor-pointer"
              onClick={() => setSelectedPost(post)}
              style={{ transitionDelay: `${index * 100}ms` }}
            >
              {/* Image */}
              <div className="relative h-[200px] overflow-hidden">
                <img
                  src={post.image}
                  alt={isAmharic ? post.titleAm : post.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-gray-900/80 to-transparent" />
                <span className="absolute top-4 left-4 inline-flex items-center px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-white text-xs font-bold border border-white/20">
                  {isAmharic ? post.categoryAm : post.category}
                </span>
              </div>

              {/* Content */}
              <div className="p-6">
                <div className="flex items-center gap-4 text-white/40 text-xs mb-3">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {post.date}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {post.readTime} {t.minRead}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-white mb-3 line-clamp-2 group-hover:text-[#10B981] transition-colors">
                  {isAmharic ? post.titleAm : post.title}
                </h3>

                <p className="text-white/50 text-sm line-clamp-3 mb-4">
                  {isAmharic ? post.excerptAm : post.excerpt}
                </p>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-white/40">{post.author}</span>
                  <span className="inline-flex items-center gap-1 text-[#10B981] text-sm font-medium group-hover:gap-2 transition-all">
                    {t.readMore}
                    <ArrowRight className="w-4 h-4" />
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-3">
            <button
              onClick={() => setCurrentPage(p => Math.max(0, p - 1))}
              disabled={currentPage === 0}
              className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white/60 hover:text-white hover:border-white/20 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i}
                onClick={() => setCurrentPage(i)}
                className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-medium transition-all ${
                  currentPage === i
                    ? 'bg-gradient-to-r from-[#10B981] to-[#3B82F6] text-white'
                    : 'bg-white/5 border border-white/10 text-white/60 hover:text-white'
                }`}
              >
                {i + 1}
              </button>
            ))}

            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages - 1, p + 1))}
              disabled={currentPage === totalPages - 1}
              className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white/60 hover:text-white hover:border-white/20 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
