export interface AIHealthSnapshot {
  hydrationLiters: number;
  waterGoalLiters: number;
  medicationCount: number;
  medicationsTakenToday: number;
  latestPainScore: number;
  latestLabHb: number | null;
  latestRetic: number | null;
  nextAppointment: string | null;
  healthScore: number;
  sleepHours: number;
  moodScore: number;
  location: string;
  username: string;
  genotype: string;
  bloodGroup: string;
}

export interface AIAssistantReply {
  response: string;
  redFlagAlert: boolean;
  suggestedActions: string[];
  quickPrompts: string[];
  insightCards: Array<{ title: string; value: string; tone: 'default' | 'good' | 'warning' }>;
}

const extractNumber = (value: number | null | undefined) => typeof value === 'number' ? value : null;

const getWeatherAdvice = (location: string, temperatureC?: number | null) => {
  const temp = extractNumber(temperatureC) ?? 30;
  if (temp >= 33 || location.toLowerCase().includes('lagos')) {
    return 'The weather is warm and can increase fluid needs. Keep water nearby and limit prolonged sun exposure.';
  }
  if (temp <= 22) {
    return 'The weather is cool. Stay warm, keep your layers ready, and monitor for cold-related discomfort.';
  }
  return 'Please keep your usual hydration and rest routine steady, especially if the weather feels uncomfortable.';
};

export const buildHealthSnapshot = (context: Partial<AIHealthSnapshot>): AIHealthSnapshot => ({
  hydrationLiters: context.hydrationLiters ?? 0,
  waterGoalLiters: context.waterGoalLiters ?? 3.5,
  medicationCount: context.medicationCount ?? 0,
  medicationsTakenToday: context.medicationsTakenToday ?? 0,
  latestPainScore: context.latestPainScore ?? 0,
  latestLabHb: context.latestLabHb ?? null,
  latestRetic: context.latestRetic ?? null,
  nextAppointment: context.nextAppointment ?? null,
  healthScore: context.healthScore ?? 78,
  sleepHours: context.sleepHours ?? 7,
  moodScore: context.moodScore ?? 3,
  location: context.location ?? 'Lagos, Nigeria',
  username: context.username ?? 'Warrior',
  genotype: context.genotype ?? 'SS',
  bloodGroup: context.bloodGroup ?? 'O+',
});

