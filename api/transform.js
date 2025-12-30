export default async function handler(req, res) {
    if (req.method !== 'POST') return res.status(405).send('Method Not Allowed');

    const { text, tone } = req.body;
    const apiKey = process.env.GROQ_API_KEY;

    // Define specific realistic styles
    const toneMap = {
        "realistic-villain": "cold, calculating, and slightly menacing. Not a cartoon villain, but a powerful, serious antagonist.",
        "realistic-friendly": "warm, approachable, and genuinely helpful. Use soft, welcoming vocabulary.",
        "realistic-angry": "intense, frustrated, and sharp. The tone should feel like someone whose patience has truly run out.",
        "realistic-genz": "casual, trendy, and expressive. Use modern internet slang (no cap, slay, vibing) naturally.",
        "realistic-professional": "eloquent, polished, and corporate-ready. Suitable for a CEO or a formal report.",
        "realistic-sarcastic": "dry, witty, and biting. Use subtle irony rather than obvious jokes.",
        "realistic-dramatic": "theatrical, intense, and emotionally heavy. Every word should carry weight.",
        "realistic-depressed": "heavy, slow, and somber. Use vocabulary that reflects low energy and deep sadness."
    };

    const selectedStyle = toneMap[tone] || "natural";

    try {
        const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: "llama-3.3-70b-versatile",
                messages: [
                    {
                        role: "system",
                        content: `You are a high-end linguistic expert. 
                        Your task is to REWRITE the user text to be ${selectedStyle}.
                        
                        STRICT RULES:
                        1. NO CONVERSATION. Do not reply to the user.
                        2. ONLY output the rewritten text.
                        3. Match the length of the input. If it's one line, stay as one line.
                        4. Be realistic. Avoid "AI-sounding" cliches. Make it sound like a real person with that emotion.`
                    },
                    { 
                        role: "user", 
                        content: `Rewrite this: "${text}"` 
                    }
                ],
                temperature: 0.8 // Higher temp for more natural/human variation
            })
        });

        const data = await response.json();
        res.status(200).json(data);
    } catch (error) {
        res.status(500).json({ error: 'Server Error' });
    }
}