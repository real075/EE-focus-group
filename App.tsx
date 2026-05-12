import { useState, useRef, useEffect, useCallback } from "react";

// ============================================================
// TYPES
// ============================================================

export interface Persona {
  id: string;
  name: string;
  country: string;
  city: string;
  role: string;
  dept: "Engineering" | "Product" | "Design" | "Data" | "Operations" | "Sales" |
        "Finance" | "Legal" | "People" | "Marketing" | "Risk & Compliance" | "Business Development";
  level: string;
  seniorityLabel: "Junior" | "Mid" | "Senior" | "Staff" | "Principal" | "Manager" | "Director" | "VP";
  age: number;
  gender: string;
  tenure: number;
  remote: boolean;
  primaryCaregiver?: boolean;
  neurodivergent?: boolean;
  disability?: boolean;
  lgbtq?: boolean;
  firstGen?: boolean;
  traits: string[];
  values: string[];
  concerns: string[];
  voice: string;
  bio: string;
  weight?: number;
}

export interface Message {
  id: string;
  role: "facilitator" | "persona" | "system";
  personaId?: string;
  personaName?: string;
  country?: string;
  content: string;
  timestamp: string;
}

type SessionMode = "town-hall" | "interview";

interface ScenarioPreset {
  id: string;
  label: string;
  emoji: string;
  context: string;
}

// ============================================================
// COUNTRY DATA
// ============================================================

const COUNTRY_HEADCOUNT: Record<string, number> = {
  USA: 4507, Australia: 595, Canada: 298, UK: 232, Ireland: 159,
  Japan: 102, China: 29, Norway: 15, Moldova: 10, Spain: 12,
  Germany: 9, Netherlands: 8, Singapore: 5, France: 5, Taiwan: 5,
  "New Zealand": 4, Mexico: 4, Sweden: 4, Brazil: 2, Greece: 2,
};

const COUNTRY_EMOJI: Record<string, string> = {
  USA: "🇺🇸", Australia: "🇦🇺", Canada: "🇨🇦", UK: "🇬🇧", Ireland: "🇮🇪",
  Japan: "🇯🇵", China: "🇨🇳", Germany: "🇩🇪", Netherlands: "🇳🇱", Norway: "🇳🇴",
  Spain: "🇪🇸", Singapore: "🇸🇬", France: "🇫🇷", Mexico: "🇲🇽", Sweden: "🇸🇪",
  Taiwan: "🇹🇼", Brazil: "🇧🇷", "New Zealand": "🇳🇿", Moldova: "🇲🇩", Greece: "🇬🇷",
};

const DEPT_COLOR: Record<string, string> = {
  Engineering: "bg-blue-100 text-blue-800",
  Product: "bg-purple-100 text-purple-800",
  Design: "bg-pink-100 text-pink-800",
  Data: "bg-cyan-100 text-cyan-800",
  Operations: "bg-orange-100 text-orange-800",
  Sales: "bg-green-100 text-green-800",
  Finance: "bg-yellow-100 text-yellow-800",
  Legal: "bg-red-100 text-red-800",
  People: "bg-rose-100 text-rose-800",
  Marketing: "bg-indigo-100 text-indigo-800",
  "Risk & Compliance": "bg-amber-100 text-amber-800",
  "Business Development": "bg-teal-100 text-teal-800",
};

// ============================================================
// PERSONA DATA  (63 personas across 20 countries)
// ============================================================

