/**
 * CDA × IA — Base de connaissances sourcée (style RAG local)
 * Chiffres, ressources, recruteurs et roadmap vérifiables.
 * Dernière collecte : juillet 2026
 * Toujours vérifier les sources officielles avant citation publique.
 */
const MARKET = {
  meta: {
    updated: "2026-07",
    disclaimer:
      "Les chiffres sont issus de sources publiques citées. Ils évoluent. Ce n’est pas une promesse d’emploi ni un conseil en immigration."
  },

  /* --- Titre CDA officiel --- */
  certification: {
    title: "TP — Concepteur développeur d'applications",
    code: "RNCP37873",
    level: "Niveau 6 (équivalent bac+3/4)",
    certificateur: "Ministère du Travail",
    validUntil: "18/12/2028",
    url: "https://www.francecompetences.fr/recherche/rncp/37873/",
    blocks: [
      {
        id: "BC01",
        title: "Développer une application sécurisée",
        focus: "Composants, interfaces, sécurité dès le développement"
      },
      {
        id: "BC02",
        title: "Concevoir et développer une application sécurisée organisée en couches",
        focus: "Architecture multicouche, conception, API, BDD"
      },
      {
        id: "BC03",
        title: "Préparer le déploiement d'une application sécurisée",
        focus: "Livraison, environnement, qualité, mise en production"
      }
    ]
  },

  /* --- Chiffres France (Apec) --- */
  france: {
    figures: [
      {
        value: "305 800",
        label: "Recrutements de cadres prévus en 2026",
        detail: "+4 % vs 2025",
        source: "Apec — Prévisions de recrutements de cadres 2026",
        url: "https://corporate.apec.fr/home/nos-etudes/toutes-nos-etudes/previsions-de-recrutements-de-cadres-2026.html"
      },
      {
        value: "61 160",
        label: "Recrutements de cadres informaticiens prévus en 2026",
        detail: "1re fonction cadre la plus recrutée (+4 %)",
        source: "Apec / Le Monde Informatique",
        url: "https://www.apec.fr/tendances-emploi-cadre/recrutement-et-pratiques-rh/quels-sont-les-cadres-qui-seront-les-plus-recrutes-en-2026-.html"
      },
      {
        value: "294 500",
        label: "Recrutements de cadres réalisés en 2025",
        detail: "−3 % vs 2024 (marché encore sous le pic 2023)",
        source: "Apec 2026",
        url: "https://corporate.apec.fr/home/nos-etudes/toutes-nos-etudes/previsions-de-recrutements-de-cadres-2026.html"
      },
      {
        value: "Cybersécurité + IA + digital",
        label: "Moteurs de demande IT cités par l’Apec",
        detail: "Transformation digitale, cyber, montée de l’IA",
        source: "Apec 2026",
        url: "https://www.apec.fr/tendances-emploi-cadre/recrutement-et-pratiques-rh/quels-sont-les-cadres-qui-seront-les-plus-recrutes-en-2026-.html"
      }
    ],
    salariesNote:
      "Stack Overflow Developer Survey 2025 (compensation médiane brute, USD, répondants FR) : full-stack ≈ 58 000 $, back-end ≈ 72 000 $, architecture ≈ 81 000 $. À convertir et pondérer (région, expérience, avantages). Source : survey.stackoverflow.co/2025/work/",
    rome: {
      code: "M1805",
      title: "Études et développement informatique",
      url: "https://www.francetravail.fr/candidat/decouvrir-le-marche-du-travail/le-rome.html"
    }
  },

  /* --- Europe --- */
  europe: {
    figures: [
      {
        value: "Digital Decade 2030",
        label: "Objectif UE : 20 millions de spécialistes ICT",
        detail: "L’UE signale un déficit structurel de compétences numériques",
        source: "Commission européenne — Digital Decade",
        url: "https://digital-strategy.ec.europa.eu/en/policies/europes-digital-decade"
      },
      {
        value: "Blue Card UE",
        label: "Voie de mobilité pour profils qualifiés",
        detail: "Conditions de diplôme + salaire selon le pays d’accueil",
        source: "Commission européenne — EU Blue Card",
        url: "https://immigration-portal.ec.europa.eu/blue-card_en"
      }
    ],
    hubs: [
      { city: "Paris / Île-de-France", note: "Plus grand volume d’offres cadres IT en France (Apec)" },
      { city: "Lyon / Auvergne-Rhône-Alpes", note: "Forte demande développement & projets IT" },
      { city: "Berlin / Allemagne", note: "Écosystème startup + industrie, salaires médians élevés (SO Survey)" },
      { city: "Amsterdam / Pays-Bas", note: "Tech internationale, anglais courant souvent requis" },
      { city: "Lisbonne / Portugal", note: "Hub remote-friendly, fiscalité spécifique à vérifier" }
    ]
  },

  /* --- Canada --- */
  canada: {
    figures: [
      {
        value: "NOC 21232",
        label: "Software developers and programmers",
        detail: "Code professionnel officiel (Job Bank / ESDC)",
        source: "Job Bank Canada",
        url: "https://www.jobbank.gc.ca/outlookreport/occupation/22544"
      },
      {
        value: "14 600",
        label: "Ouvertures projetées 2024–2033 (systems developers/programmers)",
        detail: "≈ 1 460 / an — marché national globalement équilibré",
        source: "COPS — ESDC Canada",
        url: "https://occupations.esdc.gc.ca/sppc-cops/occupationsummarydetail.jsp?lang=eng&tid=89"
      },
      {
        value: "Limited (Ontario 2025–27)",
        label: "Perspectives régionales parfois tendues",
        detail: "Ontario : outlook Limited (restructuration tech récente)",
        source: "Job Bank / Ontario Labour Market",
        url: "https://www.jobbank.gc.ca/outlookreport/occupation/22544"
      }
    ],
    skillsInDemand: ["Java", "JavaScript", "SQL", "Git", "Agile", "Cloud"],
    note: "Le Canada n’est pas un eldorado automatique : perspectives variables selon la province. Vérifier Express Entry / programmes provinciaux sur Immigration, Refugees and Citizenship Canada."
  },

  /* --- Recruteurs & plateformes réels --- */
  recruiters: {
    france: [
      { name: "Apec", type: "Emploi cadres", url: "https://www.apec.fr/", note: "Offres cadres IT, études marché" },
      { name: "France Travail", type: "Service public", url: "https://www.francetravail.fr/", note: "Offres + ROME M1805" },
      { name: "Welcome to the Jungle", type: "Job board", url: "https://www.welcometothejungle.com/fr", note: "Startups & scale-ups, culture d’entreprise" },
      { name: "LinkedIn Jobs", type: "Réseau", url: "https://www.linkedin.com/jobs/", note: "Visible partout FR/EU/CA" },
      { name: "Malt", type: "Freelance", url: "https://www.malt.fr/", note: "Missions freelance tech" },
      { name: "Indeed France", type: "Job board", url: "https://fr.indeed.com/", note: "Volume large, filtrer avec soin" }
    ],
    esn: [
      { name: "Capgemini", url: "https://www.capgemini.com/fr-fr/carrieres/", note: "Grande ESN — volumes FR variables selon conjoncture" },
      { name: "Sopra Steria", url: "https://www.soprasteria.fr/carrieres", note: "Banque, secteur public, digital" },
      { name: "Accenture", url: "https://www.accenture.com/fr-fr/careers", note: "Conseil + tech" },
      { name: "CGI", url: "https://www.cgi.com/france/fr-fr/carrieres", note: "ESN internationale, forte présence FR" },
      { name: "Atos / Eviden", url: "https://atos.net/fr/carrieres", note: "Cloud, cyber, calcul — contexte de transformation" }
    ],
    europe: [
      { name: "EURES", url: "https://eures.europa.eu/", note: "Portail emploi européen officiel" },
      { name: "Stack Overflow Jobs / Talent", url: "https://stackoverflow.co/talent/", note: "Profils tech internationaux" },
      { name: "Otta / Wellfound", url: "https://wellfound.com/", note: "Startups EU & remote" }
    ],
    canada: [
      { name: "Job Bank", url: "https://www.jobbank.gc.ca/", note: "Portail officiel du gouvernement canadien" },
      { name: "Indeed Canada", url: "https://ca.indeed.com/", note: "Volume d’offres élevé" },
      { name: "LinkedIn Canada", url: "https://www.linkedin.com/jobs/", note: "Réseau + offres" },
      { name: "IRCC", url: "https://www.canada.ca/fr/immigration-refugies-citoyennete.html", note: "Immigration — source officielle uniquement" }
    ]
  },

  /* --- Roadmap réelle alignée RNCP + marché --- */
  roadmap: [
    {
      phase: "0–3 mois",
      title: "Fondations (alignées BC01)",
      items: [
        "HTML, CSS, JavaScript ES6 — pratique quotidienne",
        "Git + GitHub (commits propres, README)",
        "Un langage serveur (Java, C# ou PHP selon votre centre)",
        "SQL de base + une API REST simple"
      ]
    },
    {
      phase: "3–6 mois",
      title: "Conception sécurisée (BC01 → BC02)",
      items: [
        "Architecture en couches (présentation / métier / données)",
        "Authentification (sessions ou JWT) + bonnes pratiques OWASP Top 10",
        "Tests unitaires + revue de code (y compris code assisté par IA)",
        "Premier projet full-stack déployé (URL publique)"
      ]
    },
    {
      phase: "6–12 mois",
      title: "Déploiement & professionnalisation (BC03)",
      items: [
        "Docker de base + pipeline CI (GitHub Actions)",
        "Stage / alternance / 1er CDI ou mission ESN",
        "Portfolio : 2–3 projets finis + démo vidéo 90 s",
        "Veille : Apec, WTTJ, LinkedIn — 2 candidatures ciblées / semaine"
      ]
    },
    {
      phase: "Année 2–3",
      title: "Différenciation marché",
      items: [
        "Spécialisation : cloud, cyber, IA applicative ou DevOps",
        "Certification cloud optionnelle (AWS / Azure / GCP free tier)",
        "Contribution open source ou projet métier avec données réelles",
        "Réseau : meetups, alumni, 1 entretien informatif / mois"
      ]
    },
    {
      phase: "International (optionnel)",
      title: "Europe ou Canada — après base solide",
      items: [
        "Anglais technique B2 minimum (documentation + entretien)",
        "Europe : EURES + Blue Card selon pays",
        "Canada : Job Bank NOC 21232 + IRCC (pas de raccourci)",
        "Ne partez pas sans 12–24 mois d’expérience pro crédible"
      ]
    }
  ],

  /* --- Ressources officielles / fiables --- */
  resources: [
    { title: "France Compétences — RNCP37873", url: "https://www.francecompetences.fr/recherche/rncp/37873/", region: "FR", type: "Officiel" },
    { title: "Apec — Prévisions cadres 2026", url: "https://corporate.apec.fr/home/nos-etudes/toutes-nos-etudes/previsions-de-recrutements-de-cadres-2026.html", region: "FR", type: "Étude" },
    { title: "Apec — Emploi cadres IT", url: "https://www.apec.fr/", region: "FR", type: "Emploi" },
    { title: "France Travail — offres & ROME", url: "https://www.francetravail.fr/", region: "FR", type: "Emploi" },
    { title: "CNIL — RGPD", url: "https://www.cnil.fr/fr/reglement-europeen-protection-donnees", region: "FR", type: "Juridique" },
    { title: "OWASP Top 10", url: "https://owasp.org/www-project-top-ten/", region: "INT", type: "Sécurité" },
    { title: "MDN Web Docs", url: "https://developer.mozilla.org/fr/", region: "INT", type: "Tech" },
    { title: "Stack Overflow Developer Survey 2025", url: "https://survey.stackoverflow.co/2025/", region: "INT", type: "Étude" },
    { title: "Welcome to the Jungle", url: "https://www.welcometothejungle.com/fr", region: "FR", type: "Emploi" },
    { title: "Malt", url: "https://www.malt.fr/", region: "FR", type: "Freelance" },
    { title: "EURES — emploi Europe", url: "https://eures.europa.eu/", region: "EU", type: "Emploi" },
    { title: "EU Digital Decade", url: "https://digital-strategy.ec.europa.eu/en/policies/europes-digital-decade", region: "EU", type: "Politique" },
    { title: "EU Blue Card", url: "https://immigration-portal.ec.europa.eu/blue-card_en", region: "EU", type: "Mobilité" },
    { title: "Job Bank Canada", url: "https://www.jobbank.gc.ca/", region: "CA", type: "Emploi" },
    { title: "Job Bank — Software developers outlook", url: "https://www.jobbank.gc.ca/outlookreport/occupation/22544", region: "CA", type: "Étude" },
    { title: "IRCC — Immigration Canada", url: "https://www.canada.ca/fr/immigration-refugies-citoyennete.html", region: "CA", type: "Officiel" },
    { title: "GitHub Skills", url: "https://skills.github.com/", region: "INT", type: "Formation" },
    { title: "Docker Docs", url: "https://docs.docker.com/", region: "INT", type: "Tech" }
  ]
};
