import sys
with open('d:\\ev all in one\\frontend\\src\\app\\page.tsx', 'r', encoding='utf-8') as f:
    code = f.read()

# 1. Update Trip Planner map markers and list
old_trip_markers = """{tripData?.chargers?.map((c:any, i:number) => ("""
new_trip_markers = """{(tripData?.chargers || mockNearbyChargers).map((c:any, i:number) => ("""
code = code.replace(old_trip_markers, new_trip_markers)

old_trip_list = """{tripData ? tripData.chargers.map((charger:any, idx:number) => ("""
new_trip_list = """{(tripData?.chargers || mockNearbyChargers).map((charger:any, idx:number) => ("""
code = code.replace(old_trip_list, new_trip_list)

old_trip_else = """)) : (
                  <div style={{color:'#4a7099', fontSize:'12px', textAlign:'center', marginTop:'20px'}}>Click Calculate to find chargers on your route.</div>
              )}"""
new_trip_else = """))}"""
code = code.replace(old_trip_else, new_trip_else)

# 2. Add feedback UI to selectedCharger
old_charger_body = """<button className="book-btn book-btn-green" onClick={() => { showBooking('charger', selectedCharger.name) }}>📅 Secure Slot Selection</button>"""

new_charger_body = """<button className="book-btn book-btn-green" onClick={() => { showBooking('charger', selectedCharger.name) }}>📅 Secure Slot Selection</button>
                    
                    <div style={{marginTop: '16px', background: 'rgba(255,255,255,0.04)', padding: '12px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)'}}>
                        <div style={{fontSize: '12px', color: '#7eb8e8', marginBottom: '8px', fontWeight: 'bold'}}>Rate this Station</div>
                        <div style={{display: 'flex', gap: '12px', justifyContent: 'center'}}>
                           {[1,2,3,4,5].map(star => (
                               <span key={star} onClick={(e) => { e.currentTarget.parentNode.innerHTML = '<div style="color:#4ade80; font-size:12px; font-weight:bold; width:100%; text-align:center;">Thanks for ranking! ' + star + ' ★</div>'; }} style={{cursor: 'pointer', fontSize: '24px', color: '#4a7099', transition: 'color 0.2s'}} onMouseOver={(e) => e.currentTarget.style.color = '#facc15'} onMouseOut={(e) => e.currentTarget.style.color = '#4a7099'}>★</span>
                           ))}
                        </div>
                    </div>
"""
code = code.replace(old_charger_body, new_charger_body)

with open('d:\\ev all in one\\frontend\\src\\app\\page.tsx', 'w', encoding='utf-8') as f:
    f.write(code)
