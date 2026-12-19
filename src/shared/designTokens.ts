export interface ColourSwatch {
  name: string;
  token: string;
  hex: string;
}

export interface ColourFamily {
  id: string;
  title: string;
  summary: string;
  swatches: ColourSwatch[];
}

export const RUKO_COLOUR_FAMILIES: ColourFamily[] = [
  {
    id: 'petrol-forest',
    title: '01 · Petrol & Forest',
    summary: 'Core authority, grounded digital trust, and natural calm.',
    swatches: [
      { name: 'Deep Petrol', token: '--ruko-deep-petrol', hex: '#173E3A' },
      { name: 'Forest Green', token: '--ruko-forest-green', hex: '#183B35' },
      { name: 'Muted Jade', token: '--ruko-muted-jade', hex: '#558A78' },
      { name: 'Emerald', token: '--ruko-emerald', hex: '#2B7A58' },
      { name: 'Sage', token: '--ruko-sage', hex: '#8EB49E' },
      { name: 'Seafoam', token: '--ruko-seafoam', hex: '#D6EDE2' },
    ],
  },
  {
    id: 'purple-lavender',
    title: '02 · Purple & Lavender',
    summary: 'Analytical insight, AI contextualisation, and thoughtful pause.',
    swatches: [
      { name: 'Royal Purple', token: '--ruko-royal-purple', hex: '#4E347A' },
      { name: 'Deep Violet', token: '--ruko-deep-violet', hex: '#36215C' },
      { name: 'Plum', token: '--ruko-plum', hex: '#5E2B57' },
      { name: 'Lavender', token: '--ruko-lavender', hex: '#B5A4E3' },
      { name: 'Dusty Lilac', token: '--ruko-dusty-lilac', hex: '#C8B9DC' },
      { name: 'Electric Lilac', token: '--ruko-electric-lilac', hex: '#A887F0' },
    ],
  },
  {
    id: 'pink-magenta',
    title: '03 · Pink & Magenta',
    summary: 'Human sensitivity, research accents, and warm emphasis.',
    swatches: [
      { name: 'Dusty Rose', token: '--ruko-dusty-rose', hex: '#C46E85' },
      { name: 'Blush Pink', token: '--ruko-blush-pink', hex: '#F8DCE4' },
      { name: 'Coral Pink', token: '--ruko-coral-pink', hex: '#EC838E' },
      { name: 'Rose', token: '--ruko-rose', hex: '#D44F7A' },
      { name: 'Magenta', token: '--ruko-magenta', hex: '#9E2E6B' },
      { name: 'Soft Raspberry', token: '--ruko-soft-raspberry', hex: '#B84068' },
    ],
  },
  {
    id: 'orange-coral',
    title: '04 · Orange & Coral',
    summary: 'Active situation checks, warm urgency, and cautious alerts.',
    swatches: [
      { name: 'Burnt Orange', token: '--ruko-burnt-orange', hex: '#C45329' },
      { name: 'Tangerine', token: '--ruko-tangerine', hex: '#E57C35' },
      { name: 'Apricot', token: '--ruko-apricot', hex: '#F3AD78' },
      { name: 'Terracotta', token: '--ruko-terracotta', hex: '#B85A3F' },
      { name: 'Peach', token: '--ruko-peach', hex: '#FADBC8' },
      { name: 'Muted Coral', token: '--ruko-muted-coral', hex: '#E87A54' },
    ],
  },
  {
    id: 'yellow-gold',
    title: '05 · Yellow & Gold',
    summary: 'Illuminated evidence highlights, bevel borders, and clarity.',
    swatches: [
      { name: 'Mustard', token: '--ruko-mustard', hex: '#C68E23' },
      { name: 'Honey', token: '--ruko-honey', hex: '#DA9E32' },
      { name: 'Champagne', token: '--ruko-champagne', hex: '#DFBA74' },
      { name: 'Butter Yellow', token: '--ruko-butter-yellow', hex: '#F9ECC4' },
      { name: 'Warm Gold', token: '--ruko-warm-gold', hex: '#B67B17' },
    ],
  },
  {
    id: 'teal-aqua',
    title: '06 · Teal & Aqua',
    summary: 'Diagnostic clarity, link inspection, and calm verification.',
    swatches: [
      { name: 'Deep Teal', token: '--ruko-deep-teal', hex: '#0F5257' },
      { name: 'Turquoise', token: '--ruko-turquoise', hex: '#2A9D9E' },
      { name: 'Aqua', token: '--ruko-aqua', hex: '#74CED0' },
      { name: 'Sea Green', token: '--ruko-sea-green', hex: '#2F7D73' },
      { name: 'Muted Cyan', token: '--ruko-muted-cyan', hex: '#CBEAE8' },
    ],
  },
  {
    id: 'supporting-shades',
    title: '07 · Supporting Neutrals',
    summary: 'Editorial warm canvas, crisp typography, and atmospheric depth.',
    swatches: [
      { name: 'Midnight Indigo', token: '--ruko-midnight-indigo', hex: '#1D2448' },
      { name: 'Slate', token: '--ruko-slate', hex: '#4A5861' },
      { name: 'Warm Cream', token: '--ruko-warm-cream', hex: '#F8F4EC' },
      { name: 'Charcoal', token: '--ruko-charcoal', hex: '#202A29' },
      { name: 'Soft Graphite', token: '--ruko-soft-graphite', hex: '#535E63' },
      { name: 'Ivory', token: '--ruko-ivory', hex: '#FDFCF8' },
    ],
  },
];