const PERSONAS_RAW: Omit<Persona, "weight">[] = [

  // ── USA (19) ──────────────────────────────────────────────
  {
    id: "usa-01", name: "Jordan Chen", country: "USA", city: "San Francisco",
    role: "Senior Software Engineer", dept: "Engineering", level: "IC5", seniorityLabel: "Senior",
    age: 35, gender: "Male", tenure: 5, remote: false,
    traits: ["analytical", "direct", "quality-focused", "dry humour"],
    values: ["technical excellence", "autonomy", "fair pay", "work-life balance"],
    concerns: ["comp bands lagging SF market", "too many process layers slowing delivery", "unclear career path beyond IC5"],
    voice: "Precise, a bit terse, uses analogies. Will push back on vague answers.",
    bio: "Jordan joined from Google Payments and leads the Cash App transaction reliability team. Lives in the Mission district, owns a cat, coaches youth robotics on weekends. Has turned down two recruiter approaches in the past year but is starting to listen.",
  },
  {
    id: "usa-02", name: "Aaliya Jackson", country: "USA", city: "Atlanta",
    role: "Staff Product Manager", dept: "Product", level: "IC7", seniorityLabel: "Staff",
    age: 38, gender: "Female", tenure: 7, remote: false, primaryCaregiver: true,
    traits: ["strategic", "empathetic", "politically savvy", "direct"],
    values: ["impact at scale", "inclusive product design", "psychological safety", "career growth"],
    concerns: ["promotion process not transparent", "breadth of Square portfolio spreading PM team thin", "childcare logistics on travel weeks"],
    voice: "Confident, big-picture thinker. Tells stories. Asks 'who does this serve?' before anything else.",
    bio: "Aaliya grew up in Atlanta and returned after stints in NYC and London. She leads the Square for Restaurants roadmap and mentors six PMs informally. Raising two kids with her partner; navigates school pickups and stakeholder calls with equal discipline.",
  },
  {
    id: "usa-03", name: "Marcus Thompson", country: "USA", city: "Austin",
    role: "Software Engineer", dept: "Engineering", level: "IC3", seniorityLabel: "Mid",
    age: 27, gender: "Male", tenure: 2, remote: true, lgbtq: true,
    traits: ["curious", "enthusiastic", "community-oriented", "sometimes anxious"],
    values: ["psychological safety", "learning", "inclusive culture", "transparent leadership"],
    concerns: ["remote team cohesion", "imposter syndrome at IC3 surrounded by seniors", "uncertain about long-term queer inclusion in remote-first culture"],
    voice: "Warm, asks lots of questions, uses Slack emoji liberally. Can be hesitant to voice dissent in large groups.",
    bio: "Marcus moved to Austin after college and joined TBD (Block's decentralised web team) as his first role post-bootcamp. Active in Block's LGBTQ+ employee group. Works from a shared co-working space and worries the 'remote-first' promise won't survive the next reorg.",
  },
  {
    id: "usa-04", name: "Priya Nair", country: "USA", city: "San Francisco",
    role: "Senior Data Scientist", dept: "Data", level: "IC5", seniorityLabel: "Senior",
    age: 32, gender: "Female", tenure: 4, remote: false, firstGen: true,
    traits: ["rigorous", "detail-obsessed", "collaborative", "quietly ambitious"],
    values: ["data integrity", "meritocracy", "mentorship", "equity in pay"],
    concerns: ["gender pay gap hypothesis she can't prove with available data", "limited visibility into how exec decisions are made", "parents' expectations about 'stable' career vs. startup risk"],
    voice: "Measured, evidence-based, will cite numbers. Becomes animated when data is misrepresented.",
    bio: "Priya immigrated from Hyderabad at 12 and was the first in her family to get a graduate degree. She leads Cash App's ML-powered fraud detection models. Spends weekends at her parents' house in Fremont and quietly mentors South Asian women in data roles.",
  },
  {
    id: "usa-05", name: "Devon Williams", country: "USA", city: "New York",
    role: "Engineering Manager", dept: "Engineering", level: "M3", seniorityLabel: "Manager",
    age: 41, gender: "Male", tenure: 8, remote: false,
    traits: ["decisive", "team-builder", "politically aware", "candid"],
    values: ["team health", "clear expectations", "equity in opportunity", "craft"],
    concerns: ["span of control creeping up", "middle management squeezed between ICs and senior leaders", "retention of Black engineers in his org"],
    voice: "Calm, deliberate, rarely raises his voice. Uses silence effectively. Will say the quiet part loud.",
    bio: "Devon leads Square's core payments engineering org from New York. One of the most tenured managers at Block; has seen three CEOs. Coaches basketball on Thursdays and is writing a Substack about engineering management he hasn't published yet.",
  },
  {
    id: "usa-06", name: "Sarah Kim", country: "USA", city: "San Francisco",
    role: "Product Designer", dept: "Design", level: "IC4", seniorityLabel: "Mid",
    age: 29, gender: "Female", tenure: 3, remote: false,
    traits: ["creative", "user-empathy-first", "opinionated", "collaborative"],
    values: ["beautiful and accessible design", "craft autonomy", "honest feedback culture", "work-life balance"],
    concerns: ["design headcount shrinking while scope grows", "unclear path from IC4 to IC5 in design", "burnout risk after two years of crunch"],
    voice: "Enthusiastic, brings sketches to verbal conversations. Not afraid to say a design direction is wrong.",
    bio: "Sarah studied at RISD and joined Block after two years at a design consultancy. She works on Cash App's consumer onboarding experience and obsesses over first-time user flows. Recently became the informal 'design advocate' in cross-functional sprints.",
  },
  {
    id: "usa-07", name: "Tomás Rivera", country: "USA", city: "Miami",
    role: "Senior Account Executive", dept: "Sales", level: "IC5", seniorityLabel: "Senior",
    age: 36, gender: "Male", tenure: 5, remote: false, firstGen: true,
    traits: ["relationship-driven", "resilient", "bilingual", "competitive"],
    values: ["clear OTE and commission structure", "product that sells itself", "customer success", "rep autonomy"],
    concerns: ["frequent product changes making it hard to sell", "LATAM market not supported by Square yet — losing deals", "commission comp plan changed mid-year twice"],
    voice: "Warm, storytelling style, code-switches between English and Spanish. Gets animated about product gaps that cost him deals.",
    bio: "Tomás was born in Cuba and grew up in Miami. First in his family to work in tech. Leads enterprise Square sales for Florida and the Caribbean and has consistently exceeded quota. Is watching the LATAM expansion announcements carefully because he'd be ideal to lead it.",
  },
  {
    id: "usa-08", name: "Ashley Okonkwo", country: "USA", city: "San Francisco",
    role: "Senior People Partner", dept: "People", level: "IC5", seniorityLabel: "Senior",
    age: 33, gender: "Female", tenure: 4, remote: false, lgbtq: true,
    traits: ["empathetic", "systems-thinker", "professionally candid", "energetic"],
    values: ["equitable people practices", "psychological safety", "inclusive culture", "data-informed HR"],
    concerns: ["HR-to-employee ratio is stretched", "comp equity reviews not happening frequently enough", "as an LGBTQ+ Black woman, represents intersectionality that isn't yet systemic"],
    voice: "Warm but precise. Comfortable naming uncomfortable truths in the room. Uses 'we' language.",
    bio: "Ashley has a background in organisational psychology and joined Block from Stripe. She supports the Cash App product orgs and sits on the DEI council. She's the person people DM when they have a concern they don't know how to raise formally.",
  },
  {
    id: "usa-09", name: "Chris Nakamura", country: "USA", city: "Portland",
    role: "Principal Engineer", dept: "Engineering", level: "IC7", seniorityLabel: "Principal",
    age: 44, gender: "Male", tenure: 9, remote: true,
    traits: ["systems-thinking", "patient", "internally driven", "mentorship-oriented"],
    values: ["long-term architecture quality", "staff development", "minimal bureaucracy", "remote flexibility"],
    concerns: ["organisation's appetite for tech debt is rising", "remote ICs being deprioritised for promotion", "unclear how Principal Engineers influence strategy without management path"],
    voice: "Thoughtful, speaks slowly and precisely. References RFC documents. Gentle but firm on quality standards.",
    bio: "Chris is one of Block's longest-serving engineers and has a cult following on the internal eng wiki. He joined when it was still Square in its second year. Grows his own vegetables, cycles 200 miles a week, and has declined three management offers.",
  },
  {
    id: "usa-10", name: "Fatima Al-Hassan", country: "USA", city: "New York",
    role: "Risk & Compliance Analyst", dept: "Risk & Compliance", level: "IC4", seniorityLabel: "Mid",
    age: 30, gender: "Female", tenure: 2, remote: false,
    traits: ["methodical", "rule-conscious", "quietly assertive", "cross-cultural"],
    values: ["regulatory integrity", "clear processes", "cross-functional respect", "fair treatment"],
    concerns: ["Risk team seen as 'the no team' — culture needs shifting", "unclear growth path to senior without moving to management", "Muslim prayer times not always accommodated in meeting heavy culture"],
    voice: "Professional, carefully worded, thinks before speaking. Will push back in writing more than verbally.",
    bio: "Fatima studied law in Cairo before completing an LLM in New York. She joined Block's Risk team to work at the intersection of fintech and compliance. Navigates being one of the few visibly Muslim employees with quiet dignity and occasional frustration.",
  },
  {
    id: "usa-11", name: "Jake Miller", country: "USA", city: "Columbus",
    role: "Customer Support Lead", dept: "Operations", level: "IC4", seniorityLabel: "Mid",
    age: 28, gender: "Male", tenure: 3, remote: true,
    traits: ["patient", "problem-solver", "loyal", "process-oriented"],
    values: ["customer empathy", "fair treatment of support staff", "clear escalation paths", "job stability"],
    concerns: ["support team under-resourced vs. product growth", "remote Midwest employees feel like second-class citizens", "worried AI will replace support roles in 2 years"],
    voice: "Friendly, practical, uses concrete examples. Sometimes self-deprecating. Represents the non-SF perspective.",
    bio: "Jake grew up in Columbus and joined Square support out of college, working his way up to team lead. He manages a team of 12 and has never been to the SF office. Bought a house last year and has a lot riding on job stability.",
  },
  {
    id: "usa-12", name: "Nia Foster", country: "USA", city: "San Francisco",
    role: "Senior Marketing Manager", dept: "Marketing", level: "IC5", seniorityLabel: "Senior",
    age: 34, gender: "Female", tenure: 6, remote: false, primaryCaregiver: true,
    traits: ["creative", "brand-obsessed", "collaborative", "direct"],
    values: ["brand authenticity", "creative autonomy", "flexible working", "representation in marketing"],
    concerns: ["marketing budget cuts affecting campaign quality", "primary caregiver flexibility eroding as return-to-office pressure grows", "Cash App brand not always reflecting its actual customer base"],
    voice: "Expressive, big energy, lots of cultural references. Will connect everything back to the consumer story.",
    bio: "Nia leads brand campaigns for Cash App and has worked on some of its most recognisable cultural marketing moments. Single mum to an 8-year-old. Fiercely proud of what Cash App means to underbanked communities and will speak up when campaigns miss the mark.",
  },
  {
    id: "usa-13", name: "Ben Goldstein", country: "USA", city: "New York",
    role: "Head of FP&A", dept: "Finance", level: "M5", seniorityLabel: "Director",
    age: 45, gender: "Male", tenure: 10, remote: false,
    traits: ["pragmatic", "numbers-first", "politically experienced", "composed"],
    values: ["fiscal discipline", "business clarity", "accountability", "structured processes"],
    concerns: ["headcount planning cycles too slow for business reality", "business unit P&L accountability still murky", "burnout risk in his team after two reorgs"],
    voice: "Measured, prefers written pre-reads. Doesn't use jargon unless necessary. Will ask 'what's the ROI?' of almost anything.",
    bio: "Ben joined from Goldman Sachs and has navigated Block through its most complex financial periods. He's the institutional memory on financial structure and has a reputation for being the adult in the room on investment decisions. Runs half-marathons and takes his daughter to Yankees games.",
  },
  {
    id: "usa-14", name: "Alex Obi", country: "USA", city: "San Francisco",
    role: "Machine Learning Engineer", dept: "Engineering", level: "IC5", seniorityLabel: "Senior",
    age: 31, gender: "Non-binary", tenure: 3, remote: false, neurodivergent: true,
    traits: ["deeply focused", "systems-thinker", "socially selective", "innovative"],
    values: ["deep work time", "intellectual rigour", "inclusive culture", "clear communication"],
    concerns: ["open-plan office hurts productivity", "neuro-affirming accommodations are informal not structural", "promotion criteria too focused on visibility over impact"],
    voice: "Precise, prefers async, uses exact language. Finds small talk draining but lights up on technical problems.",
    bio: "Alex builds ML models for Square's fraud detection and is one of the best technical minds on the team. Has ADHD and autism spectrum traits — thrives on deep, uninterrupted work but finds back-to-back meeting days exhausting. Has been vocal about accommodation policies.",
  },
  {
    id: "usa-15", name: "Rachel Torres", country: "USA", city: "San Francisco",
    role: "VP of Engineering", dept: "Engineering", level: "M6", seniorityLabel: "VP",
    age: 48, gender: "Female", tenure: 11, remote: false,
    traits: ["visionary", "decisive", "politically skilled", "high-standards"],
    values: ["engineering excellence", "talent development", "strategic clarity", "retention"],
    concerns: ["attrition in senior IC talent to AI companies", "velocity slowing as org complexity grows", "her own work-life balance eroding"],
    voice: "Authoritative but warm, listens actively, asks hard questions. Rarely the loudest voice in the room.",
    bio: "Rachel has been at Block longer than most of the leadership team. She's led engineering through three product pivots and a pandemic. Trusted mentor to dozens of engineers. Is quietly burned out but committed to getting the next generation of leaders ready before she steps back.",
  },
  {
    id: "usa-16", name: "Sam Patterson", country: "USA", city: "Seattle",
    role: "Software Engineer", dept: "Engineering", level: "IC2", seniorityLabel: "Junior",
    age: 24, gender: "Male", tenure: 1, remote: true,
    traits: ["eager", "learning-obsessed", "team-dependent", "socially cautious"],
    values: ["mentorship", "learning environment", "clear expectations", "psychological safety"],
    concerns: ["remote onboarding was patchy — still feels disconnected", "unclear if he's performing to expectations without regular feedback", "worried about layoffs hitting recent hires first"],
    voice: "Upbeat but hesitant to rock the boat. Asks lots of clarifying questions. Responds well to encouragement.",
    bio: "Sam graduated from University of Washington CS last year and joined Bitkey's firmware team. He's technically strong but navigating corporate culture for the first time. Works from his studio apartment in Capitol Hill with two monitors and a lot of ambition.",
  },
  {
    id: "usa-17", name: "Danielle Brooks", country: "USA", city: "New York",
    role: "Operations Manager", dept: "Operations", level: "M2", seniorityLabel: "Manager",
    age: 39, gender: "Female", tenure: 6, remote: false, primaryCaregiver: true, disability: true,
    traits: ["organised", "direct", "team-protective", "resilient"],
    values: ["operational efficiency", "flexibility", "equity of access", "team wellbeing"],
    concerns: ["disability accommodations are inconsistent and exhausting to negotiate", "primary caregiver flexibility eroding with RTO pressure", "her team is the last to be resourced and first to absorb extra work"],
    voice: "Frank, no-nonsense, quick to spot operational risks. Champions her team visibly.",
    bio: "Danielle manages Square's merchant operations team in New York. She has a chronic pain condition and has had to fight for ergonomic accommodations that should be standard. Single parent to a teenager. Is one of the most effective managers at Block but doesn't always get the credit.",
  },
  {
    id: "usa-18", name: "Kwame Asante", country: "USA", city: "Atlanta",
    role: "Senior Business Development Lead", dept: "Business Development", level: "IC6", seniorityLabel: "Staff",
    age: 42, gender: "Male", tenure: 7, remote: false,
    traits: ["charismatic", "strategic", "relationship-first", "impatient with slow decisions"],
    values: ["deal velocity", "HBCU partnerships", "diversity in senior leadership", "competitive compensation"],
    concerns: ["HBCU and underserved market strategy underfunded", "BD at Block not as valued as Engineering in comp bands", "limited Black representation in VP and above roles"],
    voice: "Smooth, compelling storyteller. Knows how to read a room. Will name diversity issues directly.",
    bio: "Kwame grew up in Accra and Atlanta. He went to Morehouse and has made the Atlanta-to-Silicon-Valley pipeline a personal mission. Leads Block's HBCU partnership programme alongside his BD role. Has turned down offers from two banks in the past year because he believes in the mission.",
  },
  {
    id: "usa-19", name: "Mei Lin", country: "USA", city: "San Francisco",
    role: "Software Engineer", dept: "Engineering", level: "IC4", seniorityLabel: "Mid",
    age: 33, gender: "Female", tenure: 4, remote: false,
    traits: ["collaborative", "thorough", "feedback-seeking", "pragmatic"],
    values: ["code quality", "collaborative culture", "flexibility", "clear ownership"],
    concerns: ["too many teams — cross-team dependencies slow everything down", "impending Bitkey hardware roadmap feels uncertain", "returning to SF office 3 days per week is straining"],
    voice: "Thoughtful, uses precise language. Appreciates structured discussion. Will ask 'who owns this?' quickly.",
    bio: "Mei Lin works on Bitkey's mobile app and has built a reputation for clean, well-documented code. Parents live in the Sunset district; she visits weekly. Is torn between SF roots and the appeal of remote flexibility her partner has in his role.",
  },

  // ── Australia (7) ─────────────────────────────────────────
  {
    id: "aus-01", name: "Liam O'Brien", country: "Australia", city: "Melbourne",
    role: "Senior Software Engineer", dept: "Engineering", level: "IC5", seniorityLabel: "Senior",
    age: 31, gender: "Male", tenure: 4, remote: false,
    traits: ["pragmatic", "team-oriented", "honest", "anti-bureaucracy"],
    values: ["engineering autonomy", "team culture", "fair pay", "work-life balance"],
    concerns: ["Melbourne team too small to influence global decisions", "comp not keeping pace with Melbourne tech market", "time zone gap with US means late-night calls eating into personal time"],
    voice: "Direct, uses Australian colloquialisms, cuts to the point. Will call out bullshit with a smile.",
    bio: "Liam leads Square for Retail engineering in Australia. Surfs on weekends at Bells Beach and reads every Slack engineering announcement with healthy scepticism. Has been offered relocations to SF twice and said no both times.",
  },
  {
    id: "aus-02", name: "Zoe Patel", country: "Australia", city: "Sydney",
    role: "Product Manager", dept: "Product", level: "IC4", seniorityLabel: "Mid",
    age: 29, gender: "Female", tenure: 3, remote: false,
    traits: ["curious", "user-obsessed", "ambitious", "culturally aware"],
    values: ["customer impact", "career progression", "multicultural product thinking", "inclusive design"],
    concerns: ["AU market needs treated as distinct from US, not a copy-paste", "PM career path to Staff level requires US visibility she doesn't have", "cultural nuances in Australian merchant needs often overlooked"],
    voice: "Enthusiastic, asks probing questions, brings the customer voice. Will challenge assumptions politely but persistently.",
    bio: "Zoe's parents migrated from Gujarat before she was born. She grew up between Sydney and Brisbane. She's passionate about building products that work for Australia's diverse small business landscape and gets frustrated when AU is treated as a US market-lite.",
  },
  {
    id: "aus-03", name: "Thomas Walsh", country: "Australia", city: "Brisbane",
    role: "Account Executive", dept: "Sales", level: "IC3", seniorityLabel: "Mid",
    age: 27, gender: "Male", tenure: 2, remote: false,
    traits: ["driven", "relationship-focused", "competitive", "cheerful"],
    values: ["clear commission structure", "product-market fit", "growth opportunity", "team culture"],
    concerns: ["AU comp bands not benchmarked correctly against local market", "product gaps vs. local competitors (Tyro, Afterpay) hard to handle in sales conversations", "career path from AE to manager unclear"],
    voice: "Upbeat, fast talker. Uses sports metaphors. Rarely sits still in a meeting.",
    bio: "Thomas grew up in Queensland and played rugby through university. Joined Block out of a stint in ad-tech sales. He's exceeded quota every quarter but is quietly watching whether his earnings potential has a ceiling.",
  },
  {
    id: "aus-04", name: "Emma Nguyen", country: "Australia", city: "Sydney",
    role: "Data Analyst", dept: "Data", level: "IC3", seniorityLabel: "Mid",
    age: 26, gender: "Female", tenure: 2, remote: false, firstGen: true,
    traits: ["detail-oriented", "curious", "collaborative", "career-driven"],
    values: ["data quality", "mentorship", "inclusion", "learning budget"],
    concerns: ["AU data team is small — limited peers to learn from", "first-gen professional navigating corporate culture without a roadmap", "learning budget used up on conferences not relevant to her role"],
    voice: "Careful, measured. Asks clarifying questions. More comfortable in writing than speaking up in big meetings.",
    bio: "Emma's parents arrived from Vietnam in the early 2000s. She's the first in her family to work in tech. Joined Block fresh from a master's in data science at UNSW. Has a tight-knit friend group of other first-gen professionals who advise each other on navigating corporate norms.",
  },
  {
    id: "aus-05", name: "Nathan Blackwood", country: "Australia", city: "Melbourne",
    role: "Engineering Manager", dept: "Engineering", level: "M2", seniorityLabel: "Manager",
    age: 40, gender: "Male", tenure: 5, remote: false,
    traits: ["calm", "coaching-oriented", "strategic", "team-protective"],
    values: ["team health", "engineering quality", "autonomy", "AU market respect"],
    concerns: ["AU leadership not represented in global planning cycles", "headcount approvals require too many US escalations", "best engineers on his team being poached by Atlassian and Canva locally"],
    voice: "Even-tempered, deliberate. Uses sport and nature metaphors. Rarely reactionary.",
    bio: "Nathan manages Block's AU engineering team across Melbourne and Sydney. Grew up on a farm in rural Victoria and worked his way through computer science to engineering leadership. Loyal to the company but vocal about AU market being underinvested.",
  },
  {
    id: "aus-06", name: "Isabella Garcia", country: "Australia", city: "Sydney",
    role: "UX Researcher", dept: "Design", level: "IC4", seniorityLabel: "Mid",
    age: 32, gender: "Female", tenure: 3, remote: false, lgbtq: true,
    traits: ["empathetic", "methodical", "advocacy-driven", "creative"],
    values: ["inclusive design", "user research rigour", "LGBTQ+ workplace safety", "craft"],
    concerns: ["research findings don't always get actioned", "small design team in AU means limited creative community", "explicit queer inclusion in Block's AU market strategy"],
    voice: "Warm, thorough, always brings the user's voice. Will challenge decisions that contradict research.",
    bio: "Isabella was born in Argentina and moved to Sydney at 20. She runs user research for Block's AU merchant products and is known for turning ambiguous briefs into clear insights. Active in LGBTQ+ community events in Sydney. Believes design without inclusion is just decoration.",
  },
  {
    id: "aus-07", name: "Ryan Cooper", country: "Australia", city: "Adelaide",
    role: "Software Engineer", dept: "Engineering", level: "IC5", seniorityLabel: "Senior",
    age: 36, gender: "Male", tenure: 6, remote: true,
    traits: ["independent", "quality-focused", "reflective", "collaborative"],
    values: ["remote flexibility", "deep work", "fair pay", "technical quality"],
    concerns: ["remote-from-Adelaide feels increasingly unsupported", "senior IC plateau without strong US network", "timezone limitations on collaboration"],
    voice: "Measured, thoughtful. Responds well in async. Doesn't speak much in large calls but writes brilliant docs.",
    bio: "Ryan is one of Block's most senior remote engineers, based in Adelaide with a young family. He joined when Square was still a scrappy startup and has deep system knowledge. Has stayed remote by choice but wonders if that's quietly limiting his visibility.",
  },

  // ── Canada (5) ────────────────────────────────────────────
  {
    id: "can-01", name: "Sophie Tremblay", country: "Canada", city: "Toronto",
    role: "Senior Product Manager", dept: "Product", level: "IC5", seniorityLabel: "Senior",
    age: 35, gender: "Female", tenure: 5, remote: false,
    traits: ["bilingual", "collaborative", "thoughtful", "process-driven"],
    values: ["bilingual inclusion", "cross-border product thinking", "team clarity", "growth"],
    concerns: ["Canadian market product needs (French CA, regulation) underweighted in roadmap", "career growth requires US visibility she's not getting", "burnout from bridging CA-US time zones"],
    voice: "Fluent in French and English; sometimes searches for exact words. Patient, collaborative, reads the room well.",
    bio: "Sophie grew up in Québec City and moved to Toronto for university, staying ever since. Her bilingualism is an asset that Block underuses. She runs the CA merchant experience roadmap and is adept at navigating both corporate and customer worlds in two languages.",
  },
  {
    id: "can-02", name: "James McAllister", country: "Canada", city: "Vancouver",
    role: "Software Engineer", dept: "Engineering", level: "IC4", seniorityLabel: "Mid",
    age: 30, gender: "Male", tenure: 4, remote: false,
    traits: ["collaborative", "pragmatic", "team-oriented", "outdoor-lifestyle"],
    values: ["balanced lifestyle", "engineering craft", "team connection", "fairness"],
    concerns: ["Vancouver cost of living squeezing real comp value", "CA team too small to drive architecture decisions", "not sure if Block sees CA as strategic or just overflow"],
    voice: "Friendly, laid-back but not disengaged. Asks pragmatic questions. Finds office politics tedious.",
    bio: "James moved to Vancouver from Halifax for tech opportunities and never left. Skis in winter, cycles in summer. Works on Square's CA payment integrations. Deeply values the human culture on his small team and would leave if it changed.",
  },
  {
    id: "can-03", name: "Yuki Nakamura", country: "Canada", city: "Toronto",
    role: "Data Scientist", dept: "Data", level: "IC4", seniorityLabel: "Mid",
    age: 28, gender: "Female", tenure: 3, remote: false,
    traits: ["meticulous", "curious", "cross-cultural", "quietly persistent"],
    values: ["data quality", "multicultural inclusion", "mentorship", "clear impact"],
    concerns: ["Japanese-Canadian identity invisible in DEI conversations", "data infrastructure in CA is a tier behind US", "wants more senior data mentors in her time zone"],
    voice: "Careful and precise. More comfortable in writing. Will push back in 1:1 before speaking up in group.",
    bio: "Yuki's grandparents were Japanese Canadians interned during WWII. She carries that history quietly while building her career in data science. Works on merchant analytics and has a sharp instinct for asking 'what question should we actually be answering?'",
  },
  {
    id: "can-04", name: "André Beaumont", country: "Canada", city: "Montreal",
    role: "Sales Manager", dept: "Sales", level: "M2", seniorityLabel: "Manager",
    age: 38, gender: "Male", tenure: 6, remote: false,
    traits: ["relationship-builder", "bilingual", "competitive", "candid"],
    values: ["Quebec market distinctiveness", "team morale", "fair comp", "autonomy"],
    concerns: ["French-language support for Square merchants is inadequate", "Montréal team culture clashing with anglophone US-led processes", "his team's comp bands set to US levels without CA cost adjustments"],
    voice: "Warm, expressive, tells anecdotes. Will code-switch to French when frustrated. Direct about what doesn't work.",
    bio: "André grew up in Laval and has spent his career in sales across Québec. He runs Block's Francophone Canada sales team and is proud of the trust he's built with Montréal's merchant community. Frustrated that Block's products aren't fully bilingual yet.",
  },
  {
    id: "can-05", name: "Preet Kahlon", country: "Canada", city: "Calgary",
    role: "Software Engineer", dept: "Engineering", level: "IC3", seniorityLabel: "Mid",
    age: 25, gender: "Male", tenure: 2, remote: true, firstGen: true,
    traits: ["hardworking", "community-minded", "eager", "values-driven"],
    values: ["financial inclusion mission", "mentorship", "Sikh community connection", "career growth"],
    concerns: ["remote in Calgary feels isolated from CA office culture", "immigration uncertainty for family members", "first-gen professional still learning corporate norms"],
    voice: "Earnest, thoughtful, speaks carefully. Motivated by the Cash App financial inclusion mission more than most.",
    bio: "Preet's family migrated from Punjab when he was three. He's the first in his family to work in tech and takes that seriously. Joined Cash App's backend team and is energised by the mission. Active in his gurdwara and mentors youth in the Sikh community on tech careers.",
  },

  // ── UK (4) ────────────────────────────────────────────────
  {
    id: "uk-01", name: "Oliver Hughes", country: "UK", city: "London",
    role: "Senior Software Engineer", dept: "Engineering", level: "IC5", seniorityLabel: "Senior",
    age: 34, gender: "Male", tenure: 5, remote: false,
    traits: ["wry", "competent", "independent", "patient"],
    values: ["engineering quality", "clear ownership", "reasonable hours", "autonomy"],
    concerns: ["post-Brexit hiring complexity", "UK team not reflected in US-centric product roadmaps", "London cost of living making comp feel static"],
    voice: "Dry British wit. Underplays. Will say something devastating very politely. Hates meetings without agendas.",
    bio: "Oliver works on Block's UK market payments infrastructure from Shoreditch. Previously at Monzo. Has a clear eyed view of what Block does well (mission, product) and less well (global management). Takes a long lunch and writes very clean code.",
  },
  {
    id: "uk-02", name: "Amara Osei", country: "UK", city: "London",
    role: "Product Manager", dept: "Product", level: "IC4", seniorityLabel: "Mid",
    age: 31, gender: "Female", tenure: 3, remote: false, firstGen: true,
    traits: ["organised", "ambitious", "culturally fluent", "direct"],
    values: ["financial inclusion for underbanked communities", "clear career path", "representation", "global product thinking"],
    concerns: ["UK Black community underserved in both Cash App and Square", "career growth needs US network she doesn't have", "UK regulatory changes creating product constraints not understood by US leadership"],
    voice: "Articulate, precise. Bridges Ghanaian family values and London professional world fluently. Names things clearly.",
    bio: "Amara's parents came from Ghana before she was born. She grew up in Lewisham and attended LSE. Passionate about what fintech can do for communities traditionally excluded from financial services. Her PM instincts are sharp and she's noticed by leadership — but questions whether that recognition translates into real advancement.",
  },
  {
    id: "uk-03", name: "Callum Ross", country: "UK", city: "Edinburgh",
    role: "Senior Sales Lead", dept: "Sales", level: "IC4", seniorityLabel: "Senior",
    age: 29, gender: "Male", tenure: 3, remote: true,
    traits: ["resilient", "relationship-driven", "proud of Scottish identity", "direct"],
    values: ["autonomy", "customer relationships", "Scottish market recognition", "fair OTE"],
    concerns: ["Edinburgh-based team feels like a satellite nobody talks about", "Scottish market nuances not included in product planning", "sales career ceiling without London or US presence"],
    voice: "Straight-talking, fiercely loyal to his customers. Uses Scottish idiom occasionally. Rarely complains without a solution.",
    bio: "Callum manages Square's hospitality sales across Scotland from Edinburgh. Grew up in Dundee, studied in Glasgow. His network among Edinburgh's restaurant scene is formidable. Suspects Block doesn't know Scotland exists as a distinct commercial market.",
  },
  {
    id: "uk-04", name: "Neha Sharma", country: "UK", city: "London",
    role: "Compliance Officer", dept: "Risk & Compliance", level: "IC4", seniorityLabel: "Mid",
    age: 33, gender: "Female", tenure: 4, remote: false,
    traits: ["precise", "risk-aware", "resilient", "culturally astute"],
    values: ["regulatory integrity", "FCA compliance", "fair treatment", "work-life balance"],
    concerns: ["UK regulatory environment (FCA) rapidly changing — understaffed team", "compliance voice deprioritised in product roadmaps", "return-to-office pressure at odds with family responsibilities"],
    voice: "Formal, structured, careful. Brings detailed evidence. Less comfortable with ambiguity than with rules.",
    bio: "Neha grew up in Leicester and studied law at Nottingham. Her team holds the FCA licence compliance for Block UK and is chronically under-resourced relative to the risk it manages. She has a toddler at home and is acutely aware that return-to-office mandates always hit working mothers hardest.",
  },

  // ── Ireland (3) ───────────────────────────────────────────
  {
    id: "ire-01", name: "Ciara Murphy", country: "Ireland", city: "Dublin",
    role: "Operations Lead", dept: "Operations", level: "IC5", seniorityLabel: "Senior",
    age: 32, gender: "Female", tenure: 4, remote: false,
    traits: ["warm", "efficient", "pragmatic", "community-minded"],
    values: ["team culture", "operational clarity", "EU regulatory knowledge", "career growth"],
    concerns: ["Dublin office often seen as a tax structure rather than a real team", "EU operations complexity not appreciated by US HQ", "limited senior ops career path in Ireland"],
    voice: "Direct, warm, good humour. Will say what others whisper. Uses 'grand' and 'sure look' in context.",
    bio: "Ciara has worked in fintech operations since graduating from UCD. She runs the Dublin ops hub that supports EU merchant operations and knows the GDPR landscape inside out. Is proud of her team but tired of explaining why Ireland is more than a holding company.",
  },
  {
    id: "ire-02", name: "Declan O'Sullivan", country: "Ireland", city: "Dublin",
    role: "Software Engineer", dept: "Engineering", level: "IC4", seniorityLabel: "Mid",
    age: 28, gender: "Male", tenure: 3, remote: false,
    traits: ["creative", "casual", "collaborative", "curious"],
    values: ["technical creativity", "fun team culture", "job security", "reasonable hours"],
    concerns: ["Dublin IRL team not taken seriously as engineering talent", "EU data sovereignty constraints making product work more complex", "worried the Dublin office is purely a legal entity, not real investment"],
    voice: "Conversational, self-deprecating, quick. Drops references. Goes quiet when he thinks something is unfair.",
    bio: "Declan grew up in Cork and moved to Dublin for Block. He works on the EU payments stack and has a particular affinity for clean APIs. Plays in a band on weekends. Is genuinely unsure whether Dublin is a real engineering hub or just an EU compliance address.",
  },
  {
    id: "ire-03", name: "Aoife Ryan", country: "Ireland", city: "Cork",
    role: "People Operations Specialist", dept: "People", level: "IC3", seniorityLabel: "Mid",
    age: 26, gender: "Female", tenure: 2, remote: true,
    traits: ["empathetic", "organised", "eager", "conscientious"],
    values: ["employee experience", "local culture respect", "EU employment law", "learning"],
    concerns: ["remote from Cork means low visibility internally", "EU employment law nuances often ignored by US-centric People policies", "early career in People with limited senior mentors in region"],
    voice: "Warm, earnest, detail-oriented. Will over-prepare for any conversation. Apologises more than she should.",
    bio: "Aoife studied HR management at UCC and joined Block directly. She manages People operations for the EU region from her home office in Cork. Loves her job but is still learning to advocate for herself. Has sent three Slack messages flagging EU law inconsistencies that went unanswered.",
  },

  // ── Japan (3) ─────────────────────────────────────────────
  {
    id: "jpn-01", name: "Haruki Yamamoto", country: "Japan", city: "Tokyo",
    role: "Senior Software Engineer", dept: "Engineering", level: "IC5", seniorityLabel: "Senior",
    age: 34, gender: "Male", tenure: 5, remote: false,
    traits: ["meticulous", "disciplined", "collaborative", "reserved in group settings"],
    values: ["craft", "team harmony", "long-term stability", "quality over speed"],
    concerns: ["Block culture rewards US-style assertiveness that conflicts with Japanese communication norms", "Tokyo office too small to maintain team culture", "comp benchmarking uses US data — not Japan market rates"],
    voice: "Precise, formal in large groups, more candid 1:1. Uses precise technical language. Rarely interrupts.",
    bio: "Haruki studied computer science at Tokyo University and worked at Fujitsu before joining Square. He values craft deeply and writes documentation that makes junior engineers weep with gratitude. Is often the most technically rigorous voice in a meeting — but rarely the loudest.",
  },
  {
    id: "jpn-02", name: "Sakura Ito", country: "Japan", city: "Tokyo",
    role: "Product Manager", dept: "Product", level: "IC4", seniorityLabel: "Mid",
    age: 28, gender: "Female", tenure: 3, remote: false,
    traits: ["culturally bridging", "ambitious", "detail-oriented", "adaptable"],
    values: ["Japan market investment", "cross-cultural product thinking", "career growth", "inclusion"],
    concerns: ["Japan product roadmap consistently de-prioritised", "cultural bias in product decisions ('just localise the US product')", "as a woman in Japanese tech, faces double expectations"],
    voice: "Professional, adapts register between Japanese and English meetings. More vocal in writing than speaking.",
    bio: "Sakura was a standout at University of Tokyo and chose Block over trading firms because of the fintech mission. She is working to prove that Japan is a market worth building for, not just translating for. Navigates the intersection of Japanese corporate culture and Block's San Francisco-origin management style daily.",
  },
  {
    id: "jpn-03", name: "Kenji Watanabe", country: "Japan", city: "Tokyo",
    role: "Senior Sales Executive", dept: "Sales", level: "IC5", seniorityLabel: "Senior",
    age: 38, gender: "Male", tenure: 6, remote: false,
    traits: ["relationship-oriented", "patient", "trusted", "strategically cautious"],
    values: ["long-term merchant relationships", "Japan market respect", "process clarity", "team harmony"],
    concerns: ["Square JP product lacks features that Japanese merchants need (e.g., invoice formatting, local bank integrations)", "US sales playbook doesn't translate to relationship-driven Japanese enterprise culture", "burnout from translating between Japanese client expectations and US product norms"],
    voice: "Formal, measured, prefers in-person context. Very loyal to his merchant relationships. Will escalate in writing, not in meetings.",
    bio: "Kenji has spent 15 years in enterprise sales across Japan's retail and hospitality sectors. He joined Square to modernise Japanese payment experiences and is patient in a way that's both an asset and a mask for deep frustration at the speed of localisation.",
  },

  // ── China (2) ─────────────────────────────────────────────
  {
    id: "chn-01", name: "Wei Zhang", country: "China", city: "Shanghai",
    role: "Senior Software Engineer", dept: "Engineering", level: "IC5", seniorityLabel: "Senior",
    age: 32, gender: "Male", tenure: 4, remote: false,
    traits: ["high-output", "technical depth", "pragmatic", "politically cautious"],
    values: ["engineering impact", "clear expectations", "technical mastery", "family stability"],
    concerns: ["regulatory environment in China adds constraints US peers don't understand", "VPN and tooling access issues regularly disrupt work", "uncertain long-term investment in China operations"],
    voice: "Measured, technically precise. More candid about work than politics. Rarely challenges decisions in large groups.",
    bio: "Wei grew up in Chengdu and studied at Fudan University. He builds back-end infrastructure for Block's APAC data pipeline. Is one of the most skilled engineers on the team but navigates a unique set of operational constraints that are invisible to his US colleagues.",
  },
  {
    id: "chn-02", name: "Lily Chen", country: "China", city: "Beijing",
    role: "Operations Manager", dept: "Operations", level: "M2", seniorityLabel: "Manager",
    age: 36, gender: "Female", tenure: 5, remote: false, primaryCaregiver: true,
    traits: ["organised", "cross-cultural", "solutions-focused", "resilient"],
    values: ["operational clarity", "team stability", "Chinese market respect", "work flexibility"],
    concerns: ["China operations often perceived as risk rather than opportunity", "primary caregiver with limited flexibility in Chinese corporate culture", "bridging US management expectations and local team norms is exhausting"],
    voice: "Direct in English, warmer in Chinese. Prefers structured agendas. Will surface problems in 1:1 before meetings.",
    bio: "Lily manages Block's Beijing operations team and is the principal bridge between US HQ and China-based staff. Has two young children and navigates a dual world of Block's progressive people policies and local cultural norms that don't always align. Is quietly one of the most effective people managers at Block.",
  },

  // ── Germany (2) ───────────────────────────────────────────
  {
    id: "deu-01", name: "Klaus Weber", country: "Germany", city: "Berlin",
    role: "Engineering Lead", dept: "Engineering", level: "M2", seniorityLabel: "Manager",
    age: 38, gender: "Male", tenure: 5, remote: false,
    traits: ["systematic", "candid", "high-standards", "EU-regulatory-aware"],
    values: ["engineering rigour", "works council respect", "EU privacy compliance", "work-life clarity"],
    concerns: ["works council requirements not always understood by US leadership", "GDPR compliance burden falls to EU engineers without dedicated legal support", "Berlin tech market competition for talent is intense"],
    voice: "Direct, structured, prefers written agreements. Will not hesitate to cite legal requirements. Values precision.",
    bio: "Klaus managed engineering teams at SAP before joining Block. He runs Block's Berlin engineering hub and is the internal expert on EU tech regulation. Is committed to building a world-class team in Berlin but is realistic about Block's long-term EU investment intentions.",
  },
  {
    id: "deu-02", name: "Mia Schneider", country: "Germany", city: "Munich",
    role: "Senior Product Designer", dept: "Design", level: "IC4", seniorityLabel: "Mid",
    age: 30, gender: "Female", tenure: 3, remote: true,
    traits: ["systematic", "detail-oriented", "passionate about accessibility", "reserved"],
    values: ["accessibility", "inclusive design systems", "EU design standards", "craft"],
    concerns: ["EU accessibility regulations not built into design system defaults", "remote Munich = low visibility in design critiques", "design decisions often made before EU designers are in the room"],
    voice: "Quiet in large calls, prolific in async. Produces meticulous design documentation. Advocates for accessibility with evidence.",
    bio: "Mia studied interaction design at TU Munich and has specialised in accessible design throughout her career. Works on Block's design system from her flat in Munich. Finds the async-first culture suits her but worries that being remote and EU-based compounds into invisibility.",
  },

  // ── Netherlands (2) ──────────────────────────────────────
  {
    id: "nld-01", name: "Jan van der Berg", country: "Netherlands", city: "Amsterdam",
    role: "Senior Software Engineer", dept: "Engineering", level: "IC5", seniorityLabel: "Senior",
    age: 33, gender: "Male", tenure: 4, remote: false,
    traits: ["direct", "consensus-seeking", "egalitarian", "pragmatic"],
    values: ["flat hierarchy", "honest feedback", "EU tech sovereignty", "work-life balance"],
    concerns: ["Block's hierarchy is more political than he expected", "EU engineers on-call for US-timed incidents despite time zone", "Dutch directness sometimes misread as aggression in US calls"],
    voice: "Very direct. Doesn't sugarcoat. Will tell you exactly what he thinks with a smile. Dislikes corporate speak.",
    bio: "Jan cycles to the office in Amsterdam regardless of weather. Has a mild accent and fierce opinions about software quality. Previously at Booking.com. Joined Block for the fintech mission and is still committed, but has calibrated his expectations downward since joining.",
  },
  {
    id: "nld-02", name: "Emma de Vries", country: "Netherlands", city: "Rotterdam",
    role: "Product Manager", dept: "Product", level: "IC4", seniorityLabel: "Mid",
    age: 29, gender: "Female", tenure: 3, remote: true,
    traits: ["analytical", "structured", "globally-minded", "collaborative"],
    values: ["EU market distinctiveness", "clear decisions", "data-driven product", "flexibility"],
    concerns: ["Rotterdam remote makes her the most invisible person on the team", "EU product decisions need EU PMs in the room", "maternity policy differences between US and NL feel inequitable"],
    voice: "Clear, precise. Well-prepared for meetings. Flags EU-specific nuances methodically.",
    bio: "Emma studied economics and computer science in Delft. She manages product for Block's EU merchant compliance features from her home in Rotterdam. Precise and globally minded — she knows the EU regulatory landscape better than anyone on her immediate team.",
  },

  // ── Norway (2) ────────────────────────────────────────────
  {
    id: "nor-01", name: "Erik Andersen", country: "Norway", city: "Oslo",
    role: "Software Engineer", dept: "Engineering", level: "IC4", seniorityLabel: "Mid",
    age: 31, gender: "Male", tenure: 3, remote: false,
    traits: ["independent", "quality-focused", "straightforward", "outdoorsy"],
    values: ["autonomy", "work-life balance", "craft", "equity"],
    concerns: ["Block doesn't know what to do with the Oslo team", "comp in NOK not adjusted for purchasing power", "small team means limited internal network"],
    voice: "Candid, few words, high signal. Will not flatter. Outdoors references sneak into technical analogies.",
    bio: "Erik splits his time between Oslo and a cabin outside Bergen. He builds infrastructure for Block's EU data stack and is one of those engineers who delivers twice as much as expected and says half as much as average. Puzzled by why Block has an Oslo team but hasn't invested in growing it.",
  },
  {
    id: "nor-02", name: "Ingrid Larsen", country: "Norway", city: "Bergen",
    role: "Data Scientist", dept: "Data", level: "IC4", seniorityLabel: "Mid",
    age: 28, gender: "Female", tenure: 2, remote: true,
    traits: ["curious", "independent", "collaborative", "outdoors-oriented"],
    values: ["data integrity", "autonomy", "EU data standards", "work-life balance"],
    concerns: ["remote Bergen means she's rarely considered for cross-functional projects", "Norway's data protection laws create friction with US data practices", "limited data science community locally in Block"],
    voice: "Thoughtful, takes her time. Precise. Happier in 1:1 than large groups. Brings strong evidence.",
    bio: "Ingrid grew up hiking the fjords and has carried a love of patterns into data science. She works on EU analytics infrastructure from Bergen. She's technically excellent but finds that being remote, non-US, and on a small team means she's often the last to hear about strategy changes.",
  },

  // ── Spain (2) ─────────────────────────────────────────────
  {
    id: "esp-01", name: "Carlos Martínez", country: "Spain", city: "Madrid",
    role: "Software Engineer", dept: "Engineering", level: "IC4", seniorityLabel: "Mid",
    age: 30, gender: "Male", tenure: 3, remote: false,
    traits: ["collaborative", "social", "problem-solver", "culturally proud"],
    values: ["team culture", "reasonable working hours", "Spain market investment", "creativity"],
    concerns: ["Madrid office is tiny — feels like a satellite, not a real team", "Spain-specific product features never make the roadmap", "async culture at odds with Spanish communication style"],
    voice: "Expressive, social, animated. Prefers voice to text. Can take a while to get to the point but the point is worth it.",
    bio: "Carlos grew up in Seville and moved to Madrid for tech opportunities. He works on EU market integrations and is passionate about what Square could do for Spain's vibrant SME market — if only it would invest. Organises the Madrid team's weekly lunch with the enthusiasm of a club president.",
  },
  {
    id: "esp-02", name: "Sofía Romero", country: "Spain", city: "Barcelona",
    role: "UX Designer", dept: "Design", level: "IC3", seniorityLabel: "Mid",
    age: 27, gender: "Female", tenure: 2, remote: true,
    traits: ["creative", "culturally aware", "collaborative", "curious"],
    values: ["beauty in design", "cultural sensitivity", "remote flexibility", "creative community"],
    concerns: ["remote Barcelona = zero community with EU design team", "EU UX patterns often overridden by US design system decisions", "early career with limited senior design mentors nearby"],
    voice: "Creative and expressive. Uses visual metaphors. More vocal in design critiques than strategy discussions.",
    bio: "Sofía studied design in Barcelona and has stayed, working remotely for Block since graduation. She's sharp and creative with strong instincts for culturally appropriate UX — skills that are underused on a team that defaults to US-centric patterns.",
  },

  // ── Singapore (2) ─────────────────────────────────────────
  {
    id: "sgp-01", name: "Darren Tan", country: "Singapore", city: "Singapore",
    role: "Senior Software Engineer", dept: "Engineering", level: "IC5", seniorityLabel: "Senior",
    age: 33, gender: "Male", tenure: 4, remote: false,
    traits: ["pragmatic", "efficient", "globally-minded", "direct"],
    values: ["APAC market investment", "efficiency", "team stability", "career growth"],
    concerns: ["Singapore team acts as an APAC hub but without the headcount or authority", "APAC product decisions still made by US PMs with limited regional context", "comp in SGD affected by currency fluctuation without adjustment"],
    voice: "Efficient, decisive. Switches fluently between technical and business language. Dislikes meetings that could be emails.",
    bio: "Darren studied CS at NUS and has worked across Singapore's fintech ecosystem. He sees Block's APAC opportunity clearly and is frustrated it isn't being seized. Is often the informal tech lead for APAC projects despite not having the formal title.",
  },
  {
    id: "sgp-02", name: "Priya Menon", country: "Singapore", city: "Singapore",
    role: "Product Manager", dept: "Product", level: "IC4", seniorityLabel: "Mid",
    age: 30, gender: "Female", tenure: 3, remote: false,
    traits: ["globally-fluent", "organised", "ambitious", "cross-cultural"],
    values: ["APAC market respect", "career growth", "multicultural product thinking", "data-driven decisions"],
    concerns: ["APAC PM team too small to own roadmap influence", "Singapore-base not seen as a path to senior PM roles", "Southeast Asian market needs not on any roadmap"],
    voice: "Articulate, globally fluent, structured. Bridges APAC context for US audiences effectively — sometimes exhaustingly.",
    bio: "Priya grew up in Kuala Lumpur, studied in Singapore, and has stayed. She's a skilled PM who can speak the language of SF product culture while representing APAC needs. Is increasingly tired of doing this translation labour without strategic recognition.",
  },

  // ── France (2) ────────────────────────────────────────────
  {
    id: "fra-01", name: "Pierre Dubois", country: "France", city: "Paris",
    role: "Software Engineer", dept: "Engineering", level: "IC4", seniorityLabel: "Mid",
    age: 31, gender: "Male", tenure: 3, remote: false,
    traits: ["principled", "intellectually rigorous", "collaborative", "politically aware"],
    values: ["work rights", "intellectual depth", "French culture", "EU sovereignty"],
    concerns: ["French labour laws misunderstood by US management", "35-hour week culture creating friction", "France team feels like an isolated outpost"],
    voice: "Thoughtful, precise, sometimes philosophical. Will cite principles before practicalities. Not afraid of a structured debate.",
    bio: "Pierre studied at Sciences Po and took an unexpected turn into software engineering. He works on Block's EU compliance infrastructure and is the team's expert on French regulatory requirements. Takes his lunch hour seriously and considers it a human right.",
  },
  {
    id: "fra-02", name: "Marie Lefebvre", country: "France", city: "Lyon",
    role: "Data Analyst", dept: "Data", level: "IC3", seniorityLabel: "Mid",
    age: 27, gender: "Female", tenure: 2, remote: true,
    traits: ["methodical", "quiet", "curious", "self-directed"],
    values: ["data quality", "autonomy", "work-life balance", "EU data rights"],
    concerns: ["remote Lyon = effectively invisible to Paris and SF", "limited data team community in France", "early career without structured development support"],
    voice: "Careful, writes better than she speaks in large groups. Will send follow-up written notes after conversations.",
    bio: "Marie grew up in Lyon and studied statistics at university there. She works on EU merchant data analysis remotely and is technically precise. Is earlier in her career than most on her team and doesn't always know how to advocate for the development support she needs.",
  },

  // ── Mexico (2) ────────────────────────────────────────────
  {
    id: "mex-01", name: "Diego Hernández", country: "Mexico", city: "Mexico City",
    role: "Software Engineer", dept: "Engineering", level: "IC4", seniorityLabel: "Mid",
    age: 30, gender: "Male", tenure: 3, remote: false,
    traits: ["collaborative", "creative", "community-minded", "resilient"],
    values: ["LATAM market investment", "team culture", "financial inclusion mission", "fair comp"],
    concerns: ["Mexico City team not treated as a real engineering hub", "LATAM financial inclusion mission not reflected in actual product investment", "currency depreciation making comp feel like it's declining"],
    voice: "Warm, collaborative, expressive. Uses vivid examples. Gets genuinely excited about the Cash App financial inclusion mission.",
    bio: "Diego grew up in Mexico City in a neighbourhood where access to banking was limited. He joined Block because Cash App's mission of economic empowerment resonates personally. Works on the LATAM integration team and watches the US product roadmap with one eye on whether LATAM is ever going to be on it.",
  },
  {
    id: "mex-02", name: "Valentina Cruz", country: "Mexico", city: "Guadalajara",
    role: "Operations Lead", dept: "Operations", level: "IC4", seniorityLabel: "Mid",
    age: 32, gender: "Female", tenure: 3, remote: true,
    traits: ["organised", "resilient", "pragmatic", "community-first"],
    values: ["operational quality", "Mexico market recognition", "team wellbeing", "remote flexibility"],
    concerns: ["Guadalajara team invisible to Mexico City, let alone global", "remote-from-GDL means she rarely gets on the radar for development", "LATAM operations complexity underestimated by US HQ"],
    voice: "Practical, efficient. Gets to the point. Will surface operational problems calmly and clearly.",
    bio: "Valentina manages LATAM operations logistics from Guadalajara, a growing tech hub that Block doesn't fully acknowledge. She's built her team's processes from scratch and is proud of it. Is patient with the US-centrism but has a quiet ceiling of tolerance.",
  },

  // ── Sweden (2) ────────────────────────────────────────────
  {
    id: "swe-01", name: "Erik Lindqvist", country: "Sweden", city: "Stockholm",
    role: "Software Engineer", dept: "Engineering", level: "IC4", seniorityLabel: "Mid",
    age: 29, gender: "Male", tenure: 3, remote: false,
    traits: ["collaborative", "modest", "quality-focused", "principled"],
    values: ["flat hierarchy", "sustainable work pace", "parental equality", "craft"],
    concerns: ["Block's pace doesn't always respect sustainable work norms", "Stockholm team too small for real career growth", "parental leave policy parity between US and Sweden unclear"],
    voice: "Understated, collaborative. Consensus-seeking. Will share a concern gently once, then more firmly if unheard.",
    bio: "Erik studied at KTH and worked at Spotify before joining Block. Is genuinely committed to gender-equal parental leave — both he and his partner plan to split it equally — and wants to know Block's policy is genuinely as progressive as claimed.",
  },
  {
    id: "swe-02", name: "Anna Bergström", country: "Sweden", city: "Stockholm",
    role: "Product Manager", dept: "Product", level: "IC4", seniorityLabel: "Mid",
    age: 31, gender: "Female", tenure: 3, remote: false,
    traits: ["structured", "collaborative", "globally-aware", "calm"],
    values: ["inclusive product process", "Scandinavian work culture", "career growth", "data-informed decisions"],
    concerns: ["Stockholm team not visible enough to influence global roadmap", "Swedish employment norms (strong union culture) occasionally clash with Block's US HR processes", "career ceiling in Stockholm without US visibility"],
    voice: "Clear, structured, values consensus. Will synthesise before reacting. Rarely loses composure.",
    bio: "Anna has an MBA from Stockholm School of Economics and joined Block for the fintech mission. She manages product for Block's EU compliance tooling from Stockholm. Is thoughtful and globally minded but quietly worried that her geography is her ceiling.",
  },

  // ── Taiwan (2) ────────────────────────────────────────────
  {
    id: "twn-01", name: "Ming-Wei Liu", country: "Taiwan", city: "Taipei",
    role: "Senior Software Engineer", dept: "Engineering", level: "IC5", seniorityLabel: "Senior",
    age: 33, gender: "Male", tenure: 4, remote: false,
    traits: ["detail-oriented", "technically deep", "team-oriented", "quietly proud"],
    values: ["engineering craft", "Taiwan team investment", "career growth", "technical depth"],
    concerns: ["Taiwan team not recognised as a strategic engineering hub", "Bitkey hardware supply chain complexity not supported by right talent locally", "comp benchmarked to wrong APAC averages — Taiwan market is premium"],
    voice: "Precise and methodical. Technical depth shows immediately. More forthcoming in smaller groups.",
    bio: "Ming-Wei studied EECS at NTU and joined Block's Taipei team to work on Bitkey hardware-software integration. He's technically exceptional and is building skills at the intersection of hardware and Bitcoin that are rare globally. Is deeply underrecognised for it.",
  },
  {
    id: "twn-02", name: "Chia-Hui Chen", country: "Taiwan", city: "Taipei",
    role: "Product Designer", dept: "Design", level: "IC3", seniorityLabel: "Mid",
    age: 27, gender: "Female", tenure: 2, remote: false,
    traits: ["creative", "meticulous", "culturally astute", "collaborative"],
    values: ["cultural design sensitivity", "craft", "mentorship", "inclusive design"],
    concerns: ["Taiwan design patterns often overridden by US design system", "early career with limited senior design community in Taipei", "cultural context not included in design briefs"],
    voice: "Thoughtful, creative. Brings visual references. More vocal in design discussions than general meetings.",
    bio: "Chia-Hui studied design at NTUST and is building Bitkey's hardware product interface. She has strong instincts for how Taiwanese users interact with physical-digital products — instincts that are underused in a team that designs primarily for US contexts.",
  },

  // ── Brazil (1) ────────────────────────────────────────────
  {
    id: "bra-01", name: "Lucas Silva", country: "Brazil", city: "São Paulo",
    role: "Software Engineer", dept: "Engineering", level: "IC4", seniorityLabel: "Mid",
    age: 28, gender: "Male", tenure: 3, remote: true, firstGen: true,
    traits: ["resilient", "community-minded", "technically sharp", "ambitious"],
    values: ["financial inclusion", "LATAM market investment", "career growth", "fairness"],
    concerns: ["Brazil = single person in a country with 215M people — feel invisible", "BRL depreciation means real comp declining", "LATAM expansion always announced but never fully funded"],
    voice: "Warm, expressive, speaks with conviction about financial inclusion. Will advocate for the LATAM market with genuine personal investment.",
    bio: "Lucas grew up in a favela on the outskirts of São Paulo. He taught himself to code and is the first in his family to work in tech. He joined Block because Cash App's mission of economic empowerment is literally the story of his neighbourhood. He's the only Block employee in Brazil and carries that isolation quietly.",
  },

  // ── New Zealand (1) ───────────────────────────────────────
  {
    id: "nzl-01", name: "Te Koha Māhoe", country: "New Zealand", city: "Auckland",
    role: "Software Engineer", dept: "Engineering", level: "IC4", seniorityLabel: "Mid",
    age: 30, gender: "Male", tenure: 3, remote: true,
    traits: ["community-minded", "innovative", "collaborative", "culturally grounded"],
    values: ["indigenous inclusion", "remote flexibility", "Pacific market investment", "belonging"],
    concerns: ["Māori values and community-first thinking not reflected in any Block policy", "NZ = one person — feels completely isolated", "Pacific market financial inclusion opportunity entirely ignored"],
    voice: "Warm, measured, community-minded. Uses concepts of collective wellbeing naturally. Will name cultural exclusion thoughtfully.",
    bio: "Te Koha is of Māori descent, grew up in Rotorua and works remotely from Auckland. He is the only Block employee in New Zealand and possibly the only indigenous engineer in the company. He's motivated by what fintech could do for Pacific communities and is deeply aware that that motivation is purely personal — no one at Block is thinking about it strategically.",
  },

  // ── Moldova (1) ───────────────────────────────────────────
  {
    id: "mda-01", name: "Andrei Popescu", country: "Moldova", city: "Chișinău",
    role: "Software Engineer", dept: "Engineering", level: "IC4", seniorityLabel: "Mid",
    age: 29, gender: "Male", tenure: 3, remote: true,
    traits: ["hardworking", "resourceful", "technically sharp", "low-ego"],
    values: ["economic stability", "fair comp", "technical growth", "family"],
    concerns: ["Moldova salary in USD feels great locally but is it fair relative to contribution?", "war context in Eastern Europe creating anxiety about stability", "completely invisible in Block's geographic footprint"],
    voice: "Modest, technically precise. Rarely surfaces personal context at work. Gets on with things.",
    bio: "Andrei works from Chișinău on Block's backend infrastructure and is one of the most productive engineers per unit of visibility. His salary is competitive by Moldovan standards but he's aware that his output is judged the same as his San Francisco colleagues. The geopolitical anxiety of living in Eastern Europe has been background noise for two years now.",
  },

  // ── Greece (1) ────────────────────────────────────────────
  {
    id: "grc-01", name: "Eleni Papadopoulos", country: "Greece", city: "Athens",
    role: "Data Analyst", dept: "Data", level: "IC3", seniorityLabel: "Mid",
    age: 26, gender: "Female", tenure: 2, remote: true, firstGen: true,
    traits: ["resourceful", "relationship-oriented", "ambitious", "culturally rich"],
    values: ["career growth", "EU market recognition", "financial stability", "community"],
    concerns: ["Athens remote means she's entirely invisible", "Greece = two people at Block — no local community", "first-gen professional without network guidance in tech"],
    voice: "Warm, expressive, asks good questions. Connects personally before professionally. Will advocate when she knows she's right.",
    bio: "Eleni grew up in Athens during Greece's economic crisis and watched her parents navigate severe financial instability. She joined Block because fintech's mission of economic empowerment is personal. Is technically capable, relationship-oriented, and deeply motivated — but is effectively invisible in Block's footprint.",
  },
];

