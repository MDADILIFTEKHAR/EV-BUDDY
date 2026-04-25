const fs = require('fs');
let code = fs.readFileSync('d:\\ev all in one\\frontend\\src\\app\\page.tsx', 'utf8');

// 1. Add state variable
code = code.replace(
    /const \[toastData, setToastData\] = useState\(\{ title: '', sub: '' \}\);/,
    `const [toastData, setToastData] = useState({ title: '', sub: '' });
  const [feedbackGiven, setFeedbackGiven] = useState(false);`
);

// 2. Fix the UI
const oldUI = `                        <div style={{display: 'flex', gap: '12px', justifyContent: 'center'}}>
                           {[1,2,3,4,5].map(star => (
                               <span key={star} onClick={(e) => { e.currentTarget.parentNode.innerHTML = '<div style="color:#4ade80; font-size:12px; font-weight:bold; width:100%; text-align:center;">Thanks for ranking! ' + star + ' ★</div>'; }} style={{cursor: 'pointer', fontSize: '24px', color: '#4a7099', transition: 'color 0.2s'}} onMouseOver={(e) => e.currentTarget.style.color = '#facc15'} onMouseOut={(e) => e.currentTarget.style.color = '#4a7099'}>★</span>
                           ))}
                        </div>`;

const newUI = `                        <div style={{display: 'flex', gap: '12px', justifyContent: 'center'}}>
                           {feedbackGiven ? (
                               <div style={{color:'#4ade80', fontSize:'12px', fontWeight:'bold', width:'100%', textAlign:'center'}}>Thanks for your feedback! ✨</div>
                           ) : (
                               [1,2,3,4,5].map(star => (
                                   <span key={star} onClick={() => setFeedbackGiven(true)} style={{cursor: 'pointer', fontSize: '24px', color: '#4a7099', transition: 'color 0.2s'}} onMouseOver={(e) => e.currentTarget.style.color = '#facc15'} onMouseOut={(e) => e.currentTarget.style.color = '#4a7099'}>★</span>
                               ))
                           )}
                        </div>`;

code = code.replace(oldUI, newUI);

// 3. Reset feedback state when charger changes
code = code.replace(
    /setSelectedCharger\(c\);/g,
    `setSelectedCharger(c); setFeedbackGiven(false);`
);

fs.writeFileSync('d:\\ev all in one\\frontend\\src\\app\\page.tsx', code);
