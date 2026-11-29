import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  FlatList,
  StyleSheet,
  Alert,
  Dimensions,
} from 'react-native';
import { Globe, Check, ChevronDown, Languages, X } from 'lucide-react-native';
import { useLanguage, LanguageInfo } from '../context/LanguageContext';

interface LanguageSelectorProps {
  variant?: 'dropdown' | 'modal' | 'inline';
  showFlag?: boolean;
  showNativeName?: boolean;
  style?: any;
}

const { width } = Dimensions.get('window');

const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  variant = 'dropdown',
  showFlag = true,
  showNativeName = true,
  style
}) => {
  const { language, setLanguage, currentLanguageInfo, supportedLanguages, isLoading } = useLanguage();
  const [isModalVisible, setIsModalVisible] = useState(false);

  // Don't render if still loading
  if (isLoading) {
    return (
      <View style={[styles.selectorButton, style]}>
        <Globe size={20} color="#6B7280" />
        <Text style={styles.selectorText}>Loading...</Text>
      </View>
    );
  }

  const handleLanguageChange = async (newLanguage: LanguageInfo) => {
    try {
      console.log('Changing language to:', newLanguage.code);
      await setLanguage(newLanguage.code);
      setIsModalVisible(false);
      console.log('Language changed successfully');
    } catch (error) {
      console.error('Error changing language:', error);
      Alert.alert('Error', 'Failed to change language. Please try again.');
    }
  };

  const renderLanguageItem = ({ item }: { item: LanguageInfo }) => (
    <TouchableOpacity
      style={[
        styles.languageItem,
        language === item.code && styles.selectedLanguageItem
      ]}
      onPress={() => handleLanguageChange(item)}
    >
      <View style={styles.languageItemContent}>
        {showFlag && (
          <Text style={styles.flag}>{item.flag}</Text>
        )}
        <View style={styles.languageTextContainer}>
          <Text style={[
            styles.languageName,
            language === item.code && styles.selectedLanguageText
          ]}>
            {item.name}
          </Text>
          {showNativeName && (
            <Text style={[
              styles.nativeName,
              language === item.code && styles.selectedNativeText
            ]}>
              {item.nativeName}
            </Text>
          )}
        </View>
        {language === item.code && (
          <Check size={24} color="#3B82F6" />
        )}
      </View>
    </TouchableOpacity>
  );

  if (variant === 'modal') {
    return (
      <>
        <TouchableOpacity
          style={[styles.selectorButton, style]}
          onPress={() => setIsModalVisible(true)}
        >
          <Globe size={20} color="#6B7280" />
          <Text style={styles.selectorText}>{currentLanguageInfo.nativeName}</Text>
          <ChevronDown size={16} color="#6B7280" />
        </TouchableOpacity>

        <Modal
          visible={isModalVisible}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setIsModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
              <View style={styles.modalTitleContainer}>
                <Languages size={24} color="#3B82F6" />
                <Text style={styles.modalTitle}>Select Language</Text>
              </View>
              <TouchableOpacity
                onPress={() => setIsModalVisible(false)}
                style={styles.closeButton}
              >
                <X size={24} color="#6B7280" />
              </TouchableOpacity>
              </View>

              <FlatList
                data={supportedLanguages}
                renderItem={renderLanguageItem}
                keyExtractor={(item) => item.code}
                style={styles.languageList}
                showsVerticalScrollIndicator={false}
              />

              <View style={styles.modalFooter}>
                <View style={styles.infoContainer}>
                  <Globe size={16} color="#3B82F6" />
                  <Text style={styles.infoText}>
                    Language settings are saved automatically
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </Modal>
      </>
    );
  }

  if (variant === 'inline') {
    return (
      <View style={[styles.inlineContainer, style]}>
        {supportedLanguages.map((lang) => (
          <TouchableOpacity
            key={lang.code}
            style={[
              styles.inlineButton,
              language === lang.code && styles.selectedInlineButton
            ]}
            onPress={() => handleLanguageChange(lang)}
          >
            {showFlag && <Text style={styles.inlineFlag}>{lang.flag}</Text>}
            <Text style={[
              styles.inlineText,
              language === lang.code && styles.selectedInlineText
            ]}>
              {lang.nativeName}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  }

  // Default dropdown variant
  return (
    <>
      <TouchableOpacity
        style={[styles.selectorButton, style]}
        onPress={() => setIsModalVisible(true)}
      >
        <Globe size={20} color="#6B7280" />
        <Text style={styles.selectorText}>{currentLanguageInfo.nativeName}</Text>
        <ChevronDown size={16} color="#6B7280" />
      </TouchableOpacity>

      <Modal
        visible={isModalVisible}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setIsModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setIsModalVisible(false)}
        >
          <View style={styles.dropdownContent}>
            {supportedLanguages.map((lang) => (
              <TouchableOpacity
                key={lang.code}
                style={[
                  styles.dropdownItem,
                  language === lang.code && styles.selectedDropdownItem
                ]}
                onPress={() => handleLanguageChange(lang)}
              >
                {showFlag && <Text style={styles.dropdownFlag}>{lang.flag}</Text>}
                <View style={styles.dropdownTextContainer}>
                  <Text style={[
                    styles.dropdownText,
                    language === lang.code && styles.selectedDropdownText
                  ]}>
                    {lang.name}
                  </Text>
                  {showNativeName && (
                    <Text style={[
                      styles.dropdownNativeText,
                      language === lang.code && styles.selectedDropdownNativeText
                    ]}>
                      {lang.nativeName}
                    </Text>
                  )}
                </View>
                {language === lang.code && (
                  <Check size={16} color="#3B82F6" />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  selectorButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  selectorText: {
    marginLeft: 8,
    marginRight: 4,
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 16,
    width: width * 0.9,
    maxHeight: '80%',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  modalTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginLeft: 8,
  },
  closeButton: {
    padding: 4,
  },
  languageList: {
    maxHeight: 300,
  },
  languageItem: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  selectedLanguageItem: {
    backgroundColor: '#EBF8FF',
  },
  languageItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  flag: {
    fontSize: 24,
    marginRight: 12,
  },
  languageTextContainer: {
    flex: 1,
  },
  languageName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  selectedLanguageText: {
    color: '#1E40AF',
  },
  nativeName: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 2,
  },
  selectedNativeText: {
    color: '#3B82F6',
  },
  modalFooter: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  infoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EBF8FF',
    padding: 12,
    borderRadius: 8,
  },
  infoText: {
    fontSize: 12,
    color: '#1E40AF',
    marginLeft: 8,
    flex: 1,
  },
  inlineContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  inlineButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#F3F4F6',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  selectedInlineButton: {
    backgroundColor: '#3B82F6',
    borderColor: '#3B82F6',
  },
  inlineFlag: {
    fontSize: 16,
    marginRight: 6,
  },
  inlineText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#374151',
  },
  selectedInlineText: {
    color: 'white',
  },
  dropdownContent: {
    backgroundColor: 'white',
    borderRadius: 12,
    marginTop: 8,
    marginRight: 8,
    minWidth: 200,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  selectedDropdownItem: {
    backgroundColor: '#EBF8FF',
  },
  dropdownFlag: {
    fontSize: 20,
    marginRight: 12,
  },
  dropdownTextContainer: {
    flex: 1,
  },
  dropdownText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  selectedDropdownText: {
    color: '#1E40AF',
  },
  dropdownNativeText: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  selectedDropdownNativeText: {
    color: '#3B82F6',
  },
});

export default LanguageSelector;
