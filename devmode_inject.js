const fs = require('fs');
let code = fs.readFileSync('d:\\ev all in one\\frontend\\src\\app\\page.tsx', 'utf8');

// remove existing .dev-mode css
code = code.replace(/\.dev-mode\{padding:40px;align-items:flex-start; width:100%; height:100vh;\}/g, '');
code = code.replace(/\.dev-mode \.phone\{width:100%;max-width:2000px;background:transparent;border:none;box-shadow:none;display:flex;flex-wrap:wrap;justify-content:center;gap:40px;overflow:visible\}/g, '');
code = code.replace(/\.dev-mode \.screen\{display:flex !important;width:380px;height:720px;background:#0A1628;border-radius:32px;border:2px solid #1e3a5f;box-shadow:0 20px 60px rgba\(0,0,0,0\.6\);position:relative;flex-shrink:0\}/g, '');

const devModeCSS = `
        /* LAPTOP RESPONSIVE OPTION (Dev Mode) */
        .dev-mode { display: flex; justify-content: center; align-items: center; min-height: 100vh; margin: 0; overflow: hidden; width: 100%; height: 100vh; }
        .dev-mode .phone {
                width: 90vw !important;
                max-width: 1400px !important;
                height: 85vh !important;
                min-height: 700px !important;
                border-radius: 24px !important;
                border: 1px solid #1e3a5f !important;
                box-shadow: 0 0 50px rgba(0,0,0,0.6) !important;
                display: flex !important;
                flex-direction: row !important;
                overflow: hidden !important;
                background: #0A1628 !important;
        }
        
        .dev-mode .nav-bar {
                position: relative !important;
                bottom: auto !important;
                width: 100px !important;
                height: 100% !important;
                flex-direction: column !important;
                justify-content: center !important;
                border-top: none !important;
                border-right: 1px solid #1e3a5f !important;
                background: rgba(10, 22, 40, 0.95) !important;
                padding: 40px 0 !important;
                z-index: 100 !important;
                border-radius: 0 !important;
        }
        .dev-mode .nav-item { flex-direction: column !important; margin: 15px 0 !important; padding: 15px 0 !important; }
        
        .dev-mode .screen {
                position: absolute !important;
                top: 0; left: 0; right: 0; bottom: 0;
                display: flex !important;
                flex-direction: row !important;
                width: 100% !important;
                height: 100% !important;
                border: none !important;
                border-radius: 0 !important;
                box-shadow: none !important;
        }
        .dev-mode .screen:not(.active) { display: none !important; opacity: 0 !important; }
        
        .dev-mode .status-bar { display: none !important; }
        .dev-mode .top-bar { display: none !important; }

        .dev-mode .content {
                flex: 1 !important;
                height: 100% !important;
                overflow-y: auto !important;
                padding: 40px !important;
                display: block !important;
        }

        .dev-mode .quick-btns { grid-template-columns: repeat(4, 1fr) !important; gap: 20px !important; }
        .dev-mode .qbtn { padding: 30px 15px !important; }
        .dev-mode .qbtn-icon { font-size: 32px !important; }

        .dev-mode .home-hero { padding: 40px 0 !important; }
        .dev-mode .hero-title { font-size: 48px !important; }
        
        .dev-mode #screen-trip .content { display: flex !important; flex-direction: row !important; padding: 0 !important; overflow: hidden !important; }
        .dev-mode .trip-form { width: 400px !important; height: 100% !important; overflow-y: auto !important; border-right: 1px solid #1e3a5f !important; border-radius: 0 !important; margin: 0 !important; padding: 30px !important; }
        .dev-mode #screen-trip .map-container { flex: 1 !important; height: 100% !important; margin: 0 !important; border-radius: 0 !important; }
        
        .dev-mode #screen-charger .content { display: flex !important; flex-direction: row !important; padding: 0 !important; }
        .dev-mode #screen-charger .map-container { flex: 1 !important; height: 100% !important; margin: 0 !important; border-radius: 0 !important; }
        .dev-mode .charger-full-card { width: 500px !important; margin: auto !important; }
        
        .dev-mode .sidebar { width: 350px !important; }
        .dev-mode .sidebar.show { left: 100px !important; }
`;

code = code.replace('</style>', devModeCSS + '\n      </style>');

// Change button text to reflect new behavior
code = code.replace('Open Developer Mode', 'Open Desktop Interface');
code = code.replace('View as Single Device', 'View as Mobile Device');

fs.writeFileSync('d:\\ev all in one\\frontend\\src\\app\\page.tsx', code);
