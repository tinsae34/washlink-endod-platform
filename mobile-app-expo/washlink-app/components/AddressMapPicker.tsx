import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
  TextInput,
  Platform,
  Alert,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';
import { LinearGradient } from 'expo-linear-gradient';
import { MapPin, Navigation, X, Check, Search } from 'lucide-react-native';

interface AddressMapPickerProps {
  visible: boolean;
  onClose: () => void;
  onSelectAddress: (address: string, latitude: number, longitude: number) => void;
  title: string;
  initialAddress?: string;
}

const AddressMapPicker: React.FC<AddressMapPickerProps> = ({
  visible,
  onClose,
  onSelectAddress,
  title,
  initialAddress = '',
}) => {
  const [region, setRegion] = useState({
    latitude: 9.0320, // Addis Ababa default
    longitude: 38.7469,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  });
  const [markerPosition, setMarkerPosition] = useState({
    latitude: 9.0320,
    longitude: 38.7469,
  });
  const [address, setAddress] = useState(initialAddress);
  const [loading, setLoading] = useState(false);
  const [gettingLocation, setGettingLocation] = useState(false);
  const mapRef = useRef<MapView>(null);

  useEffect(() => {
    if (visible) {
      requestLocationPermission();
    }
  }, [visible]);

  const requestLocationPermission = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        getCurrentLocation();
      } else {
        Alert.alert(
          'Permission Required',
          'Location permission is needed to show your current location on the map.'
        );
      }
    } catch (error) {
      console.error('Error requesting location permission:', error);
    }
  };

  const getCurrentLocation = async () => {
    try {
      setGettingLocation(true);
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const newRegion = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        latitudeDelta: 0.005,
        longitudeDelta: 0.005,
      };

      setRegion(newRegion);
      setMarkerPosition({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });

      // Animate to current location
      mapRef.current?.animateToRegion(newRegion, 1000);

      // Get address from coordinates
      await reverseGeocode(location.coords.latitude, location.coords.longitude);
    } catch (error) {
      console.error('Error getting current location:', error);
      Alert.alert('Error', 'Failed to get current location. Please try again.');
    } finally {
      setGettingLocation(false);
    }
  };

  const reverseGeocode = async (latitude: number, longitude: number) => {
    try {
      setLoading(true);
      const result = await Location.reverseGeocodeAsync({
        latitude,
        longitude,
      });

      if (result && result.length > 0) {
        const location = result[0];
        const addressParts = [
          location.name,
          location.street,
          location.district,
          location.city,
          location.region,
          location.country,
        ].filter(Boolean);

        const formattedAddress = addressParts.join(', ');
        setAddress(formattedAddress);
      }
    } catch (error) {
      console.error('Error reverse geocoding:', error);
      setAddress(`Lat: ${latitude.toFixed(6)}, Lng: ${longitude.toFixed(6)}`);
    } finally {
      setLoading(false);
    }
  };

  const handleMapPress = (event: any) => {
    const { latitude, longitude } = event.nativeEvent.coordinate;
    setMarkerPosition({ latitude, longitude });
    reverseGeocode(latitude, longitude);
  };

  const handleConfirm = () => {
    if (!address.trim()) {
      Alert.alert('Error', 'Please select a location on the map');
      return;
    }
    onSelectAddress(address, markerPosition.latitude, markerPosition.longitude);
    onClose();
  };

  const handleAddressChange = (text: string) => {
    setAddress(text);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        {/* Header */}
        <LinearGradient
          colors={['#10B981', '#059669']}
          style={styles.header}
        >
          <View style={styles.headerContent}>
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <X color="#ffffff" size={24} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>{title}</Text>
            <View style={styles.placeholder} />
          </View>
        </LinearGradient>

        {/* Map */}
        <View style={styles.mapContainer}>
          <MapView
            ref={mapRef}
            style={styles.map}
            region={region}
            onRegionChangeComplete={setRegion}
            onPress={handleMapPress}
            showsUserLocation
            showsMyLocationButton={false}
            showsCompass
            toolbarEnabled={false}
          >
            <Marker
              coordinate={markerPosition}
              draggable
              onDragEnd={(e) => {
                const { latitude, longitude } = e.nativeEvent.coordinate;
                setMarkerPosition({ latitude, longitude });
                reverseGeocode(latitude, longitude);
              }}
            >
              <View style={styles.markerContainer}>
                <View style={styles.markerPulse} />
                <LinearGradient
                  colors={['#10B981', '#059669']}
                  style={styles.marker}
                >
                  <MapPin color="#ffffff" size={24} />
                </LinearGradient>
              </View>
            </Marker>
          </MapView>

          {/* Current Location Button */}
          <TouchableOpacity
            style={styles.locationButton}
            onPress={getCurrentLocation}
            disabled={gettingLocation}
          >
            <LinearGradient
              colors={['#10B981', '#059669']}
              style={styles.locationButtonGradient}
            >
              {gettingLocation ? (
                <ActivityIndicator color="#ffffff" size="small" />
              ) : (
                <Navigation color="#ffffff" size={20} />
              )}
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Address Input Section */}
        <View style={styles.addressSection}>
          <LinearGradient
            colors={['#ffffff', '#f8fafc']}
            style={styles.addressGradient}
          >
            <View style={styles.addressHeader}>
              <MapPin color="#10B981" size={20} />
              <Text style={styles.addressLabel}>Selected Address</Text>
            </View>

            <View style={styles.addressInputContainer}>
              <Search color="#9CA3AF" size={18} style={styles.searchIcon} />
              <TextInput
                style={styles.addressInput}
                value={address}
                onChangeText={handleAddressChange}
                placeholder="Enter or select address from map..."
                placeholderTextColor="#9CA3AF"
                multiline
                numberOfLines={3}
              />
              {loading && (
                <ActivityIndicator
                  color="#10B981"
                  size="small"
                  style={styles.loadingIndicator}
                />
              )}
            </View>

            <Text style={styles.hint}>
              Tap on the map or drag the marker to select your location
            </Text>

            {/* Confirm Button */}
            <TouchableOpacity
              style={styles.confirmButton}
              onPress={handleConfirm}
              disabled={!address.trim()}
            >
              <LinearGradient
                colors={address.trim() ? ['#10B981', '#059669'] : ['#D1D5DB', '#9CA3AF']}
                style={styles.confirmButtonGradient}
              >
                <Check color="#ffffff" size={20} />
                <Text style={styles.confirmButtonText}>Confirm Location</Text>
              </LinearGradient>
            </TouchableOpacity>
          </LinearGradient>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    paddingTop: Platform.OS === 'ios' ? 50 : 20,
    paddingBottom: 16,
    paddingHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
    flex: 1,
    textAlign: 'center',
  },
  placeholder: {
    width: 40,
  },
  mapContainer: {
    flex: 1,
    position: 'relative',
  },
  map: {
    flex: 1,
  },
  markerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  markerPulse: {
    position: 'absolute',
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
  },
  marker: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  locationButton: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  locationButtonGradient: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  addressSection: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 10,
  },
  addressGradient: {
    padding: 20,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  addressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  addressLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginLeft: 8,
  },
  addressInputContainer: {
    position: 'relative',
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingLeft: 44,
    paddingRight: 16,
    paddingVertical: 12,
    minHeight: 80,
  },
  searchIcon: {
    position: 'absolute',
    left: 12,
    top: 16,
  },
  addressInput: {
    fontSize: 14,
    color: '#111827',
    textAlignVertical: 'top',
  },
  loadingIndicator: {
    position: 'absolute',
    right: 12,
    top: 16,
  },
  hint: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 8,
    textAlign: 'center',
  },
  confirmButton: {
    marginTop: 16,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  confirmButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  confirmButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ffffff',
  },
});

export default AddressMapPicker;
