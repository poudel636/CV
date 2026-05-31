/**
 * Smart CV — AI Controller
 * Primary:  Google Gemini 1.5 Flash (FREE — get key at aistudio.google.com)
 * Fallback: OpenAI GPT-4o-mini
 * Final:    Advanced rule-based engine (always works, no key needed)
 */

const { GoogleGenerativeAI } = require('@google/generative-ai');
const OpenAI = require('openai');

// ─── AI Provider Setup ────────────────────────────────────────────────────────
const callAI = async (prompt, jsonMode = false) => {
  // 1. Try Gemini (free tier, no billing needed)
  const geminiKey = process.env.GEMINI_API_KEY;
  if (geminiKey && geminiKey !== 'your_gemini_api_key_here' && geminiKey.startsWith('AIza')) {
    try {
      const genAI = new GoogleGenerativeAI(geminiKey);
      const model = genAI.getGenerativeModel({
        model: 'gemini-1.5-flash',
        generationConfig: jsonMode ? { responseMimeType: 'application/json' } : {},
      });
      const result = await model.generateContent(prompt);
      return { text: result.response.text().trim(), provider: 'Gemini 1.5 Flash' };
    } catch (err) {
      console.error('Gemini error:', err.message?.substring(0, 80));
    }
  }

  // 2. Try OpenAI
  const openaiKey = process.env.OPENAI_API_KEY;
  if (openaiKey && openaiKey !== 'your_openai_api_key_here' && openaiKey.startsWith('sk-')) {
    try {
      const openai = new OpenAI({ apiKey: openaiKey });
      const opts = {
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: jsonMode ? 600 : 800,
        temperature: jsonMode ? 0.2 : 0.75,
      };
      if (jsonMode) opts.response_format = { type: 'json_object' };
      const completion = await openai.chat.completions.create(opts);
      return { text: completion.choices[0].message.content.trim(), provider: 'GPT-4o-mini' };
    } catch (err) {
      console.error('OpenAI error:', err.message?.substring(0, 80));
    }
  }

  return null; // No AI available — use fallback
};

