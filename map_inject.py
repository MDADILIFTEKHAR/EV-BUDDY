import sys
import re

with open('d:\\ev all in one\\frontend\\src\\app\\page.tsx', 'r', encoding='utf-8') as f:
    code = f.read()

# Add mockNearbyChargers outside the component
mock_data = """
const mockNearbyChargers = [
  { name: 'Connaught Place Fast Charger', lat: 28.6304, lng: 77.2177, status: 'Available', power: '50', lastVerified: '10 mins ago', trustScore: 98, paymentMethod: 'RFID' },
  { name: 'India Gate Public Charger', lat: 28.6129, lng: 77.2295, status: 'Busy', power: '25', lastVerified: '1 hour ago', trustScore: 85, paymentMethod: 'App' },
  { name: 'Karol Bagh EV Station', lat: 28.6517, lng: 77.1956, status: 'Available', power: '150', lastVerified: 'Just now', trustScore: 99, paymentMethod: 'Card' },
];

export default function AppMain() {"""
code = code.replace("export default function AppMain() {", mock_data)

# Replace the specific else block in the charger tab
old_charger_ui = """                <div style={{padding:'40px 20px', textAlign:'center', color:'#4a7099'}}>Select a charger from your route in the Trip Planner to view live details.</div>"""

new_charger_ui = """                <div style={{height: '100%', display: 'flex', flexDirection: 'column'}}>
                  <div className="map-container" style={{margin: '16px 20px', flexShrink: 0, height: '220px'}}>
                   {isLoaded ? (
                       <GoogleMap mapContainerStyle={{width:'100%', height:'100%'}} center={{ lat: 28.6139, lng: 77.2090 }} zoom={12} options={{disableDefaultUI: true, styles: [{featureType: "all", elementType: "labels", stylers: [{visibility: "off"}]}, {featureType: "water", elementType: "geometry", stylers: [{color: "#0a2744"}]}, {featureType: "landscape", elementType: "geometry", stylers: [{color: "#0d1f3c"}]}] }}>
                           {mockNearbyChargers.map((c, i) => (
                               <Marker key={i} position={{lat: c.lat, lng: c.lng}} icon={{url: 'http://maps.google.com/mapfiles/ms/icons/green-dot.png'}} onClick={() => selectCharger(c)} />
                           ))}
                       </GoogleMap>
                   ) : (
                      <div style={{height:'100%', display:'flex', alignItems:'center', justifyContent:'center', color:'#7eb8e8'}}>Loading Map...</div>
                   )}
                  </div>
                  <div className="section-title">📍 Nearby Live Stations</div>
                  <div style={{padding: '0 20px'}}>
                     {mockNearbyChargers.map((charger, i) => (
                        <div key={i} className="charger-card" onClick={() => selectCharger(charger)}>
                          <div className="charger-top">
                              <div>
                                  <div className="charger-name">{charger.name}</div>
                                  <div className="charger-dist">📍 {charger.power}kW Fast Charger</div>
                              </div>
                              <div className={`status-badge ${charger.status === 'Available' ? 'badge-green' : 'badge-yellow'}`}>{charger.status}</div>
                          </div>
                          <div className="charger-progress"><div className="progress-fill" style={{width: charger.status === 'Available' ? '90%' : '50%', background: charger.status === 'Available' ? 'linear-gradient(90deg,#4ade80,#22d3ee)' : 'linear-gradient(90deg,#facc15,#f97316)'}}></div></div>
                          <div className="charger-meta"><span>Trust: <strong>{charger.trustScore}/100</strong></span><span>{charger.lastVerified}</span><span>{charger.paymentMethod}</span></div>
                        </div>
                     ))}
                  </div>
                </div>"""
code = code.replace(old_charger_ui, new_charger_ui)

# Add back button to the charger card when selected
old_card_bottom = """<button className="book-btn book-btn-green" onClick={() => { showBooking('charger', selectedCharger.name) }}>📅 Secure Slot Selection</button>
                  </div>"""

new_card_bottom = """<button className="book-btn book-btn-green" onClick={() => { showBooking('charger', selectedCharger.name) }}>📅 Secure Slot Selection</button>
                    <button className="book-btn book-btn-outline" onClick={() => setSelectedCharger(null)} style={{marginTop:'8px', padding:'10px', fontSize:'12px'}}>🔙 Back to Map</button>
                  </div>"""
code = code.replace(old_card_bottom, new_card_bottom)

with open('d:\\ev all in one\\frontend\\src\\app\\page.tsx', 'w', encoding='utf-8') as f:
    f.write(code)
