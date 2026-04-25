import sys
with open('d:\\ev all in one\\frontend\\src\\app\\page.tsx', 'r', encoding='utf-8') as f:
    code = f.read()

# 1. Add state variables
code = code.replace(
    "const [toastData, setToastData] = useState({ title: '', sub: '' });",
    "const [toastData, setToastData] = useState({ title: '', sub: '' });\n  const [isListening, setIsListening] = useState(false);\n  const [voiceText, setVoiceText] = useState('Plan a Trip');"
)

# 2. Modify planTrip
code = code.replace(
    "const planTrip = async () => {",
    "const planTrip = async (src = source, dest = destination) => {"
)
code = code.replace(
    "body: JSON.stringify({ source, destination, batteryLevel, evRange, developerMode: devMode })",
    "body: JSON.stringify({ source: src, destination: dest, batteryLevel, evRange, developerMode: devMode })"
)

# 3. Add handleVoice and processVoiceCommand before return
voice_logic = """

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
"""
code = code.replace(
    "  return (",
    voice_logic + "\n  return ("
)

# 4. Update the voice button in the render
old_voice_btn = """<div className="voice-btn" onClick={() => { go('trip') }}>
              <div className="mic-ring">🎤</div>
              <div style={{flex: '1'}}><div className="voice-text">"Plan a {destination} Trip"</div><div className="voice-sub">Tap or speak a destination</div></div>
              <div className="voice-indicator"><span></span><span></span><span></span><span></span></div>
            </div>"""

new_voice_btn = """<div className="voice-btn" onClick={handleVoice}>
              <div className={`mic-ring ${isListening ? 'active' : ''}`}>🎤</div>
              <div style={{flex: '1'}}><div className="voice-text">{isListening ? 'Listening...' : `"${voiceText}"`}</div><div className="voice-sub">Tap and speak (e.g. "Plan a trip to Delhi")</div></div>
              {isListening && <div className="voice-indicator"><span></span><span></span><span></span><span></span></div>}
            </div>"""
code = code.replace(old_voice_btn, new_voice_btn)

with open('d:\\ev all in one\\frontend\\src\\app\\page.tsx', 'w', encoding='utf-8') as f:
    f.write(code)
