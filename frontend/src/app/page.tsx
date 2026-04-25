'use client';

import { useState, useEffect } from 'react';
import { GoogleMap, useJsApiLoader, DirectionsRenderer, Marker } from '@react-google-maps/api';

const mapContainerStyle = { width: '100%', height: '100%' };
const fallbackCenter = { lat: 28.6139, lng: 77.2090 };


const mockNearbyChargers = [
  { name: 'Connaught Place Fast Charger', lat: 28.6304, lng: 77.2177, status: 'Available', power: '50', lastVerified: '10 mins ago', trustScore: 98, paymentMethod: 'RFID' },
  { name: 'India Gate Public Charger', lat: 28.6129, lng: 77.2295, status: 'Busy', power: '25', lastVerified: '1 hour ago', trustScore: 85, paymentMethod: 'App' },
  { name: 'Karol Bagh EV Station', lat: 28.6517, lng: 77.1956, status: 'Available', power: '150', lastVerified: 'Just now', trustScore: 99, paymentMethod: 'Card' },
];

const libraries: ("places")[] = ["places"];

export default function AppMain() {
  const [activeTab, setActiveTab] = useState('home');
  const [navHistory, setNavHistory] = useState<string[]>([]);
  const [devMode, setDevMode] = useState(false);
  const [showBalloon, setShowBalloon] = useState(false);
  const [toastData, setToastData] = useState({ title: '', sub: '' });
  const [feedbackGiven, setFeedbackGiven] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceText, setVoiceText] = useState('Plan a Trip');

  const [realChargers, setRealChargers] = useState<any[]>([]);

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
  }, [isLoaded]);

  // Global State
  const [batteryLevel] = useState(85);
  const [evRange] = useState(350); 

  // Trip State
  const [source, setSource] = useState('Dehradun');
  const [destination, setDestination] = useState('Delhi');
  const [tripData, setTripData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [directions, setDirections] = useState<any>(null);

  // Charger State
  const [selectedCharger, setSelectedCharger] = useState<any>(null);

  const go = (tab: string) => {
    if (tab === activeTab) return;
    setNavHistory([...navHistory, activeTab]);
    setActiveTab(tab);
  };

  const goBack = () => {
    if (navHistory.length > 0) {
      const newHist = [...navHistory];
      const prev = newHist.pop()!;
      setNavHistory(newHist);
      setActiveTab(prev);
    }
  };

  const toggleDevMode = () => {
    setDevMode(!devMode);
  };

  const planTrip = async (src = source, dest = destination) => {
    if (!source || !destination) return;
    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/api/trip/plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source: src, destination: dest, batteryLevel, evRange, developerMode: devMode })
      });
      const data = await res.json();
      
      if (data.success) {
        setTripData(data.trip);
        if (window.google) {
          const directionsService = new window.google.maps.DirectionsService();
          directionsService.route({
              origin: data.trip.routeParams.sourceAddress,
              destination: data.trip.routeParams.destinationAddress,
              travelMode: window.google.maps.TravelMode.DRIVING,
            },
            (result, status) => {
              if (status === window.google.maps.DirectionsStatus.OK) {
                setDirections(result);
              }
            }
          );
        }
      }
    } catch(e) {
      console.error(e);
    }
    setLoading(false);
    go('trip');
  };

  const showBooking = (type: string, chargerName?: string) => {
    let title = 'Booking Confirmed!';
    let sub = '';
    
    if (type === 'aero') {
      title = 'Appointment Booked!';
      sub = 'GoMechanic · Aero Kit Install<br/>Tomorrow 10:00 AM';
    } else {
      title = 'Slot Reserved!';
      sub = `${chargerName || 'Charging Station'} · Slot A<br/>Arriving in ~45 mins`;
    }
    
    setToastData({ title, sub });
    setShowBalloon(true);
    
    setTimeout(() => {
      setShowBalloon(false);
    }, 3000);
  };

  const selectCharger = (c: any) => {
      setSelectedCharger(c); setFeedbackGiven(false);
      go('charger');
  };



  const processVoiceCommand = async (transcript: string) => {
    setVoiceText('Processing AI...');
    try {
      const response = await fetch(`https://api.openai.com/v1/chat/completions`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.NEXT_PUBLIC_OPENAI_API_KEY}`
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            {
              role: "system",
              content: `You are an AI voice assistant for an EV app called EV Smart Buddy. 
              Determine if they want to plan a trip. If yes, extract the source and destination. If no source is given, assume 'Dehradun'.
              Return ONLY a JSON object in this exact format, nothing else:
              { "intent": "trip", "source": "City", "destination": "City", "response": "Short friendly voice response confirming the trip." }
              If it's a general question about EVs or anything else, answer concisely (1-2 sentences):
              { "intent": "general", "response": "Your concise answer" }`
            },
            {
              role: "user",
              content: `The user said: "${transcript}".`
            }
          ]
        })
      });

      const data = await response.json();
      
      if (data.error) {
        console.error('OpenAI API Error:', data.error);
        setVoiceText('AI Service Error');
        return;
      }
      
      if (!data.choices || data.choices.length === 0) {
         setVoiceText('No response generated.');
         return;
      }
      
      const text = data.choices[0].message.content;
      const parsed = JSON.parse(text.replace(/```json/g, '').replace(/```/g, ''));

      // Speak response
      const utterance = new SpeechSynthesisUtterance(parsed.response);
      window.speechSynthesis.speak(utterance);
      setVoiceText(parsed.response);

      if (parsed.intent === 'trip') {
        const parsedSrc = parsed.source || 'Dehradun';
        setSource(parsedSrc);
        setDestination(parsed.destination);
        planTrip(parsedSrc, parsed.destination);
      }

    } catch (e) {
      console.error('AI Processing error', e);
      setVoiceText('Sorry, I did not catch that.');
    }
  };

  const handleVoice = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Speech recognition is not supported in this browser.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsListening(true);
      setVoiceText('Listening...');
    };

    recognition.onresult = async (event: any) => {
      const transcript = event.results[0][0].transcript;
      setVoiceText(`"${transcript}"`);
      await processVoiceCommand(transcript);
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error', event.error);
      setIsListening(false);
      setVoiceText('Plan a Trip');
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  return (
    <div className={devMode ? 'dev-mode' : ''}>
      <style dangerouslySetInnerHTML={{__html: `
        @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800&family=Baloo+2:wght@700;800&display=swap');
        *{box-sizing:border-box;margin:0;padding:0;font-family:'Nunito',sans-serif}
        body{background:#060e1a;display:flex;justify-content:center;align-items:flex-start;min-height:100vh;padding:20px}
        .phone{width:380px;min-height:720px;background:#0A1628;border-radius:32px;overflow:hidden;position:relative;border:2px solid #1e3a5f;box-shadow:0 0 60px rgba(74,222,128,0.1)}
        .screen{display:none;flex-direction:column;min-height:720px;height:100%}
        .screen.active{display:flex}
        .status-bar{background:#0A1628;padding:10px 20px 4px;display:flex;justify-content:space-between;align-items:center;flex-shrink:0}
        .status-bar span{color:#a0c4ff;font-size:11px;font-weight:600}
        .top-bar{background:#0d1f3c;padding:10px 16px;display:flex;align-items:center;gap:10px;border-bottom:1px solid #1e3a5f;flex-shrink:0}
        .back-btn{width:34px;height:34px;background:#1e3a5f;border-radius:10px;display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:18px;flex-shrink:0;border:none;color:#a0c4ff;transition:background 0.15s}
        .back-btn:hover{background:#2d5a8e}
        .top-bar-title{font-size:15px;font-weight:700;color:#d4e9ff;flex:1}
        .top-bar-right{font-size:12px;color:#4a7099}
        .nav-bar{background:#0d1f3c;border-top:1px solid #1e3a5f;padding:8px 0 12px;display:flex;justify-content:space-around;flex-shrink:0}
        .nav-item{display:flex;flex-direction:column;align-items:center;gap:3px;cursor:pointer;padding:4px 10px;border-radius:12px;transition:background 0.2s}
        .nav-item:hover{background:#1e3a5f}
        .nav-item .nav-icon{font-size:18px;color:#4a7099}
        .nav-item .nav-label{font-size:9px;color:#4a7099;font-weight:600}
        .nav-item.active .nav-icon,.nav-item.active .nav-label{color:#4ade80}
        .content{flex:1;overflow-y:auto;padding:0 0 8px;scrollbar-width:none}
        .content::-webkit-scrollbar{display:none}

        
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

        /* Home */
        .home-hero{background:linear-gradient(135deg,#0d2847 0%,#0a3d62 50%,#1a5276 100%);padding:24px 20px 20px;position:relative;overflow:hidden}
        .home-hero::before{content:'';position:absolute;right:-20px;top:-20px;width:160px;height:160px;background:radial-gradient(circle,rgba(74,222,128,0.15) 0%,transparent 70%);border-radius:50%}
        .hero-greeting{font-size:13px;color:#7eb8e8;font-weight:600;margin-bottom:4px}
        .hero-title{font-family:'Baloo 2',cursive;font-size:24px;color:#e8f4ff;font-weight:800;line-height:1.1;margin-bottom:16px}
        .hero-title span{color:#4ade80}
        .battery-banner{background:rgba(255,255,255,0.07);border:1px solid rgba(74,222,128,0.3);border-radius:16px;padding:14px 16px;display:flex;align-items:center;gap:12px}
        .battery-icon-wrap{width:44px;height:44px;background:rgba(74,222,128,0.15);border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:22px}
        .battery-pct{font-size:22px;font-weight:800;color:#4ade80;line-height:1}
        .battery-label{font-size:11px;color:#7eb8e8;margin-top:2px}
        .battery-bar{width:60px;height:8px;background:rgba(255,255,255,0.1);border-radius:4px;overflow:hidden}
        .battery-fill{height:100%;background:linear-gradient(90deg,#4ade80,#22d3ee);border-radius:4px}
        .voice-btn{margin:16px 20px;background:linear-gradient(135deg,#1e3a5f,#0d2847);border:1px solid #2d5a8e;border-radius:20px;padding:16px 20px;display:flex;align-items:center;gap:14px;cursor:pointer;transition:transform 0.15s,border-color 0.2s}
        .voice-btn:hover{transform:scale(0.98);border-color:#4ade80}
        .mic-ring{width:48px;height:48px;background:rgba(74,222,128,0.2);border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:22px;border:1.5px solid rgba(74,222,128,0.4);animation:pulse 2s infinite;flex-shrink:0}
        @keyframes pulse{0%,100%{box-shadow:0 0 0 0 rgba(74,222,128,0.4)}50%{box-shadow:0 0 0 8px rgba(74,222,128,0)}}
        .voice-text{color:#a0c4ff;font-size:14px;font-weight:600}
        .voice-sub{font-size:11px;color:#4a7099;margin-top:2px}
        .voice-indicator{display:flex;gap:3px;align-items:flex-end;height:20px;flex-shrink:0}
        .voice-indicator span{width:3px;background:#4ade80;border-radius:2px;animation:wave 1s ease-in-out infinite}
        .voice-indicator span:nth-child(1){height:8px;animation-delay:0s}
        .voice-indicator span:nth-child(2){height:16px;animation-delay:.15s}
        .voice-indicator span:nth-child(3){height:12px;animation-delay:.3s}
        .voice-indicator span:nth-child(4){height:6px;animation-delay:.45s}
        @keyframes wave{0%,100%{opacity:0.4;transform:scaleY(0.6)}50%{opacity:1;transform:scaleY(1)}}
        .section-title{padding:12px 20px 8px;font-size:12px;font-weight:700;color:#4a7099;text-transform:uppercase;letter-spacing:.8px}
        .quick-btns{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:0 20px 8px}
        .qbtn{background:#0d1f3c;border:1px solid #1e3a5f;border-radius:16px;padding:14px;cursor:pointer;transition:all 0.2s}
        .qbtn:hover{border-color:#4ade80;background:#132a4a}
        .qbtn-icon{font-size:22px;margin-bottom:6px}
        .qbtn-title{font-size:13px;font-weight:700;color:#d4e9ff}
        .qbtn-sub{font-size:11px;color:#4a7099;margin-top:2px}
        .trip-card-mini{background:#0d1f3c;border:1px solid #1e3a5f;border-radius:14px;padding:12px 14px;display:flex;align-items:center;gap:10px;cursor:pointer;transition:border-color 0.2s;margin-bottom:8px}
        .trip-card-mini:hover{border-color:#4ade80}
        .trip-dot{width:32px;height:32px;background:rgba(74,222,128,0.15);border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:16px;flex-shrink:0}
        .trip-name{font-size:13px;font-weight:700;color:#d4e9ff}
        .trip-meta{font-size:11px;color:#4a7099;margin-top:2px}

        /* Trip */
        .trip-hero{background:linear-gradient(135deg,#0d2847,#0a3d62);padding:16px 20px}
        .trip-route{display:flex;align-items:center;gap:8px;margin-bottom:14px}
        .route-city{font-family:'Baloo 2',cursive;font-size:18px;font-weight:800;color:#e8f4ff; border:none; background:transparent; outline:none; color:white; width:45%; border-bottom:1px solid rgba(255,255,255,0.2)}
        .route-arrow{color:#4ade80;font-size:20px}
        .trip-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
        .stat-box{background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.08);border-radius:12px;padding:10px 8px;text-align:center}
        .stat-val{font-size:18px;font-weight:800;color:#4ade80;line-height:1}
        .stat-label{font-size:10px;color:#7eb8e8;margin-top:3px}
        .map-container{margin:12px 20px;border-radius:16px;overflow:hidden;height:180px;position:relative;background:#0a2744;border:1px solid #1e3a5f}
        .ar-badge{position:absolute;top:12px;right:12px;background:rgba(74,222,128,0.15);border:1px solid rgba(74,222,128,0.4);border-radius:8px;padding:4px 10px;font-size:10px;font-weight:700;color:#4ade80}
        .charger-card{background:#0d1f3c;border:1px solid #1e3a5f;border-radius:14px;padding:14px;margin-bottom:10px;cursor:pointer;transition:all 0.2s}
        .charger-card:hover{border-color:#4ade80;transform:translateY(-1px)}
        .charger-top{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:10px}
        .charger-name{font-size:14px;font-weight:700;color:#d4e9ff}
        .charger-dist{font-size:11px;color:#4a7099;margin-top:2px}
        .status-badge{padding:4px 10px;border-radius:20px;font-size:11px;font-weight:700;white-space:nowrap}
        .badge-green{background:rgba(74,222,128,0.15);color:#4ade80;border:1px solid rgba(74,222,128,0.3)}
        .badge-yellow{background:rgba(250,204,21,0.15);color:#facc15;border:1px solid rgba(250,204,21,0.3)}
        .charger-progress{height:6px;background:rgba(255,255,255,0.06);border-radius:3px;overflow:hidden;margin-bottom:6px}
        .progress-fill{height:100%;border-radius:3px}
        .charger-meta{display:flex;justify-content:space-between}
        .charger-meta span{font-size:11px;color:#4a7099}
        .charger-meta strong{color:#a0c4ff}
        .book-btn{width:100%;padding:12px;border-radius:12px;border:none;font-family:'Nunito',sans-serif;font-size:14px;font-weight:700;cursor:pointer;margin-top:8px;transition:all 0.2s}
        .book-btn-green{background:linear-gradient(135deg,#16a34a,#4ade80);color:#0a2010}
        .book-btn-green:hover{transform:scale(0.98)}
        .book-btn-outline{background:transparent;border:1px solid #2d5a8e;color:#7eb8e8}
        .book-btn-outline:hover{border-color:#facc15;color:#facc15}

        /* Charger */
        .charger-full-card{background:#0d1f3c;border-radius:18px;margin:0 20px 14px;border:1px solid #1e3a5f;overflow:hidden}
        .charger-full-header{padding:16px;display:flex;align-items:center;gap:12px}
        .charger-logo{width:44px;height:44px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:13px;flex-shrink:0; background:#0d4f8c;color:#4fc3f7}
        .charger-full-name{font-size:15px;font-weight:700;color:#d4e9ff}
        .charger-full-loc{font-size:11px;color:#4a7099;margin-top:2px}
        .charger-body{padding:0 16px 16px}
        .slots-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0}
        .slot{background:rgba(255,255,255,0.04);border-radius:10px;padding:10px;text-align:center;border:1px solid transparent}
        .slot.avail{border-color:rgba(74,222,128,0.3)}
        .slot.busy{border-color:rgba(250,204,21,0.2)}
        .slot-num{font-size:11px;color:#4a7099;margin-bottom:4px}
        .slot-status{font-size:13px;font-weight:700}
        .slot-status.avail{color:#4ade80}
        .slot-status.busy{color:#facc15}
        .slot-time{font-size:10px;color:#4a7099;margin-top:2px}

        /* Aero */
        .ar-preview{margin:12px 20px;background:#0d1f3c;border-radius:18px;border:1px solid #1e3a5f;overflow:hidden;height:180px;position:relative}
        .ar-tag{position:absolute;background:rgba(74,222,128,0.9);color:#0a2010;font-size:10px;font-weight:700;padding:3px 8px;border-radius:20px;animation:tagBounce 1.5s ease-in-out infinite alternate}
        @keyframes tagBounce{from{transform:translateY(0)}to{transform:translateY(-4px)}}
        .kit-item{background:#0d1f3c;border:1px solid #1e3a5f;border-radius:14px;padding:12px 14px;margin-bottom:8px;display:flex;align-items:center;gap:12px}
        .kit-icon{width:36px;height:36px;background:rgba(74,222,128,0.12);border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0}
        .kit-name{font-size:13px;font-weight:700;color:#d4e9ff}
        .kit-range{font-size:11px;color:#4ade80;margin-top:2px;font-weight:600}
        .kit-price{font-size:14px;font-weight:800;color:#facc15}
        .book-aero-btn{margin:0 20px 16px;padding:14px;background:linear-gradient(135deg,#1a6633,#4ade80);border:none;border-radius:16px;font-family:'Nunito',sans-serif;font-size:15px;font-weight:700;color:#0a2010;cursor:pointer;width:calc(100% - 40px);transition:all 0.2s;display:flex;align-items:center;justify-content:center;gap:8px}
        .book-aero-btn:hover{transform:scale(0.98)}

        /* Profile */
        .stats-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:14px 20px 4px}
        .stat-card{background:#0d1f3c;border:1px solid #1e3a5f;border-radius:14px;padding:14px}
        .stat-card-val{font-size:22px;font-weight:800;color:#4ade80}
        .stat-card-val.yellow{color:#facc15}
        .stat-card-val.blue{color:#60a5fa}
        .stat-card-label{font-size:11px;color:#4a7099;margin-top:2px;font-weight:600}
        .menu-item{display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid #1e3a5f;cursor:pointer}
        .menu-item:last-child{border-bottom:none}
        .menu-icon{width:32px;height:32px;background:#1e3a5f;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:16px;flex-shrink:0}
        .menu-text{flex:1;font-size:13px;font-weight:600;color:#d4e9ff}
        .menu-arrow{color:#4a7099;font-size:16px}

        /* Balloons */
        .balloon-overlay{position:absolute;inset:0;pointer-events:none;z-index:100;overflow:hidden;display:none}
        .balloon-overlay.show{display:block}
        .balloon{position:absolute;bottom:-60px;font-size:28px;animation:floatUp 3s ease-out forwards}
        @keyframes floatUp{0%{bottom:-60px;opacity:1}100%{bottom:110%;opacity:0}}
        .confetti{position:absolute;width:8px;height:8px;border-radius:2px;animation:confettiFall 2.5s ease-out forwards}
        @keyframes confettiFall{0%{top:30%;opacity:1}100%{top:100%;opacity:0;transform:rotate(720deg) translateX(40px)}}
        .booking-toast{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);background:#0d2847;border:1.5px solid #4ade80;border-radius:20px;padding:20px 28px;text-align:center;z-index:101;display:none;animation:popIn .3s ease-out;box-shadow:0 0 40px rgba(74,222,128,0.3)}
        .booking-toast.show{display:block}
        @keyframes popIn{from{transform:translate(-50%,-50%) scale(0.7);opacity:0}to{transform:translate(-50%,-50%) scale(1);opacity:1}}
        .toast-emoji{font-size:40px;display:block;margin-bottom:8px}
        .toast-title{font-family:'Baloo 2',cursive;font-size:20px;font-weight:800;color:#4ade80}
        .toast-sub{font-size:13px;color:#a0c4ff;margin-top:4px}

        /* --- Developer Mode for Laptop --- */
        .dev-btn{position:fixed;bottom:30px;right:30px;background:linear-gradient(135deg,#16a34a,#4ade80);color:#0a2010;border:none;padding:14px 24px;border-radius:30px;font-family:'Nunito',sans-serif;font-size:16px;font-weight:800;cursor:pointer;z-index:9999;box-shadow:0 8px 30px rgba(74,222,128,0.4);transition:all 0.2s;display:flex;align-items:center;gap:10px}
        .dev-btn:hover{transform:translateY(-2px) scale(1.05);box-shadow:0 12px 40px rgba(74,222,128,0.6)}
        
        
        
        .dev-mode .balloon-overlay,.dev-mode .booking-toast{position:fixed;z-index:9999}
      `}} />

      <div className="phone" id="phone">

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


        <div className={`balloon-overlay ${showBalloon ? 'show' : ''}`} id="balloonOverlay">
            {showBalloon && Array.from({length: 10}).map((_, i) => (
               <div key={i} className="confetti" style={{left: `${Math.random() * 90 + 5}%`, background: ['#ff6b6b','#4ade80','#facc15','#60a5fa'][i%4], animationDelay: `${Math.random() * 0.8}s`, animationDuration: `${Math.random() + 1.5}s`}}></div>
            ))}
        </div>
        <div className={`booking-toast ${showBalloon ? 'show' : ''}`} id="bookingToast">
          <span className="toast-emoji">✅</span>
          <div className="toast-title" id="toastTitle">{toastData.title}</div>
          <div className="toast-sub" id="toastSub" dangerouslySetInnerHTML={{__html: toastData.sub}}></div>
        </div>

        {/* HOME */}
        <div className={`screen ${activeTab === 'home' ? 'active' : ''}`} id="screen-home">
          <div className="status-bar"><span>9:41</span><span style={{cursor:"pointer", display:"flex", alignItems:"center", gap:"6px", fontSize:"14px"}} onClick={() => setSidebarOpen(true)}>☰ EV Buddy</span><span>🔋 {batteryLevel}%</span></div>
          <div className="content">
            <div className="home-hero">
              <div className="hero-greeting">Hey Arjun 👋</div>
              <div className="hero-title">Where to <span>today?</span></div>
              <div className="battery-banner">
                <div className="battery-icon-wrap">⚡</div>
                <div style={{flex: '1'}}><div className="battery-pct">{batteryLevel}%</div><div className="battery-label">Battery Charged · ~{evRange * (batteryLevel/100)} km range</div></div>
                <div><div className="battery-bar"><div className="battery-fill" style={{width: `${batteryLevel}%`}}></div></div></div>
              </div>
            </div>
            <div className="voice-btn" onClick={handleVoice}>
              <div className={`mic-ring ${isListening ? 'active' : ''}`}>🎤</div>
              <div style={{flex: '1'}}><div className="voice-text">{isListening ? 'Listening...' : `"${voiceText}"`}</div><div className="voice-sub">Tap and speak (e.g. "Plan a trip to Delhi")</div></div>
              {isListening && <div className="voice-indicator"><span></span><span></span><span></span><span></span></div>}
            </div>
            <div className="section-title">⚡ Quick Actions</div>
            <div className="quick-btns">
              <div className="qbtn" onClick={() => { go('trip') }}><div className="qbtn-icon">🗺️</div><div className="qbtn-title">Trip Planner</div><div className="qbtn-sub">{source} → {destination}</div></div>
              <div className="qbtn" onClick={() => { go('charger') }}><div className="qbtn-icon">🔌</div><div className="qbtn-title">Find Charger</div><div className="qbtn-sub">Nearby available</div></div>
              <div className="qbtn" onClick={() => { go('aero') }}><div className="qbtn-icon">🛡️</div><div className="qbtn-title">Aero Kit</div><div className="qbtn-sub">+12 km range</div></div>
              <div className="qbtn" onClick={() => { go('profile') }}><div className="qbtn-icon">📊</div><div className="qbtn-title">My Stats</div><div className="qbtn-sub">₹1200 saved</div></div>
            </div>
            <div className="section-title">🕐 Recent Trips</div>
            <div style={{padding: '0 20px 12px'}}>
              <div className="trip-card-mini" onClick={() => { go('trip') }}><div className="trip-dot">🚗</div><div style={{flex: '1'}}><div className="trip-name">{source} → {destination}</div><div className="trip-meta">250 km · Yesterday · 2 stops</div></div><span style={{color: '#4a7099', fontSize: '16px'}}>›</span></div>
              <div className="trip-card-mini"><div className="trip-dot">🏔️</div><div style={{flex: '1'}}><div className="trip-name">Haridwar → Rishikesh</div><div className="trip-meta">24 km · 3 days ago</div></div><span style={{color: '#4a7099', fontSize: '16px'}}>›</span></div>
            </div>
          </div>
          <div className="nav-bar">
            <div className={`nav-item ${activeTab === 'home' ? 'active' : ''}`} onClick={() => { go('home') }}><div className="nav-icon">🏠</div><div className="nav-label">Home</div></div>
            <div className={`nav-item ${activeTab === 'trip' ? 'active' : ''}`} onClick={() => { go('trip') }}><div className="nav-icon">🗺️</div><div className="nav-label">Trip</div></div>
            <div className={`nav-item ${activeTab === 'charger' ? 'active' : ''}`} onClick={() => { go('charger') }}><div className="nav-icon">⚡</div><div className="nav-label">Charger</div></div>
            <div className={`nav-item ${activeTab === 'aero' ? 'active' : ''}`} onClick={() => { go('aero') }}><div className="nav-icon">🛡️</div><div className="nav-label">Aero</div></div>
            <div className={`nav-item ${activeTab === 'profile' ? 'active' : ''}`} onClick={() => { go('profile') }}><div className="nav-icon">👤</div><div className="nav-label">Profile</div></div>
          </div>
        </div>

        {/* TRIP */}
        <div className={`screen ${activeTab === 'trip' ? 'active' : ''}`} id="screen-trip">
          <div className="status-bar"><span>9:41</span><span>Trip Planner</span><span>🔋 {batteryLevel}%</span></div>
          <div className="top-bar">
            <button className="back-btn" onClick={() => { goBack() }}>‹</button>
            <div className="top-bar-title">Smart Route</div>
            <div className="top-bar-right" onClick={() => planTrip()} style={{cursor:'pointer', background:'#16a34a', padding:'4px 8px', borderRadius:'8px', color:'white'}}>{loading ? 'Loading...' : 'Calculate'}</div>
          </div>
          <div className="content">
            <div className="trip-hero">
              <div className="trip-route">
                 <input className="route-city" value={source} onChange={(e) => setSource(e.target.value)} />
                 <div className="route-arrow">→</div>
                 <input className="route-city" value={destination} onChange={(e) => setDestination(e.target.value)} />
              </div>
              <div className="trip-stats">
                <div className="stat-box"><div className="stat-val">{tripData ? tripData.routeParams.distance : '---'}</div><div className="stat-label">total</div></div>
                <div className="stat-box"><div className="stat-val" style={{color: '#facc15'}}>{batteryLevel}%</div><div className="stat-label">battery</div></div>
                <div className="stat-box"><div className="stat-val">{tripData ? tripData.chargers.length : '-'}</div><div className="stat-label">chargers</div></div>
              </div>
            </div>
            
            <div className="map-container">
               {isLoaded ? (
                   <GoogleMap mapContainerStyle={mapContainerStyle} center={fallbackCenter} zoom={7} options={{disableDefaultUI: true, styles: [{featureType: "all", elementType: "labels", stylers: [{visibility: "off"}]}, {featureType: "water", elementType: "geometry", stylers: [{color: "#0a2744"}]}, {featureType: "landscape", elementType: "geometry", stylers: [{color: "#0d1f3c"}]}]}}>
                       {directions && <DirectionsRenderer directions={directions} options={{polylineOptions: {strokeColor: '#4ade80', strokeWeight: 4}}} />}
                       {(tripData?.chargers || realChargers).map((c:any, i:number) => (
                           <Marker key={i} position={{lat: c.lat, lng: c.lng}} icon={{url: 'http://maps.google.com/mapfiles/ms/icons/green-dot.png'}} onClick={() => selectCharger(c)} />
                       ))}
                   </GoogleMap>
               ) : (
                  <div style={{height:'100%', display:'flex', alignItems:'center', justifyContent:'center', color:'#7eb8e8'}}>Loading Map...</div>
               )}
              <div className="ar-badge">🗺️ Live AI Map</div>
            </div>

            {tripData && (
                <div style={{margin: '0 20px 10px', background: 'rgba(74,222,128,0.1)', border: '1px solid rgba(74,222,128,0.3)', padding: '10px', borderRadius: '12px'}}>
                    <div style={{fontSize: '11px', color: '#4ade80', fontWeight: 'bold', marginBottom:'4px'}}>✨ Claude AI Insight</div>
                    <div style={{fontSize: '12px', color: '#d4e9ff'}}>{tripData.aiInsight}</div>
                </div>
            )}

            <div className="section-title">📍 Charging Stops</div>
            <div style={{padding: '0 20px'}}>
              {(tripData?.chargers || realChargers).map((charger:any, idx:number) => (
                  <div key={idx} className="charger-card" onClick={() => { selectCharger(charger) }}>
                    <div className="charger-top">
                        <div>
                            <div className="charger-name">{charger.name}</div>
                            <div className="charger-dist">📍 AI Suggested Stop {idx+1}</div>
                        </div>
                        <div className={`status-badge ${charger.status === 'Available' ? 'badge-green' : 'badge-yellow'}`}>{charger.status}</div>
                    </div>
                    <div className="charger-progress"><div className="progress-fill" style={{width: charger.status === 'Available' ? '90%' : '50%', background: charger.status === 'Available' ? 'linear-gradient(90deg,#4ade80,#22d3ee)' : 'linear-gradient(90deg,#facc15,#f97316)'}}></div></div>
                    <div className="charger-meta"><span>Trust: <strong>{charger.trustScore}/100</strong></span><span>⚡ {charger.power}kW</span><span>{charger.paymentMethod}</span></div>
                  </div>
              ))}
            </div>
          </div>
          <div className="nav-bar">
            <div className={`nav-item ${activeTab === 'home' ? 'active' : ''}`} onClick={() => { go('home') }}><div className="nav-icon">🏠</div><div className="nav-label">Home</div></div>
            <div className={`nav-item ${activeTab === 'trip' ? 'active' : ''}`} onClick={() => { go('trip') }}><div className="nav-icon">🗺️</div><div className="nav-label">Trip</div></div>
            <div className={`nav-item ${activeTab === 'charger' ? 'active' : ''}`} onClick={() => { go('charger') }}><div className="nav-icon">⚡</div><div className="nav-label">Charger</div></div>
            <div className={`nav-item ${activeTab === 'aero' ? 'active' : ''}`} onClick={() => { go('aero') }}><div className="nav-icon">🛡️</div><div className="nav-label">Aero</div></div>
            <div className={`nav-item ${activeTab === 'profile' ? 'active' : ''}`} onClick={() => { go('profile') }}><div className="nav-icon">👤</div><div className="nav-label">Profile</div></div>
          </div>
        </div>

        {/* CHARGER STATUS */}
        <div className={`screen ${activeTab === 'charger' ? 'active' : ''}`} id="screen-charger">
          <div className="status-bar"><span>9:41</span><span>Charger Status</span><span>🔋 {batteryLevel}%</span></div>
          <div className="top-bar">
            <button className="back-btn" onClick={() => { goBack() }}>‹</button>
            <div className="top-bar-title">Charging Station</div>
            <div className="top-bar-right">Details</div>
          </div>
          <div className="content">
            {selectedCharger ? (
                <div className="charger-full-card" style={{marginTop:'20px'}}>
                  <div className="charger-full-header">
                    <div className="charger-logo">{selectedCharger.name.substring(0,2).toUpperCase()}</div>
                    <div style={{flex: '1'}}><div className="charger-full-name">{selectedCharger.name}</div><div className="charger-full-loc">📍 Live EV Node</div></div>
                    <div className={`status-badge ${selectedCharger.status === 'Available' ? 'badge-green' : 'badge-yellow'}`}>{selectedCharger.status}</div>
                  </div>
                  <div className="charger-body">
                    <div className="charger-progress" style={{height: '8px'}}><div className="progress-fill" style={{width: '90%', background: 'linear-gradient(90deg,#4ade80,#22d3ee)'}}></div></div>
                    <div style={{fontSize: '11px', color: '#4a7099', textAlign: 'right', marginTop: '4px', marginBottom: '10px'}}>Last Verified: {selectedCharger.lastVerified}</div>
                    <div className="slots-grid">
                      <div className="slot avail"><div className="slot-num">Slot 1</div><div className="slot-status avail">✓ Free</div><div className="slot-time">{selectedCharger.power}kW</div></div>
                      <div className="slot busy"><div className="slot-num">Slot 2</div><div className="slot-status busy">⏳ Busy</div><div className="slot-time">{selectedCharger.power}kW</div></div>
                    </div>
                    <button className="book-btn book-btn-green" onClick={() => { showBooking('charger', selectedCharger.name) }}>📅 Secure Slot Selection</button>
                    
                    <div style={{marginTop: '16px', background: 'rgba(255,255,255,0.04)', padding: '12px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)'}}>
                        <div style={{fontSize: '12px', color: '#7eb8e8', marginBottom: '8px', fontWeight: 'bold'}}>Rate this Station</div>
                        <div style={{display: 'flex', gap: '12px', justifyContent: 'center'}}>
                           {feedbackGiven ? (
                               <div style={{color:'#4ade80', fontSize:'12px', fontWeight:'bold', width:'100%', textAlign:'center'}}>Thanks for your feedback! ✨</div>
                           ) : (
                               [1,2,3,4,5].map(star => (
                                   <span key={star} onClick={() => setFeedbackGiven(true)} style={{cursor: 'pointer', fontSize: '24px', color: '#4a7099', transition: 'color 0.2s'}} onMouseOver={(e) => e.currentTarget.style.color = '#facc15'} onMouseOut={(e) => e.currentTarget.style.color = '#4a7099'}>★</span>
                               ))
                           )}
                        </div>
                    </div>

                    <button className="book-btn book-btn-outline" onClick={() => setSelectedCharger(null)} style={{marginTop:'8px', padding:'10px', fontSize:'12px'}}>🔙 Back to Map</button>
                  </div>
                </div>
            ) : (
                <div style={{height: '100%', display: 'flex', flexDirection: 'column'}}>
                  <div className="map-container" style={{margin: '16px 20px', flexShrink: 0, height: '220px'}}>
                   {isLoaded ? (
                       <GoogleMap mapContainerStyle={{width:'100%', height:'100%'}} center={{ lat: 28.6139, lng: 77.2090 }} zoom={12} options={{disableDefaultUI: true, styles: [{featureType: "all", elementType: "labels", stylers: [{visibility: "off"}]}, {featureType: "water", elementType: "geometry", stylers: [{color: "#0a2744"}]}, {featureType: "landscape", elementType: "geometry", stylers: [{color: "#0d1f3c"}]}] }}>
                           {realChargers.map((c, i) => (
                               <Marker key={i} position={{lat: c.lat, lng: c.lng}} icon={{url: 'http://maps.google.com/mapfiles/ms/icons/green-dot.png'}} onClick={() => selectCharger(c)} />
                           ))}
                       </GoogleMap>
                   ) : (
                      <div style={{height:'100%', display:'flex', alignItems:'center', justifyContent:'center', color:'#7eb8e8'}}>Loading Map...</div>
                   )}
                  </div>
                  <div className="section-title">📍 Nearby Live Stations</div>
                  <div style={{padding: '0 20px'}}>
                     {realChargers.map((charger, i) => (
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
                </div>
            )}
          </div>
          <div className="nav-bar">
            <div className={`nav-item ${activeTab === 'home' ? 'active' : ''}`} onClick={() => { go('home') }}><div className="nav-icon">🏠</div><div className="nav-label">Home</div></div>
            <div className={`nav-item ${activeTab === 'trip' ? 'active' : ''}`} onClick={() => { go('trip') }}><div className="nav-icon">🗺️</div><div className="nav-label">Trip</div></div>
            <div className={`nav-item ${activeTab === 'charger' ? 'active' : ''}`} onClick={() => { go('charger') }}><div className="nav-icon">⚡</div><div className="nav-label">Charger</div></div>
            <div className={`nav-item ${activeTab === 'aero' ? 'active' : ''}`} onClick={() => { go('aero') }}><div className="nav-icon">🛡️</div><div className="nav-label">Aero</div></div>
            <div className={`nav-item ${activeTab === 'profile' ? 'active' : ''}`} onClick={() => { go('profile') }}><div className="nav-icon">👤</div><div className="nav-label">Profile</div></div>
          </div>
        </div>

        {/* AERO KIT */}
        <div className={`screen ${activeTab === 'aero' ? 'active' : ''}`} id="screen-aero">
          <div className="status-bar"><span>9:41</span><span>Aero Kit</span><span>🔋 85%</span></div>
          <div className="top-bar">
            <button className="back-btn" onClick={() => { goBack() }}>‹</button>
            <div className="top-bar-title">Aero Kit · +12 km Range</div>
            <div className="top-bar-right">₹9,500</div>
          </div>
          <div className="content">
            <div style={{background: 'linear-gradient(135deg,#0d2847,#1a4d2e)', padding: '14px 20px'}}>
              <div style={{fontSize: '11px', color: '#4ade80', fontWeight: '700'}}>Boost your range with aerodynamic upgrades · Installed by GoMechanic</div>
            </div>
            <div className="ar-preview">
              <div className="ar-badge">✨ AR Preview</div>
              <svg width="200" height="80" viewBox="0 0 200 80"  style={{position: 'absolute', bottom: '12px', left: '50%', transform: 'translateX(-50%)'}}>
                <rect x="20" y="35" width="160" height="32" rx="8" fill="#1e3a5f"/>
                <path d="M45,35 Q55,15 100,12 Q145,10 160,35" fill="#1a4d6e"/>
                <path d="M60,34 Q68,22 90,20 Q110,18 125,34" fill="#22d3ee" opacity="0.4"/>
                <circle cx="55" cy="67" r="12" fill="#0a1628" stroke="#4ade80" strokeWidth="2"/>
                <circle cx="55" cy="67" r="5" fill="#1e3a5f"/>
                <circle cx="145" cy="67" r="12" fill="#0a1628" stroke="#4ade80" strokeWidth="2"/>
                <circle cx="145" cy="67" r="5" fill="#1e3a5f"/>
                <rect x="155" y="28" width="28" height="6" rx="3" fill="#4ade80" opacity="0.9"/>
                <rect x="160" y="22" width="18" height="8" rx="3" fill="#4ade80" opacity="0.7"/>
                <rect x="14" y="55" width="18" height="4" rx="2" fill="#facc15" opacity="0.9"/>
                <rect x="38" y="64" width="90" height="4" rx="2" fill="#22d3ee" opacity="0.7"/>
              </svg>
              <div className="ar-tag" style={{top: '18px', left: '16px'}}>← Front Splitter</div>
              <div className="ar-tag" style={{top: '18px', right: '12px'}}>Spoiler →</div>
              <div className="ar-tag" style={{bottom: '26px', left: '50%', transform: 'translateX(-50%)'}}>Side Skirts</div>
            </div>
            <div className="section-title">🛠️ Kit Components</div>
            <div style={{padding: '0 20px'}}>
              <div className="kit-item"><div className="kit-icon">🚗</div><div style={{flex: '1'}}><div className="kit-name">Rear Spoiler</div><div className="kit-range">+5 km range</div></div><div className="kit-price">₹3,500</div></div>
              <div className="kit-item"><div className="kit-icon">⚡</div><div style={{flex: '1'}}><div className="kit-name">Front Splitter</div><div className="kit-range">+4 km range</div></div><div className="kit-price">₹2,800</div></div>
              <div className="kit-item"><div className="kit-icon">🏎️</div><div style={{flex: '1'}}><div className="kit-name">Side Skirts (pair)</div><div className="kit-range">+3 km range</div></div><div className="kit-price">₹3,200</div></div>
            </div>
            <div style={{background: '#0d1f3c', border: '1px solid rgba(74,222,128,0.3)', borderRadius: '14px', margin: '8px 20px 12px', padding: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
              <div><div style={{fontSize: '12px', color: '#7eb8e8', fontWeight: '600'}}>Full Kit</div><div style={{fontSize: '22px', fontWeight: '800', color: '#facc15'}}>₹9,500</div><div style={{fontSize: '11px', color: '#4ade80', fontWeight: '700'}}>+12 km extra range</div></div>
              <div style={{textAlign: 'right'}}><div style={{fontSize: '11px', color: '#4a7099'}}>Installation</div><div style={{fontSize: '14px', fontWeight: '700', color: '#a0c4ff'}}>GoMechanic</div><div style={{fontSize: '11px', color: '#4a7099'}}>2–3 hours</div></div>
            </div>
            <button className="book-aero-btn" onClick={() => { showBooking('aero') }}>🔧 Book via GoMechanic <span style={{fontSize: '11px', color: 'rgba(10,32,16,0.6)'}}>· ₹9,500 kit</span></button>
          </div>
          <div className="nav-bar">
            <div className={`nav-item ${activeTab === 'home' ? 'active' : ''}`} onClick={() => { go('home') }}><div className="nav-icon">🏠</div><div className="nav-label">Home</div></div>
            <div className={`nav-item ${activeTab === 'trip' ? 'active' : ''}`} onClick={() => { go('trip') }}><div className="nav-icon">🗺️</div><div className="nav-label">Trip</div></div>
            <div className={`nav-item ${activeTab === 'charger' ? 'active' : ''}`} onClick={() => { go('charger') }}><div className="nav-icon">⚡</div><div className="nav-label">Charger</div></div>
            <div className={`nav-item ${activeTab === 'aero' ? 'active' : ''}`} onClick={() => { go('aero') }}><div className="nav-icon">🛡️</div><div className="nav-label">Aero</div></div>
            <div className={`nav-item ${activeTab === 'profile' ? 'active' : ''}`} onClick={() => { go('profile') }}><div className="nav-icon">👤</div><div className="nav-label">Profile</div></div>
          </div>
        </div>

        {/* PROFILE */}
        <div className={`screen ${activeTab === 'profile' ? 'active' : ''}`} id="screen-profile">
          <div className="status-bar"><span>9:41</span><span>My Profile</span><span>🔋 85%</span></div>
          <div className="top-bar">
            <button className="back-btn" onClick={() => { goBack() }}>‹</button>
            <div className="top-bar-title">My Profile</div>
            <div className="top-bar-right">⭐ Champion</div>
          </div>
          <div className="content">
            <div style={{background: 'linear-gradient(135deg,#0d2847,#0a3d62)', padding: '20px 20px 16px', textAlign: 'center'}}>
              <div style={{width: '72px', height: '72px', background: 'rgba(74,222,128,0.15)', borderRadius: '50%', border: '2px solid rgba(74,222,128,0.4)', margin: '0 auto 10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '32px'}}>👤</div>
              <div style={{fontFamily: "'Baloo 2',cursive", fontSize: '20px', fontWeight: '800', color: '#e8f4ff'}}>Arjun Sharma</div>
              <div style={{fontSize: '12px', color: '#4a7099', marginTop: '2px'}}>Tata Nexon EV Max · DL 4C AB 1234</div>
              <div style={{display: 'inline-block', background: 'rgba(74,222,128,0.15)', border: '1px solid rgba(74,222,128,0.3)', color: '#4ade80', fontSize: '11px', fontWeight: '700', padding: '3px 10px', borderRadius: '20px', marginTop: '8px'}}>⭐ EV Champion</div>
            </div>
            <div className="stats-grid">
              <div className="stat-card"><div className="stat-card-val">85%</div><div className="stat-card-label">🔋 Battery Health</div></div>
              <div className="stat-card"><div className="stat-card-val yellow">₹1,200</div><div className="stat-card-label">💰 Saved this month</div></div>
              <div className="stat-card"><div className="stat-card-val blue">1,840</div><div className="stat-card-label">📍 km this month</div></div>
              <div className="stat-card"><div className="stat-card-val">47</div><div className="stat-card-label">⚡ Charging sessions</div></div>
            </div>
            <div style={{background: '#0d1f3c', border: '1px solid #1e3a5f', borderRadius: '14px', margin: '8px 20px', padding: '16px'}}>
              <div style={{fontSize: '12px', fontWeight: '700', color: '#7eb8e8', textTransform: 'uppercase', letterSpacing: '.5px', marginBottom: '10px'}}>🔋 Battery Health</div>
              <div style={{fontSize: '20px', fontWeight: '800', color: '#4ade80', marginBottom: '2px'}}>85%</div>
              <div style={{height: '10px', background: 'rgba(255,255,255,0.06)', borderRadius: '5px', overflow: 'hidden', marginBottom: '6px'}}><div style={{height: '100%', width: '85%', background: 'linear-gradient(90deg,#4ade80,#22d3ee)', borderRadius: '5px'}}></div></div>
              <div style={{display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#4a7099'}}><span>Last month: 86%</span><span>Normal condition ✓</span></div>
            </div>
            <div style={{background: 'linear-gradient(135deg,rgba(22,163,74,0.15),rgba(16,185,129,0.1))', border: '1px solid rgba(74,222,128,0.25)', borderRadius: '14px', margin: '8px 20px', padding: '16px', display: 'flex', alignItems: 'center', gap: '12px'}}>
              <div style={{fontSize: '28px'}}>🌱</div>
              <div>
                <div style={{fontSize: '22px', fontWeight: '800', color: '#4ade80'}}>₹1,200 saved</div>
                <div style={{fontSize: '12px', color: '#7eb8e8', fontWeight: '600'}}>vs petrol this month</div>
                <div style={{fontSize: '11px', color: '#4ade80', marginTop: '2px'}}>42 kg CO₂ reduced ♻️</div>
              </div>
            </div>
            <div style={{padding: '8px 20px 12px'}}>
              <div className="menu-item"><div className="menu-icon">📋</div><div className="menu-text">Trip History</div><div className="menu-arrow">›</div></div>
              <div className="menu-item"><div className="menu-icon">⚡</div><div className="menu-text">Charging History</div><div className="menu-arrow">›</div></div>
              <div className="menu-item"><div className="menu-icon">🔔</div><div className="menu-text">Notifications</div><div className="menu-arrow">›</div></div>
              <div className="menu-item"><div className="menu-icon">⚙️</div><div className="menu-text">Settings</div><div className="menu-arrow">›</div></div>
            </div>
          </div>
          <div className="nav-bar">
            <div className={`nav-item ${activeTab === 'home' ? 'active' : ''}`} onClick={() => { go('home') }}><div className="nav-icon">🏠</div><div className="nav-label">Home</div></div>
            <div className={`nav-item ${activeTab === 'trip' ? 'active' : ''}`} onClick={() => { go('trip') }}><div className="nav-icon">🗺️</div><div className="nav-label">Trip</div></div>
            <div className={`nav-item ${activeTab === 'charger' ? 'active' : ''}`} onClick={() => { go('charger') }}><div className="nav-icon">⚡</div><div className="nav-label">Charger</div></div>
            <div className={`nav-item ${activeTab === 'aero' ? 'active' : ''}`} onClick={() => { go('aero') }}><div className="nav-icon">🛡️</div><div className="nav-label">Aero</div></div>
            <div className={`nav-item ${activeTab === 'profile' ? 'active' : ''}`} onClick={() => { go('profile') }}><div className="nav-icon">👤</div><div className="nav-label">Profile</div></div>
          </div>
        </div>

      </div>

      <button className="dev-btn" onClick={() => { toggleDevMode() }}>
        {devMode ? (
            <><span style={{fontSize: '20px'}}>📱</span> View as Mobile Device</>
        ) : (
            <><span style={{fontSize: '20px'}}>💻</span> Open Desktop Interface</>
        )}
      </button>

    </div>
  );
}
