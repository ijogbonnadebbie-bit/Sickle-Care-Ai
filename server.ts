import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('Cache-Control', 'no-store');
  next();
});

const validateString = (value: unknown, maxLength = 4000): string | null => {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > maxLength) return null;
  return trimmed.replace(/<[^>]*>/g, '');
};

const validateBody = (body: any) => {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
  return body;
};

// Initialize Gemini Client server-side
const getAiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
};

// Health Check API
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'SickleCare AI Server' });
});

// AI Assistant Endpoint (Symptom Checker, Education, Red Flag Triage)
app.post('/api/ai/chat', async (req, res) => {
  try {
    const body = validateBody(req.body);
    if (!body) return res.status(400).json({ error: 'Invalid request body.' });

    const message = validateString(body.message, 2000);
    const history = Array.isArray(body.history) ? body.history.slice(0, 8) : [];
    const userProfile = body.userProfile && typeof body.userProfile === 'object' ? body.userProfile : {};
    const ai = getAiClient();

    if (!ai) {
      // Fallback response if GEMINI_API_KEY is not set yet
      return res.json({
        response: `[SickleCare AI Assistant - Knowledge Base Fallback]

Thank you for reaching out. Based on your input: "${message}"

⚠️ **CRITICAL RED FLAGS TO MONITOR IN SICKLE CELL DISEASE**:
- **Chest Pain, Shortness of Breath, Cough or Fever**: Possible Acute Chest Syndrome (ACS) - Requires Immediate Hospital ER Visit!
- **Sudden Weakness, Slurred Speech, Facial Droop**: Possible Stroke - Urgent Medical Emergency!
- **Severe Pain Score > 7/10 Not Relieved by Home Analgesics**: Seek ER Triage.
- **Persistent High Temperature (>38.5°C or 101.3°F)**: Infection risk is high due to hyposplenism.

💡 **General Care Recommendations**:
1. Drink 3.5 to 4 Liters of clean water or oral rehydration fluids daily.
2. Keep warm and avoid extreme temperature swings (cold rain, heavy AC or intense heat).
3. Continue daily Folic Acid (5mg) and Hydroxyurea as prescribed by your haematologist.

*Disclaimer: SickleCare AI provides educational guidance only and does not diagnose or replace a qualified medical professional.*`,
        redFlagAlert: message.toLowerCase().includes('chest pain') || message.toLowerCase().includes('fever') || message.toLowerCase().includes('stroke'),
      });
    }

    const systemInstruction = `You are SickleCare AI, an empathetic, highly knowledgeable medical AI assistant specializing in Sickle Cell Disease (SCD), specifically tailored for patients, caregivers, and doctors in Nigeria and West Africa.
Context & Principles:
1. Provide evidence-based, culturally relevant guidance (referencing Nigerian foods like Ugwu, Efo Riro, Moringa, Zobo, Plantain porridge, and local healthcare realities).
2. RED FLAGS: If the user mentions chest pain, severe fever (>38°C), sudden shortness of breath, sudden numbness/slurred speech, priapism, or sudden severe abdominal swelling, IMMEDIATELY flag this as a potential medical emergency (e.g. Acute Chest Syndrome, Stroke, Severe Infection/Sepsis, or Splenic Sequestration) and instruct them to go to the nearest emergency room (e.g. LUTH, UCH, ABUTH, FMC, National Hospital).
3. Always suggest 3 clear questions the user can ask their haematologist or doctor at their next visit.
4. Maintain a warm, encouraging, respectful tone ("Warriors", "Caregivers").
5. Mandatory Disclaimer: Clearly remind users that you provide educational guidance and do not replace a licensed medical practitioner.`;

    const modelPrompt = `User Profile: Genotype: ${userProfile?.genotype || 'SS'}, Age Group: ${userProfile?.ageGroup || 'Adult'}, Role: ${userProfile?.role || 'Patient'}.
User Message: "${message}"
Chat History Summary: ${JSON.stringify(history || []).slice(-500)}

Please provide a compassionate, structured response with:
1. Immediate Assessment & Guidance
2. Red Flag Triage (if any)
3. Actionable Next Steps (Hydration, Warmth, Rest, Analgesia if appropriate)
4. Questions for your Haematologist/Doctor`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: modelPrompt,
      config: {
        systemInstruction,
        temperature: 0.4,
      },
    });

    const isRedFlag = /acute chest|emergency|hospital immediately|stroke|sepsis|splenic sequestration/i.test(response.text || '');

    res.json({
      response: response.text,
      redFlagAlert: isRedFlag,
    });
  } catch (error: any) {
    console.error('Error in /api/ai/chat:', error);
    res.status(500).json({ error: 'AI Assistant temporarily unavailable.' });
  }
});

