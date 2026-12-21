export type Locale = "en" | "ru" | "uz";

export const LOCALE_LABELS: Record<Locale, string> = {
  en: "EN",
  ru: "RU",
  uz: "UZ",
};

export interface Dictionary {
  common: {
    brandSub: string;
    logIn: string;
    getStarted: string;
    free: string;
    pro: string;
    candidate: string;
    headhunter: string;
    candidateMode: string;
    headhunterMode: string;
    telegramChannel: string;
    telegramAlerts: string;
    signOut: string;
    close: string;
    copy: string;
    copied: string;
    save: string;
    saving: string;
    active: string;
    paused: string;
    unlimited: string;
    perMonth: string;
    all: string;
    openDashboard: string;
  };
  nav: {
    home: string;
    architecture: string;
    modes: string;
    pricing: string;
    radarFeed: string;
    profileCv: string;
    sourcesMcp: string;
    billingPlan: string;
  };
  landing: {
    badge: string;
    heroTitlePrefix: string;
    heroTitleHighlight: string;
    heroTitleSuffix: string;
    heroDesc: string;
    ctaPrimary: string;
    ctaTelegram: string;
    stats: Array<{ label: string; value: string; sub: string }>;
    archEyebrow: string;
    archTitle: string;
    features: Array<{ title: string; desc: string }>;
    candTag: string;
    candTitle: string;
    candDesc: string;
    candBullets: string[];
    hhTag: string;
    hhTitle: string;
    hhDesc: string;
    hhBullets: string[];
    pricingEyebrow: string;
    pricingTitle: string;
    freeDesc: string;
    freeBullets: string[];
    freeCta: string;
    proBadge: string;
    proDesc: string;
    proBullets: string[];
    proCta: string;
    footer: string;
  };
  login: {
    authBadge: string;
    titleSignUp: string;
    titleSignIn: string;
    descSignUp: string;
    descSignIn: string;
    tabSignIn: string;
    tabSignUp: string;
    emailLabel: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    submittingSignUp: string;
    submittingSignIn: string;
    btnSignUp: string;
    btnSignIn: string;
    signupInfo: string;
    loading: string;
  };
  radar: {
    title: string;
    subtitle: string;
    runScan: string;
    scanStages: string[];
    missingCvText: string;
    setupProfile: string;
    kpiTotal: string;
    kpiHighMatch: string;
    kpiAppliedCand: string;
    kpiAppliedHh: string;
    kpiOutreach: string;
    allStatuses: string;
    searchPlaceholder: string;
    emptyTitleFirst: string;
    emptyTitleFiltered: string;
    emptyDescFirst: string;
    emptyDescFiltered: string;
    alerted: string;
    defaultVerdict: string;
    viewOutreach: string;
    analyzeOutreach: string;
    scoreLabel: string;
    openPosting: string;
    statusPrefix: string;
    aiVerdictTitle: string;
    strengthsTitle: string;
    gapsTitle: string;
    noStrengths: string;
    noGaps: string;
    outreachTitleCand: string;
    outreachTitleHh: string;
    outreachDescCand: string;
    outreachDescHh: string;
    generating: string;
    regenerateOutreach: string;
    generateOutreach: string;
    coverLetterLabel: string;
    clientPitchLabel: string;
    coldDmLabel: string;
    bdDmLabel: string;
    charsLabel: string;
    clearRadar: string;
    clearingRadar: string;
    clearConfirm: string;
    clearedSuccess: string;
    deleteJob: string;
    regionEu: string;
    regionGlobal: string;
    hideAgencies: string;
    agencyBadge: string;
    directBadge: string;
    markAsAgency: string;
    markAsDirect: string;
    addFilterBtn: string;
    locationsLabel: string;
    keywordsLabel: string;
    hiddenByStopWords: string;
    showHidden: string;
    hideExcluded: string;
    filtersModalTitle: string;
    filtersModalSubtitle: string;
    secAgenciesTitle: string;
    secAgenciesHint: string;
    secAgenciesPlaceholder: string;
    secExcludeTitle: string;
    secExcludeHint: string;
    secExcludePlaceholder: string;
    secLocationsTitle: string;
    secLocationsHint: string;
    secLocationsPlaceholder: string;
    secKeywordsTitle: string;
    secKeywordsHint: string;
    secKeywordsPlaceholder: string;
    emptyTagList: string;
    saveFiltersBtn: string;
    sourceAll: string;
    sourceGmail: string;
    sourceAtsRss: string;
    gmailBadge: string;
    testEmailShort: string;
    statuses: Record<string, string>;
  };
  profile: {
    title: string;
    subtitle: string;
    operatingMode: string;
    candTitle: string;
    candDesc: string;
    hhTitle: string;
    hhDesc: string;
    targetRolesLabel: string;
    targetRolesPlaceholder: string;
    cvLabelCand: string;
    cvLabelHh: string;
    loadDemoCv: string;
    loadDemoHh: string;
    cvPlaceholder: string;
    savedSuccess: string;
    saveBtn: string;
  };
  sources: {
    title: string;
    subtitle: string;
    testEmailBtn: string;
    configuredTitle: string;
    activeLabel: string;
    planLabel: string;
    noSources: string;
    addRssTitle: string;
    addRssDesc: string;
    rssNamePlaceholder: string;
    addRssBtn: string;
    rssAddedSuccess: string;
    addAtsTitle: string;
    addAtsDesc: string;
    atsSlugPlaceholder: string;
    atsNamePlaceholder: string;
    addAtsBtn: string;
    atsAddedPrefix: string;
    euPresetsLabel: string;
    inspectTitlePrefix: string;
    inspectTitleSuffix: string;
    inspectDesc: string;
    inspectBtn: string;
    inspectingBtn: string;
    connectedTo: string;
    registeredTools: string;
    modalTitle: string;
    modalDesc: string;
    loadSampleEmail: string;
    subjectPlaceholder: string;
    bodyPlaceholder: string;
    parsingBtn: string;
    parseBtn: string;
    gmailBridgeTitle: string;
    gmailBridgeDesc: string;
    gmailSyncNow: string;
    gmailSyncing: string;
    gmailConnected: string;
    gmailTimerOnly: string;
    gmailWebhookReady: string;
    gmailRolesImported: string;
    gmailEndpointLabel: string;
    gmailSyncSuccess: string;
  };
  billing: {
    title: string;
    subtitle: string;
    currentPlan: string;
    checkoutSuccess: string;
    checkoutCanceled: string;
    webhookWarning: string;
    activeSourcesUsage: string;
    aiGenUsage: string;
    freeBullets: string[];
    proBullets: string[];
    stripeTestMode: string;
    redirecting: string;
    alreadyPro: string;
    configureStripe: string;
    upgradeBtn: string;
  };
  creator: {
    eyebrow: string;
    name: string;
    role: string;
    description: string;
    cta: string;
    footerCredit: string;
  };
}

