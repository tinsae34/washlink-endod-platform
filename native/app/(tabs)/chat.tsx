import React, { useState, useRef, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  FlatList,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useLanguage } from '@/context/LanguageContext';
import { Send, MessageCircle, HelpCircle } from 'lucide-react-native';

const { width } = Dimensions.get('window');

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
}

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  questionAm: string;
  answerAm: string;
}

const FAQ_DATA: FAQItem[] = [
  {
    id: '1',
    question: 'How do I place an order?',
    questionAm: 'ትዕዛዝ እንዴት ልሰጥ?',
    answer: 'Select a service category (Laundry, Car Wash, Home Cleaning, etc.), choose your preferred provider or let us assign one, select the items/services you need, add them to cart, and proceed to checkout. You can pay via Chapa or cash on delivery.',
    answerAm: 'የአገልግሎት ምድብ ይምረጡ (ማጠቢያ፣ የመኪና ጠበብ፣ የቤት ማጽዳት፣ ወዘተ)፣ የሚወደዱትን አቅራቢ ይምረጡ ወይም እኛ እንመድብልዎ፣ የሚፈልጉትን እቃዎች/አገልግሎቶች ይምረጡ፣ ወደ ጋር ይጨምሩ፣ እና ወደ ክፍያ ይሂዱ። በChapa ወይም በክፍያ ጊዜ ጥሬ ገንዘብ መክፈል ይችላሉ።',
  },
  {
    id: '2',
    question: 'What are the delivery options?',
    questionAm: 'የማድረስ ምርጫዎቹ ምንድን ናቸው?',
    answer: 'We offer pickup and delivery services for laundry and most cleaning services. Our drivers will collect your items and return them cleaned at your preferred time. You can track your order status in real-time.',
    answerAm: 'ለማጠቢያ እና ለብዙዎቹ የማጽዳት አገልግሎቶች መረብ መወሰድ እና ማድረስ እናቀርባለን። ዘሮቻችን እቃዎችዎን ይወስዳሉ እና በሚፈልጉት ጊዜ በማጽዳት ይመልሳሉ። የትዕዛዝዎን ሁኔታ በእውነተኛ ጊዜ መከታተል ይችላሉ።',
  },
  {
    id: '3',
    question: 'How long does laundry take?',
    questionAm: 'ማጠቢያ ምን ያህል ጊዜ ይወስዳል?',
    answer: 'Standard laundry service takes 24-48 hours. Express service is available for same-day delivery with premium providers. The exact time depends on the provider and service type you select.',
    answerAm: 'መደበኛ የማጠቢያ አገልግሎት 24-48 ሰዓታት ይወስዳል። ከፕሪሚየም አቅራቢዎች ጋር በአንደኛው ቀን ማድረስ የሚያስችል ፈጣን አገልግሎት ይገኛል። ትክክለኛው ጊዜ የሚወሰደው በምትመርጡት አቅራቢ እና በአገልግሎት አይነት ነው።',
  },
  {
    id: '4',
    question: 'What payment methods are accepted?',
    questionAm: 'ምን አይነት የክፍያ ዘዴዎች ይቀበላሉ?',
    answer: 'We accept payments through Chapa (Telebirr, CBE Birr, Amole, etc.) for secure online transactions. Cash on delivery is also available for most services.',
    answerAm: 'ለደህና የመስመር ላይ ግብይቶች በChapa (Telebirr፣ CBE Birr፣ Amole፣ ወዘተ) መክፈል እንቀበላለን። ለብዙዎቹ አገልግሎቶች በክፍያ ጊዜ ጥሬ ገንዘብ መክፈል ይገኛል።',
  },
  {
    id: '5',
    question: 'How do I track my order?',
    questionAm: 'ትዕዛዜን እንዴት መከታተል እችላለሁ?',
    answer: 'Go to the Orders tab to see all your active and past orders. Each order shows real-time status: pending, assigned, in progress, ready for pickup, out for delivery, and completed.',
    answerAm: 'የእርስዎን ንቁ እና ያለፉ ትዕዛዞች ለማየት ወደ ትዕዛዞች ትር ይሂዱ። እያንዳንዱ ትዕዛዝ በእውነተኛ ጊዜ ሁኔታ ያሳያል፡ የቆየ፣ የተመደበ፣ በሂደት ላይ፣ ለመረብ ዝግጁ፣ ለማድረስ ወጥቷል፣ እና ተጠናቋል።',
  },
  {
    id: '6',
    question: 'Can I schedule a service for later?',
    questionAm: 'አገልግሎት ለኋላ ጊዜ መያዝ እችላለሁ?',
    answer: 'Yes! When placing an order, you can select your preferred pickup/delivery date and time. Our system will match you with available providers for your chosen slot.',
    answerAm: 'አዎ! ሲሰሩ ምርጥዎ የሆነውን የመረብ/ማድረስ ቀን እና ሰዓት መምረጥ ይችላሉ። ስርዓታችን ከዚህ ሰዓት ጋር የሚስማሙ አቅራቢዎች ያስተናግድዎታል።',
  },
  {
    id: '7',
    question: 'What if I\'m not satisfied with the service?',
    questionAm: 'ከአገልግሎቱ አልተደሰትኩም?',
    answer: 'Customer satisfaction is our priority. If you\'re not happy with the service, please report within 24 hours through this chat or contact our support team. We offer re-service or refunds based on the issue.',
    answerAm: 'የደንበኛ ደስታ ቅድሚያችን ነው። ከአገልግሎቱ ካልተደሰቱ፣ እባክዎ በ24 ሰዓታት ውስጥ በዚህ ቻት ያስታውቁን ወይም የድጋፍ ቡድናችንን ያግኙ። በችግሩ መሰረት እንደገና አገልግሎት ወይም ተመላሽ ገንዘብ እናቀርባለን።',
  },
  {
    id: '8',
    question: 'Are the cleaning products safe?',
    questionAm: 'የማጽዳት ቁሳቁሶች ደህናኛ ናቸው?',
    answer: 'Yes, our premium providers use eco-friendly and safe cleaning products. For specialized requirements (baby-safe, hypoallergenic), please mention in the order notes.',
    answerAm: 'አዎ፣ የእኛ ፕሪሚየም አቅራቢዎች የአካባቢ ወዳድ እና ደህናኛ የማጽዳት ቁሳቁሶችን ይጠቀማሉ። ልዩ ፍላጎቶች (ለህጻናት ደህናኛ፣ ከአለርጂ ነፃ)፣ እባክዎ በትዕዛዝ ማስታወሻዎች ውስጥ ያስታውቁ።',
  },
];

