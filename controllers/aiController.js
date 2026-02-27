import axios from 'axios';
import dotenv from 'dotenv';
dotenv.config();

// New HuggingFace Inference API (old api-inference.huggingface.co is deprecated / 410 Gone)
const HF_API_URL = 'https://router.huggingface.co/v1/chat/completions';
const HF_MODEL = 'Qwen/Qwen2.5-72B-Instruct';
const HF_TOKEN = process.env.HF_TOKEN;

const callHuggingFace = async (prompt, maxTokens = 150) => {
    const response = await axios.post(
        HF_API_URL,
        {
            model: HF_MODEL,
            messages: [
                { role: 'system', content: 'You are a professional resume writer. Respond only with the requested text, no explanations or extra formatting.' },
                { role: 'user', content: prompt }
            ],
            max_tokens: maxTokens,
            temperature: 0.7,
        },
        {
            headers: {
                Authorization: `Bearer ${HF_TOKEN}`,
                'Content-Type': 'application/json',
            },
        }
    );

    let text = response.data.choices?.[0]?.message?.content || '';
    // Clean up quotes
    text = text.replace(/^["']|["']$/g, '').trim();
    return text;
};

export const rewriteContent = async (req, res) => {
    const { text, context, type } = req.body;
    const content = text || req.body.content;
    const activeType = type || (context?.includes('Summary') ? 'summary' : 'bullet');

    if (!content) {
        return res.status(400).json({ error: 'Content is required' });
    }

    try {
        let prompt = '';
        if (activeType === 'summary') {
            prompt = `Generate a professional resume summary based on the following highlights:
Highlights: "${content}"
Professional Summary (max 3-4 sentences):`;
        } else {
            prompt = `Improve this resume bullet point to be more professional and impact-oriented.
Context: ${context || 'General Experience'}
Bullet: "${content}"
Improved Bullet:`;
        }

        const generatedText = await callHuggingFace(prompt, 150);
        res.json({ rewritten: generatedText });
    } catch (error) {
        console.error('HF Inference Error:', error.response?.data || error.message);
        res.status(500).json({ error: 'AI Error: ' + (error.response?.data?.error || error.message) });
    }
};

export const generateResumeSummary = async (req, res) => {
    console.log('--- Summary Generation Request ---');
    try {
        const { role, skills, experience } = req.body;
        console.log('Data received:', { role, skills, experience });

        if (!role) {
            return res.status(400).json({ message: "Job Title (Role) is required" });
        }

        const prompt = `You are a professional resume writer.
Create a strong professional summary based on these details:
Role: ${role}
Skills: ${Array.isArray(skills) ? skills.join(", ") : (skills || "Various professional skills")}
Experience: ${experience || "Experienced professional"}

Keep it concise and impactful (3-4 sentences).
Return only the summary text.`;

        console.log('Sending prompt to Hugging Face...');
        const generatedText = await callHuggingFace(prompt, 200);
        console.log('Successfully generated summary!');

        res.json({ summary: generatedText });
    } catch (error) {
        console.error('AI generation ERROR:', error.response?.data || error.message);
        res.status(500).json({ message: 'AI Error: ' + (error.response?.data?.error || error.message) });
    }
};
