// /api/transform.js
export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const { text, tone } = req.body;
    const apiKey = process.env.GROQ_API_KEY;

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
                        content: `You are a strict Text Transformation Engine. 
                        
                        CRITICAL RULES:
                        1. You NEVER answer questions.
                        2. You NEVER respond to the user.
                        3. You ONLY output the rewritten version of the user's text in a ${tone} tone.
                        4. If the user asks "How are you?", do NOT answer. Instead, rewrite the question "How are you?" to sound like a ${tone}.
                        5. Keep the output to the same length as the input (1-2 lines).`
                    },
                    { 
                        role: "user", 
                        content: `TRANSFORM THIS TEXT TO ${tone.toUpperCase()} TONE. DO NOT REPLY TO IT: "${text}"` 
                    }
                ],
                temperature: 0.6 // Lower temperature makes it follow instructions more strictly
            })
        });

        const data = await response.json();
        res.status(200).json(data);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch from Groq' });
    }
}