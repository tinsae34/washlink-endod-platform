import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Import language files
import enTranslations from '../locales/en.json';
import amTranslations from '../locales/am.json';
import omTranslations from '../locales/om.json';
import tiTranslations from '../locales/ti.json';
import soTranslations from '../locales/so.json';

export type Language = 'en' | 'am' | 'om' | 'ti' | 'so';

export interface LanguageInfo {
  code: Language;
  name: string;
  nativeName: string;
  flag: string;
  rtl?: boolean;
}

export const SUPPORTED_LANGUAGES: LanguageInfo[] = [
  {
    code: 'en',
    name: 'English',
    nativeName: 'En',
    flag: '🇺🇸'
  },
  {
    code: 'am',
    name: 'Amharic',
    nativeName: 'አማርኛ',
    flag: '🇪🇹'
  },
  {
    code: 'om',
    name: 'Oromo',
    nativeName: ' AO',
    flag: '🇪🇹'
  },
  {
    code: 'ti',
    name: 'Tigrinya',
    nativeName: 'ትግርኛ',
    flag: '🇪🇹'
  },
  {
    code: 'so',
    name: 'Somali',
    nativeName: 'Soomaali',
    flag: '🇸🇴'
  }
];

const translations = {
  en: enTranslations,
  am: amTranslations,
  om: omTranslations,
  ti: tiTranslations,
  so: soTranslations
};

interface LanguageContextType {
  language: Language;
  setLanguage: (language: Language) => Promise<void>;
  t: (key: string, params?: Record<string, string | number>) => string;
  currentLanguageInfo: LanguageInfo;
  supportedLanguages: LanguageInfo[];
  isLoading: boolean;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

interface LanguageProviderProps {
  children: ReactNode;
}

export const LanguageProvider: React.FC<LanguageProviderProps> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>('en');
  const [isLoading, setIsLoading] = useState(true);

  // Load saved language on app start
  useEffect(() => {
    loadSavedLanguage();
  }, []);

  const loadSavedLanguage = async () => {
    try {
      console.log('Loading saved language...');
      const savedLanguage = await AsyncStorage.getItem('selectedLanguage');
      console.log('Saved language:', savedLanguage);
      if (savedLanguage && SUPPORTED_LANGUAGES.some(lang => lang.code === savedLanguage)) {
        setLanguageState(savedLanguage as Language);
        console.log('Language set to:', savedLanguage);
      } else {
        console.log('No saved language found, using default: en');
      }
    } catch (error) {
      console.error('Error loading saved language:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const setLanguage = async (newLanguage: Language) => {
    try {
      console.log('Setting language to:', newLanguage);
      setLanguageState(newLanguage);
      await AsyncStorage.setItem('selectedLanguage', newLanguage);
      console.log('Language saved to AsyncStorage');
    } catch (error) {
      console.error('Error saving language:', error);
    }
  };

  const t = (key: string, params?: Record<string, string | number>): string => {
    const keys = key.split('.');
    let value: any = translations[language];
    
    for (const k of keys) {
      if (value && typeof value === 'object' && k in value) {
        value = value[k];
      } else {
        // Fallback to English if translation not found
        value = translations.en;
        for (const fallbackKey of keys) {
          if (value && typeof value === 'object' && fallbackKey in value) {
            value = value[fallbackKey];
          } else {
            return key; // Return key if not found in any language
          }
        }
        break;
      }
    }
    
    if (typeof value !== 'string') {
      return key;
    }
    
    // Replace parameters in translation
    if (params) {
      return value.replace(/\{\{(\w+)\}\}/g, (match, paramKey) => {
        return params[paramKey]?.toString() || match;
      });
    }
    
    return value;
  };

  const currentLanguageInfo = SUPPORTED_LANGUAGES.find(lang => lang.code === language) || SUPPORTED_LANGUAGES[0];

  const value: LanguageContextType = {
    language,
    setLanguage,
    t,
    currentLanguageInfo,
    supportedLanguages: SUPPORTED_LANGUAGES,
    isLoading
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

// Hook for getting translations with type safety
export const useTranslation = () => {
  const { t } = useLanguage();
  return { t };
};

// Utility function to get nested translation keys
export const getTranslationKey = (section: string, key: string): string => {
  return `${section}.${key}`;
};