export interface GradientSpec {
  id: string;
  name: string;
  stops: string;
  cssVar: string;
  previewCss: string;
}

export const RUKO_GRADIENTS: GradientSpec[] = [
  {
    id: 'petrol-emerald',
    name: 'Petrol -> Jade -> Emerald',
    stops: '#173E3A -> #558A78 -> #2B7A58',
    cssVar: '--grad-petrol-emerald',
    previewCss: 'linear-gradient(135deg, #173E3A 0%, #558A78 52%, #2B7A58 100%)',
  },
  {
    id: 'purple-rose',
    name: 'Royal Purple -> Lavender -> Dusty Rose',
    stops: '#4E347A -> #B5A4E3 -> #C46E85',
    cssVar: '--grad-purple-rose',
    previewCss: 'linear-gradient(135deg, #4E347A 0%, #8763C4 52%, #C46E85 100%)',
  },
  {
    id: 'orange-champagne',
    name: 'Burnt Orange -> Apricot -> Champagne',
    stops: '#C45329 -> #F3AD78 -> #DFBA74',
    cssVar: '--grad-orange-champagne',
    previewCss: 'linear-gradient(135deg, #C45329 0%, #E57C35 54%, #DFBA74 100%)',
  },
  {
    id: 'teal-aqua',
    name: 'Deep Teal -> Turquoise -> Aqua',
    stops: '#0F5257 -> #2A9D9E -> #74CED0',
    cssVar: '--grad-teal-aqua',
    previewCss: 'linear-gradient(135deg, #0F5257 0%, #2A9D9E 55%, #5ABBC0 100%)',
  },
  {
    id: 'plum-coral',
    name: 'Plum -> Magenta -> Coral',
    stops: '#5E2B57 -> #9E2E6B -> #E87A54',
    cssVar: '--grad-plum-coral',
    previewCss: 'linear-gradient(135deg, #5E2B57 0%, #9E2E6B 52%, #E87A54 100%)',
  },
  {
    id: 'forest-cream',
    name: 'Forest Green -> Sage -> Warm Cream',
    stops: '#183B35 -> #8EB49E -> #F8F4EC',
    cssVar: '--grad-forest-cream',
    previewCss: 'linear-gradient(135deg, #183B35 0%, #8EB49E 55%, #F8F4EC 100%)',
  },
];

export interface PageThemeSpec {
  id: string;
  pageName: string;
  dominantPalette: string;
  gradientCss: string;
  accentHexes: string[];
  description: string;
}

