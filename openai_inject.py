import sys
import re

open_ai_logic = """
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
  };"""

# 1. Update page.tsx
with open('d:\\ev all in one\\frontend\\src\\app\\page.tsx', 'r', encoding='utf-8') as f:
    page_code = f.read()

# Extract the old processVoiceCommand logic using regex
pattern = re.compile(r'  const processVoiceCommand = async \(transcript: string\) => \{.*?\n  \};\n', re.DOTALL)
page_code = pattern.sub(open_ai_logic + '\n', page_code)

with open('d:\\ev all in one\\frontend\\src\\app\\page.tsx', 'w', encoding='utf-8') as f:
    f.write(page_code)

# 2. Update voice_inject.py
with open('d:\\ev all in one\\voice_inject.py', 'r', encoding='utf-8') as f:
    voice_py_code = f.read()

# Replace the voice_logic block in python file
voice_logic_pattern = re.compile(r'voice_logic = """\n  const processVoiceCommand = async \(transcript: string\) => \{.*?\n  \};\n\n  const handleVoice = \(\) => \{', re.DOTALL)
voice_py_code = voice_logic_pattern.sub('voice_logic = """\n' + open_ai_logic + '\n\n  const handleVoice = () => {', voice_py_code)

with open('d:\\ev all in one\\voice_inject.py', 'w', encoding='utf-8') as f:
    f.write(voice_py_code)
