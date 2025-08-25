// This would typically integrate with a geocoding service like Google Maps
// For now, we'll use a simple function to format coordinates

const formatLocation = (latitude, longitude) => {
  return {
    latitude,
    longitude,
    address: `https://maps.google.com/?q=${latitude},${longitude}`
  };
};

module.exports = { formatLocation };