import React, { useRef, useEffect, useState } from 'react';
import { Wrapper, Status } from '@googlemaps/react-wrapper';

const render = (status) => {
  switch (status) {
    case Status.LOADING:
      return <div className="flex items-center justify-center h-48 bg-gray-100 rounded-lg">
        <div className="text-gray-600">Loading map...</div>
      </div>;
    case Status.FAILURE:
      return <div className="flex items-center justify-center h-48 bg-red-100 rounded-lg">
        <div className="text-red-600">Error loading map.</div>
      </div>;
    default:
      return null;
  }
};

const MapDisplay = ({ location, address, title = "Location" }) => {
  const ref = useRef(null);
  const [map, setMap] = useState(null);
  const [marker, setMarker] = useState(null);

  useEffect(() => {
    if (ref.current && !map && location) {
      const newMap = new window.google.maps.Map(ref.current, {
        center: location,
        zoom: 15,
        mapTypeControl: true,
        streetViewControl: true,
        fullscreenControl: true,
      });
      setMap(newMap);
    }
  }, [ref, map, location]);

  useEffect(() => {
    if (map && location) {
      // Remove existing marker
      if (marker) {
        marker.setMap(null);
      }

      // Add new marker
      const newMarker = new window.google.maps.Marker({
        position: location,
        map,
        title: title,
      });

      setMarker(newMarker);
    }
  }, [map, location, title]);

  if (!location) {
    return (
      <div className="flex items-center justify-center h-48 bg-gray-100 rounded-lg">
        <div className="text-gray-600">No location available</div>
      </div>
    );
  }

  return <div ref={ref} className="w-full h-48 rounded-lg" />;
};

const LocationDisplay = ({ location, address, title = "Location" }) => {
  return (
    <div className="space-y-3">
      <div className="border border-gray-300 rounded-lg overflow-hidden">
        <Wrapper apiKey={process.env.REACT_APP_GOOGLE_MAPS_API_KEY} render={render}>
          <MapDisplay location={location} address={address} title={title} />
        </Wrapper>
      </div>
      
      {address && (
        <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg">
          <h4 className="font-medium text-gray-800 mb-1">{title}:</h4>
          <p className="text-sm text-gray-700">{address}</p>
        </div>
      )}
    </div>
  );
};

export default LocationDisplay;
