const fs = require('fs');
let code = fs.readFileSync('d:\\ev all in one\\frontend\\src\\app\\page.tsx', 'utf8');

// remove previous responsive block
code = code.replace(/\/\* RESPONSIVE DESIGN \*\/[\s\S]*?(?=<\/style>)/, '');

const responsiveCSS = `
        /* RESPONSIVE DESIGN */
        @media (max-width: 768px) {
            body { display: block; height: 100vh; margin: 0; padding: 0; background: #0A1628; overflow-x: hidden; }
            .phone {
                width: 100vw !important;
                height: 100vh !important;
                min-height: 100vh !important;
                max-width: 100vw !important;
                border: none !important;
                border-radius: 0 !important;
                box-shadow: none !important;
                margin: 0 !important;
            }
            .sidebar { height: 100vh !important; border-radius: 0 !important; }
        }

        @media (min-width: 769px) {
            body { display: flex; justify-content: center; align-items: center; min-height: 100vh; background: #050b14; margin: 0; overflow: hidden; }
            
            /* Hide the Developer Mode button since we are natively responsive */
            .dev-btn { display: none !important; }
            
            .phone {
                width: 90vw !important;
                max-width: 1400px !important;
                height: 85vh !important;
                min-height: 700px !important;
                border-radius: 24px !important;
                border: 1px solid #1e3a5f !important;
                box-shadow: 0 0 50px rgba(0,0,0,0.6) !important;
                overflow: hidden !important;
                position: relative !important;
            }
            
            .screen {
                position: absolute !important;
                top: 0; left: 0; right: 0; bottom: 0;
                display: flex !important;
                flex-direction: row !important; /* Navbar on left, content on right */
            }
            .screen:not(.active) { display: none !important; opacity: 0 !important; }
            
            .status-bar { display: none !important; } /* Hide iOS status bar on desktop */
            .top-bar { display: none !important; }

            /* Navigation Bar on the Left */
            .nav-bar {
                order: -1 !important; /* Move to the left side */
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
            .nav-item { flex-direction: column !important; margin: 15px 0 !important; padding: 15px 0 !important; }
            
            /* Content Area filling the rest */
            .content {
                flex: 1 !important;
                height: 100% !important;
                overflow-y: auto !important;
                padding: 40px !important;
                display: block !important;
            }

            /* Content Grid Adjustments */
            .quick-btns { grid-template-columns: repeat(4, 1fr) !important; gap: 20px !important; }
            .qbtn { padding: 30px 15px !important; }
            .qbtn-icon { font-size: 32px !important; }

            .home-hero { padding: 40px 0 !important; }
            .hero-title { font-size: 48px !important; }
            
            /* Trip Screen layout */
            #screen-trip .content { display: flex !important; flex-direction: row !important; padding: 0 !important; overflow: hidden !important; }
            .trip-form { width: 400px !important; height: 100% !important; overflow-y: auto !important; border-right: 1px solid #1e3a5f !important; border-radius: 0 !important; margin: 0 !important; padding: 30px !important; }
            #screen-trip .map-container { flex: 1 !important; height: 100% !important; margin: 0 !important; border-radius: 0 !important; }
            
            /* Charger screen layout */
            #screen-charger .content { display: flex !important; flex-direction: row !important; padding: 0 !important; }
            #screen-charger .map-container { flex: 1 !important; height: 100% !important; margin: 0 !important; border-radius: 0 !important; }
            .charger-card { cursor: pointer; transition: transform 0.2s; }
            .charger-card:hover { transform: translateX(10px); }
            .charger-full-card { width: 500px !important; margin: auto !important; }
            
            /* Scrollbar styling for desktop */
            ::-webkit-scrollbar { width: 8px; }
            ::-webkit-scrollbar-track { background: transparent; }
            ::-webkit-scrollbar-thumb { background: rgba(74,222,128,0.2); border-radius: 4px; }
            ::-webkit-scrollbar-thumb:hover { background: rgba(74,222,128,0.4); }

            /* Fix Sidebar drawer on desktop */
            .sidebar { width: 350px !important; }
            .sidebar.show { left: 100px !important; /* Account for navbar width */ }
        }
`;

code = code.replace('</style>', responsiveCSS + '\n      </style>');
fs.writeFileSync('d:\\ev all in one\\frontend\\src\\app\\page.tsx', code);
