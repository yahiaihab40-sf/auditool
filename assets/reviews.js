/* Customer reviews. While this list is empty, the wheel shows REVIEW_PROMPTS instead.
   Reviews sent from the form arrive by email. Add one here only after checking that it is genuine.
   {
     stars:   5,                        the rating the customer gave, 1 to 5
     quote:   { en: "…", ar: "…" },     what they said; one language is enough
     name:    { en: "…", ar: "…" },
     role:    { en: "…", ar: "…" },     job title
     company: { en: "…", ar: "…" },
     note:    { en: "…", ar: "…" }      optional, such as a founder's tie to the company
   } */
window.REVIEWS = [
  { stars: 5, quote: { en: 'An exceptional audit management system that standardizes audit workflows, centralizes documentation, and enforces methodology compliance across audit teams in a structured manner.' }, name: { en: 'Abeer Fouad' }, role: { en: 'CAE' }, company: { en: 'CORE.BPO' } },
  { stars: 5, quote: { en: 'I see AUDITool as a compelling example of digital innovation addressing complex organisational challenges. Its integrated approach to audit management, bilingual functionality and sensitivity to regional market needs demonstrate strong vision, with significant potential to enhance organisational efficiency, governance and accountability in Egypt and beyond.' }, name: { en: 'Natalia Vershinina' }, role: { en: 'Professor and Director for Research' }, company: { en: 'Audencia Business School' } },
  { stars: 5, quote: { en: 'A comprehensive tool, that covers every aspect of an audit engagement, with a user friendly interface. Perfectly crafted indeed.' }, name: { en: 'Wessam Al Assal' }, role: { en: 'CAO' } },
  { stars: 5, quote: { en: 'Intuitive software helped my team' }, name: { en: 'Mohamed Saied' }, role: { en: 'Chief Audit officer' }, company: { en: 'Take 5' } }
];

/* Two invitations, not reviews. They disappear as soon as REVIEWS has one entry. */
window.REVIEW_PROMPTS = [
  { quote: { en: 'Has AUDITool changed how your team follows up findings? Your review could be the first one here.', ar: 'هل تغيّرت متابعة الملاحظات في إدارتك بعد العمل على AUDITool؟ قد يكون رأيك أول رأي هنا.' },
    name: { en: 'This space is for your review', ar: 'هذه المساحة لرأيك' } },
  { quote: { en: 'Tell other audit teams what worked for you, and what we should improve.', ar: 'أخبر فرق المراجعة الأخرى بما أفادك، وبما يحتاج إلى تحسين.' },
    name: { en: 'This space is for your review', ar: 'هذه المساحة لرأيك' } }
];