// ─── Cover Letter Generator ───────────────────────────────────────────────────
exports.generateCoverLetter = async (req, res) => {
  try {
    const { cvData, jobTitle, company, jobDescription } = req.body;
    const p = cvData?.personalInfo || {};
    const name = p.fullName || 'Applicant';
    const skills = (cvData?.skills || []).slice(0, 6).map(s => s.name).filter(Boolean).join(', ');
    const experience = (cvData?.experience || []).slice(0, 3)
      .map(e => `${e.position} at ${e.company}${e.startDate ? ' (' + e.startDate + '–' + (e.current ? 'Present' : e.endDate) + ')' : ''}`)
      .join('; ');
    const education = (cvData?.education || []).slice(0, 2)
      .map(e => `${e.degree}${e.field ? ' in ' + e.field : ''} from ${e.institution}`)
      .join('; ');

    const prompt = `You are a world-class career coach and professional cover letter writer with 15+ years of experience helping candidates land jobs at top companies.

Write a compelling, highly personalized cover letter for this job application:

POSITION: ${jobTitle}
COMPANY: ${company}
${jobDescription ? `JOB DESCRIPTION:\n${jobDescription}\n` : ''}
CANDIDATE PROFILE:
- Full Name: ${name}
- Current/Target Role: ${p.jobTitle || jobTitle}
- Professional Summary: ${p.summary || 'Not provided'}
- Key Skills: ${skills || 'Not specified'}
- Work Experience: ${experience || 'No experience listed'}
- Education: ${education || 'Not provided'}
- Location: ${[p.city, p.country].filter(Boolean).join(', ') || 'Not specified'}
${p.linkedin ? `- LinkedIn: ${p.linkedin}` : ''}

WRITING REQUIREMENTS:
1. Start with "Dear Hiring Manager,"
2. Opening paragraph: Strong hook that immediately shows value — reference the specific role and company
3. Body paragraph 1: Highlight 2-3 most relevant experiences/skills that match the job
4. Body paragraph 2: Show enthusiasm for ${company} specifically and cultural fit
5. Closing paragraph: Confident call to action with next steps
6. Sign off: "Sincerely,\\n${name}"
7. Keep it under 350 words — concise and impactful
8. Use strong action verbs (Led, Built, Delivered, Achieved, Transformed)
9. Sound human and authentic — NOT generic or robotic
10. If job description provided, naturally weave in 3-4 keywords from it

Write ONLY the cover letter. No explanations or meta-commentary.`;

    const aiResult = await callAI(prompt);

    if (aiResult) {
      return res.json({
        coverLetter: aiResult.text,
        aiGenerated: true,
        provider: aiResult.provider,
      });
    }

    // ── Smart fallback (no AI key) ──────────────────────────────────────────
    const topSkills = (cvData?.skills || []).slice(0, 4).map(s => s.name).filter(Boolean);
    const latestJob = cvData?.experience?.[0];
    const latestEdu = cvData?.education?.[0];
    const expCount = cvData?.experience?.length || 0;

    const coverLetter = `Dear Hiring Manager,

I am writing to express my strong interest in the ${jobTitle} position at ${company}. With ${expCount > 0 ? expCount + ' professional role' + (expCount > 1 ? 's' : '') : 'a solid academic foundation'} and expertise in ${topSkills.slice(0, 3).join(', ') || 'relevant areas'}, I am confident I can make an immediate and meaningful contribution to your team.

${latestJob
  ? `In my most recent role as ${latestJob.position} at ${latestJob.company}, I honed my skills in ${topSkills.slice(0, 2).join(' and ') || 'key areas relevant to this position'}. This hands-on experience has equipped me with both the technical proficiency and collaborative mindset needed to thrive in a fast-paced environment like ${company}.`
  : `My background in ${topSkills.join(', ') || 'my field'} has prepared me well for the challenges and opportunities this role presents at ${company}.`
}

${latestEdu
  ? `My ${latestEdu.degree}${latestEdu.field ? ' in ' + latestEdu.field : ''} from ${latestEdu.institution} provided me with a rigorous theoretical foundation that I consistently apply to real-world challenges.`
  : `I am particularly drawn to ${company} for its reputation for innovation and excellence.`
} ${p.summary ? p.summary.split('.')[0] + '.' : `I am eager to bring my dedication and skills to ${company} and contribute to your continued success.`}

I would welcome the opportunity to discuss how my background aligns with your needs. Thank you for your time and consideration — I look forward to the possibility of joining your team.

Sincerely,
${name}${p.email ? '\n' + p.email : ''}${p.phone ? '\n' + p.phone : ''}`;

    res.json({ coverLetter, aiGenerated: false, provider: 'Smart Template' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─── CV Score Analyzer ────────────────────────────────────────────────────────
exports.analyzeCVScore = async (req, res) => {
  try {
    const { cvData } = req.body;
    const p = cvData?.personalInfo || {};

    const metrics = {
      hasPhoto: !!p.photo,
      hasSummary: (p.summary || '').length > 30,
      summaryLength: (p.summary || '').length,
      hasLinkedIn: !!p.linkedin,
      hasGitHub: !!p.github,
      hasWebsite: !!p.website,
      experienceCount: cvData?.experience?.length || 0,
      experienceWithDescriptions: (cvData?.experience || []).filter(e => (e.description || '').length > 20).length,
      skillsCount: cvData?.skills?.length || 0,
      educationCount: cvData?.education?.length || 0,
      certificationsCount: cvData?.certifications?.length || 0,
      projectsCount: cvData?.projects?.length || 0,
      languagesCount: cvData?.languages?.length || 0,
      hasQuantifiedAchievements: (cvData?.experience || []).some(e =>
        /\d+%|\d+x|\$[\d,]+|\d+\s*(users|clients|projects|team members|people|employees)/i.test(e.description || '')
      ),
      hasActionVerbs: (cvData?.experience || []).some(e =>
        /^(Led|Built|Developed|Managed|Delivered|Improved|Achieved|Designed|Created|Launched|Increased|Reduced|Optimized)/im.test(e.description || '')
      ),
    };

    const prompt = `You are a senior HR specialist and ATS expert. Analyze this CV profile and provide a detailed score.

CV METRICS:
${JSON.stringify(metrics, null, 2)}

Score out of 100 across 5 dimensions:
- content (max 25): summary quality, skills breadth, completeness
- presence (max 20): LinkedIn, GitHub, photo, contact details
- experience (max 25): number of roles, description quality, quantified achievements, action verbs
- credentials (max 15): education, certifications, languages, projects
- ats (max 15): keyword density, structured data, ATS-friendliness

Rules:
- Be realistic — a CV with no experience should score 20-35
- A complete CV with quantified achievements should score 75-90
- Perfect 100 is nearly impossible

Return ONLY valid JSON (no markdown):
{
  "score": <integer 0-100>,
  "breakdown": { "content": <int>, "presence": <int>, "experience": <int>, "credentials": <int>, "ats": <int> },
  "suggestions": ["<specific actionable suggestion 1>", "<2>", "<3>", "<4>", "<5>"],
  "strengths": ["<strength 1>", "<strength 2>", "<strength 3>"]
}`;

    const aiResult = await callAI(prompt, true);

    if (aiResult) {
      try {
        // Clean potential markdown code blocks from response
        const cleaned = aiResult.text.replace(/```json\n?|\n?```/g, '').trim();
        const parsed = JSON.parse(cleaned);
        return res.json({ ...parsed, aiGenerated: true, provider: aiResult.provider });
      } catch {
        // JSON parse failed — fall through to rule-based
      }
    }

    // ── Advanced rule-based scoring ─────────────────────────────────────────
    let score = 0;
    const suggestions = [];
    const strengths = [];
    const breakdown = { content: 0, presence: 0, experience: 0, credentials: 0, ats: 0 };

    // Content (25 pts)
    const summaryLen = (p.summary || '').length;
    if (summaryLen > 150) { breakdown.content += 15; strengths.push('Detailed professional summary'); }
    else if (summaryLen > 50) { breakdown.content += 9; suggestions.push('Expand your summary to 3-4 sentences — describe your expertise, years of experience, and key value'); }
    else { suggestions.push('Add a professional summary (2-4 sentences) — it\'s the first thing recruiters read'); }

    const skillCount = cvData?.skills?.length || 0;
    if (skillCount >= 10) { breakdown.content += 10; strengths.push(`Excellent skills coverage (${skillCount} skills)`); }
    else if (skillCount >= 6) { breakdown.content += 7; suggestions.push(`Add more skills — aim for 10+ relevant skills (you have ${skillCount})`); }
    else if (skillCount >= 3) { breakdown.content += 4; suggestions.push(`Only ${skillCount} skills listed — add at least 8-10 technical and soft skills`); }
    else { suggestions.push('Add your skills — list both technical skills and soft skills (aim for 10+)'); }

    // Presence (20 pts)
    if (p.linkedin) { breakdown.presence += 8; strengths.push('LinkedIn profile linked'); }
    else suggestions.push('Add your LinkedIn URL — 87% of recruiters check LinkedIn before interviews');
    if (p.github) { breakdown.presence += 5; strengths.push('GitHub profile linked'); }
    if (p.photo) { breakdown.presence += 4; }
    if (p.email && p.phone) { breakdown.presence += 3; }
    else if (!p.phone) suggestions.push('Add your phone number to make it easy for employers to contact you');

    // Experience (25 pts)
    const expCount = cvData?.experience?.length || 0;
    const expWithDesc = (cvData?.experience || []).filter(e => (e.description || '').length > 30).length;
    const hasNumbers = metrics.hasQuantifiedAchievements;
    const hasVerbs = metrics.hasActionVerbs;

    if (expCount >= 3) { breakdown.experience += 10; strengths.push(`${expCount} work experiences listed`); }
    else if (expCount >= 1) { breakdown.experience += 6; suggestions.push('Add more work experiences — include internships, freelance, and volunteer work'); }
    else { suggestions.push('Add work experience — even internships, part-time jobs, and volunteer work count'); }

    if (expCount > 0 && expWithDesc === expCount) { breakdown.experience += 8; }
    else if (expCount > 0) { suggestions.push('Add detailed descriptions to ALL work experiences — describe your responsibilities and achievements'); }

    if (hasNumbers) { breakdown.experience += 4; strengths.push('Quantified achievements found'); }
    else if (expCount > 0) suggestions.push('Add numbers to your achievements: "Increased sales by 25%", "Managed team of 8", "Reduced costs by $10k"');

    if (hasVerbs) { breakdown.experience += 3; }
    else if (expCount > 0) suggestions.push('Start bullet points with action verbs: Led, Built, Developed, Achieved, Delivered, Optimized');

    // Credentials (15 pts)
    const eduCount = cvData?.education?.length || 0;
    const certCount = cvData?.certifications?.length || 0;
    const langCount = cvData?.languages?.length || 0;
    const projCount = cvData?.projects?.length || 0;

    if (eduCount > 0) { breakdown.credentials += 7; }
    else suggestions.push('Add your educational background — include degree, institution, and graduation year');
    if (certCount > 0) { breakdown.credentials += 4; strengths.push(`${certCount} certification(s) listed`); }
    else suggestions.push('Add relevant certifications — they significantly boost your credibility');
    if (langCount > 1) { breakdown.credentials += 2; }
    if (projCount > 0) { breakdown.credentials += 2; }

    // ATS (15 pts)
    if (skillCount >= 8) breakdown.ats += 6;
    else if (skillCount >= 4) breakdown.ats += 3;
    if (summaryLen > 80) breakdown.ats += 4;
    if (expWithDesc > 0) breakdown.ats += 5;

    score = Object.values(breakdown).reduce((a, b) => a + b, 0);

    // Fill to 5 suggestions
    const extras = [
      'Add a projects section to showcase practical work and side projects',
      'Include language proficiencies — multilingual candidates are highly valued',
      'Add a professional photo — profiles with photos get 40% more views',
      'List your certifications — even online courses from Coursera or Udemy count',
      'Use consistent date formatting throughout your CV (e.g., Jan 2020 – Dec 2022)',
      'Add your website or portfolio link if you have one',
    ];
    for (const e of extras) {
      if (suggestions.length >= 5) break;
      if (!suggestions.includes(e)) suggestions.push(e);
    }

    res.json({
      score: Math.min(Math.max(score, 15), 96),
      breakdown,
      suggestions: suggestions.slice(0, 5),
      strengths: strengths.slice(0, 3),
      aiGenerated: false,
      provider: 'Smart Analyzer',
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─── Template Suggester ───────────────────────────────────────────────────────
exports.suggestTemplate = async (req, res) => {
  try {
    const { cvData, targetRole } = req.body;
    const skills = (cvData?.skills || []).map(s => (s.name || '').toLowerCase());
    const role = (targetRole || '').toLowerCase();

    const isCreative = ['design', 'art', 'creative', 'marketing', 'media', 'brand', 'ux', 'ui', 'graphic', 'photo'].some(k => role.includes(k) || skills.some(s => s.includes(k)));
    const isTech = ['developer', 'engineer', 'programmer', 'software', 'data', 'devops', 'cloud', 'backend', 'frontend', 'fullstack', 'mobile'].some(k => role.includes(k));
    const isExecutive = ['manager', 'director', 'ceo', 'cto', 'vp', 'head', 'lead', 'senior', 'principal'].some(k => role.includes(k));
    const expCount = cvData?.experience?.length || 0;

    let suggestions, reason;
    if (isCreative) { suggestions = ['creative', 'minimal', 'modern']; reason = 'Creative roles benefit from visually distinctive templates that showcase personality'; }
    else if (isTech) { suggestions = ['tech', 'modern', 'minimal']; reason = 'Tech roles need clean, ATS-friendly layouts that highlight technical skills'; }
    else if (isExecutive || expCount > 5) { suggestions = ['executive', 'classic', 'modern']; reason = 'Senior roles call for authoritative, professional templates'; }
    else { suggestions = ['modern', 'classic', 'minimal']; reason = 'Modern templates work well for most professional roles'; }

    res.json({ suggestions, primary: suggestions[0], reason });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─── Section Improver ─────────────────────────────────────────────────────────
exports.improveSection = async (req, res) => {
  try {
    const { section, content, jobTitle } = req.body;

    const prompt = `You are an expert CV writer. Improve this CV ${section} section for a ${jobTitle || 'professional'} role.

Requirements:
- Use strong action verbs (Led, Built, Achieved, Delivered, Optimized, Transformed)
- Add quantifiable metrics where possible (%, numbers, scale, impact)
- Make it ATS-friendly with relevant industry keywords
- Keep it concise and impactful — every word must earn its place
- Sound professional but human, not robotic

Original ${section}:
${content}

Provide ONLY the improved version. No explanations, no labels, no preamble.`;

    const aiResult = await callAI(prompt);
    if (aiResult) {
      return res.json({ improved: aiResult.text, aiGenerated: true, provider: aiResult.provider });
    }

    res.json({ improved: content, aiGenerated: false, message: 'AI unavailable — original content returned' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─── Alias ────────────────────────────────────────────────────────────────────
exports.analyzeCV = exports.analyzeCVScore;
