export function detectLiveLocation() {
  return new Promise((resolve, reject) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      reject(new Error('Live location is not supported in this browser.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&addressdetails=1`
          );
          if (!res.ok) throw new Error('Reverse geocode failed');
          const data = await res.json();
          const addr = data.address || {};
          const city =
            addr.city ||
            addr.town ||
            addr.village ||
            addr.suburb ||
            addr.county ||
            '';
          const state = addr.state || '';
          const pin = (addr.postcode || '').replace(/\D/g, '').slice(0, 6);
          const street = [
            addr.house_number,
            addr.road,
            addr.neighbourhood || addr.suburb,
          ]
            .filter(Boolean)
            .join(', ');

          resolve({
            latitude,
            longitude,
            city,
            state,
            pin,
            address: street || data.display_name?.split(',').slice(0, 3).join(', ') || '',
            displayName: data.display_name || `${city}, ${state}`,
          });
        } catch {
          resolve({
            latitude,
            longitude,
            city: '',
            state: '',
            pin: '',
            address: `Lat ${latitude.toFixed(4)}, Lng ${longitude.toFixed(4)}`,
            displayName: `GPS (${latitude.toFixed(3)}, ${longitude.toFixed(3)})`,
          });
        }
      },
      (err) => {
        if (err.code === 1) {
          reject(new Error('Location permission denied. Please allow location access.'));
        } else {
          reject(new Error('Unable to detect live location. Please enter PIN manually.'));
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  });
}

export async function lookupPincode(pin) {
  const clean = String(pin || '').replace(/\D/g, '');
  if (clean.length !== 6) {
    throw new Error('Please enter a valid 6-digit PIN code.');
  }
  const res = await fetch(`https://api.postalpincode.in/pincode/${clean}`);
  if (!res.ok) {
    throw new Error('Unable to verify PIN code right now.');
  }
  const json = await res.json();
  const entry = Array.isArray(json) ? json[0] : null;
  if (!entry || entry.Status !== 'Success' || !entry.PostOffice?.length) {
    throw new Error(`No delivery area found for PIN ${clean}.`);
  }
  const po = entry.PostOffice[0];
  return {
    pin: clean,
    city: po.District || po.Block || po.Name || '',
    state: po.State || '',
    area: po.Name || '',
  };
}
