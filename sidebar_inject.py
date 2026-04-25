import sys
import re

with open('d:\\ev all in one\\frontend\\src\\app\\page.tsx', 'r', encoding='utf-8') as f:
    code = f.read()

# 1. Add state variable
state_injection = "const [toastData, setToastData] = useState({ title: '', sub: '' });\n  const [sidebarOpen, setSidebarOpen] = useState(false);"
code = code.replace("const [toastData, setToastData] = useState({ title: '', sub: '' });", state_injection)

# 2. Add CSS
css_injection = """
        /* Sidebar */
        .sidebar-overlay{position:absolute;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.6);z-index:1000;opacity:0;pointer-events:none;transition:opacity 0.3s;border-radius:32px;}
        .sidebar-overlay.show{opacity:1;pointer-events:auto;}
        .sidebar{position:absolute;top:0;left:-280px;bottom:0;width:260px;background:#0d1f3c;z-index:1001;border-radius:32px 0 0 32px;box-shadow:5px 0 25px rgba(0,0,0,0.5);transition:left 0.3s ease;display:flex;flex-direction:column;border-right:1px solid #1e3a5f}
        .sidebar.show{left:0;}
        .sidebar-header{padding:20px;border-bottom:1px solid #1e3a5f;display:flex;justify-content:space-between;align-items:center;}
        .sidebar-header h2{font-family:'Baloo 2',cursive;color:#4ade80;font-size:20px;margin:0;}
        .sidebar-close{background:transparent;border:none;color:#a0c4ff;font-size:24px;cursor:pointer;}
        .sidebar-content{padding:15px;overflow-y:auto;flex:1;scrollbar-width:none;}
        .brand-section{margin-bottom:20px;}
        .brand-section h3{font-size:13px;color:#7eb8e8;text-transform:uppercase;letter-spacing:1px;margin-bottom:10px;border-bottom:1px solid rgba(255,255,255,0.1);padding-bottom:4px;}
        .ev-model-card{background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:12px;overflow:hidden;margin-bottom:12px;transition:border-color 0.2s;}
        .ev-model-card:hover{border-color:#4ade80;}
        .ev-model-card img{width:100%;height:100px;object-fit:cover;border-bottom:1px solid rgba(255,255,255,0.05);}
        .ev-model-info{padding:10px;}
        .ev-model-info h4{font-size:14px;color:#d4e9ff;margin:0 0 4px;}
        .ev-model-info p{font-size:11px;color:#4a7099;margin:0 0 10px;}
        .ev-model-btn{width:100%;padding:6px;background:transparent;border:1px solid #4ade80;color:#4ade80;border-radius:6px;font-size:12px;font-weight:700;cursor:pointer;transition:all 0.2s;}
        .ev-model-btn:hover{background:rgba(74,222,128,0.1);}
"""
code = code.replace("/* Home */", css_injection + "\n        /* Home */")

# 3. Add Sidebar JSX inside <div className="phone" id="phone">
sidebar_jsx = """
        <div className={`sidebar-overlay ${sidebarOpen ? 'show' : ''}`} onClick={() => setSidebarOpen(false)}></div>
        <div className={`sidebar ${sidebarOpen ? 'show' : ''}`}>
          <div className="sidebar-header">
            <h2>EV Garage</h2>
            <button className="sidebar-close" onClick={() => setSidebarOpen(false)}>×</button>
          </div>
          <div className="sidebar-content">
            <div className="brand-section">
              <h3>Tata Motors</h3>
              <div className="ev-model-card">
                <img src="/nexon.png" alt="Tata Nexon EV" />
                <div className="ev-model-info">
                  <h4>Nexon EV Max</h4>
                  <p>Range: 437 km · 40.5 kWh</p>
                  <button className="ev-model-btn" onClick={() => {setSidebarOpen(false); alert('Tata Nexon Selected!')}}>Select Vehicle</button>
                </div>
              </div>
              <div className="ev-model-card">
                <div style={{height:'100px', background:'#1e3a5f', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'30px'}}>🚗</div>
                <div className="ev-model-info">
                  <h4>Punch EV</h4>
                  <p>Range: 315 km · 25 kWh</p>
                  <button className="ev-model-btn" onClick={() => setSidebarOpen(false)}>Select Vehicle</button>
                </div>
              </div>
            </div>
            <div className="brand-section">
              <h3>Mahindra</h3>
              <div className="ev-model-card">
                <img src="/xuv400.png" alt="Mahindra XUV400" />
                <div className="ev-model-info">
                  <h4>XUV400</h4>
                  <p>Range: 456 km · 39.4 kWh</p>
                  <button className="ev-model-btn" onClick={() => setSidebarOpen(false)}>Select Vehicle</button>
                </div>
              </div>
            </div>
          </div>
        </div>
"""
code = code.replace('<div className="phone" id="phone">', '<div className="phone" id="phone">\n' + sidebar_jsx)

# 4. Modify Status bar on Home screen to include hamburger menu
old_status_bar = '<div className="status-bar"><span>9:41</span><span>EV Smart Buddy</span><span>🔋 {batteryLevel}%</span></div>'
new_status_bar = '<div className="status-bar"><span>9:41</span><span style={{cursor:"pointer", display:"flex", alignItems:"center", gap:"6px", fontSize:"14px"}} onClick={() => setSidebarOpen(true)}>☰ EV Buddy</span><span>🔋 {batteryLevel}%</span></div>'
# We only want to replace the first occurrence or specific occurrences
code = code.replace(old_status_bar, new_status_bar)

with open('d:\\ev all in one\\frontend\\src\\app\\page.tsx', 'w', encoding='utf-8') as f:
    f.write(code)