const WELCOME_MESSAGE_EN = 'Hello! 👋 Welcome to WashLink. I\'m here to help you with any questions about our laundry, cleaning, and home services. You can also browse our FAQ below.';
const WELCOME_MESSAGE_AM = 'ሰላም! 👋 ወደ WashLink እንኳን በደህና መጡ። ስለ ማጠቢያ፣ ማጽዳት እና የቤት አገልግሎቶቻችን ማንኛውም ጥያቄ ለመመለስ እዚህ ተገኝቻለሁ። በታች FAQ ማየትም ይችላሉ።';

export default function ChatScreen() {
  const { t, language } = useLanguage();
  const isAmharic = language === 'am';
  
  const welcomeMessage: Message = {
    id: 'welcome',
    text: isAmharic ? WELCOME_MESSAGE_AM : WELCOME_MESSAGE_EN,
    isUser: false,
    timestamp: new Date(),
  };
  
  const [messages, setMessages] = useState<Message[]>([welcomeMessage]);
  const [inputText, setInputText] = useState('');
  const [expandedFAQ, setExpandedFAQ] = useState<string | null>(null);
  const flatListRef = useRef<FlatList>(null);

  const faqData = useMemo(() => {
    return FAQ_DATA.map(faq => ({
      id: faq.id,
      question: isAmharic ? faq.questionAm : faq.question,
      answer: isAmharic ? faq.answerAm : faq.answer,
    }));
  }, [isAmharic]);

  const handleSend = () => {
    if (!inputText.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputText.trim(),
      isUser: true,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText('');

    // Simulate bot response
    setTimeout(() => {
      const botResponse = getBotResponse(userMessage.text, isAmharic);
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: botResponse,
        isUser: false,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, botMessage]);
    }, 1000);
  };

  const getBotResponse = (userText: string, isAm: boolean): string => {
    const lowerText = userText.toLowerCase();
    
    if (lowerText.includes('order') || lowerText.includes('place') || lowerText.includes('how do i')) {
      return isAm 
        ? 'ትዕዛዝ ለመስጠት፡ 1) የአገልግሎት ምድብ ይምረጡ፣ 2) አቅራቢ ይምረጡ ወይም እኛ እንመድብልዎ፣ 3) እቃዎችን ወደ ጋር ይጨምሩ፣ 4) ይክፍሉ። እና ያ ሁሉ ነው! 🧺'
        : 'To place an order: 1) Select a service category, 2) Choose a provider or let us assign one, 3) Add items to cart, 4) Checkout and pay. Easy as that! 🧺';
    }
    if (lowerText.includes('price') || lowerText.includes('cost') || lowerText.includes('how much') || lowerText.includes('ትክክለኛ') || lowerText.includes('ዋጋ')) {
      return isAm
        ? 'ዋጋዎች በአገልግሎት አይነት እና አቅራቢ ይለያያሉ። ማጠቢያ ከETB 15/እቃ፣ የመኪና ጠበብ ከETB 200፣ እና የቤት ማጽዳት ከETB 500 ጀምሮ። ዝርዝር ዋጋ ለማየት መተግበሪያውን ይመልከቱ! 💰'
        : 'Prices vary by service type and provider. Laundry starts from ETB 15/item, car wash from ETB 200, and home cleaning from ETB 500. Check the app for detailed pricing! 💰';
    }
    if (lowerText.includes('delivery') || lowerText.includes('pickup') || lowerText.includes('time') || lowerText.includes('ሰዓት') || lowerText.includes('ማድረስ')) {
      return isAm
        ? 'መደበኛ ማድረስ 24-48 ሰዓታት ይወስዳል። ከተመረጡ ፕሪሚየም አቅራቢዎች ጋር በአንደኛው ቀን የሚደርስ ፈጣን አገልግሎት ይገኛል። ለሁሉም ትዕዛዞች በእውነተኛ ጊዜ መከታተያ ያገኛሉ! 🚚'
        : 'Standard delivery is 24-48 hours. Express same-day service available with select premium providers. You\'ll get real-time tracking for all orders! 🚚';
    }
    if (lowerText.includes('pay') || lowerText.includes('payment') || lowerText.includes('ክፍያ')) {
      return isAm
        ? 'ለመስመር ላይ ክፍያዎች Chapa (Telebirr፣ CBE Birr፣ Amole) እንቀበላለን። ለብዙዎቹ አገልግሎቶች በክፍያ ጊዜ ጥሬ ገንዘብ መክፈል ይገኛል። ግብይቶችዎ ደህናኛ ናቸው! 💳'
        : 'We accept Chapa (Telebirr, CBE Birr, Amole) for online payments, and cash on delivery for most services. Your transactions are secure! 💳';
    }
    if (lowerText.includes('cancel') || lowerText.includes('refund') || lowerText.includes('መሰረዝ') || lowerText.includes('ተመላሽ')) {
      return isAm
        ? 'ትዕዛዞችን ከአቅራቢ ከመቀበላቸው በፊት መሰረዝ ይችላሉ። ተመላሽ ገንዘቦች በ3-5 የስራ ቀናት ውስጥ ይሰራሉ። እርዳታ ለማግኘት ድጋፍን ያግኙ! 📞'
        : 'You can cancel orders before they\'re accepted by a provider. Refunds are processed within 3-5 business days. Contact support for assistance! 📞';
    }
    if (lowerText.includes('help') || lowerText.includes('support') || lowerText.includes('contact') || lowerText.includes('እርዳታ') || lowerText.includes('ድጋፍ')) {
      return isAm
        ? 'ለአስቸኳይ እርዳታ የድጋፍ መስክአችንን ይደውሉ ወይም Telegram bot @WashLinkBot ይጠቀሙ። ከሰኞ-ቅዳሜ፣ ከጠዋት 2:00-ምሽት 8:00 ተገኝተናል! 🌟'
        : 'For immediate help, call our support line or use the Telegram bot @WashLinkBot. We\'re available Monday-Saturday, 8AM-8PM! 🌟';
    }
    
    return isAm
      ? 'ለመልእክትዎ እናመሰግናለን! ለዝርዝር እርዳታ፣ እባክዎ በታች ያለውን FAQ ይመልከቱ ወይም የድጋፍ ቡድናችንን ያግኙ። ለማገዝ እዚህ ተገኝተናል! 😊'
      : 'Thanks for your message! For detailed assistance, please check our FAQ below or contact our support team. We\'re here to help! 😊';
  };

  const toggleFAQ = (id: string) => {
    setExpandedFAQ(expandedFAQ === id ? null : id);
  };

  const renderMessage = ({ item }: { item: Message }) => (
    <View style={[styles.messageRow, item.isUser ? styles.userRow : styles.botRow]}>
      {!item.isUser && (
        <View style={styles.avatarContainer}>
          <LinearGradient
            colors={['#10B981', '#059669']}
            style={styles.avatar}
          >
            <Ionicons name="logo-whatsapp" size={16} color="#ffffff" />
          </LinearGradient>
        </View>
      )}
      <View style={[styles.messageBubble, item.isUser ? styles.userBubble : styles.botBubble]}>
        <Text style={[styles.messageText, item.isUser ? styles.userText : styles.botText]}>
          {item.text}
        </Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <LinearGradient
        colors={['#10B981', '#3B82F6']}
        style={styles.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.headerContent}>
          <MessageCircle color="#ffffff" size={28} />
          <Text style={styles.headerTitle}>{isAmharic ? 'የWashLink ድጋፍ' : 'WashLink Support'}</Text>
        </View>
        <Text style={styles.headerSubtitle}>{isAmharic ? 'በብዙ ሰዓታት ውስጥ እንመልሳለን' : 'We typically reply within minutes'}</Text>
      </LinearGradient>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messagesList}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
        />

        {/* FAQ Section */}
        <View style={styles.faqSection}>
          <View style={styles.faqHeader}>
            <HelpCircle size={20} color="#10B981" />
            <Text style={styles.faqTitle}>{isAmharic ? 'በየጊዜው የሚጠየቁ ጥያቄዎች' : 'Frequently Asked Questions'}</Text>
          </View>
          <ScrollView 
            style={styles.faqList}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 8 }}
          >
            {faqData.map((faq) => (
              <TouchableOpacity
                key={faq.id}
                style={styles.faqItem}
                onPress={() => toggleFAQ(faq.id)}
                activeOpacity={0.7}
              >
                <View style={styles.faqQuestionRow}>
                  <Text style={styles.faqQuestion}>{faq.question}</Text>
                  <Ionicons
                    name={expandedFAQ === faq.id ? 'chevron-up' : 'chevron-down'}
                    size={18}
                    color="#10B981"
                  />
                </View>
                {expandedFAQ === faq.id && (
                  <Text style={styles.faqAnswer}>{faq.answer}</Text>
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Input Area */}
        <View style={styles.inputContainer}>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              placeholder={isAmharic ? 'መልእክትዎን ይጻፉ...' : 'Type your message...'}
              placeholderTextColor="#9CA3AF"
              value={inputText}
              onChangeText={setInputText}
              multiline
              maxLength={500}
            />
            <TouchableOpacity
              style={[styles.sendButton, !inputText.trim() && styles.sendButtonDisabled]}
              onPress={handleSend}
              disabled={!inputText.trim()}
            >
              <LinearGradient
                colors={inputText.trim() ? ['#10B981', '#059669'] : ['#D1D5DB', '#9CA3AF']}
                style={styles.sendButtonGradient}
              >
                <Send size={20} color="#ffffff" />
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#ffffff',
  },
  headerSubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.85)',
    marginTop: 4,
    marginLeft: 40,
  },
  keyboardView: {
    flex: 1,
  },
  messagesList: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  messageRow: {
    flexDirection: 'row',
    marginBottom: 12,
    alignItems: 'flex-end',
  },
  userRow: {
    justifyContent: 'flex-end',
  },
  botRow: {
    justifyContent: 'flex-start',
  },
  avatarContainer: {
    marginRight: 8,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  messageBubble: {
    maxWidth: width * 0.75,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
  },
  userBubble: {
    backgroundColor: '#10B981',
    borderBottomRightRadius: 4,
  },
  botBubble: {
    backgroundColor: '#ffffff',
    borderBottomLeftRadius: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  messageText: {
    fontSize: 14,
    lineHeight: 20,
  },
  userText: {
    color: '#ffffff',
  },
  botText: {
    color: '#1F2937',
  },
  faqSection: {
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    maxHeight: 220,
  },
  faqHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#F0FDF4',
  },
  faqTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#064E3B',
  },
  faqList: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  faqItem: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  faqQuestionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  faqQuestion: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    flex: 1,
    marginRight: 8,
  },
  faqAnswer: {
    fontSize: 13,
    color: '#4B5563',
    marginTop: 8,
    lineHeight: 18,
  },
  inputContainer: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 28,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: '#1F2937',
    maxHeight: 80,
    paddingVertical: 8,
  },
  sendButton: {
    marginLeft: 8,
  },
  sendButtonDisabled: {
    opacity: 0.6,
  },
  sendButtonGradient: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
