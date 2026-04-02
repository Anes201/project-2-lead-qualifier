import { NextRequest, NextResponse } from "next/server";
import Groq from "groq-sdk";

export const runtime = "edge";

export interface LeadData {
  name: string;
  email: string;
  propertyType: string;
  monthlyBill: string;
  roofAge: string;
  timeline: string;
  homeowner: string;
}

export async function POST(req: NextRequest) {
  const lead: LeadData = await req.json();
  const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

  const prompt = `You are a solar sales qualifier. Score this lead from 0-100 and provide a brief analysis.

Lead data:
- Name: ${lead.name}
- Property type: ${lead.propertyType}
- Monthly electricity bill: ${lead.monthlyBill}
- Roof age: ${lead.roofAge}
- Purchase timeline: ${lead.timeline}
- Is homeowner: ${lead.homeowner}

Scoring criteria:
- High bill ($200+) = high priority
- Homeowner = required for installation
- Timeline under 6 months = hot lead
- Roof under 15 years = good candidate
- Commercial property = higher value

Respond with JSON only:
{
  "score": <number 0-100>,
  "tier": "<Hot|Warm|Cold>",
  "summary": "<2 sentence summary>",
  "nextAction": "<recommended next step>"
}`;

  const res = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages: [{ role: "user", content: prompt }],
    response_format: { type: "json_object" },
    max_tokens: 256,
    temperature: 0.3,
  });

  const result = JSON.parse(res.choices[0].message.content || "{}");
  return NextResponse.json(result);
}