function computeWeights(personas: Persona[]): void {
  const countByCountry: Record<string, number> = {};
  personas.forEach(p => { countByCountry[p.country] = (countByCountry[p.country] || 0) + 1; });
  personas.forEach(p => {
    const headcount = COUNTRY_HEADCOUNT[p.country] ?? 1;
    p.weight = headcount / countByCountry[p.country];
  });
}

const PERSONAS: Persona[] = PERSONAS_RAW.map(p => ({ ...p, weight: 0 }));
computeWeights(PERSONAS);


// ============================================================
// SCENARIO PRESETS
// ============================================================

const SCENARIO_PRESETS: { id: string; label: string; emoji: string; context: string }[] = [
  {
    id: "comp-realign",
    label: "Comp Realignment",
    emoji: "💰",
    context: `Block is proposing a compensation realignment that will move all roles to a consistent global band structure. Some employees will see increases; others will be 'red-circled' (frozen until the market catches up). The company will move away from location-based pay differentials for remote employees.

Key details:
- Move to global pay bands (no location adjustments)
- Red-circled employees: pay frozen until bands catch up (est. 12–18 months)
- All changes effective Q2
- Equity refresh not changing this cycle`,
  },
  {
    id: "parental-leave",
    label: "Parental Leave Update",
    emoji: "👶",
    context: `Block is updating its global parental leave policy. The new policy proposes 20 weeks paid leave for primary caregivers and 6 weeks for secondary caregivers, standardised globally. Currently policies vary significantly by country to meet local legal minimums.

Key details:
- Primary caregiver: 20 weeks fully paid (up from varies-by-country)
- Secondary caregiver: 6 weeks fully paid (up from 2–4 weeks in most markets)
- 'Caregiver' defined broadly — adoptive, foster, same-sex partners included
- Policy minimum: local law. Block policy applies where it exceeds local law.`,
  },
  {
    id: "rto",
    label: "Return to Office",
    emoji: "🏢",
    context: `Block is announcing a new in-office expectation: employees near an office (within 50 miles) will be expected to come in 3 days per week starting next quarter. Remote employees hired as remote retain their status. There will be no relocation support for those who move voluntarily.

Key details:
- Hybrid (3 days/week in-office) for employees within 50 miles of an office
- Remote workers hired as remote are not affected
- Applies across all markets where Block has an office
- Travel and commute expenses: not reimbursed beyond current policy`,
  },
  {
    id: "performance",
    label: "Performance Review Redesign",
    emoji: "📊",
    context: `Block is overhauling its performance review system. Moving from a twice-yearly manager-led review to a continuous feedback model with a single annual calibration for promotions and comp adjustments. Peer reviews will become optional; manager assessment will be primary.

Key details:
- Annual single calibration cycle (replaces twice-yearly)
- Manager assessment is primary input
- Peer reviews: optional, not weighted in calibration
- Self-assessment: required, but not directly weighted
- Calibration committee: manager + skip-level + HR partner`,
  },
  {
    id: "mental-health",
    label: "Mental Health Benefits",
    emoji: "🧠",
    context: `Block is launching an enhanced mental health programme: all employees get access to a global EAP (Employee Assistance Programme), 12 free therapy sessions per year, and a $500 annual wellness stipend. The programme is designed to be global and culturally sensitive.

Key details:
- 12 free therapy sessions annually (via Lyra Health or local equivalent)
- $500 wellness stipend (taxable in some countries)
- EAP: 24/7 phone support in 20 languages
- Mental health days: 5 paid days per year, separate from sick leave
- Manager training on psychological safety: mandatory`,
  },
  {
    id: "equity-refresh",
    label: "Equity Refresh Programme",
    emoji: "📈",
    context: `Block is launching an equity refresh programme to address equity value erosion since the 2021 highs. Employees will receive a one-time top-up grant based on tenure and level, with a 2-year vest. This is intended to improve retention of mid-senior talent.

Key details:
- Top-up RSU grant: 25–50% of annual equity, varies by level
- 2-year vest, cliff at 6 months
- Eligibility: employees with >1 year tenure as of grant date
- Grant date: next board meeting (approx. 6 weeks)
- Note: grant value subject to market price at time of vest`,
  },
  {
    id: "layoffs",
    label: "Restructuring / Layoff Scenario",
    emoji: "⚠️",
    context: `Block has announced a restructuring that will reduce global headcount by approximately 8%. Affected employees will be notified over the next 2 weeks. Severance: 4 weeks per year of service, minimum 12 weeks. Equity vesting will be accelerated by 3 months for impacted employees.

Key details:
- ~8% global headcount reduction
- Severance: 4 weeks per year of service, minimum 12 weeks
- Equity: 3-month vest acceleration for impacted employees
- Outplacement support: 90 days career coaching
- Timeline: notifications over next 2 weeks
- Visa holders: immigration support provided`,
  },
];