export const buildAssistantReply = (message: string, snapshot: AIHealthSnapshot): AIAssistantReply => {
  const normalizedMessage = message.toLowerCase();
  const redFlagAlert = /chest pain|difficulty breathing|stroke|slurred speech|severe fever|priapism|loss of consciousness|persistent erection/i.test(normalizedMessage);
  const hydrationGap = snapshot.waterGoalLiters - snapshot.hydrationLiters;
  const hydrationStatus = hydrationGap <= 0.5 ? 'On track' : hydrationGap <= 1.0 ? 'Almost there' : 'Needs extra fluids';
  const medicationStatus = snapshot.medicationCount > 0 && snapshot.medicationsTakenToday >= snapshot.medicationCount ? 'All marked today' : 'Needs a reminder';
  const weatherAdvice = getWeatherAdvice(snapshot.location);

  let response = `Hello ${snapshot.username}. I’m here to support your care with education, coaching, reminders, and practical next steps. I do not diagnose illness or replace a doctor. If you have urgent symptoms, seek urgent medical care.`;
  let suggestedActions = [
    'Log today’s hydration',
    'Review medication reminders',
    'Check your latest lab trend',
    'Prepare questions for your next appointment',
  ];
  let quickPrompts = [
    'What is sickle cell disease?',
    'Why is hydration important?',
    'What foods are rich in folate?',
    'What questions should I ask my doctor?',
  ];
  const insightCards: Array<{ title: string; value: string; tone: 'default' | 'good' | 'warning' }> = [
    { title: 'Hydration', value: `${snapshot.hydrationLiters.toFixed(1)}L / ${snapshot.waterGoalLiters.toFixed(1)}L`, tone: hydrationStatus === 'On track' ? 'good' : 'warning' },
    { title: 'Medication', value: medicationStatus, tone: medicationStatus === 'All marked today' ? 'good' : 'warning' },
    { title: 'Latest pain', value: `${snapshot.latestPainScore}/10`, tone: snapshot.latestPainScore > 4 ? 'warning' : 'default' },
    { title: 'Health score', value: `${snapshot.healthScore}/100`, tone: snapshot.healthScore >= 75 ? 'good' : 'default' },
  ];

  if (normalizedMessage.includes('sickle cell')) {
    response = 'Sickle cell disease is a lifelong inherited blood condition that affects haemoglobin. It can increase the chances of pain crises, anaemia, and infection risk, but with good hydration, clinic follow-up, and prescribed medicines many people manage it well. The best next step is to discuss your questions with your haematologist or doctor.';
    suggestedActions = ['Review your recent labs', 'Ask about hydration and infection prevention', 'Prepare questions for your doctor'];
  } else if (normalizedMessage.includes('pain crisis') || normalizedMessage.includes('pain')) {
    response = `Pain episodes can be very uncomfortable, and they often relate to a combination of factors such as dehydration, weather changes, stress, and infection risk. In the meantime, keep warm, rest, and stay hydrated. If pain is severe, sudden, or accompanied by chest pain, shortness of breath, fever, or stroke-like symptoms, seek urgent medical care immediately.`;
    suggestedActions = ['Log your pain episode', 'Check hydration', 'Review your medication schedule'];
  } else if (normalizedMessage.includes('hydration') || normalizedMessage.includes('water')) {
    response = `Hydration helps support blood flow and reduces the strain that dehydration can place on the body. A simple goal is to drink regularly through the day, especially in hot weather. ${weatherAdvice}`;
  } else if (normalizedMessage.includes('folate') || normalizedMessage.includes('food')) {
    response = 'Foods such as leafy greens, beans, eggs, fortified cereals, oranges, and local vegetables can support nutrition. A dietitian or clinician can help tailor choices to your needs and budget.';
    suggestedActions = ['Review a budget-friendly meal plan', 'Add a folate-rich meal today', 'Set a hydration reminder'];
  } else if (normalizedMessage.includes('hydroxyurea')) {
    response = 'Hydroxyurea is a medicine that may be prescribed by a doctor to reduce complications and improve blood cell behaviour. It should be used only as prescribed, and any concerns about dose or side effects should be discussed with your clinician.';
  } else if (normalizedMessage.includes('haemoglobin') || normalizedMessage.includes('hb')) {
    response = `Haemoglobin is the oxygen-carrying protein in your blood. A haemoglobin result is one part of your overall care picture, and it is best interpreted alongside symptoms, hydration, medications, and other tests such as reticulocyte count.`;
  } else if (normalizedMessage.includes('reticulocyte')) {
    response = 'A reticulocyte count reflects how actively your body is making new red blood cells. It can help clinicians understand whether your bone marrow is responding and how to interpret anaemia in the context of your care plan.';
  } else if (normalizedMessage.includes('doctor') || normalizedMessage.includes('appointment')) {
    response = 'A good appointment prep list includes recent pain episodes, medications you take, hydration and sleep patterns, latest laboratory results, and any questions about fever, infection prevention, or treatment changes.';
    suggestedActions = ['Prepare a doctor question list', 'Review your lab history', 'Summarise recent symptoms'];
  } else if (normalizedMessage.includes('lab') || normalizedMessage.includes('laboratory')) {
    const labSummary = snapshot.latestLabHb ? `Your latest haemoglobin is ${snapshot.latestLabHb.toFixed(1)} g/dL.` : 'Your latest lab values are not available yet.';
    response = `${labSummary} Laboratory results are best used to track trends over time, alongside symptoms and clinic visits. Ask your clinician how your latest report relates to your current care plan.`;
  } else if (normalizedMessage.includes('thank') || normalizedMessage.includes('help')) {
    response = 'I am glad to help. I can summarise your health, explain common SCD topics, and help you prepare for appointments in plain language.';
  }

  if (redFlagAlert) {
    response = `${response}\n\nPlease seek urgent medical attention promptly if you are describing chest pain, breathing difficulty, stroke-like symptoms, fever, or severe pain. I cannot replace emergency assessment.`;
  }

  if (snapshot.latestPainScore > 4) {
    insightCards[2] = { title: 'Pain trend', value: 'Elevated recent pain', tone: 'warning' };
  }

  if (snapshot.hydrationLiters < snapshot.waterGoalLiters * 0.75) {
    insightCards[0] = { title: 'Hydration', value: 'Below target', tone: 'warning' };
  }

  return {
    response,
    redFlagAlert,
    suggestedActions,
    quickPrompts,
    insightCards,
  };
};
