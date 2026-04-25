const fs = require('fs');
let code = fs.readFileSync('d:\\ev all in one\\frontend\\src\\app\\page.tsx', 'utf8');

const responsiveCSS = `
        /* RESPONSIVE DESIGN */
        @media (max-width: 768px) {
            body { display: block; height: 100vh; margin: 0; padding: 0; background: #0A1628; }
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
            body { display: flex; justify-content: center; align-items: center; min-height: 100vh; background: #050b14; margin: 0; }
            .phone {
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
            }
            
            /* Change navigation bar from bottom to side on desktop */
            .nav-bar {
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
            }
            .nav-item { flex-direction: column !important; margin: 15px 0 !important; padding: 15px 0 !important; }
            
            /* Make screens flex and fill remaining space */
            .screen {
                position: relative !important;
                flex: 1 !important;
                height: 100% !important;
                width: auto !important;
            }
            
            /* Disable absolute positioning of screens so they sit next to navbar */
            .screen:not(.active) { display: none !important; opacity: 0 !important; }
            .screen.active { display: flex !important; opacity: 1 !important; }

            /* Content Area Grids */
            .quick-btns { grid-template-columns: repeat(4, 1fr) !important; gap: 20px !important; }
            .qbtn { padding: 30px 15px !important; }
            .qbtn-icon { font-size: 32px !important; }

            .home-hero { padding: 40px !important; display: flex; flex-direction: column; justify-content: center; }
            .hero-title { font-size: 48px !important; }
            
            .voice-btn { margin: 0 40px 20px !important; padding: 20px !important; }
            
            /* Trip Screen layout adjustments */
            #screen-trip .content { display: flex !important; flex-direction: row !important; padding: 0 !important; overflow: hidden !important; }
            .trip-form { width: 350px !important; height: 100% !important; overflow-y: auto !important; border-right: 1px solid #1e3a5f !important; border-radius: 0 !important; margin: 0 !important; }
            #screen-trip .map-container { flex: 1 !important; height: 100% !important; margin: 0 !important; border-radius: 0 !important; }
            
            /* Charger screen layout */
            #screen-charger .content { display: flex !important; flex-direction: row !important; }
            #screen-charger .map-container { flex: 1 !important; height: 100% !important; margin: 0 !important; border-radius: 0 !important; }
            #screen-charger .section-title { width: 400px !important; }
            #screen-charger > .content > div:nth-child(3) { width: 400px !important; overflow-y: auto !important; height: 100% !important; }
            .charger-full-card { width: 500px !important; margin: 40px auto !important; }

            /* Fix Sidebar drawer on desktop */
            .sidebar { width: 350px !important; }
            .sidebar.show { left: 100px !important; /* Account for navbar */ }
        }
`;

code = code.replace('</style>', responsiveCSS + '\n      </style>');
fs.writeFileSync('d:\\ev all in one\\frontend\\src\\app\\page.tsx', code);