export const translations: Record<Locale, Dictionary> = {
  en: {
    common: {
      brandSub: "MCP + Agents",
      logIn: "Log In",
      getStarted: "Get Started",
      free: "FREE",
      pro: "PRO",
      candidate: "Candidate",
      headhunter: "Headhunter",
      candidateMode: "Candidate Mode",
      headhunterMode: "Headhunter Mode",
      telegramChannel: "Telegram Alerts Channel",
      telegramAlerts: "Telegram Alerts",
      signOut: "Sign Out",
      close: "Close",
      copy: "Copy",
      copied: "Copied",
      save: "Save",
      saving: "Saving...",
      active: "Active",
      paused: "Paused",
      unlimited: "Unlimited",
      perMonth: "/ month",
      all: "All",
      openDashboard: "Dashboard",
    },
    nav: {
      home: "Home",
      architecture: "Architecture",
      modes: "Candidate & Headhunter",
      pricing: "Pricing",
      radarFeed: "Radar Feed",
      profileCv: "Profile & CV",
      sourcesMcp: "Sources & MCP",
      billingPlan: "Billing & Plan",
    },
    landing: {
      badge: "Institutional IB · M&A · Private Equity · CorpDev Intelligence",
      heroTitlePrefix: "Snipe High-Signal ",
      heroTitleHighlight: "IB & Private Equity",
      heroTitleSuffix: " Roles Before the Market Moves",
      heroDesc:
        "FinSniper AI connects an integrated MCP Server to live ATS boards, finance RSS feeds, and LinkedIn email alerts — then deploys server-side Gemini AI agents to score every role against your CV, craft institutional outreach, and fire 8+ match alerts straight to Telegram.",
      ctaPrimary: "Launch FinSniper Radar",
      ctaTelegram: "Live Telegram Alerts Channel",
      stats: [
        { label: "MCP Protocol", value: "3 Live Tools", sub: "RSS · ATS · Email" },
        { label: "AI Agent Pipeline", value: "Scout → Scorer", sub: "Gemini 3.5 Flash" },
        { label: "Outreach Modes", value: "2 Modes", sub: "Candidate & Headhunter" },
        { label: "Alert Threshold", value: "8+ / 10 Score", sub: "Instant Telegram Push" },
      ],
      archEyebrow: "Production Architecture",
      archTitle: "Built on Real MCP Infrastructure & Multi-Agent AI",
      features: [
        {
          title: "Standards-Compliant MCP Server",
          desc: "Built at /api/mcp with @modelcontextprotocol/sdk exposing fetch_rss_jobs, fetch_ats_jobs (Greenhouse & Lever), and parse_linkedin_email_alert.",
        },
        {
          title: "Scout & Scorer AI Agents",
          desc: "Server-side Gemini 3.5 Flash agents deduplicate roles, classify IB/M&A/PE/VC/CorpFin tracks, and score every role 1–10 against your CV.",
        },
        {
          title: "Tailored Outreach Engine",
          desc: "Generates crisp institutional Cover Letters & <300-word LinkedIn Cold DMs — or B2B Client Pitches & BD DMs in Headhunter mode.",
        },
        {
          title: "Real-Time Telegram Alerts",
          desc: "High-conviction 8+/10 matches automatically push to Telegram with company, track, score, AI verdict, and direct application link.",
        },
      ],
      candTag: "Candidate Mode",
      candTitle: "For Analysts, Associates & VPs",
      candDesc:
        "Paste your CV once. FinSniper scores every new IB, M&A, PE, and CorpDev opening on DCF/LBO modeling, deal experience, and seniority fit — then drafts targeted cover letters and VP cold DMs.",
      candBullets: [
        "Strengths & Gaps breakdown per job",
        "Institutional IB/PE Cover Letter + LinkedIn Cold DM",
        "Application pipeline tracker (New → Applied → Interview)",
      ],
      hhTag: "Headhunter / BD Mode",
      hhTitle: "For Finance Executive Recruiters",
      hhDesc:
        "Flip one toggle in the radar bar to treat live finance openings as B2B client mandates. Generate executive search pitches and Hiring Manager / MD LinkedIn BD messages in one click.",
      hhBullets: [
        "Instant mandate detection across Greenhouse, Lever & RSS",
        "B2B Client Pitch Email + Hiring Manager LinkedIn BD DM",
        "Connect custom RSS.app LinkedIn feeds or email forwards",
      ],
      pricingEyebrow: "Transparent SaaS Pricing",
      pricingTitle: "Start Free. Upgrade When You Scale.",
      freeDesc: "Everything you need to test the MCP Radar & AI Scorer.",
      freeBullets: [
        "Up to 3 active RSS / ATS sources",
        "5 AI Outreach generations total",
        "Manual AI Radar scans & live MCP Inspector",
        "Candidate & Headhunter mode toggle",
      ],
      freeCta: "Start Free",
      proBadge: "Stripe Test Mode Ready",
      proDesc: "Full institutional firepower for active candidates & search desks.",
      proBullets: [
        "Unlimited active RSS, RSS.app & ATS boards",
        "Unlimited AI Cover Letters, Cold DMs & BD Pitches",
        "Automatic Telegram alerts for 8+ match scores",
        "Priority Cron radar scans & LinkedIn email webhook",
      ],
      proCta: "Upgrade to Pro ($29/mo)",
      footer:
        "FinSniper AI · Institutional IB / M&A / Private Equity Job & Lead Sniper · Powered by MCP, Gemini 3.5 Flash, Supabase & Stripe",
    },
    login: {
      authBadge: "Supabase Auth",
      titleSignUp: "Create your FinSniper account",
      titleSignIn: "Sign in to your Radar",
      descSignUp:
        "Default free RSS & ATS finance sources are provisioned automatically.",
      descSignIn:
        "Access your IB / M&A / PE radar, AI scorer, and outreach desk.",
      tabSignIn: "Sign In",
      tabSignUp: "Create Account",
      emailLabel: "Work or Personal Email",
      passwordLabel: "Password",
      passwordPlaceholder: "Minimum 6 characters",
      submittingSignUp: "Creating account...",
      submittingSignIn: "Signing in...",
      btnSignUp: "Create Account",
      btnSignIn: "Sign In",
      signupInfo:
        "Account created! Check your email to confirm your address, or disable Email Confirmation in Supabase Auth settings for instant login.",
      loading: "Loading authentication...",
    },
    radar: {
      title: "AI Radar Feed",
      subtitle:
        "Live IB, M&A, Private Equity & CorpDev opportunities via /api/mcp + Gemini 3.5 Flash",
      runScan: "Run AI Radar Scan",
      scanStages: [
        "Calling MCP Server (/api/mcp)...",
        "Scout Agent filtering & deduplicating...",
        "Scorer Agent analyzing CV fit...",
        "Dispatching 8+ Telegram Alerts...",
      ],
      missingCvText:
        'Your CV / Recruiter Bio is empty. Add your CV (or click "Load Demo IB Analyst CV") for accurate 1–10 AI match scoring.',
      setupProfile: "Set Up Profile →",
      kpiTotal: "Total Roles Found",
      kpiHighMatch: "High-Match (8+)",
      kpiAppliedCand: "Applied / Interview",
      kpiAppliedHh: "Pitched / Active",
      kpiOutreach: "Outreach Generated",
      allStatuses: "All Statuses",
      searchPlaceholder: "Search company, role...",
      emptyTitleFirst: "Your Radar is ready for its first scan",
      emptyTitleFiltered: "No roles match your current filters",
      emptyDescFirst:
        'Click "Run AI Radar Scan" above to pull live IB, M&A, PE, and Finance openings through the MCP server and score them with Gemini.',
      emptyDescFiltered:
        "Try clearing your search term, lowering the minimum score filter, or switching categories.",
      alerted: "Alerted",
      defaultVerdict: "Click to view full AI fit analysis and generate outreach.",
      viewOutreach: "View Outreach",
      analyzeOutreach: "Analyze & Outreach",
      scoreLabel: "Score",
      openPosting: "Open Original Posting",
      statusPrefix: "Status",
      aiVerdictTitle: "AI Fit Verdict",
      strengthsTitle: "Key Strengths",
      gapsTitle: "Potential Gaps",
      noStrengths: "No strengths listed.",
      noGaps: "No major gaps flagged.",
      outreachTitleCand: "Candidate Outreach Agent",
      outreachTitleHh: "Headhunter B2B Outreach Agent",
      outreachDescCand:
        "Generates an institutional Cover Letter + LinkedIn Cold DM (max 300 words).",
      outreachDescHh:
        "Generates a Client Pitch Email + Hiring Manager LinkedIn BD DM (max 300 words).",
      generating: "Generating...",
      regenerateOutreach: "Regenerate Outreach",
      generateOutreach: "Generate Outreach",
      coverLetterLabel: "Tailored Cover Letter",
      clientPitchLabel: "B2B Client Pitch Email",
      coldDmLabel: "Recruiter / VP LinkedIn Cold DM",
      bdDmLabel: "Hiring Manager LinkedIn BD DM",
      charsLabel: "words / 300 max",
      clearRadar: "Clear Radar",
      clearingRadar: "Clearing...",
      clearConfirm: "Delete all saved jobs from your Radar? This cannot be undone.",
      clearedSuccess: "All old jobs cleared. Click Run AI Radar Scan to fetch fresh roles.",
      deleteJob: "Delete job",
      regionEu: "EU Only",
      regionGlobal: "Global",
      hideAgencies: "Hide Agencies / Direct Only",
      agencyBadge: "Agency",
      directBadge: "Direct",
      markAsAgency: "Mark as Agency",
      markAsDirect: "Mark as Direct",
      addFilterBtn: "+ Filter",
      locationsLabel: "Locations",
      keywordsLabel: "Verticals",
      hiddenByStopWords: "hidden by stop-words",
      showHidden: "Show",
      hideExcluded: "Hide",
      filtersModalTitle: "Custom Filters Manager",
      filtersModalSubtitle:
        "Add agencies, stop-words, regions, and verticals on the fly — applied instantly.",
      secAgenciesTitle: "Custom Agencies / Blocked Companies",
      secAgenciesHint:
        "{count}+ European IB/M&A/PE recruiting agencies are already built-in by default. Add extra agencies to auto-flag all their roles.",
      secAgenciesPlaceholder: "Type agency name & press Enter...",
      secExcludeTitle: "Exclude Keywords (Stop-words)",
      secExcludeHint:
        "Immediately hides roles containing these words in the title or description (also suppresses Telegram alerts).",
      secExcludePlaceholder: "e.g., Internship, Audit, Tax, Sales",
      secLocationsTitle: "Custom Locations / Regions",
      secLocationsHint:
        "Adds or removes quick location filter chips right in the Radar bar.",
      secLocationsPlaceholder: "e.g., London, Zurich, Frankfurt, DACH, Benelux",
      secKeywordsTitle: "Priority Keywords / Verticals",
      secKeywordsHint:
        "Quick tag filters for specific deal types, sectors, or skills.",
      secKeywordsPlaceholder: "e.g., TMT, Infrastructure, LBO, Coverage",
      emptyTagList: "No tags added yet.",
      saveFiltersBtn: "Save & Apply Filters",
      sourceAll: "All Sources",
      sourceGmail: "Gmail · LinkedIn",
      sourceAtsRss: "ATS & RSS",
      gmailBadge: "Gmail · LinkedIn",
      testEmailShort: "Test LinkedIn Email",
      statuses: {
        new: "New",
        applied: "Applied",
        interview: "Interview",
        rejected: "Rejected",
        archived: "Archived",
      },
    },
    profile: {
      title: "Profile & CV",
      subtitle:
        "Configure your operating mode, target finance roles, and CV or Headhunter Agency Bio for Gemini AI scoring and outreach.",
      operatingMode: "Operating Mode",
      candTitle: "Candidate Mode",
      candDesc:
        "Scores roles against your CV and writes Cover Letters + Recruiter/VP Cold DMs.",
      hhTitle: "Headhunter / BD Mode",
      hhDesc:
        "Treats roles as B2B mandates and drafts Client Pitch Emails + Hiring Manager BD DMs.",
      targetRolesLabel: "Target Roles & Keywords",
      targetRolesPlaceholder:
        "Investment Banking Analyst, M&A Associate, Private Equity, Corporate Development",
      cvLabelCand: "CV / Resume Text",
      cvLabelHh: "Headhunter / Executive Search Bio",
      loadDemoCv: "Load Demo IB Analyst CV",
      loadDemoHh: "Load Demo Headhunter Bio",
      cvPlaceholder:
        "Paste your CV, deal sheet, DCF/LBO experience, education, and languages...",
      savedSuccess:
        "Profile saved. Scorer & Outreach agents will use this immediately.",
      saveBtn: "Save Profile",
    },
    sources: {
      title: "Sources & MCP Server",
      subtitle:
        "Manage live RSS feeds, public Greenhouse/Lever ATS boards, LinkedIn email alerts, and inspect /api/mcp tools.",
      testEmailBtn: "Paste & Test LinkedIn Alert Email",
      configuredTitle: "Configured Data Sources",
      activeLabel: "Active",
      planLabel: "plan",
      noSources: "No sources yet. Add a custom RSS feed or ATS board below.",
      addRssTitle: "Connect LinkedIn via RSS.app / Custom RSS",
      addRssDesc:
        "Paste any RSS.app LinkedIn feed URL or custom finance Atom/RSS XML feed to include it in MCP scans.",
      rssNamePlaceholder: "Feed label (e.g., LinkedIn IB Jobs via RSS.app)",
      addRssBtn: "Add Custom RSS Feed",
      rssAddedSuccess: "Custom RSS feed added successfully.",
      addAtsTitle: "Add Greenhouse / Lever ATS Board",
      addAtsDesc:
        "Monitor live finance, strategy, and M&A roles directly from a company's public ATS JSON API.",
      atsSlugPlaceholder: "Company slug (e.g., carta, chime)",
      atsNamePlaceholder: "Display label (optional)",
      addAtsBtn: "Add ATS Board",
      atsAddedPrefix: "Added ATS board",
      euPresetsLabel: "Quick-add EU Finance boards:",
      inspectTitlePrefix: "Inspect",
      inspectTitleSuffix: "Tools",
      inspectDesc:
        "Calls tools/list via lib/mcp-client.ts against the live MCP server and renders the registered tool schemas.",
      inspectBtn: "Inspect /api/mcp Tools",
      inspectingBtn: "Querying MCP...",
      connectedTo: "Connected to",
      registeredTools: "registered tools",
      modalTitle: "Paste & Test LinkedIn Alert Email",
      modalDesc:
        "Invokes /api/webhooks/email → MCP parse_linkedin_email_alert → Scorer Agent → Radar Feed.",
      loadSampleEmail: "Load Sample LinkedIn IB/PE Alert",
      subjectPlaceholder: "Email Subject",
      bodyPlaceholder:
        "Paste forwarded LinkedIn Job Alert email text containing job URLs...",
      parsingBtn: "Running MCP + Scorer...",
      parseBtn: "Parse & Score via MCP",
      gmailBridgeTitle: "Gmail → LinkedIn Job Alerts Bridge",
      gmailBridgeDesc:
        "Automatically ingests forwarded LinkedIn Job Alerts from Gmail via Apps Script → /api/webhooks/email → MCP parse_linkedin_email_alert → Gemini Scorer.",
      gmailSyncNow: "Sync Gmail Now",
      gmailSyncing: "Syncing Gmail...",
      gmailConnected: "Live Bridge Connected",
      gmailTimerOnly: "Apps Script Timer Mode",
      gmailWebhookReady: "Webhook Ready",
      gmailRolesImported: "LinkedIn / Gmail roles in Radar",
      gmailEndpointLabel: "Inbound Webhook URL",
      gmailSyncSuccess: "Gmail sync completed",
    },
    billing: {
      title: "Billing & Plan",
      subtitle:
        "Track your usage limits and upgrade to FinSniper Pro via Stripe Test Mode.",
      currentPlan: "Current Plan",
      checkoutSuccess:
        "Stripe Checkout completed! Once the Stripe webhook delivers checkout.session.completed, your account upgrades to Pro automatically.",
      checkoutCanceled: "Checkout was canceled. You remain on the Free plan.",
      webhookWarning:
        "STRIPE_WEBHOOK_SECRET is still a placeholder. Checkout works in Test Mode, and once you connect your Stripe webhook endpoint (/api/webhooks/stripe), plan upgrades will sync automatically.",
      activeSourcesUsage: "Active Sources",
      aiGenUsage: "AI Outreach Generations",
      freeBullets: [
        "Up to 3 active RSS / ATS sources",
        "5 AI Outreach generations total",
        "Manual MCP Radar scans & AI fit scoring",
      ],
      proBullets: [
        "Unlimited active RSS, RSS.app & ATS boards",
        "Unlimited AI Cover Letters, Cold DMs & BD Pitches",
        "Automatic Telegram alerts for 8+ matches",
      ],
      stripeTestMode: "Stripe Test Mode",
      redirecting: "Redirecting to Stripe...",
      alreadyPro: "You are on FinSniper Pro",
      configureStripe: "Configure Stripe Keys in .env.local",
      upgradeBtn: "Upgrade to Pro ($29/mo)",
    },
    creator: {
      eyebrow: "Built by a Finance Headhunter",
      name: "Temur Yakhshiev",
      role: "Executive Recruiting Specialist · Moonwalk Recruitment Solutions",
      description:
        "FinSniper AI grew out of day-to-day executive search across European Investment Banking, M&A, and Private Equity — built to separate direct mandates from agency noise and spot senior moves early.",
      cta: "Executive Profile",
      footerCredit: "Built by Temur Yakhshiev",
    },
  },

  ru: {
    common: {
      brandSub: "MCP + Агенты",
      logIn: "Войти",
      getStarted: "Начать",
      free: "FREE",
      pro: "PRO",
      candidate: "Кандидат",
      headhunter: "Хедхантер",
      candidateMode: "Режим Кандидата",
      headhunterMode: "Режим Хедхантера",
      telegramChannel: "Telegram-канал алертов",
      telegramAlerts: "Telegram-алерты",
      signOut: "Выйти",
      close: "Закрыть",
      copy: "Копировать",
      copied: "Скопировано",
      save: "Сохранить",
      saving: "Сохранение...",
      active: "Активен",
      paused: "На паузе",
      unlimited: "Без лимита",
      perMonth: "/ мес",
      all: "Все",
      openDashboard: "Кабинет",
    },
    nav: {
      home: "Главная",
      architecture: "Архитектура",
      modes: "Кандидат и Хедхантер",
      pricing: "Тарифы",
      radarFeed: "Радар вакансий",
      profileCv: "Профиль и CV",
      sourcesMcp: "Источники и MCP",
      billingPlan: "Биллинг и план",
    },
    landing: {
      badge: "Институциональный радар IB · M&A · Private Equity · CorpDev",
      heroTitlePrefix: "Находите топовые роли в ",
      heroTitleHighlight: "IB и Private Equity",
      heroTitleSuffix: " быстрее рынка",
      heroDesc:
        "FinSniper AI подключает встроенный MCP-сервер к живым ATS-платформам, финансовым RSS-лентам и email-алертам LinkedIn, а серверные ИИ-агенты Gemini оценивают каждую вакансию по вашему CV, пишут сильный outreach и мгновенно шлют совпадения 8+ в Telegram.",
      ctaPrimary: "Запустить FinSniper Радар",
      ctaTelegram: "Живой Telegram-канал алертов",
      stats: [
        { label: "Протокол MCP", value: "3 живых тула", sub: "RSS · ATS · Email" },
        { label: "ИИ-конвейер", value: "Scout → Scorer", sub: "Gemini 3.5 Flash" },
        { label: "Режимы Outreach", value: "2 режима", sub: "Кандидат и Хедхантер" },
        { label: "Порог алертов", value: "8+ / 10 баллов", sub: "Мгновенно в Telegram" },
      ],
      archEyebrow: "Боевая архитектура",
      archTitle: "Построено на реальном MCP-сервере и мультиагентном ИИ",
      features: [
        {
          title: "Стандартизированный MCP-сервер",
          desc: "Реализован на /api/mcp через @modelcontextprotocol/sdk с инструментами fetch_rss_jobs, fetch_ats_jobs (Greenhouse и Lever) и parse_linkedin_email_alert.",
        },
        {
          title: "ИИ-агенты Scout и Scorer",
          desc: "Серверные агенты Gemini 3.5 Flash убирают дубликаты, классифицируют треки IB/M&A/PE/VC/CorpFin и выставляют оценку 1–10 по вашему резюме.",
        },
        {
          title: "Умный генератор Outreach",
          desc: "Пишет чёткие Cover Letter и холодные LinkedIn DM (до 300 слов) для кандидатов — либо B2B-питчи и сообщения нанимающим менеджерам для хедхантеров.",
        },
        {
          title: "Мгновенные алерты в Telegram",
          desc: "Сильные совпадения 8+/10 автоматически отправляются в Telegram с компанией, треком, оценкой, вердиктом ИИ и прямой ссылкой.",
        },
      ],
      candTag: "Режим Кандидата",
      candTitle: "Для аналитиков, ассоциэйтов и VP",
      candDesc:
        "Загрузите CV один раз. FinSniper оценит каждую свежую вакансию в IB, M&A, PE и CorpDev по DCF/LBO-моделированию, опыту сделок и грейду — и подготовит отклик.",
      candBullets: [
        "Разбор сильных сторон и пробелов по каждой роли",
        "Институциональный Cover Letter + холодный LinkedIn DM",
        "Трекер воронки откликов (Новая → Отклик → Интервью)",
      ],
      hhTag: "Режим Хедхантера / BD",
      hhTitle: "Для рекрутеров и агентств в финансах",
      hhDesc:
        "Переключите один тумблер — и радар начнёт работать как поиск B2B-мандатов. Генерируйте коммерческие предложения и BD-сообщения для Hiring Manager и MD в один клик.",
      hhBullets: [
        "Мгновенный поиск открытых мандатов в Greenhouse, Lever и RSS",
        "B2B Client Pitch Email + LinkedIn BD-сообщение для MD",
        "Подключение кастомных лент RSS.app LinkedIn и пересылки писем",
      ],
      pricingEyebrow: "Прозрачные SaaS-тарифы",
      pricingTitle: "Начните бесплатно. Расширяйтесь по мере роста.",
      freeDesc: "Всё необходимое для запуска MCP-радара и ИИ-скоринга.",
      freeBullets: [
        "До 3 активных RSS / ATS источников",
        "До 5 генераций AI Outreach",
        "Ручные сканы ИИ-радара и живой MCP Inspector",
        "Переключатель режимов Кандидат / Хедхантер",
      ],
      freeCta: "Начать бесплатно",
      proBadge: "Stripe Test Mode готов",
      proDesc: "Максимум возможностей для активных кандидатов и search-команд.",
      proBullets: [
        "Безлимитные RSS, RSS.app и ATS-источники",
        "Безлимитные Cover Letter, Cold DM и B2B-питчи",
        "Автоматические Telegram-алерты для вакансий 8+",
        "Приоритетные Cron-сканы и вебхук LinkedIn-писем",
      ],
      proCta: "Перейти на Pro ($29/мес)",
      footer:
        "FinSniper AI · Институциональный снайпер вакансий и лидов IB / M&A / Private Equity · MCP, Gemini 3.5 Flash, Supabase и Stripe",
    },
    login: {
      authBadge: "Supabase Auth",
      titleSignUp: "Создайте аккаунт FinSniper",
      titleSignIn: "Вход в ваш Радар",
      descSignUp:
        "Базовые бесплатные финансовые RSS и ATS источники подключаются автоматически.",
      descSignIn:
        "Доступ к радару IB / M&A / PE, ИИ-скорингу и генератору откликов.",
      tabSignIn: "Вход",
      tabSignUp: "Регистрация",
      emailLabel: "Рабочий или личный Email",
      passwordLabel: "Пароль",
      passwordPlaceholder: "Минимум 6 символов",
      submittingSignUp: "Создание аккаунта...",
      submittingSignIn: "Вход...",
      btnSignUp: "Создать аккаунт",
      btnSignIn: "Войти",
      signupInfo:
        "Аккаунт создан! Проверьте почту для подтверждения или отключите Confirm Email в настройках Supabase Auth для мгновенного входа.",
      loading: "Загрузка авторизации...",
    },
    radar: {
      title: "ИИ-радар вакансий",
      subtitle:
        "Актуальные роли IB, M&A, Private Equity и CorpDev через /api/mcp + Gemini 3.5 Flash",
      runScan: "Запустить ИИ-скан",
      scanStages: [
        "Запрос к MCP-серверу (/api/mcp)...",
        "Агент Scout фильтрует и убирает дубли...",
        "Агент Scorer оценивает совпадение с CV...",
        "Отправка Telegram-алертов (8+)...",
      ],
      missingCvText:
        'Поле CV / Био пустое. Добавьте резюме (или нажмите «Загрузить демо IB Analyst CV») для точной оценки 1–10.',
      setupProfile: "Настроить профиль →",
      kpiTotal: "Всего найдено ролей",
      kpiHighMatch: "Топ-совпадения (8+)",
      kpiAppliedCand: "Отклик / Интервью",
      kpiAppliedHh: "Отправлены питчи",
      kpiOutreach: "Сгенерировано Outreach",
      allStatuses: "Все статусы",
      searchPlaceholder: "Поиск компании, роли...",
      emptyTitleFirst: "Радар готов к первому сканированию",
      emptyTitleFiltered: "По текущим фильтрам ничего не найдено",
      emptyDescFirst:
        "Нажмите «Запустить ИИ-скан» выше, чтобы загрузить живые вакансии IB, M&A, PE и Finance через MCP-сервер и оценить их с помощью Gemini.",
      emptyDescFiltered:
        "Попробуйте очистить поиск, снизить минимальный балл или выбрать другую категорию.",
      alerted: "В Telegram",
      defaultVerdict: "Нажмите, чтобы открыть полный ИИ-разбор и создать отклик.",
      viewOutreach: "Открыть Outreach",
      analyzeOutreach: "Разбор и Outreach",
      scoreLabel: "Оценка",
      openPosting: "Открыть оригинал вакансии",
      statusPrefix: "Статус",
      aiVerdictTitle: "Вердикт ИИ",
      strengthsTitle: "Сильные стороны",
      gapsTitle: "Возможные пробелы",
      noStrengths: "Сильные стороны не указаны.",
      noGaps: "Критических пробелов не выявлено.",
      outreachTitleCand: "Outreach-агент для кандидата",
      outreachTitleHh: "B2B Outreach-агент для хедхантера",
      outreachDescCand:
        "Создаёт Cover Letter в стиле IB/PE и LinkedIn Cold DM (лимит до 300 слов).",
      outreachDescHh:
        "Создаёт B2B Client Pitch Email и BD-сообщение для Hiring Manager в LinkedIn (до 300 слов).",
      generating: "Генерация...",
      regenerateOutreach: "Перегенерировать Outreach",
      generateOutreach: "Сгенерировать Outreach",
      coverLetterLabel: "Сопроводительное письмо (Cover Letter)",
      clientPitchLabel: "B2B-питч клиенту (Client Pitch Email)",
      coldDmLabel: "LinkedIn Cold DM рекрутеру / VP",
      bdDmLabel: "LinkedIn BD-сообщение Hiring Manager",
      charsLabel: "слов / макс. 300",
      clearRadar: "Очистить радар",
      clearingRadar: "Очистка...",
      clearConfirm: "Удалить все найденные вакансии из радара? Это действие нельзя отменить.",
      clearedSuccess: "Старые вакансии удалены. Нажмите «Запустить ИИ-скан» для свежего поиска.",
      deleteJob: "Удалить вакансию",
      regionEu: "Только ЕС",
      regionGlobal: "Весь мир",
      hideAgencies: "Скрыть агентства / Только прямые",
      agencyBadge: "Agency",
      directBadge: "Direct",
      markAsAgency: "Это агентство",
      markAsDirect: "Прямой наниматель",
      addFilterBtn: "+ Фильтр",
      locationsLabel: "Локации",
      keywordsLabel: "Теги",
      hiddenByStopWords: "скрыто стоп-словами",
      showHidden: "Показать",
      hideExcluded: "Скрыть",
      filtersModalTitle: "Управление фильтрами",
      filtersModalSubtitle:
        "Добавляйте агентства, стоп-слова, локации и вертикали на ходу — применяется мгновенно.",
      secAgenciesTitle: "Свои агентства / Скрытые компании",
      secAgenciesHint:
        "{count}+ европейских IB/M&A/PE агентств уже встроены по умолчанию. Добавленные компании автоматически помечают все свои вакансии.",
      secAgenciesPlaceholder: "Введите название агентства и нажмите Enter...",
      secExcludeTitle: "Стоп-слова (Exclude Keywords)",
      secExcludeHint:
        "Сразу скрывают вакансии с этими словами в заголовке или описании (и блокируют алерты в Telegram).",
      secExcludePlaceholder: "Напр., Internship, Audit, Tax, Sales",
      secLocationsTitle: "Локации и регионы",
      secLocationsHint:
        "Управляют кнопками быстрого фильтра по регионам в шапке радара.",
      secLocationsPlaceholder: "Напр., London, Zurich, DACH, Benelux, Nordics",
      secKeywordsTitle: "Приоритетные теги / Вертикали",
      secKeywordsHint:
        "Быстрые кнопки-фильтры по секторам, типам сделок и навыкам.",
      secKeywordsPlaceholder: "Напр., TMT, Infrastructure, LBO, Coverage",
      emptyTagList: "Пока не добавлено ни одного тега.",
      saveFiltersBtn: "Сохранить и применить",
      sourceAll: "Все источники",
      sourceGmail: "Gmail · LinkedIn",
      sourceAtsRss: "ATS и RSS",
      gmailBadge: "Gmail · LinkedIn",
      testEmailShort: "Тест письма LinkedIn",
      statuses: {
        new: "Новая",
        applied: "Отклик",
        interview: "Интервью",
        rejected: "Отказ",
        archived: "Архив",
      },
    },
    profile: {
      title: "Профиль и CV",
      subtitle:
        "Настройте режим работы, целевые роли в финансах и резюме или био рекрутера для скоринга и генерации писем в Gemini.",
      operatingMode: "Режим работы",
      candTitle: "Режим Кандидата",
      candDesc:
        "Оценивает вакансии по вашему CV и пишет Cover Letter + холодные LinkedIn DM.",
      hhTitle: "Режим Хедхантера / BD",
      hhDesc:
        "Рассматривает вакансии как B2B-мандаты и пишет питчи клиентам + BD DM.",
      targetRolesLabel: "Целевые роли и ключевые слова",
      targetRolesPlaceholder:
        "Investment Banking Analyst, M&A Associate, Private Equity, Corporate Development",
      cvLabelCand: "Текст CV / Резюме",
      cvLabelHh: "Био хедхантера / агентства",
      loadDemoCv: "Загрузить демо IB Analyst CV",
      loadDemoHh: "Загрузить демо био Хедхантера",
      cvPlaceholder:
        "Вставьте ваше резюме, опыт сделок, DCF/LBO, образование и языки...",
      savedSuccess:
        "Профиль сохранён. Агенты Scorer и Outreach сразу будут использовать эти данные.",
      saveBtn: "Сохранить профиль",
    },
    sources: {
      title: "Источники и MCP-сервер",
      subtitle:
        "Управляйте RSS-лентами, публичными ATS Greenhouse/Lever, алертами LinkedIn и проверяйте инструменты /api/mcp.",
      testEmailBtn: "Тест письма LinkedIn Alert",
      configuredTitle: "Подключённые источники данных",
      activeLabel: "Активно",
      planLabel: "тариф",
      noSources: "Источников пока нет. Добавьте RSS-ленту или ATS-доску ниже.",
      addRssTitle: "Подключить LinkedIn через RSS.app / Свой RSS",
      addRssDesc:
        "Вставьте URL ленты RSS.app (LinkedIn) или любой другой RSS/Atom XML-фид для сканирования через MCP.",
      rssNamePlaceholder: "Название ленты (напр., LinkedIn IB Jobs через RSS.app)",
      addRssBtn: "Добавить RSS-ленту",
      rssAddedSuccess: "Пользовательская RSS-лента успешно добавлена.",
      addAtsTitle: "Добавить ATS-доску Greenhouse / Lever",
      addAtsDesc:
        "Отслеживайте свежие финансовые и M&A-вакансии напрямую через публичный JSON API компании.",
      atsSlugPlaceholder: "Слаг компании (напр., carta, chime)",
      atsNamePlaceholder: "Отображаемое название (необязательно)",
      addAtsBtn: "Добавить ATS-доску",
      atsAddedPrefix: "Добавлена ATS-доска",
      euPresetsLabel: "Быстро добавить EU-доски:",
      inspectTitlePrefix: "Инспектор инструментов",
      inspectTitleSuffix: "",
      inspectDesc:
        "Вызывает tools/list через lib/mcp-client.ts к живому MCP-серверу и отображает реальные JSON-схемы инструментов.",
      inspectBtn: "Проверить инструменты /api/mcp",
      inspectingBtn: "Запрос к MCP...",
      connectedTo: "Подключено к",
      registeredTools: "зарегистрированных тулов",
      modalTitle: "Вставить и протестировать письмо LinkedIn Alert",
      modalDesc:
        "Вызывает /api/webhooks/email → MCP parse_linkedin_email_alert → Scorer Agent → Радар.",
      loadSampleEmail: "Загрузить пример письма LinkedIn IB/PE",
      subjectPlaceholder: "Тема письма",
      bodyPlaceholder:
        "Вставьте текст пересланного письма LinkedIn Job Alert со ссылками на вакансии...",
      parsingBtn: "Запуск MCP + Scorer...",
      parseBtn: "Распарсить и оценить через MCP",
      gmailBridgeTitle: "Связка Gmail → LinkedIn Job Alerts",
      gmailBridgeDesc:
        "Автоматически принимает письма LinkedIn Job Alerts из Gmail через Apps Script → /api/webhooks/email → MCP parse_linkedin_email_alert → ИИ-скоринг.",
      gmailSyncNow: "Синхронизировать Gmail",
      gmailSyncing: "Синхронизация Gmail...",
      gmailConnected: "Мост подключён",
      gmailTimerOnly: "Работа по таймеру Apps Script",
      gmailWebhookReady: "Вебхук активен",
      gmailRolesImported: "вакансий из Gmail / LinkedIn в Радаре",
      gmailEndpointLabel: "URL входящего вебхука",
      gmailSyncSuccess: "Синхронизация Gmail завершена",
    },
    billing: {
      title: "Биллинг и тариф",
      subtitle:
        "Отслеживайте лимиты использования и переходите на FinSniper Pro через Stripe Test Mode.",
      currentPlan: "Текущий тариф",
      checkoutSuccess:
        "Оплата Stripe Checkout завершена! Как только вебхук checkout.session.completed будет доставлен, ваш аккаунт автоматически обновится до Pro.",
      checkoutCanceled: "Оплата отменена. Вы остаётесь на тарифе Free.",
      webhookWarning:
        "STRIPE_WEBHOOK_SECRET всё ещё заглушка. Оплата работает в Test Mode, а после подключения вебхука (/api/webhooks/stripe) статус Pro будет обновляться автоматически.",
      activeSourcesUsage: "Активные источники",
      aiGenUsage: "Генерации AI Outreach",
      freeBullets: [
        "До 3 активных RSS / ATS источников",
        "До 5 генераций AI Outreach всего",
        "Ручные сканы MCP-радара и ИИ-скоринг",
      ],
      proBullets: [
        "Безлимитные RSS, RSS.app и ATS-доски",
        "Безлимитные Cover Letter, Cold DM и B2B-питчи",
        "Автоматические Telegram-алерты для вакансий 8+",
      ],
      stripeTestMode: "Stripe Test Mode",
      redirecting: "Переход в Stripe...",
      alreadyPro: "У вас активен тариф FinSniper Pro",
      configureStripe: "Настройте ключи Stripe в .env.local",
      upgradeBtn: "Перейти на Pro ($29/мес)",
    },
    creator: {
      eyebrow: "Создано практикующим хедхантером",
      name: "Темур Яхшиев",
      role: "Специалист по Executive Search · Moonwalk Recruitment Solutions",
      description:
        "FinSniper AI вырос из ежедневной практики Executive Search в европейском Investment Banking, M&A и Private Equity — чтобы отделять прямые роли от агентского шума и раньше замечать движения на рынке.",
      cta: "Профиль и контакты",
      footerCredit: "Создал Темур Яхшиев",
    },
  },

  uz: {
    common: {
      brandSub: "MCP + Agentlar",
      logIn: "Kirish",
      getStarted: "Boshlash",
      free: "FREE",
      pro: "PRO",
      candidate: "Nomzod",
      headhunter: "Xedxanter",
      candidateMode: "Nomzod rejimi",
      headhunterMode: "Xedxanter rejimi",
      telegramChannel: "Telegram ogohlantirish kanali",
      telegramAlerts: "Telegram bildirishnomalar",
      signOut: "Chiqish",
      close: "Yopish",
      copy: "Nusxalash",
      copied: "Nusxalandi",
      save: "Saqlash",
      saving: "Saqlanmoqda...",
      active: "Faol",
      paused: "To'xtatilgan",
      unlimited: "Cheksiz",
      perMonth: "/ oy",
      all: "Barchasi",
      openDashboard: "Kabinet",
    },
    nav: {
      home: "Bosh sahifa",
      architecture: "Arxitektura",
      modes: "Nomzod va Xedxanter",
      pricing: "Tariflar",
      radarFeed: "Vakansiyalar radari",
      profileCv: "Profil va CV",
      sourcesMcp: "Manbalar va MCP",
      billingPlan: "To'lov va tarif",
    },
    landing: {
      badge: "IB · M&A · Private Equity · CorpDev uchun institutsional radar",
      heroTitlePrefix: "Eng kuchli ",
      heroTitleHighlight: "IB va Private Equity",
      heroTitleSuffix: " vakansiyalarini bozordan oldin toping",
      heroDesc:
        "FinSniper AI o'rnatilgan MCP-serverni jonli ATS bazalari, moliya RSS-lentalari va LinkedIn email-xabarlariga ulaydi — so'ng serverdagi Gemini AI agentlari har bir vakansiyani CV'ingiz bo'yicha baholaydi, kuchli outreach yozadi va 8+ mosliklarni darhol Telegramga yuboradi.",
      ctaPrimary: "FinSniper Radarni ishga tushirish",
      ctaTelegram: "Jonli Telegram kanal",
      stats: [
        { label: "MCP protokoli", value: "3 ta jonli vosita", sub: "RSS · ATS · Email" },
        { label: "AI agentlar zanjiri", value: "Scout → Scorer", sub: "Gemini 3.5 Flash" },
        { label: "Outreach rejimlari", value: "2 ta rejim", sub: "Nomzod va Xedxanter" },
        { label: "Ogohlantirish chegarasi", value: "8+ / 10 ball", sub: "Darhol Telegramga" },
      ],
      archEyebrow: "Ishlab chiqarish arxitekturasi",
      archTitle: "Haqiqiy MCP-server va ko'p agentli AI asosida qurilgan",
      features: [
        {
          title: "Standart MCP-server",
          desc: "@modelcontextprotocol/sdk yordamida /api/mcp da qurilgan: fetch_rss_jobs, fetch_ats_jobs (Greenhouse va Lever) va parse_linkedin_email_alert vositalari.",
        },
        {
          title: "Scout va Scorer AI agentlari",
          desc: "Serverdagi Gemini 3.5 Flash agentlari dublikatlarni olib tashlaydi, IB/M&A/PE/VC/CorpFin yo'nalishlariga ajratadi va CV bo'yicha 1–10 ball qo'yadi.",
        },
        {
          title: "Shaxsiylashtirilgan Outreach",
          desc: "Nomzodlar uchun aniq Cover Letter va 300 so'zgacha LinkedIn Cold DM — xedxanterlar uchun esa B2B Client Pitch va BD xabarlar yaratadi.",
        },
        {
          title: "Tezkor Telegram bildirishnomalar",
          desc: "8+/10 yuqori moslikdagi vakansiyalar kompaniya, yo'nalish, ball, AI xulosasi va to'g'ridan-to'g'ri havola bilan Telegramga yuboriladi.",
        },
      ],
      candTag: "Nomzod rejimi",
      candTitle: "Analitiklar, Associate va VP'lar uchun",
      candDesc:
        "CV'ingizni bir marta joylang. FinSniper har bir yangi IB, M&A, PE va CorpDev vakansiyasini DCF/LBO modellashtirish, bitim tajribasi va daraja bo'yicha baholab, tayyor murojaat yozib beradi.",
      candBullets: [
        "Har bir vakansiya bo'yicha kuchli tomonlar va kamchiliklar tahlili",
        "Institutsional IB/PE Cover Letter + LinkedIn Cold DM",
        "Ariza bosqichlari kuzatuvi (Yangi → Yuborildi → Suhbat)",
      ],
      hhTag: "Xedxanter / BD rejimi",
      hhTitle: "Moliya rekruterlari va agentliklari uchun",
      hhDesc:
        "Bir tugma bilan radarni B2B mijoz mandatlarini qidirishga o'tkazing. Hiring Manager va MD'lar uchun tayyor tijorat taklifi va LinkedIn BD xabarlarini bir klikda yarating.",
      hhBullets: [
        "Greenhouse, Lever va RSS orqali ochiq mandatlarni tezkor aniqlash",
        "B2B Client Pitch Email + Hiring Manager LinkedIn BD DM",
        "Shaxsiy RSS.app LinkedIn lentalari va email forward ulash imkoniyati",
      ],
      pricingEyebrow: "Shaffof SaaS tariflari",
      pricingTitle: "Bepul boshlang. O'sish bilan kengaytiring.",
      freeDesc: "MCP Radar va AI Scorer'ni sinab ko'rish uchun hamma narsa.",
      freeBullets: [
        "3 tagacha faol RSS / ATS manba",
        "Jami 5 ta AI Outreach generatsiyasi",
        "Qo'lda AI Radar skanerlash va jonli MCP Inspector",
        "Nomzod va Xedxanter rejimi almashinuvi",
      ],
      freeCta: "Bepul boshlash",
      proBadge: "Stripe Test Mode tayyor",
      proDesc: "Faol nomzodlar va professional rekruting jamoalari uchun to'liq quvvat.",
      proBullets: [
        "Cheksiz faol RSS, RSS.app va ATS bazalari",
        "Cheksiz Cover Letter, Cold DM va B2B pitchlar",
        "8+ mosliklar uchun avtomatik Telegram bildirishnomalar",
        "Ustuvor Cron skanerlar va LinkedIn email webhook",
      ],
      proCta: "Pro tarifiga o'tish ($29/oy)",
      footer:
        "FinSniper AI · Institutsional IB / M&A / Private Equity vakansiya va lid snayperi · MCP, Gemini 3.5 Flash, Supabase va Stripe",
    },
    login: {
      authBadge: "Supabase Auth",
      titleSignUp: "FinSniper hisobini yarating",
      titleSignIn: "Radaringizga kiring",
      descSignUp:
        "Bepul asosiy moliya RSS va ATS manbalari avtomatik tarzda ulanadi.",
      descSignIn:
        "IB / M&A / PE radaringiz, AI baholash va outreach paneliga kiring.",
      tabSignIn: "Kirish",
      tabSignUp: "Ro'yxatdan o'tish",
      emailLabel: "Ishchi yoki shaxsiy Email",
      passwordLabel: "Parol",
      passwordPlaceholder: "Kamida 6 ta belgi",
      submittingSignUp: "Hisob yaratilmoqda...",
      submittingSignIn: "Kirilmoqda...",
      btnSignUp: "Hisob yaratish",
      btnSignIn: "Kirish",
      signupInfo:
        "Hisob yaratildi! Tasdiqlash uchun pochtangizni tekshiring yoki tezkor kirish uchun Supabase Auth sozlamalarida Confirm Email ni o'chiring.",
      loading: "Avtorizatsiya yuklanmoqda...",
    },
    radar: {
      title: "AI vakansiyalar radari",
      subtitle:
        "/api/mcp + Gemini 3.5 Flash orqali jonli IB, M&A, Private Equity va CorpDev imkoniyatlari",
      runScan: "AI Radarni ishga tushirish",
      scanStages: [
        "MCP-serverga murojaat (/api/mcp)...",
        "Scout agenti filtrlash va dublikatlarni tozalash...",
        "Scorer agenti CV mosligini tahlil qilmoqda...",
        "8+ Telegram bildirishnomalar yuborilmoqda...",
      ],
      missingCvText:
        'CV / Rekruter bio maydoni bo\'sh. Aniq 1–10 AI baholash uchun CV kiriting (yoki "Demo IB Analyst CV yuklash" tugmasini bosing).',
      setupProfile: "Profilni sozlash →",
      kpiTotal: "Topilgan vakansiyalar",
      kpiHighMatch: "Yuqori moslik (8+)",
      kpiAppliedCand: "Yuborildi / Suhbat",
      kpiAppliedHh: "Pitch yuborildi",
      kpiOutreach: "Yaratilgan Outreach",
      allStatuses: "Barcha holatlar",
      searchPlaceholder: "Kompaniya, lavozim qidirish...",
      emptyTitleFirst: "Radar birinchi skanerlashga tayyor",
      emptyTitleFiltered: "Joriy filtrlar bo'yicha vakansiyalar topilmadi",
      emptyDescFirst:
        'MCP-server orqali jonli IB, M&A, PE va Finance vakansiyalarini yuklash hamda Gemini bilan baholash uchun yuqoridagi "AI Radarni ishga tushirish" tugmasini bosing.',
      emptyDescFiltered:
        "Qidiruv so'zini tozalang, minimal ballni pasaytiring yoki boshqa toifani tanlang.",
      alerted: "Telegramda",
      defaultVerdict: "To'liq AI tahlili va outreach yaratish uchun bosing.",
      viewOutreach: "Outreach'ni ko'rish",
      analyzeOutreach: "Tahlil va Outreach",
      scoreLabel: "Ball",
      openPosting: "Asl vakansiyani ochish",
      statusPrefix: "Holat",
      aiVerdictTitle: "AI moslik xulosasi",
      strengthsTitle: "Kuchli tomonlar",
      gapsTitle: "Ehtimoliy bo'shliqlar",
      noStrengths: "Kuchli tomonlar ko'rsatilmagan.",
      noGaps: "Jiddiy kamchiliklar aniqlanmadi.",
      outreachTitleCand: "Nomzod uchun Outreach agenti",
      outreachTitleHh: "Xedxanter uchun B2B Outreach agenti",
      outreachDescCand:
        "Institutsional Cover Letter + LinkedIn Cold DM (300 so'zgacha) yaratadi.",
      outreachDescHh:
        "B2B Client Pitch Email + Hiring Manager uchun LinkedIn BD DM (300 so'zgacha) yaratadi.",
      generating: "Yaratilmoqda...",
      regenerateOutreach: "Qayta yaratish",
      generateOutreach: "Outreach yaratish",
      coverLetterLabel: "Moslashtirilgan Cover Letter",
      clientPitchLabel: "Mijoz uchun B2B Pitch Email",
      coldDmLabel: "Rekruter / VP uchun LinkedIn Cold DM",
      bdDmLabel: "Hiring Manager uchun LinkedIn BD DM",
      charsLabel: "so'z / maks. 300",
      clearRadar: "Radarni tozalash",
      clearingRadar: "Tozalanmoqda...",
      clearConfirm: "Radardagi barcha eski vakansiyalarni o'chirasizmi? Bu amalni ortga qaytarib bo'lmaydi.",
      clearedSuccess: "Eski vakansiyalar o'chirildi. Yangi qidiruv uchun «AI Radarni ishga tushirish» tugmasini bosing.",
      deleteJob: "Vakansiyani o'chirish",
      regionEu: "Faqat Yevropa",
      regionGlobal: "Global",
      hideAgencies: "Agentliklarni yashirish / Faqat to'g'ridan-to'g'ri",
      agencyBadge: "Agency",
      directBadge: "Direct",
      markAsAgency: "Agentlik deb belgilash",
      markAsDirect: "To'g'ridan-to'g'ri ish beruvchi",
      addFilterBtn: "+ Filtr",
      locationsLabel: "Hududlar",
      keywordsLabel: "Teglar",
      hiddenByStopWords: "stop-so'zlar bilan yashirildi",
      showHidden: "Ko'rsatish",
      hideExcluded: "Yashirish",
      filtersModalTitle: "Shaxsiy filtrlar boshqaruvi",
      filtersModalSubtitle:
        "Agentliklar, stop-so'zlar, hududlar va yo'nalishlarni darhol qo'shing va o'zgartiring.",
      secAgenciesTitle: "Shaxsiy agentliklar / Bloklangan kompaniyalar",
      secAgenciesHint:
        "{count}+ Yevropa IB/M&A/PE rekruting agentliklari allaqachon o'rnatilgan. Qo'shilgan kompaniyalarning barcha vakansiyalari avtomatik belgilanadi.",
      secAgenciesPlaceholder: "Agentlik nomini kiriting va Enter bosing...",
      secExcludeTitle: "Stop-so'zlar (Exclude Keywords)",
      secExcludeHint:
        "Sarlavha yoki tavsifida ushbu so'zlar bor vakansiyalarni darhol yashiradi (Telegramga ham yubormaydi).",
      secExcludePlaceholder: "Masalan, Internship, Audit, Tax, Sales",
      secLocationsTitle: "Hududlar va mintaqalar",
      secLocationsHint:
        "Radar panelidagi tezkor hudud tugmalarini qo'shadi yoki o'chiradi.",
      secLocationsPlaceholder: "Masalan, London, Germany, DACH, Benelux",
      secKeywordsTitle: "Ustuvor kalit so'zlar / Yo'nalishlar",
      secKeywordsHint:
        "Sektorlar, bitim turlari va ko'nikmalar bo'yicha tezkor filtr tugmalari.",
      secKeywordsPlaceholder: "Masalan, TMT, Infrastructure, LBO, Coverage",
      emptyTagList: "Hozircha teglar qo'shilmagan.",
      saveFiltersBtn: "Saqlash va qo'llash",
      sourceAll: "Barcha manbalar",
      sourceGmail: "Gmail · LinkedIn",
      sourceAtsRss: "ATS va RSS",
      gmailBadge: "Gmail · LinkedIn",
      testEmailShort: "LinkedIn xatini sinash",
      statuses: {
        new: "Yangi",
        applied: "Yuborildi",
        interview: "Suhbat",
        rejected: "Rad etildi",
        archived: "Arxiv",
      },
    },
    profile: {
      title: "Profil va CV",
      subtitle:
        "Gemini AI baholash va xatlar yaratish uchun ish rejimi, maqsadli moliya lavozimlari hamda CV yoki rekruter bio'sini sozlang.",
      operatingMode: "Ish rejimi",
      candTitle: "Nomzod rejimi",
      candDesc:
        "Vakansiyalarni CV bo'yicha baholaydi va Cover Letter + LinkedIn Cold DM yozadi.",
      hhTitle: "Xedxanter / BD rejimi",
      hhDesc:
        "Vakansiyalarni B2B mandat sifatida ko'radi va Client Pitch + BD DM tayyorlaydi.",
      targetRolesLabel: "Maqsadli lavozimlar va kalit so'zlar",
      targetRolesPlaceholder:
        "Investment Banking Analyst, M&A Associate, Private Equity, Corporate Development",
      cvLabelCand: "CV / Rezyume matni",
      cvLabelHh: "Xedxanter / Agentlik bio'si",
      loadDemoCv: "Demo IB Analyst CV yuklash",
      loadDemoHh: "Demo Xedxanter bio yuklash",
      cvPlaceholder:
        "CV'ingiz, bitimlar tajribasi, DCF/LBO, ta'lim va tillarni kiriting...",
      savedSuccess:
        "Profil saqlandi. Scorer va Outreach agentlari endi ushbu ma'lumotlardan foydalanadi.",
      saveBtn: "Profilni saqlash",
    },
    sources: {
      title: "Manbalar va MCP-server",
      subtitle:
        "Jonli RSS-lentalar, ochiq Greenhouse/Lever ATS bazalari, LinkedIn email xabarlarini boshqaring va /api/mcp vositalarini tekshiring.",
      testEmailBtn: "LinkedIn Alert xatini sinash",
      configuredTitle: "Ulangan ma'lumot manbalari",
      activeLabel: "Faol",
      planLabel: "tarif",
      noSources: "Hozircha manbalar yo'q. Quyida RSS yoki ATS bazasini qo'shing.",
      addRssTitle: "LinkedIn'ni RSS.app / Maxsus RSS orqali ulash",
      addRssDesc:
        "MCP skanerlashga qo'shish uchun istalgan RSS.app LinkedIn URL yoki Atom/RSS XML havolasini joylang.",
      rssNamePlaceholder: "Lenta nomi (masalan, RSS.app orqali LinkedIn IB)",
      addRssBtn: "Maxsus RSS qo'shish",
      rssAddedSuccess: "Maxsus RSS lentasi muvaffaqiyatli qo'shildi.",
      addAtsTitle: "Greenhouse / Lever ATS bazasini qo'shish",
      addAtsDesc:
        "Kompaniyaning ochiq ATS JSON API'sidan to'g'ridan-to'g'ri moliya va M&A vakansiyalarini kuzating.",
      atsSlugPlaceholder: "Kompaniya slug'i (masalan, carta, chime)",
      atsNamePlaceholder: "Ko'rinadigan nom (ixtiyoriy)",
      addAtsBtn: "ATS bazasini qo'shish",
      atsAddedPrefix: "ATS bazasi qo'shildi",
      euPresetsLabel: "Yevropa moliya bazalarini tez qo'shish:",
      inspectTitlePrefix: "Vositalarni tekshirish:",
      inspectTitleSuffix: "",
      inspectDesc:
        "lib/mcp-client.ts orqali jonli MCP-serverga tools/list yuboradi va ro'yxatdan o'tgan JSON sxemalarni ko'rsatadi.",
      inspectBtn: "/api/mcp vositalarini tekshirish",
      inspectingBtn: "MCP so'ralmoqda...",
      connectedTo: "Ulandi:",
      registeredTools: "ta ro'yxatdan o'tgan vosita",
      modalTitle: "LinkedIn Alert xatini joylash va sinash",
      modalDesc:
        "/api/webhooks/email → MCP parse_linkedin_email_alert → Scorer Agent → Radar zanjirini ishga tushiradi.",
      loadSampleEmail: "Namuna LinkedIn IB/PE xatini yuklash",
      subjectPlaceholder: "Xat mavzusi",
      bodyPlaceholder:
        "Vakansiya havolalari mavjud bo'lgan LinkedIn Job Alert xati matnini joylang...",
      parsingBtn: "MCP + Scorer ishlamoqda...",
      parseBtn: "MCP orqali ajratish va baholash",
      gmailBridgeTitle: "Gmail → LinkedIn Job Alerts bog'lamasi",
      gmailBridgeDesc:
        "Gmail'dagi LinkedIn Job Alerts xatlarini Apps Script → /api/webhooks/email → MCP parse_linkedin_email_alert → AI Scorer orqali avtomatik yuklaydi.",
      gmailSyncNow: "Gmail'ni hozir sinxronlash",
      gmailSyncing: "Gmail sinxronlanmoqda...",
      gmailConnected: "Jonli ko'prik ulangan",
      gmailTimerOnly: "Apps Script taymer rejimi",
      gmailWebhookReady: "Webhook faol",
      gmailRolesImported: "ta Gmail / LinkedIn vakansiyasi Radarda",
      gmailEndpointLabel: "Kiruvchi Webhook URL",
      gmailSyncSuccess: "Gmail sinxronizatsiyasi yakunlandi",
    },
    billing: {
      title: "To'lov va tarif",
      subtitle:
        "Foydalanish cheklovlarini kuzating va Stripe Test Mode orqali FinSniper Pro'ga o'ting.",
      currentPlan: "Joriy tarif",
      checkoutSuccess:
        "Stripe Checkout yakunlandi! Stripe webhook checkout.session.completed hodisasini yuborganidan so'ng hisobingiz avtomatik Pro'ga o'tadi.",
      checkoutCanceled: "To'lov bekor qilindi. Siz Free tarifida qoldingiz.",
      webhookWarning:
        "STRIPE_WEBHOOK_SECRET hali o'rnatilmagan. To'lov Test Mode da ishlaydi, webhook (/api/webhooks/stripe) ulangach Pro holati avtomatik sinxronlanadi.",
      activeSourcesUsage: "Faol manbalar",
      aiGenUsage: "AI Outreach generatsiyalari",
      freeBullets: [
        "3 tagacha faol RSS / ATS manba",
        "Jami 5 ta AI Outreach generatsiyasi",
        "Qo'lda MCP Radar skanerlash va AI baholash",
      ],
      proBullets: [
        "Cheksiz faol RSS, RSS.app va ATS bazalari",
        "Cheksiz Cover Letter, Cold DM va B2B pitchlar",
        "8+ mosliklar uchun avtomatik Telegram bildirishnomalar",
      ],
      stripeTestMode: "Stripe Test Mode",
      redirecting: "Stripe'ga yo'naltirilmoqda...",
      alreadyPro: "Siz FinSniper Pro tarifidasiz",
      configureStripe: ".env.local da Stripe kalitlarini sozlang",
      upgradeBtn: "Pro tarifiga o'tish ($29/oy)",
    },
    creator: {
      eyebrow: "Moliya sohasidagi amaliyotchi headhunter tomonidan yaratilgan",
      name: "Temur Yaxshiyev",
      role: "Executive Search mutaxassisi · Moonwalk Recruitment Solutions",
      description:
        "FinSniper AI Yevropadagi Investment Banking, M&A va Private Equity bozoridagi kundalik Executive Search tajribasidan kelib chiqib yaratilgan — bevosita ish beruvchilarni agentlik shovqinidan ajratish va yangi vakansiyalarni ertaroq ko‘rish uchun.",
      cta: "Shaxsiy profil",
      footerCredit: "Muallif: Temur Yaxshiyev",
    },
  },
};
