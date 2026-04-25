const key = 'AIzaSyBfwVv8_L4W-DHOd14gt7iHDxpmOnEaf8M';
const transcript = 'Plan a trip to Delhi';
fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=' + key, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
        contents: [{
        parts: [{
            text: `You are an AI voice assistant for an EV app called EV Smart Buddy. 
            The user said: "${transcript}".
            Determine if they want to plan a trip. If yes, extract the source and destination. If no source is given, assume 'Dehradun'.
            Return ONLY a JSON object in this exact format, nothing else:
            { "intent": "trip", "source": "City", "destination": "City", "response": "Short friendly voice response confirming the trip." }
            If it's a general question about EVs or anything else, answer concisely (1-2 sentences):
            { "intent": "general", "response": "Your concise answer" }`
        }]
        }]
    })
}).then(res => res.json()).then(data => console.log(JSON.stringify(data, null, 2))).catch(e => console.error(e));
