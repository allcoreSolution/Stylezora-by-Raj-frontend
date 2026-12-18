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

  // 1) Fast, CORS-friendly Zippopotam India PIN API (Primary)
  try {
    const zRes = await fetch(`https://api.zippopotam.us/in/${clean}`);
    if (zRes.ok) {
      const zJson = await zRes.json();
      const place = Array.isArray(zJson?.places) ? zJson.places[0] : null;
      if (place) {
        const area = place['place name'] || '';
        const state = place.state || '';
        const city = area || state;
        return {
          pin: clean,
          city,
          state,
          area,
          address: [area, state].filter(Boolean).join(', '),
        };
      }
    }
  } catch {
    // Fallback below
  }

  // 2) Try India Post API with short timeout
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 3500);
    const res = await fetch(`https://api.postalpincode.in/pincode/${clean}`, {
      signal: ctrl.signal,
    });
    clearTimeout(timer);
    if (res.ok) {
      const json = await res.json();
      const entry = Array.isArray(json) ? json[0] : null;
      if (entry && entry.Status === 'Success' && entry.PostOffice?.length) {
        const po = entry.PostOffice[0];
        const city = po.District || po.Block || po.Name || '';
        const state = po.State || '';
        const area = po.Name || '';
        return {
          pin: clean,
          city,
          state,
          area,
          address: [area, city, state].filter(Boolean).join(', '),
        };
      }
    }
  } catch {
    // Fallback to OpenStreetMap Nominatim below
  }

  // 2) Reliable OpenStreetMap Nominatim fallback
  const osmRes = await fetch(
    `https://nominatim.openstreetmap.org/search?postalcode=${clean}&country=India&format=json&addressdetails=1`
  );
  if (!osmRes.ok) {
    throw new Error('Unable to verify PIN code right now.');
  }
  const osmJson = await osmRes.json();
  const hit = Array.isArray(osmJson) ? osmJson[0] : null;
  if (!hit) {
    throw new Error(`No delivery area found for PIN ${clean}.`);
  }
  const addr = hit.address || {};
  const city =
    addr.city ||
    addr.town ||
    addr.village ||
    addr.state_district ||
    addr.county ||
    addr.state ||
    '';
  const state = addr.state || '';
  const area =
    addr.suburb ||
    addr.neighbourhood ||
    addr.city_district ||
    addr.locality ||
    hit.name ||
    '';
  return {
    pin: clean,
    city,
    state,
    area,
    address:
      [area, city, state].filter(Boolean).join(', ') ||
      hit.display_name?.split(',').slice(0, 3).join(', ') ||
      '',
  };
}
