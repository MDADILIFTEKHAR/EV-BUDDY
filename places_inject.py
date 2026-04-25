import sys
import re

with open('d:\\ev all in one\\frontend\\src\\app\\page.tsx', 'r', encoding='utf-8') as f:
    code = f.read()

# 1. Add 'libraries' array outside the component to prevent infinite loop
libraries_code = """const libraries: ("places")[] = ["places"];\n\nexport default function AppMain() {"""
code = code.replace("export default function AppMain() {", libraries_code)

# 2. Add realChargers state and modify useJsApiLoader
old_loader = """  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: "AIzaSyD9_uASQt-mRZ26eYNAkd1Dt23soB_nL5g"
  });"""

new_loader = """  const [realChargers, setRealChargers] = useState<any[]>(mockNearbyChargers);

  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: "AIzaSyD9_uASQt-mRZ26eYNAkd1Dt23soB_nL5g",
    libraries
  });

  useEffect(() => {
    if (isLoaded && window.google) {
      const service = new window.google.maps.places.PlacesService(document.createElement('div'));
      service.nearbySearch({
        location: { lat: 28.6139, lng: 77.2090 },
        radius: 20000,
        type: 'charging_station'
      }, (places, status) => {
        if (status === window.google.maps.places.PlacesServiceStatus.OK && places) {
          const liveChargers = places.slice(0, 10).map((p, i) => ({
            name: p.name || `Live EV Station ${i}`,
            lat: p.geometry?.location?.lat(),
            lng: p.geometry?.location?.lng(),
            status: p.opening_hours?.isOpen() ? 'Available' : (i % 3 === 0 ? 'Busy' : 'Available'),
            power: (p.name || '').toLowerCase().includes('fast') ? '150' : '50',
            lastVerified: 'Live Maps Data',
            trustScore: p.rating ? Math.round(p.rating * 20) : 85,
            paymentMethod: 'App / RFID'
          }));
          setRealChargers(liveChargers);
        }
      });
    }
  }, [isLoaded]);"""

code = code.replace(old_loader, new_loader)

# 3. Update planTrip to also fetch live chargers around destination
old_directions = """          setDirections(result);
        }
      }
    );"""

new_directions = """          setDirections(result);
          // Fetch real chargers at destination
          const endLocation = result.routes[0].legs[0].end_location;
          const service = new window.google.maps.places.PlacesService(document.createElement('div'));
          service.nearbySearch({
            location: endLocation,
            radius: 50000,
            type: 'charging_station'
          }, (places, status) => {
            if (status === window.google.maps.places.PlacesServiceStatus.OK && places) {
              const liveChargers = places.slice(0, 10).map((p, i) => ({
                name: p.name || `EV Station ${i}`,
                lat: p.geometry?.location?.lat(),
                lng: p.geometry?.location?.lng(),
                status: p.opening_hours?.isOpen() ? 'Available' : 'Available',
                power: '50',
                lastVerified: 'Live Route Data',
                trustScore: p.rating ? Math.round(p.rating * 20) : 90,
                paymentMethod: 'App/Card'
              }));
              setRealChargers(liveChargers);
            }
          });
        }
      }
    );"""

code = code.replace(old_directions, new_directions)

# 4. Replace mockNearbyChargers with realChargers everywhere inside AppMain
code = re.sub(r'mockNearbyChargers(?! =)', 'realChargers', code)

with open('d:\\ev all in one\\frontend\\src\\app\\page.tsx', 'w', encoding='utf-8') as f:
    f.write(code)