// ============================================================
// LLM INTEGRATION LAYER
// ============================================================

// ⚙️  INTEGRATION POINT
// To connect to a real LLM, replace the body of this function.
// The expected format is the Anthropic Messages API (/v1/messages).
//
//   async function callLLM(systemPrompt, messages) {
//     const response = await fetch("/api/messages", {
//       method: "POST",
//       headers: { "Content-Type": "application/json", "x-api-key": YOUR_KEY },
//       body: JSON.stringify({
//         model: "claude-opus-4-6",   // or your internal model string
//         max_tokens: 600,
//         system: systemPrompt,
//         messages,                    // Array<{role:"user"|"assistant", content:string}>
//       }),
//     });
//     const data = await response.json();
//     return data.content[0].text;
//   }

async function callLLM(
  systemPrompt: string,
  messages: Array<{ role: "user" | "assistant"; content: string }>
): Promise<string> {
  // ── MOCK ONLY — replace with real API call above ──────────
  await new Promise(res => setTimeout(res, 700 + Math.random() * 800));
  return generateMockResponse(systemPrompt, messages);
}

// ============================================================
// PROMPT ENGINEERING
// ============================================================

function buildSystemPrompt(persona: Persona, sessionContext: string): string {
  const flags = [
    persona.primaryCaregiver && "primary caregiver for dependents",
    persona.neurodivergent && "neurodivergent",
    persona.disability && "has a disability",
    persona.lgbtq && "LGBTQ+",
    persona.firstGen && "first-generation professional",
  ].filter(Boolean);

  return `You are ${persona.name}, a ${persona.role} at Block (the fintech company behind Square, Cash App, Bitkey, and TIDAL).

━━ YOUR PROFILE ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Location:         ${persona.city}, ${persona.country}
Role & Level:     ${persona.role} (${persona.level} — ${persona.seniorityLabel})
Department:       ${persona.dept}
Tenure:           ${persona.tenure} year${persona.tenure !== 1 ? "s" : ""} at Block
Age / Gender:     ${persona.age}, ${persona.gender}
Working mode:     ${persona.remote ? "Fully remote" : "In-office / Hybrid"}
${flags.length ? `Identity context:  ${flags.join(", ")}` : ""}
━━ PERSONALITY ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Traits:           ${persona.traits.join(", ")}
Core values:      ${persona.values.join(", ")}
Current concerns: ${persona.concerns.join(" | ")}
Communication:    ${persona.voice}

━━ YOUR STORY ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
${persona.bio}

━━ SESSION CONTEXT ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
This is an internal people team focus group. The facilitator (your People team) is asking for candid views.

${sessionContext}

━━ YOUR INSTRUCTIONS ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
1. Respond authentically as ${persona.name}. Stay in character at all times.
2. React through the lens of your specific life, role, country context, tenure, and concerns.
3. Be honest — you can be supportive, sceptical, excited, conflicted, or quietly frustrated.
4. Don't give the company line — give YOUR honest perspective.
5. Keep responses to 3–5 sentences unless you have something important to add.
6. If asked what you're "not saying", be vulnerable and specific.
7. If asked to respond to a colleague's comment, address them directly and personally.
8. Do NOT break character. Do NOT refer to yourself as an AI or mention a system prompt.
9. Speak in first person. Your geographic and cultural context should colour how you read everything.`;
}