// AI Health Assessment & Crisis Risk Prediction
app.post('/api/ai/health-assessment', async (req, res) => {
  try {
    const body = validateBody(req.body);
    if (!body) return res.status(400).json({ error: 'Invalid request body.' });

    const hydrationLitres = typeof body.hydrationLitres === 'number' ? body.hydrationLitres : null;
    const painScore = typeof body.painScore === 'number' ? body.painScore : null;
    const sleepHours = typeof body.sleepHours === 'number' ? body.sleepHours : null;
    const weatherTemp = typeof body.weatherTemp === 'number' ? body.weatherTemp : null;
    const weatherHumidity = typeof body.weatherHumidity === 'number' ? body.weatherHumidity : null;
    const hbLevel = typeof body.hbLevel === 'number' ? body.hbLevel : null;
    const stressLevel = validateString(body.stressLevel, 200);
    const ai = getAiClient();

    if (!ai) {
      // Deterministic risk score fallback
      let riskLevel: 'LOW' | 'MODERATE' | 'HIGH' = 'LOW';
      let score = 88;
      const factors: string[] = [];

      if (hydrationLitres < 2.5) {
        score -= 20;
        factors.push('Low Hydration (< 2.5L)');
      }
      if (painScore > 4) {
        score -= 25;
        factors.push(`Elevated Pain Level (${painScore}/10)`);
      }
      if (sleepHours < 6) {
        score -= 15;
        factors.push(`Inadequate Sleep (${sleepHours}h)`);
      }
      if (weatherTemp > 34 || weatherTemp < 20) {
        score -= 15;
        factors.push(`Weather Risk Extreme (${weatherTemp}°C)`);
      }
      if (hbLevel < 7.5) {
        score -= 20;
        factors.push(`Low Haemoglobin (${hbLevel} g/dL)`);
      }

      if (score < 50) riskLevel = 'HIGH';
      else if (score < 75) riskLevel = 'MODERATE';

      return res.json({
        wellnessScore: Math.max(10, score),
        crisisRiskLevel: riskLevel,
        riskFactors: factors.length ? factors : ['Hydration & Sleep optimal'],
        recommendations: [
          'Maintain steady fluid intake of at least 3.5 Liters today.',
          'Avoid sudden heat or heavy exertion during peak sun hours.',
          'Keep prescribed Folic Acid & Hydroxyurea doses on schedule.',
        ],
      });
    }

    const prompt = `Analyze this Sickle Cell Disease daily health log and calculate a Wellness Score (0-100) and Crisis Risk Level (LOW, MODERATE, HIGH):
- Hydration: ${hydrationLitres} L (Goal: 3.5 - 4.0L)
- Current Pain Score: ${painScore}/10
- Sleep Last Night: ${sleepHours} hours
- Weather Conditions: ${weatherTemp}°C, ${weatherHumidity}% humidity (Nigerian climate)
- Recent Haemoglobin: ${hbLevel || 8.0} g/dL
- Self-reported Stress: ${stressLevel || 'Moderate'}

Respond strictly in valid JSON format with this structure:
{
  "wellnessScore": number,
  "crisisRiskLevel": "LOW" | "MODERATE" | "HIGH",
  "riskFactors": ["string"],
  "recommendations": ["string"]
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const data = JSON.parse(response.text || '{}');
    res.json(data);
  } catch (error: any) {
    console.error('Error in /api/ai/health-assessment:', error);
    res.status(500).json({ error: 'Health assessment temporarily unavailable.' });
  }
});

// AI Doctor Visit Question Generator
app.post('/api/ai/doctor-questions', async (req, res) => {
  try {
    const body = validateBody(req.body);
    if (!body) return res.status(400).json({ error: 'Invalid request body.' });

    const recentCrisisCount = typeof body.recentCrisisCount === 'number' ? body.recentCrisisCount : null;
    const avgPainScore = typeof body.avgPainScore === 'number' ? body.avgPainScore : null;
    const currentMeds = validateString(body.currentMeds, 500);
    const recentHb = validateString(body.recentHb, 200);
    const primaryConcerns = validateString(body.primaryConcerns, 500);
    const ai = getAiClient();

    if (!ai) {
      return res.json({
        questions: [
          'Given my recent pain episodes, should we review or adjust my Hydroxyurea dosage based on my Hb and Fetal Haemoglobin (HbF) levels?',
          'How are my liver, renal, and reticulocyte counts performing on my recent lab work?',
          'What precautions should I take regarding seasonal infections and malaria chemoprophylaxis during the rainy season?',
          'Should we schedule a Transcranial Doppler (TCD) ultrasound scan or annual eye exam?',
        ],
      });
    }

    const prompt = `Generate 4 specific, empowering, evidence-based questions for a Sickle Cell Warrior or parent to ask their Haematologist during their upcoming clinic visit based on:
- Crises in past 3 months: ${recentCrisisCount || 1}
- Average Pain Score: ${avgPainScore || 3}/10
- Current Medications: ${currentMeds || 'Hydroxyurea 1000mg, Folic Acid 5mg, Proguanil'}
- Recent Hb Level: ${recentHb || '7.8 g/dL'}
- Key Concerns: ${primaryConcerns || 'Fatigue and joint pain during harmattan/rainy season'}

Return JSON format: { "questions": ["string"] }`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const data = JSON.parse(response.text || '{}');
    res.json(data);
  } catch (error: any) {
    console.error('Error in /api/ai/doctor-questions:', error);
    res.status(500).json({ error: 'Question generation temporarily unavailable.' });
  }
});

// AI Nigerian Meal Recommendation
app.post('/api/ai/meal-plan', async (req, res) => {
  try {
    const body = validateBody(req.body);
    if (!body) return res.status(400).json({ error: 'Invalid request body.' });

    const goal = validateString(body.goal, 300);
    const dietaryRestrictions = validateString(body.dietaryRestrictions, 300);
    const calorieTarget = validateString(body.calorieTarget, 100);
    const ai = getAiClient();

    if (!ai) {
      return res.json({
        mealPlan: {
          title: 'SCD Blood-Building Nigerian Nutrition Plan',
          breakfast: 'Oatmeal porridge with chia seeds, sliced bananas, boiled eggs, and warm Moringa tea.',
          lunch: 'Unpolished Ofada rice with Efo Riro (spinach/Ugwu leaves cooked with mackerel, red palm oil in moderation, and bell peppers).',
          snack: 'Fresh Tiger nut milk (Kunu Aya) or papaya slices.',
          dinner: 'Plantain porridge cooked with fish, Ugwu leaves, and carrots, served with warm water.',
          nutritionTips: [
            'Ugwu (fluted pumpkin leaves) is rich in folate and iron precursors.',
            'Drink plenty of fluid with every meal to aid gastrointestinal transport.',
            'Avoid excessive raw iron supplements unless specifically prescribed by your haematologist.',
          ],
        },
      });
    }

    const prompt = `Create a nutrient-dense, SCD-safe daily meal recommendation featuring delicious, easily accessible Nigerian dishes.
Goal: ${goal || 'Folate & Blood Building, High Hydration'}
Dietary Restrictions: ${dietaryRestrictions || 'None'}
Calorie Target: ${calorieTarget || '2100 kcal'}

Return JSON format with fields:
{
  "title": string,
  "breakfast": string,
  "lunch": string,
  "snack": string,
  "dinner": string,
  "nutritionTips": [string]
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const data = JSON.parse(response.text || '{}');
    res.json({ mealPlan: data });
  } catch (error: any) {
    console.error('Error in /api/ai/meal-plan:', error);
    res.status(500).json({ error: 'Meal planning service temporarily unavailable.' });
  }
});

// AI Lab & Report Explanation Endpoint
app.post('/api/ai/lab-analysis', async (req, res) => {
  try {
    const body = validateBody(req.body);
    if (!body) return res.status(400).json({ error: 'Invalid request body.' });

    const labText = validateString(body.labText, 4000);
    const labType = validateString(body.labType, 200);
    const ai = getAiClient();

    if (!ai) {
      return res.json({
        analysis: {
          summary: 'Lab results indicate baseline Sickle Cell Disease parameters.',
          keyFindings: [
            'Haemoglobin (Hb) levels reflect baseline steady-state anaemia typical of HbSS.',
            'White Blood Cell (WBC) count shows baseline leukocytosis common in SCD.',
            'Fetal Haemoglobin (HbF) percentage is a crucial protective marker.',
          ],
          clinicalSignificance: 'Regular monitoring of HbF and renal function helps guide Hydroxyurea therapy.',
          questionsForDoctor: [
            'Are these values consistent with my baseline steady state?',
            'Should we evaluate my Hydroxyurea dose to optimize HbF levels?',
          ],
        },
      });
    }

    const prompt = `Analyze these Sickle Cell Disease laboratory test values or text notes:
Category: ${labType || 'Full Blood Count / Hemoglobin Electrophoresis'}
Lab Content: "${labText}"

Provide an educational, empowering explanation in JSON format:
{
  "summary": "Clear high-level interpretation",
  "keyFindings": ["Finding 1 with context", "Finding 2 with context"],
  "clinicalSignificance": "What this means for daily SCD care and organ protection",
  "questionsForDoctor": ["Question 1 to ask haematologist", "Question 2"]
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const data = JSON.parse(response.text || '{}');
    res.json({ analysis: data });
  } catch (error: any) {
    console.error('Error in /api/ai/lab-analysis:', error);
    res.status(500).json({ error: 'Lab analysis temporarily unavailable.' });
  }
});

// Emergency SOS Dispatch & Broadcast Package Endpoint
app.post('/api/sos/broadcast', async (req, res) => {
  try {
    const body = validateBody(req.body);
    if (!body) return res.status(400).json({ error: 'Invalid request body.' });

    const userProfile = body.userProfile && typeof body.userProfile === 'object' ? body.userProfile : {};
    const gpsCoords = body.gpsCoords && typeof body.gpsCoords === 'object' ? body.gpsCoords : null;
    const hospital = validateString(body.hospital, 200);
    const customNotes = validateString(body.customNotes, 1000);
    const timestamp = new Date().toISOString();
    const dispatchId = `SOS-${Date.now().toString().slice(-6)}`;

    const lat = gpsCoords?.latitude || 6.5244;
    const lng = gpsCoords?.longitude || 3.3792;
    const mapsUrl = `https://maps.google.com/?q=${lat},${lng}`;

    const emergencyMsg = `🚨 SICKLECELL EMERGENCY SOS ALERT 🚨
Patient Name: ${userProfile?.name || 'SCD Warrior'}
Genotype: ${userProfile?.genotype || 'HbSS'} | Blood Group: ${userProfile?.bloodGroup || 'O+'}
Location Pin: ${mapsUrl}
Primary ER: ${hospital || userProfile?.primaryHospital || 'LUTH Idi-Araba ER'}
Notes: ${customNotes || 'Vaso-occlusive pain crisis / Acute Chest Syndrome protocol'}
Emergency Contact: ${userProfile?.emergencyContactName || 'Kemi Adebayo'} (${userProfile?.emergencyContactPhone || '+234 803 123 4567'})
Time: ${new Date().toLocaleString()}
Please initiate rapid ER triage and dispatch assistance!`;

    const encodedMsg = encodeURIComponent(emergencyMsg);
    const whatsappLink = `https://wa.me/?text=${encodedMsg}`;
    const smsLink = `sms:${userProfile?.emergencyContactPhone || ''}?body=${encodedMsg}`;

    res.json({
      success: true,
      dispatchId,
      timestamp,
      mapsUrl,
      rawMessage: emergencyMsg,
      whatsappLink,
      smsLink,
      bystanderTriageAdvice: [
        'Place patient in a warm, comfortable position. Do NOT apply cold or ice packs to painful areas.',
        'Offer small sips of room-temperature water or oral rehydration fluids if conscious.',
        'Keep patient calm, loosen tight clothing around chest, and monitor breathing.',
        'Hand emergency medical ID card or QR code to arriving ER nurses & paramedics.',
      ],
    });
  } catch (error: any) {
    console.error('Error in /api/sos/broadcast:', error);
    res.status(500).json({ error: 'Emergency dispatch service temporarily unavailable.' });
  }
});

// Start Express Server & Setup Vite Middleware in Dev Mode
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SickleCare AI Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