export const RUKO_PAGE_THEMES: PageThemeSpec[] = [
  {
    id: 'landing',
    pageName: 'Landing Page',
    dominantPalette: 'Petrol · Jade · Lavender · Coral',
    gradientCss: 'linear-gradient(135deg, #173E3A 0%, #558A78 46%, #B5A4E3 78%, #E87A54 100%)',
    accentHexes: ['#173E3A', '#558A78', '#B5A4E3', '#E87A54'],
    description: 'Trustworthy petrol anchor softened by calm jade, analytical lavender, and warm coral CTAs.',
  },
  {
    id: 'login',
    pageName: 'Auth / Login Theme',
    dominantPalette: 'Royal Purple · Magenta · Rose · Plum',
    gradientCss: 'linear-gradient(135deg, #36215C 0%, #5E2B57 42%, #9E2E6B 74%, #D44F7A 100%)',
    accentHexes: ['#4E347A', '#9E2E6B', '#D44F7A', '#5E2B57'],
    description: 'Dedicated high-security authentication theme reserved for gated identity panels.',
  },
  {
    id: 'dashboard',
    pageName: 'Overview / Dashboard Theme',
    dominantPalette: 'Warm Cream · Forest Green · Mustard · Terracotta',
    gradientCss: 'linear-gradient(135deg, #F8F4EC 0%, #D6EDE2 34%, #183B35 66%, #C68E23 84%, #B85A3F 100%)',
    accentHexes: ['#F8F4EC', '#183B35', '#C68E23', '#B85A3F'],
    description: 'Editorial warm-cream workspace anchored by forest green navigation and mustard/terracotta highlights.',
  },
  {
    id: 'checker',
    pageName: 'Scam Checker',
    dominantPalette: 'Deep Teal · Aqua · Lavender · Peach',
    gradientCss: 'linear-gradient(135deg, #0F5257 0%, #2A9D9E 45%, #74CED0 72%, #FADBC8 100%)',
    accentHexes: ['#0F5257', '#74CED0', '#B5A4E3', '#FADBC8'],
    description: 'Clean diagnostic teal and aqua balanced by gentle lavender and soothing peach warnings.',
  },
  {
    id: 'analysis',
    pageName: 'AI Analysis Results',
    dominantPalette: 'Royal Purple · Deep Violet · Lavender',
    gradientCss: 'linear-gradient(135deg, #36215C 0%, #4E347A 54%, #B5A4E3 100%)',
    accentHexes: ['#4E347A', '#36215C', '#B5A4E3'],
    description: 'Focused indigo-purple analytical clarity spotlighting quoted evidence and tactic explanations.',
  },
  {
    id: 'assessment',
    pageName: 'Situation Assessment',
    dominantPalette: 'Coral · Burnt Orange · Blush · Mustard',
    gradientCss: 'linear-gradient(135deg, #C45329 0%, #E87A54 46%, #F8DCE4 78%, #C68E23 100%)',
    accentHexes: ['#E87A54', '#C45329', '#F8DCE4', '#C68E23'],
    description: 'Warm, attentive coral and mustard guiding calm answers under active scam pressure.',
  },
  {
    id: 'guidance',
    pageName: 'Safety Guidance',
    dominantPalette: 'Forest Green · Seafoam · Champagne · Emerald',
    gradientCss: 'linear-gradient(135deg, #183B35 0%, #2B7A58 48%, #D6EDE2 76%, #DFBA74 100%)',
    accentHexes: ['#183B35', '#D6EDE2', '#DFBA74', '#2B7A58'],
    description: 'Restorative forest green, seafoam, emerald, and champagne gold supporting decisive next steps.',
  },
  {
    id: 'research',
    pageName: 'Research & Rationale',
    dominantPalette: 'Midnight Indigo · Dusty Lilac · Dusty Rose',
    gradientCss: 'linear-gradient(135deg, #1D2448 0%, #4E347A 45%, #C8B9DC 76%, #C46E85 100%)',
    accentHexes: ['#1D2448', '#C8B9DC', '#C46E85'],
    description: 'Scholarly midnight indigo, dusty lilac, and dusty rose separating verified evidence clearly.',
  },
];