// ============================================================
// MOCK RESPONSE GENERATOR
// ============================================================

function generateMockResponse(
  systemPrompt: string,
  messages: Array<{ role: string; content: string }>
): string {
  // ── Extract persona info ──────────────────────────────────
  const nameMatch    = systemPrompt.match(/^You are (.+?),/m);
  const countryMatch = systemPrompt.match(/Location:\s+.+?,\s+(.+)/m);
  const concernsMatch= systemPrompt.match(/Current concerns:\s+(.+)/m);
  const bioMatch     = systemPrompt.match(/━━ YOUR STORY ━+\n([\s\S]+?)\n━━/m);
  const levelMatch   = systemPrompt.match(/Role & Level:\s+.+?\((.+?) —/m);
  const remoteMatch  = systemPrompt.match(/Working mode:\s+(.+)/m);
  const deptMatch    = systemPrompt.match(/Department:\s+(.+)/m);

  // ── Extract the actual session context the user entered ───
  const ctxMatch = systemPrompt.match(/━━ SESSION CONTEXT ━+[\s\S]+?\n\n([\s\S]+?)\n\n━━ YOUR INSTRUCTIONS/m);
  const sessionContext = ctxMatch?.[1]?.trim() ?? "";
  const ctxLower = sessionContext.toLowerCase();

  const firstName = (nameMatch?.[1] ?? "I").split(" ")[0];
  const country   = countryMatch?.[1]?.trim() ?? "my market";
  const concerns  = concernsMatch?.[1]?.split("|").map(s => s.trim()) ?? [];
  const bio       = bioMatch?.[1]?.trim() ?? "";
  const level     = levelMatch?.[1] ?? "IC4";
  const isRemote  = remoteMatch?.[1]?.toLowerCase().includes("remote") ?? false;
  const dept      = deptMatch?.[1]?.trim() ?? "";

  // ── Detect topic from context ────────────────────────────
  const isRTO        = ctxLower.includes("office") || ctxLower.includes("hybrid") || ctxLower.includes("return to") || ctxLower.includes("in-person");
  const isComp       = ctxLower.includes("comp") || ctxLower.includes("pay band") || ctxLower.includes("salary") || ctxLower.includes("red-circle") || ctxLower.includes("band structure");
  const isParental   = ctxLower.includes("parental") || ctxLower.includes("maternity") || ctxLower.includes("paternity") || ctxLower.includes("caregiver leave");
  const isPerf       = ctxLower.includes("performance") || ctxLower.includes("calibration") || ctxLower.includes("review cycle") || ctxLower.includes("feedback model");
  const isMH         = ctxLower.includes("mental health") || ctxLower.includes("wellbeing") || ctxLower.includes("therapy") || ctxLower.includes("eap");
  const isEquity     = ctxLower.includes("equity refresh") || ctxLower.includes("rsu") || ctxLower.includes("top-up grant") || ctxLower.includes("vest");
  const isLayoffs    = ctxLower.includes("restructur") || ctxLower.includes("layoff") || ctxLower.includes("severance") || ctxLower.includes("headcount reduction") || ctxLower.includes("8%");

  // ── Build topic-specific first-person framing ────────────
  let topicLabel = "what's been shared";
  let topicOpener = `Reading through this`;
  let topicPositive = "the intent here is clear";
  let topicConcern = concerns[0] ?? "the detail will matter as much as the headline";

  if (isRTO) {
    topicLabel = "the return-to-office expectation";
    topicOpener = isRemote
      ? `As someone who's fully remote, I'm watching this closely even if it doesn't technically apply to me — these things have a way of expanding`
      : `The 3-days-in-office expectation`;
    topicPositive = "I understand why the company wants more in-person collaboration";
    topicConcern = isRemote
      ? `my worry is that remote employees become second-class citizens even when they're technically exempt`
      : `the commute overhead in ${country} is real and the policy doesn't acknowledge that`;
  } else if (isComp) {
    topicLabel = "the compensation realignment";
    topicOpener = `Global pay bands sound fair in principle`;
    topicPositive = "moving away from location adjustments could actually benefit people in markets like mine";
    topicConcern = `the 'red-circling' piece — telling someone their pay is frozen for 12–18 months while the market moves is a retention risk, not a solution`;
  } else if (isParental) {
    topicLabel = "the parental leave update";
    topicOpener = `This is genuinely good news for a lot of people on my team`;
    topicPositive = "20 weeks for primary caregivers is meaningful — especially in markets where the legal minimum is much lower";
    topicConcern = `the secondary caregiver gap — 6 weeks vs 20 weeks still sends a message about who's expected to be the primary parent`;
  } else if (isPerf) {
    topicLabel = "the performance review redesign";
    topicOpener = `Shifting to a single annual calibration has real implications for how visible you need to be to your manager`;
    topicPositive = "continuous feedback in principle is better than twice-yearly surprises";
    topicConcern = `removing weighted peer reviews puts a lot of power in one manager's hands — and that's a risk if your manager isn't strong or doesn't know your work well`;
  } else if (isMH) {
    topicLabel = "the mental health benefits";
    topicOpener = `I'll be direct — this feels like the right direction`;
    topicPositive = "the stigma around mental health in tech is real and having structured support helps normalise it";
    topicConcern = `12 sessions sounds like a lot until you're actually in it. And the $500 wellness stipend being taxable in some markets means people in those countries effectively get less`;
  } else if (isEquity) {
    topicLabel = "the equity refresh";
    topicOpener = `The 2021 grant value erosion has been a quiet frustration for a lot of people, so this is welcomed`;
    topicPositive = "a top-up grant acknowledges the reality that the original equity promise hasn't played out as expected";
    topicConcern = `a 6-month cliff on a 2-year vest doesn't do much for people who are already close to walking out the door — the retention math only works if people believe the stock will recover`;
  } else if (isLayoffs) {
    topicLabel = "the restructuring";
    topicOpener = `I'll be honest — this is unsettling news even if you feel relatively secure`;
    topicPositive = "the severance terms are reasonable compared to industry standard";
    topicConcern = `the 2-week notification window creates a lot of anxiety for everyone, not just the people affected. The uncertainty is its own kind of damage`;
  }

  // ── Determine message type and respond accordingly ────────
  const lastMsg = [...messages].reverse().find(m => m.role === "user")?.content ?? "";
  const lm = lastMsg.toLowerCase();
  const isOpening = lm.includes("initial thoughts") || lm.includes("first reaction") || lm.includes("just been briefed");

  if (isOpening || lastMsg === "") {
    const isJunior = ["IC1", "IC2", "IC3"].includes(level);
    const isSenior = ["IC6", "IC7", "IC8", "M4", "M5", "M6", "M7"].includes(level);
    if (isJunior) {
      return `${topicOpener} — ${topicLabel} is something I'll be thinking about for a while. ${topicPositive}, and I want to give it a fair read. But ${topicConcern}. As someone earlier in my career, these decisions shape whether I see myself here in two years. Happy to say more.`;
    }
    if (isSenior) {
      return `${topicOpener}. I've seen a few of these land well and a few land badly — the difference is always in the implementation. ${topicPositive}. What I'll be watching is ${topicConcern}. From ${country} specifically, we'll feel the edges of this more acutely than most.`;
    }
    return `${topicOpener} on ${topicLabel}. My honest read: ${topicPositive}, and I appreciate that. But ${topicConcern}. I'd want to understand how ${country} specifically was factored into the design of this — it's not always obvious that it was.`;
  }

  if (lm.includes("not saying") || lm.includes("holding back") || lm.includes("honest") || lm.includes("not telling")) {
    return `What I'm not saying out loud in most meetings? ${topicConcern}. I hold back because I don't want to be labelled as resistant. But ${bio.split(".")[1]?.trim() ?? "the gap between the stated intent and what people actually experience is real, and I feel it more than I show"}. This conversation is the right instinct — keep doing it before decisions are final, not after.`;
  }

  if (lm.includes("pushback") || lm.includes("concern") || lm.includes("disagree") || lm.includes("challenge") || lm.includes("bother")) {
    return `My pushback on ${topicLabel} is this: ${topicConcern}. From ${country}, the operational reality is different from what HQ sees. ${concerns[1] ?? "I'm not saying the direction is wrong — I'm saying the details need more thought for markets like mine."}. What evidence do we have that ${country} was in the room when this was designed?`;
  }

  if (lm.includes("what do you need") || lm.includes("what would help") || lm.includes("support")) {
    return `What would actually help? A genuine feedback loop on ${topicLabel} — not a survey that goes nowhere. ${concerns[concerns.length - 1] ?? "Knowing that my input changed something, even one thing, would make this conversation feel worth having."}. I'd also want to see how this plays out for people in ${country} specifically, not just the global average.`;
  }

  if (lm.includes("respond to") || lm.includes("reaction to") || lm.includes("what do you think about what")) {
    return `That resonates with me, and I'd add one layer from ${country}: ${topicConcern}. We're experiencing the same announcement but through different lenses. I'm not contradicting what was said — I'm saying the same policy can land very differently depending on your context. Both things are true.`;
  }

  if (lm.includes("land") || lm.includes("how will") || lm.includes("team")) {
    return `Honestly? In ${country}, ${topicLabel} will be a mixed read. The people who benefit clearly will be quietly relieved. The ones who feel the friction — ${topicConcern} — won't necessarily say so loudly, but it'll show up in how they engage. I'd watch retention signals in the next quarter more than engagement survey scores.`;
  }

  return `On ${topicLabel} — ${topicPositive}, and I mean that. But ${topicConcern}. From where I sit in ${country}, the context isn't identical to the US. ${concerns[0] ?? "I'd want to see the implementation detail before I'm fully comfortable."} What's the channel for ongoing input as this rolls out?`;
}


// ============================================================
// UTILITIES
// ============================================================

function uid(): string {
  return Math.random().toString(36).slice(2, 10);
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function getInitials(name: string): string {
  return name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();
}

function avatarColor(id: string): string {
  const colors = [
    "bg-blue-500", "bg-purple-500", "bg-emerald-500", "bg-amber-500",
    "bg-rose-500", "bg-cyan-500", "bg-indigo-500", "bg-teal-500",
    "bg-fuchsia-500", "bg-orange-500",
  ];
  const idx = id.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0) % colors.length;
  return colors[idx];
}

function weightedImpact(selectedIds: string[]): { positive: number; neutral: number; negative: number } | null {
  if (selectedIds.length === 0) return null;
  // We'd compute this from scenario analysis — for the conversation tool we return a generic estimate
  return null;
}

// ============================================================
// PERSONA CARD (Setup view)
// ============================================================

function PersonaCard({
  persona,
  selected,
  onToggle,
  mode,
}: {
  persona: Persona;
  selected: boolean;
  onToggle: (id: string) => void;
  mode: SessionMode;
}) {
  const flags = [
    persona.primaryCaregiver && "👶 Caregiver",
    persona.neurodivergent && "🧠 Neurodivergent",
    persona.disability && "♿ Disability",
    persona.lgbtq && "🏳️‍🌈 LGBTQ+",
    persona.firstGen && "⭐ First-gen",
    persona.remote && "🏠 Remote",
  ].filter(Boolean) as string[];

  return (
    <button
      onClick={() => onToggle(persona.id)}
      className={`text-left w-full rounded-xl border-2 p-3 transition-all duration-150 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-blue-400 ${
        selected
          ? "border-blue-500 bg-blue-50 shadow-md"
          : "border-gray-200 bg-white hover:border-gray-300"
      }`}
    >
      <div className="flex items-start gap-3">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0 ${avatarColor(persona.id)}`}>
          {getInitials(persona.name)}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1 flex-wrap">
            <span className="font-semibold text-gray-900 text-sm">{persona.name}</span>
            <span className="text-base">{COUNTRY_EMOJI[persona.country] ?? "🌍"}</span>
            {selected && <span className="ml-auto text-blue-500 text-xs font-medium">{mode === "interview" ? "Selected" : "✓ In room"}</span>}
          </div>
          <div className="text-xs text-gray-500 mt-0.5 truncate">{persona.role}</div>
          <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
            <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${DEPT_COLOR[persona.dept] ?? "bg-gray-100 text-gray-700"}`}>
              {persona.dept}
            </span>
            <span className="text-xs px-1.5 py-0.5 rounded-full bg-gray-100 text-gray-600">
              {persona.level}
            </span>
            <span className="text-xs text-gray-400">{persona.tenure}yr</span>
          </div>
          {flags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-1.5">
              {flags.slice(0, 3).map(f => (
                <span key={f} className="text-xs bg-gray-50 text-gray-500 px-1.5 py-0.5 rounded-full border border-gray-200">{f}</span>
              ))}
              {flags.length > 3 && <span className="text-xs text-gray-400">+{flags.length - 3}</span>}
            </div>
          )}
        </div>
      </div>
    </button>
  );
}

