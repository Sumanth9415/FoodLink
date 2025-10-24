import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Wrapper, Status } from '@googlemaps/react-wrapper';

const render = (status) => {
  switch (status) {
    case Status.LOADING:
      return <div className="flex items-center justify-center h-64 bg-gray-100 rounded-lg">
        <div className="text-gray-600">Loading map...</div>
      </div>;
    case Status.FAILURE:
      return <div className="flex items-center justify-center h-64 bg-red-100 rounded-lg">
        <div className="text-red-600">Error loading map. Please check your API key.</div>
      </div>;
    default:
      return null;
  }
};

const MapComponent = ({ center, zoom, onLocationSelect, selectedLocation }) => {
  const ref = useRef(null);
  const [map, setMap] = useState(null);
  const [marker, setMarker] = useState(null);

  useEffect(() => {
    if (ref.current && !map) {
      const newMap = new window.google.maps.Map(ref.current, {
        center,
        zoom,
        mapTypeControl: true,
        streetViewControl: true,
        fullscreenControl: true,
      });
      setMap(newMap);
    }
  }, [ref, map, center, zoom]);

  useEffect(() => {
    if (map && onLocationSelect) {
      const clickListener = map.addListener('click', (event) => {
        const location = {
          lat: event.latLng.lat(),
          lng: event.latLng.lng(),
        };
        onLocationSelect(location);
      });

      return () => {
        window.google.maps.event.removeListener(clickListener);
      };
    }
  }, [map, onLocationSelect]);

  useEffect(() => {
    if (map && selectedLocation) {
      // Remove existing marker
      if (marker) {
        marker.setMap(null);
      }

      // Add new marker
      const newMarker = new window.google.maps.Marker({
        position: selectedLocation,
        map,
        title: 'Selected Location',
        draggable: true,
      });

      // Update location when marker is dragged
      const dragListener = newMarker.addListener('dragend', (event) => {
        const location = {
          lat: event.latLng.lat(),
          lng: event.latLng.lng(),
        };
        onLocationSelect(location);
      });

      setMarker(newMarker);

      return () => {
        window.google.maps.event.removeListener(dragListener);
      };
    }
  }, [map, selectedLocation, onLocationSelect]);

  return <div ref={ref} className="w-full h-48 rounded-lg" />;
};

const LocationPicker = ({ 
  onLocationChange, 
  initialLocation = null, 
  label = "Select Location",
  required = false 
}) => {
  const [selectedLocation, setSelectedLocation] = useState(initialLocation);
  const [address, setAddress] = useState('');

  const defaultCenter = { lat: 28.6139, lng: 77.2090 }; // Delhi, India
  const defaultZoom = 13;

  const handleLocationSelect = useCallback((location) => {
    setSelectedLocation(location);
    
    // Reverse geocoding to get address
    if (window.google && window.google.maps) {
      const geocoder = new window.google.maps.Geocoder();
      geocoder.geocode({ location }, (results, status) => {
        if (status === 'OK' && results[0]) {
          const address = results[0].formatted_address;
          setAddress(address);
          onLocationChange({
            coordinates: location,
            address: address,
          });
        } else {
          onLocationChange({
            coordinates: location,
            address: '',
          });
        }
      });
    } else {
      onLocationChange({
        coordinates: location,
        address: '',
      });
    }
  }, [onLocationChange]);

  const handleAddressChange = (e) => {
    const newAddress = e.target.value;
    setAddress(newAddress);
    
    // Geocoding to get coordinates from address
    if (window.google && window.google.maps && newAddress.trim()) {
      const geocoder = new window.google.maps.Geocoder();
      geocoder.geocode({ address: newAddress }, (results, status) => {
        if (status === 'OK' && results[0]) {
          const location = {
            lat: results[0].geometry.location.lat(),
            lng: results[0].geometry.location.lng(),
          };
          setSelectedLocation(location);
          onLocationChange({
            coordinates: location,
            address: newAddress,
          });
        }
      });
    }
  };

  return (
    <div className="space-y-4">
      <label className="block text-gray-700 font-medium">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      
      {/* Address Input */}
      <div>
        <input
          type="text"
          value={address}
          onChange={handleAddressChange}
          placeholder="Enter address or click on map to select location"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {/* Map */}
      <div className="border border-gray-300 rounded-lg overflow-hidden">
        <Wrapper apiKey={process.env.REACT_APP_GOOGLE_MAPS_API_KEY} render={render}>
          <MapComponent
            center={selectedLocation || defaultCenter}
            zoom={defaultZoom}
            onLocationSelect={handleLocationSelect}
            selectedLocation={selectedLocation}
          />
        </Wrapper>
      </div>

      {/* Selected Location Info */}
      {selectedLocation && (
        <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <h4 className="font-medium text-blue-800 mb-1">Selected Location:</h4>
          <p className="text-sm text-blue-700">
            <strong>Coordinates:</strong> {selectedLocation.lat.toFixed(6)}, {selectedLocation.lng.toFixed(6)}
          </p>
          {address && (
            <p className="text-sm text-blue-700">
              <strong>Address:</strong> {address}
            </p>
          )}
        </div>
      )}

      {/* Instructions */}
      <div className="text-xs text-gray-500 bg-gray-50 p-2 rounded">
        💡 Type an address or click on the map to select location. Drag marker to adjust.
      </div>
    </div>
  );
};

export default LocationPicker;
