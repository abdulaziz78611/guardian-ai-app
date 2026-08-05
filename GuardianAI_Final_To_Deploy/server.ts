import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Local intelligent rule-based analyzer for high-fidelity offline triage
function getLocalAnalysis(text: string) {
  const textLower = text.toLowerCase().trim();
  let detectedType = "General Emergency / Unknown Situation";
  let severity: "High" | "Medium" | "Low" = "Medium";
  let confidence = 80;
  let firstAidStepId = "unknown";
  let whatYouShouldDo = [
    "Remain calm and check the surrounding area for safety.",
    "Speak clearly to the victim, check responsiveness and airway.",
    "If conscious, keep them resting. Do not move them if spinal trauma is possible.",
    "Prepare to call emergency services immediately if condition worsens."
  ];

  if (textLower.includes("accident") || textLower.includes("crash") || textLower.includes("car") || textLower.includes("collision") || textLower.includes("hit")) {
    detectedType = "Road / Vehicle Accident";
    severity = "High";
    confidence = 98;
    firstAidStepId = "road-accident";
    whatYouShouldDo = [
      "Ensure personal safety first - check for traffic hazards or leaking fuel.",
      "Call emergency rescue services immediately and give your precise location.",
      "Do NOT move injured victims unless there is immediate threat of explosion or fire.",
      "Apply firm pressure with clean cloth to any active bleeding sites."
    ];
  } else if (textLower.includes("stroke") || textLower.includes("speech") || textLower.includes("slur") || textLower.includes("face") || textLower.includes("droop")) {
    detectedType = "Stroke (Cerebrovascular Event)";
    severity = "High";
    confidence = 95;
    firstAidStepId = "heart-attack"; // Maps to standard cardio/stroke support
    whatYouShouldDo = [
      "Act FAST: check face droop, arm weakness, and slurred speech.",
      "Call emergency dispatch immediately; specify stroke symptoms.",
      "Help the person lie down on their side (recovery position) if they are unresponsive but breathing.",
      "Note the exact time symptoms started and do not give them any food or drink."
    ];
  } else if (textLower.includes("heart") || textLower.includes("chest") || textLower.includes("cardiac") || textLower.includes("heart attack")) {
    detectedType = "Heart Attack / Cardiac Arrest";
    severity = "High";
    confidence = 99;
    firstAidStepId = "heart-attack";
    whatYouShouldDo = [
      "Call emergency services immediately and request an AED.",
      "Have the victim sit, rest, and chew an aspirin if available and not allergic.",
      "Loosen any tight clothing around the neck and chest.",
      "If they lose responsiveness and stop breathing, begin CPR (hard and fast in the center of the chest) immediately."
    ];
  } else if (textLower.includes("asthma") || textLower.includes("breath") || textLower.includes("choke") || textLower.includes("cough") || textLower.includes("suffocat") || textLower.includes("throat") || textLower.includes("swallowed")) {
    // If it's pure choking
    if (textLower.includes("choke") || textLower.includes("throat") || textLower.includes("swallowed")) {
      detectedType = "Choking (Blocked Airway)";
      severity = "High";
      confidence = 96;
      firstAidStepId = "choking";
      whatYouShouldDo = [
        "Ask 'Are you choking?' - if they can cough or speak, encourage forceful coughing.",
        "If they cannot breathe, speak or cough: stand behind them and give 5 firm back blows between shoulder blades.",
        "If still blocked, perform 5 quick abdominal thrusts (Heimlich maneuver).",
        "Repeat cycles of 5 back blows and 5 abdominal thrusts until object is expelled or help arrives."
      ];
    } else {
      detectedType = "Acute Respiratory Distress / Asthma Attack";
      severity = "High";
      confidence = 94;
      firstAidStepId = "heart-attack"; // Fallback to cardiac/respiratory guide
      whatYouShouldDo = [
        "Help the person sit upright in a comfortable position and loosen tight clothing.",
        "Assist them in using their rescue inhaler (Albuterol) if they have one.",
        "Keep them calm and encourage slow, deep breaths.",
        "Call emergency services if symptoms do not improve after 5-10 minutes or if lips turn blue."
      ];
    }
  } else if (textLower.includes("bleed") || textLower.includes("blood") || textLower.includes("cut") || textLower.includes("gash") || textLower.includes("stab") || textLower.includes("wound")) {
    detectedType = "Severe Bleeding / Hemorrhage";
    severity = "High";
    confidence = 97;
    firstAidStepId = "severe-bleeding";
    whatYouShouldDo = [
      "Apply firm, direct pressure on the bleeding wound with a sterile dressing or clean cloth.",
      "Maintain pressure continuously. Do not lift the cloth to check if bleeding has stopped.",
      "Elevate the wound above the level of the heart if possible, keeping pressure applied.",
      "If blood seeps through, place another cloth on top and wrap with a bandage tightly. Prepare tourniquet if bleeding is arterial and catastrophic."
    ];
  } else if (textLower.includes("burn") || textLower.includes("fire") || textLower.includes("hot") || textLower.includes("scalding") || textLower.includes("steam")) {
    detectedType = "Thermal / Chemical Burns";
    severity = "Medium";
    confidence = 95;
    firstAidStepId = "burns";
    whatYouShouldDo = [
      "Immediately cool the burn under cool, gently running water for 10-20 minutes. Do NOT use ice.",
      "Carefully remove rings, watches, or clothing from the burned area before swelling starts.",
      "Cover the burn loosely with clean, sterile plastic wrap or a sterile non-stick bandage.",
      "Do NOT pop blisters or apply home remedies like butter, ointment, or toothpaste."
    ];
  } else if (textLower.includes("fracture") || textLower.includes("broken") || textLower.includes("bone") || textLower.includes("fall") || textLower.includes("sprain")) {
    detectedType = "Bone Fracture / Musculoskeletal Trauma";
    severity = "Medium";
    confidence = 92;
    firstAidStepId = "road-accident"; // Maps to accident support
    whatYouShouldDo = [
      "Support and immobilize the injured limb in the position it was found. Do NOT try to realign the bone.",
      "Apply a cold pack wrapped in a cloth to reduce swelling and pain.",
      "Control any external bleeding by applying pressure around the wound, not directly on a protruding bone.",
      "Keep the person still and calm; call emergency services if they cannot move or are in extreme pain."
    ];
  } else if (textLower.includes("poison") || textLower.includes("toxic") || textLower.includes("chemical") || textLower.includes("overdose") || textLower.includes("pill")) {
    detectedType = "Poisoning / Chemical Ingestion";
    severity = "High";
    confidence = 94;
    firstAidStepId = "unknown";
    whatYouShouldDo = [
      "Determine what substance was ingested, when, and in what quantity.",
      "Call your national Poison Control hotline or emergency services immediately.",
      "Do NOT induce vomiting unless specifically instructed to do so by medical professionals.",
      "If the chemical is on skin or eyes, flush with running tap water for at least 15-20 minutes."
    ];
  } else if (textLower.includes("bite") || textLower.includes("sting") || textLower.includes("snake") || textLower.includes("insect")) {
    detectedType = "Animal / Insect Venomous Bite";
    severity = "Medium";
    confidence = 91;
    firstAidStepId = "unknown";
    whatYouShouldDo = [
      "Keep the victim calm and restrict movement to slow down venom spread.",
      "If bitten by a snake, keep the bite site located at or below heart level.",
      "Clean the wound with soap and water; cover with a clean dressing.",
      "Do NOT attempt to cut the wound, suck out venom, or apply a tourniquet. Call medical help immediately."
    ];
  } else if (textLower.includes("sun") || textLower.includes("heat") || textLower.includes("faint") || textLower.includes("dizzy") || textLower.includes("dehydrat")) {
    detectedType = "Heat Stroke / Heat Exhaustion";
    severity = "High";
    confidence = 93;
    firstAidStepId = "heat-stroke";
    whatYouShouldDo = [
      "Move the victim out of the heat and into a cool, air-conditioned or shaded room.",
      "Cool the body rapidly: apply wet towels, spray water, or place ice packs on the neck, armpits, and groin.",
      "If fully conscious and alert, give them small, frequent sips of cool water or an electrolyte sports drink.",
      "Call emergency response if they are confused, lose consciousness, or vomit."
    ];
  } else if (textLower.includes("drown") || textLower.includes("water") || textLower.includes("pool")) {
    detectedType = "Drowning / Submersion Incident";
    severity = "High";
    confidence = 96;
    firstAidStepId = "choking"; // Choking/breathing fallback
    whatYouShouldDo = [
      "Get the victim out of the water safely without putting yourself in danger.",
      "Check if they are conscious and breathing. Call emergency dispatch immediately.",
      "If not breathing, start rescue breathing (if trained) and chest compressions (CPR) immediately.",
      "Keep them warm by removing wet clothing and wrapping them in dry blankets."
    ];
  }

  return {
    emergencyType: detectedType,
    severity,
    confidence,
    summary: `Analyzed incident details: "${text}". Categorized as a "${detectedType}". Immediate actions are advised below.`,
    whatYouShouldDo,
    firstAidStepId
  };
}

// API: Analyze emergency situation instantly using local intelligent engine (100% offline-resilient, no keys needed)
app.post("/api/analyze-emergency", async (req: express.Request, res: express.Response): Promise<any> => {
  try {
    const { text } = req.body;
    if (!text || typeof text !== "string") {
      return res.status(400).json({ error: "Missing or invalid 'text' field in request body" });
    }

    console.log("Analyzing emergency situation using offline-resilient local triage engine:", text);
    const data = getLocalAnalysis(text);
    return res.json(data);

  } catch (error: any) {
    console.error("Critical Emergency Analyzer Error:", error);
    try {
      const { text } = req.body;
      const data = getLocalAnalysis(text || "");
      return res.json(data);
    } catch (innerError) {
      return res.status(500).json({
        error: "Failed to analyze emergency text locally",
        details: error.message || error
      });
    }
  }
});

// Setup Vite & Static Assets
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