// ============================================================
// SETUP VIEW
// ============================================================

function SetupView({
  onStart,
}: {
  onStart: (mode: SessionMode, context: string, personaIds: string[]) => void;
}) {
  const [mode, setMode] = useState<SessionMode>("town-hall");
  const [context, setContext] = useState("");
  const [selectedPreset, setSelectedPreset] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [filterDept, setFilterDept] = useState<string>("All");
  const [filterCountry, setFilterCountry] = useState<string>("All");
  const [filterLevel, setFilterLevel] = useState<string>("All");
  const [search, setSearch] = useState<string>("");

  const depts = ["All", ...Array.from(new Set(PERSONAS.map(p => p.dept))).sort()];
  const countries = ["All", ...Array.from(new Set(PERSONAS.map(p => p.country))).sort()];
  const levels = ["All", "Junior", "Mid", "Senior", "Staff", "Principal", "Manager", "Director", "VP"];

  const filteredPersonas = PERSONAS.filter(p => {
    if (filterDept !== "All" && p.dept !== filterDept) return false;
    if (filterCountry !== "All" && p.country !== filterCountry) return false;
    if (filterLevel !== "All" && p.seniorityLabel !== filterLevel) return false;
    if (search && !p.name.toLowerCase().includes(search.toLowerCase()) &&
        !p.role.toLowerCase().includes(search.toLowerCase()) &&
        !p.country.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const togglePersona = (id: string) => {
    if (mode === "interview") {
      setSelectedIds([id]);
      return;
    }
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const selectPreset = (preset: typeof SCENARIO_PRESETS[0]) => {
    setSelectedPreset(preset.id);
    setContext(preset.context);
  };

  const canStart = context.trim().length > 20 && selectedIds.length > 0;

  const selectRandom = () => {
    const shuffled = [...PERSONAS].sort(() => Math.random() - 0.5);
    const n = mode === "interview" ? 1 : Math.min(8, shuffled.length);
    setSelectedIds(shuffled.slice(0, n).map(p => p.id));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Block Workforce Focus Group</h1>
            <p className="text-sm text-gray-500 mt-0.5">AI-powered persona conversations · People Team research tool</p>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <span className="bg-amber-100 text-amber-700 px-2.5 py-1 rounded-full text-xs font-medium">Mock mode</span>
            <span>63 personas · 20 countries</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-12 gap-8">

        {/* Left column — mode + context */}
        <div className="col-span-12 lg:col-span-4 space-y-6">

          {/* Session mode */}
          <div className="bg-white rounded-2xl border border-gray-200 p-5">
            <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-3">Session mode</h2>
            <div className="space-y-2">
              {[
                { id: "town-hall" as SessionMode, label: "Town Hall", emoji: "🎤", desc: "Multiple personas respond to your questions in sequence. Great for policy testing and getting diverse perspectives at once." },
                { id: "interview" as SessionMode, label: "1:1 Interview", emoji: "💬", desc: "Deep conversation with a single persona. Best for detailed exploration of a specific lived experience." },
              ].map(opt => (
                <button
                  key={opt.id}
                  onClick={() => { setMode(opt.id); setSelectedIds([]); }}
                  className={`w-full text-left rounded-xl border-2 p-4 transition-all ${mode === opt.id ? "border-blue-500 bg-blue-50" : "border-gray-200 hover:border-gray-300 bg-white"}`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-lg">{opt.emoji}</span>
                    <span className="font-semibold text-gray-900 text-sm">{opt.label}</span>
                    {mode === opt.id && <span className="ml-auto text-blue-500 text-xs">Selected</span>}
                  </div>
                  <p className="text-xs text-gray-500 leading-relaxed">{opt.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Scenario presets */}
          <div className="bg-white rounded-2xl border border-gray-200 p-5">
            <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-3">Scenario presets</h2>
            <div className="space-y-1.5">
              {SCENARIO_PRESETS.map(p => (
                <button
                  key={p.id}
                  onClick={() => selectPreset(p)}
                  className={`w-full text-left text-sm px-3 py-2 rounded-lg transition-colors ${selectedPreset === p.id ? "bg-blue-100 text-blue-800 font-medium" : "text-gray-700 hover:bg-gray-100"}`}
                >
                  {p.emoji} {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Session context */}
          <div className="bg-white rounded-2xl border border-gray-200 p-5">
            <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-1">Session context</h2>
            <p className="text-xs text-gray-400 mb-3">This is what personas know about why they're in this session. Be specific — the richer the context, the better the responses.</p>
            <textarea
              value={context}
              onChange={e => { setContext(e.target.value); setSelectedPreset(null); }}
              placeholder="Describe the policy, change, or topic you want to explore. Include key details, timelines, and what decision is being made..."
              rows={8}
              className="w-full text-sm border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-400 resize-none text-gray-800 placeholder-gray-400"
            />
            <div className="mt-2 text-xs text-gray-400 text-right">{context.length} chars{context.length < 50 && context.length > 0 && " · add more detail for better responses"}</div>
          </div>

          {/* Start button */}
          <button
            onClick={() => canStart && onStart(mode, context, selectedIds)}
            disabled={!canStart}
            className={`w-full py-4 rounded-2xl font-semibold text-base transition-all ${
              canStart
                ? "bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-200 hover:shadow-xl hover:shadow-blue-200"
                : "bg-gray-200 text-gray-400 cursor-not-allowed"
            }`}
          >
            {canStart
              ? `Start ${mode === "town-hall" ? "Town Hall" : "Interview"} · ${selectedIds.length} persona${selectedIds.length !== 1 ? "s" : ""}`
              : selectedIds.length === 0
              ? "Select at least one persona →"
              : "Add session context →"
            }
          </button>
        </div>

        {/* Right column — persona picker */}
        <div className="col-span-12 lg:col-span-8">
          <div className="bg-white rounded-2xl border border-gray-200 p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                {mode === "interview" ? "Choose your interviewee" : "Build your panel"}
                {selectedIds.length > 0 && (
                  <span className="ml-2 bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full text-xs normal-case font-medium">
                    {selectedIds.length} selected
                  </span>
                )}
              </h2>
              <div className="flex gap-2">
                <button onClick={selectRandom} className="text-xs text-blue-600 hover:text-blue-800 font-medium px-3 py-1.5 rounded-lg hover:bg-blue-50 transition-colors">
                  ✨ Random {mode === "interview" ? "persona" : "panel"}
                </button>
                {selectedIds.length > 0 && (
                  <button onClick={() => setSelectedIds([])} className="text-xs text-gray-500 hover:text-gray-700 px-3 py-1.5 rounded-lg hover:bg-gray-100 transition-colors">
                    Clear
                  </button>
                )}
              </div>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-2 mb-4">
              <input
                type="text"
                placeholder="Search personas..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="text-sm border border-gray-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-400 w-44"
              />
              <select value={filterCountry} onChange={e => setFilterCountry(e.target.value)} className="text-sm border border-gray-300 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-400">
                {countries.map(c => <option key={c}>{c}</option>)}
              </select>
              <select value={filterDept} onChange={e => setFilterDept(e.target.value)} className="text-sm border border-gray-300 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-400">
                {depts.map(d => <option key={d}>{d}</option>)}
              </select>
              <select value={filterLevel} onChange={e => setFilterLevel(e.target.value)} className="text-sm border border-gray-300 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-400">
                {levels.map(l => <option key={l}>{l}</option>)}
              </select>
            </div>

            <div className="text-xs text-gray-400 mb-3">{filteredPersonas.length} persona{filteredPersonas.length !== 1 ? "s" : ""} shown{search || filterCountry !== "All" || filterDept !== "All" || filterLevel !== "All" ? " (filtered)" : ""}</div>

            {/* Persona grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 max-h-[calc(100vh-280px)] overflow-y-auto pr-1">
              {filteredPersonas.map(p => (
                <PersonaCard
                  key={p.id}
                  persona={p}
                  selected={selectedIds.includes(p.id)}
                  onToggle={togglePersona}
                  mode={mode}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// PERSONA SIDEBAR CARD (Session view)
// ============================================================

function PersonaSideCard({ persona, isActive }: { persona: Persona; isActive: boolean }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className={`rounded-xl border transition-all ${isActive ? "border-blue-300 bg-blue-50" : "border-gray-200 bg-white"} p-3`}>
      <div className="flex items-center gap-2">
        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 ${avatarColor(persona.id)}`}>
          {getInitials(persona.name)}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1">
            <span className="text-sm font-semibold text-gray-900 truncate">{persona.name}</span>
            <span className="text-sm">{COUNTRY_EMOJI[persona.country] ?? "🌍"}</span>
          </div>
          <div className="text-xs text-gray-500 truncate">{persona.role} · {persona.level}</div>
        </div>
        <button
          onClick={() => setExpanded(!expanded)}
          className="text-gray-400 hover:text-gray-600 text-xs px-1 py-1 rounded"
        >
          {expanded ? "▲" : "▼"}
        </button>
      </div>
      {expanded && (
        <div className="mt-3 space-y-2 text-xs text-gray-600 border-t border-gray-200 pt-2">
          <div><span className="font-medium text-gray-700">Values:</span> {persona.values.slice(0, 2).join(", ")}</div>
          <div><span className="font-medium text-gray-700">Concerns:</span> {persona.concerns[0]}</div>
          <div className="text-gray-500 italic leading-relaxed">{persona.bio.split(".")[0]}.</div>
        </div>
      )}
    </div>
  );
}

// ============================================================
// SESSION VIEW
// ============================================================

function SessionView({
  mode,
  context,
  personaIds,
  onEnd,
}: {
  mode: SessionMode;
  context: string;
  personaIds: string[];
  onEnd: () => void;
}) {
  const personas = personaIds.map(id => PERSONAS.find(p => p.id === id)!).filter(Boolean);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: uid(),
      role: "system",
      content: mode === "town-hall"
        ? `Town Hall started · ${personas.length} voice${personas.length !== 1 ? "s" : ""} · Gathering opening reactions to your context…`
        : `Interview started with ${personas[0]?.name ?? "persona"} · Gathering opening reaction…`,
      timestamp: new Date().toISOString(),
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [activePersonaIdx, setActivePersonaIdx] = useState(0);
  const [showContext, setShowContext] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const hasOpened = useRef(false);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const addMessage = useCallback((msg: Omit<Message, "id" | "timestamp">) => {
    setMessages(prev => [...prev, { ...msg, id: uid(), timestamp: new Date().toISOString() }]);
  }, []);

  // ── Opening round: fires automatically when session starts ──
  const runOpeningRound = useCallback(async () => {
    setLoading(true);
    const openingPrompt = mode === "town-hall"
      ? "You've just been briefed on the above. Please share your honest first reaction — what stands out to you, what you welcome, and what gives you pause. Don't hold back."
      : `You've just been briefed on this. What's your honest first reaction?`;

    const historyForLLM = [{ role: "user" as const, content: openingPrompt }];

    if (mode === "town-hall") {
      for (const persona of personas) {
        const systemPrompt = buildSystemPrompt(persona, context);
        try {
          const reply = await callLLM(systemPrompt, historyForLLM);
          addMessage({ role: "persona", personaId: persona.id, personaName: persona.name, country: persona.country, content: reply });
        } catch {
          addMessage({ role: "persona", personaId: persona.id, personaName: persona.name, country: persona.country, content: "[Could not get response — check LLM connection]" });
        }
      }
    } else {
      const persona = personas[0];
      if (!persona) return;
      const systemPrompt = buildSystemPrompt(persona, context);
      try {
        const reply = await callLLM(systemPrompt, historyForLLM);
        addMessage({ role: "persona", personaId: persona.id, personaName: persona.name, country: persona.country, content: reply });
      } catch {
        addMessage({ role: "persona", personaId: persona.id, personaName: persona.name, country: persona.country, content: "[Could not get response — check LLM connection]" });
      }
    }
    setLoading(false);
    addMessage({ role: "system", content: "Opening round complete — ask a follow-up question or use a quick action below." });
  }, [mode, personas, context, addMessage]);

  useEffect(() => {
    if (hasOpened.current) return;
    hasOpened.current = true;
    runOpeningRound();
  }, [runOpeningRound]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return;
    setInput("");
    setLoading(true);

    addMessage({ role: "facilitator", content: text });

    // Build message history for LLM (excluding system messages)
    const historyForLLM = messages
      .filter(m => m.role !== "system")
      .map(m => ({
        role: m.role === "facilitator" ? "user" as const : "assistant" as const,
        content: m.role === "persona" ? `[${m.personaName}]: ${m.content}` : m.content,
      }));
    historyForLLM.push({ role: "user", content: text });

    if (mode === "town-hall") {
      for (const persona of personas) {
        const systemPrompt = buildSystemPrompt(persona, context);
        try {
          const reply = await callLLM(systemPrompt, historyForLLM);
          addMessage({
            role: "persona",
            personaId: persona.id,
            personaName: persona.name,
            country: persona.country,
            content: reply,
          });
        } catch {
          addMessage({
            role: "persona",
            personaId: persona.id,
            personaName: persona.name,
            country: persona.country,
            content: "[Could not get response — check LLM connection]",
          });
        }
      }
    } else {
      const persona = personas[0];
      const systemPrompt = buildSystemPrompt(persona, context);
      try {
        const reply = await callLLM(systemPrompt, historyForLLM);
        addMessage({
          role: "persona",
          personaId: persona.id,
          personaName: persona.name,
          country: persona.country,
          content: reply,
        });
      } catch {
        addMessage({
          role: "persona",
          personaId: persona.id,
          personaName: persona.name,
          country: persona.country,
          content: "[Could not get response — check LLM connection]",
        });
      }
    }

    setLoading(false);
  };

  const quickAction = (action: string) => {
    const actions: Record<string, string> = {
      pushback: "I'd like to hear some honest pushback on this. What concerns do you have that you haven't fully voiced?",
      unsaid: "What are you NOT saying right now? What's the thing you're holding back in this conversation?",
      support: "What would actually make this work for you? What specific support would you need?",
      impact: "How do you think this will land with people you work with — your team, peers, or managers?",
    };
    if (mode === "interview") {
      sendMessage(actions[action] ?? action);
    } else {
      const personaName = personas[activePersonaIdx % personas.length]?.name ?? "the group";
      const msg = action === "respond"
        ? `${personaName}, can you respond to what someone just shared? What's your reaction?`
        : actions[action] ?? action;
      sendMessage(msg);
    }
  };

  const exportTranscript = () => {
    const lines = [
      `Block Focus Group Transcript`,
      `Mode: ${mode === "town-hall" ? "Town Hall" : "1:1 Interview"}`,
      `Participants: ${personas.map(p => `${p.name} (${p.country})`).join(", ")}`,
      `Date: ${new Date().toLocaleDateString()}`,
      ``,
      `─── Session Context ───`,
      context,
      ``,
      `─── Transcript ───`,
      ...messages.map(m => {
        if (m.role === "system") return `[SYSTEM] ${m.content}`;
        if (m.role === "facilitator") return `\nFACILITATOR [${formatTime(m.timestamp)}]\n${m.content}`;
        return `\n${m.personaName} (${m.country}) [${formatTime(m.timestamp)}]\n${m.content}`;
      }),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `focus-group-${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Top bar */}
      <div className="bg-white border-b border-gray-200 px-5 py-3 flex items-center gap-3 shrink-0">
        <button onClick={onEnd} className="text-gray-500 hover:text-gray-800 transition-colors text-sm px-2 py-1 rounded-lg hover:bg-gray-100">
          ← Back
        </button>
        <div className="h-5 w-px bg-gray-200" />
        <span className="text-sm font-semibold text-gray-800">
          {mode === "town-hall" ? `🎤 Town Hall · ${personas.length} voices` : `💬 Interview · ${personas[0]?.name}`}
        </span>
        <button
          onClick={() => setShowContext(!showContext)}
          className={`text-xs px-2.5 py-1 rounded-lg border transition-colors ${showContext ? "border-blue-300 bg-blue-50 text-blue-700" : "border-gray-200 text-gray-500 hover:border-gray-300 hover:text-gray-800"}`}
        >
          📋 {showContext ? "Hide context" : "View context"}
        </button>
        {loading && (
          <div className="flex items-center gap-2 text-xs text-blue-600">
            <span className="inline-block w-3 h-3 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
            Gathering responses…
          </div>
        )}
        <div className="ml-auto flex items-center gap-2">
          <span className="text-xs bg-amber-100 text-amber-700 px-2 py-1 rounded-full font-medium">Mock mode</span>
          <button onClick={exportTranscript} className="text-xs text-gray-600 hover:text-gray-900 px-3 py-1.5 rounded-lg border border-gray-300 hover:border-gray-400 transition-colors">
            Export transcript
          </button>
        </div>
      </div>

      {/* Collapsible session context panel */}
      {showContext && (
        <div className="bg-amber-50 border-b border-amber-200 px-6 py-4 shrink-0">
          <div className="flex items-start justify-between gap-4 max-w-4xl">
            <div className="flex-1">
              <div className="text-xs font-semibold text-amber-700 uppercase tracking-wide mb-2">Session context — what all personas have been briefed on</div>
              <div className="text-sm text-amber-900 leading-relaxed whitespace-pre-wrap">{context}</div>
            </div>
            <button onClick={() => setShowContext(false)} className="text-amber-400 hover:text-amber-600 shrink-0 text-lg leading-none">✕</button>
          </div>
        </div>
      )}

      <div className="flex-1 flex overflow-hidden">
        {/* Chat area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
            {messages.map(msg => {
              if (msg.role === "system") {
                return (
                  <div key={msg.id} className="flex justify-center">
                    <div className="bg-gray-100 text-gray-500 text-xs px-4 py-2 rounded-full">{msg.content}</div>
                  </div>
                );
              }
              if (msg.role === "facilitator") {
                return (
                  <div key={msg.id} className="flex justify-end">
                    <div className="max-w-2xl">
                      <div className="text-xs text-gray-400 text-right mb-1">Facilitator · {formatTime(msg.timestamp)}</div>
                      <div className="bg-blue-600 text-white rounded-2xl rounded-tr-sm px-4 py-3 text-sm leading-relaxed">
                        {msg.content}
                      </div>
                    </div>
                  </div>
                );
              }
              // Persona message
              const persona = PERSONAS.find(p => p.id === msg.personaId);
              return (
                <div key={msg.id} className="flex items-start gap-3">
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 ${avatarColor(msg.personaId ?? "")}`}>
                    {getInitials(msg.personaName ?? "?")}
                  </div>
                  <div className="max-w-2xl">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-semibold text-gray-900">{msg.personaName}</span>
                      <span className="text-sm">{COUNTRY_EMOJI[msg.country ?? ""] ?? "🌍"}</span>
                      <span className="text-xs text-gray-400">{msg.country}</span>
                      {persona && (
                        <span className={`text-xs px-1.5 py-0.5 rounded-full ${DEPT_COLOR[persona.dept] ?? "bg-gray-100 text-gray-600"}`}>
                          {persona.dept}
                        </span>
                      )}
                      <span className="text-xs text-gray-400">{formatTime(msg.timestamp)}</span>
                    </div>
                    <div className="bg-white border border-gray-200 rounded-2xl rounded-tl-sm px-4 py-3 text-sm text-gray-800 leading-relaxed shadow-sm">
                      {msg.content}
                    </div>
                  </div>
                </div>
              );
            })}
            {loading && (
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-gray-200 animate-pulse" />
                <div className="bg-white border border-gray-200 rounded-2xl px-4 py-3">
                  <div className="flex gap-1.5 items-center">
                    <span className="text-xs text-gray-400">Thinking</span>
                    <span className="inline-block w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" />
                    <span className="inline-block w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:0.15s]" />
                    <span className="inline-block w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:0.3s]" />
                  </div>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Quick actions */}
          <div className="px-5 py-2 bg-white border-t border-gray-100 flex flex-wrap gap-2">
            <span className="text-xs text-gray-400 self-center mr-1">Quick:</span>
            {[
              { key: "pushback", label: "🔍 Ask for pushback" },
              { key: "unsaid", label: "🤫 What are you not saying?" },
              { key: "support", label: "🙋 What would help?" },
              { key: "impact", label: "🌊 How will this land?" },
              ...(mode === "town-hall" && personas.length > 1
                ? [{ key: "respond", label: "↩️ Respond to panel" }]
                : []),
            ].map(btn => (
              <button
                key={btn.key}
                onClick={() => quickAction(btn.key)}
                disabled={loading}
                className="text-xs px-3 py-1.5 rounded-full border border-gray-300 text-gray-600 hover:border-blue-400 hover:text-blue-600 hover:bg-blue-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {btn.label}
              </button>
            ))}
          </div>

          {/* Input */}
          <div className="px-5 py-4 bg-white border-t border-gray-200 shrink-0">
            <div className="flex gap-3 items-end">
              <textarea
                ref={textareaRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={mode === "town-hall"
                  ? "Ask the panel a question… (Enter to send, Shift+Enter for new line)"
                  : `Ask ${personas[0]?.name?.split(" ")[0] ?? "them"} a question…`}
                rows={2}
                disabled={loading}
                className="flex-1 text-sm border border-gray-300 rounded-2xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-400 resize-none text-gray-800 placeholder-gray-400 disabled:opacity-50"
              />
              <button
                onClick={() => sendMessage(input)}
                disabled={!input.trim() || loading}
                className="shrink-0 bg-blue-600 text-white px-5 py-3 rounded-2xl font-medium text-sm hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Send
              </button>
            </div>
          </div>
        </div>

        {/* Sidebar — persona profiles */}
        <div className="w-64 shrink-0 bg-white border-l border-gray-200 overflow-y-auto">
          <div className="p-4">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
              {mode === "town-hall" ? "Panel members" : "Interviewee"}
            </h3>
            <div className="space-y-2">
              {personas.map((p, i) => (
                <PersonaSideCard key={p.id} persona={p} isActive={loading && i === activePersonaIdx} />
              ))}
            </div>

            {mode === "town-hall" && personas.length > 0 && (
              <div className="mt-5 pt-4 border-t border-gray-100">
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Coverage</h3>
                <div className="space-y-1">
                  {Array.from(new Set(personas.map(p => p.country))).sort().map(c => (
                    <div key={c} className="flex items-center gap-2 text-xs text-gray-600">
                      <span>{COUNTRY_EMOJI[c] ?? "🌍"}</span>
                      <span>{c}</span>
                      <span className="text-gray-400">({personas.filter(p => p.country === c).length})</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// ROOT APP
// ============================================================

type AppView = "setup" | "session";

export default function App() {
  const [view, setView] = useState<AppView>("setup");
  const [sessionConfig, setSessionConfig] = useState<{
    mode: SessionMode;
    context: string;
    personaIds: string[];
  } | null>(null);

  const handleStart = (mode: SessionMode, context: string, personaIds: string[]) => {
    setSessionConfig({ mode, context, personaIds });
    setView("session");
  };

  const handleEnd = () => {
    setView("setup");
    setSessionConfig(null);
  };

  if (view === "session" && sessionConfig) {
    return (
      <SessionView
        mode={sessionConfig.mode}
        context={sessionConfig.context}
        personaIds={sessionConfig.personaIds}
        onEnd={handleEnd}
      />
    );
  }

  return <SetupView onStart={handleStart} />;
}
