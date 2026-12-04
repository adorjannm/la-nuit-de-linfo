import type { Source } from '@/domain/types';

/**
 * Sources for The Human Body gallery (D6). Same rules as `planet.ts`: only primary or
 * reputable institutional sources, and every figure quoted in an exhibit must appear in
 * the linked document. The comment above each source lists the facts it backs.
 */
export const humanBodySources: Source[] = [
  {
    // Jinek, Chylinski, Fonfara, Hauer, Doudna, Charpentier, Science 337(6096):816–821
    // (online 28 June 2012; issue of 17 August 2012). A dual RNA guides Cas9 to cut target
    // DNA; the two RNAs can be engineered into a single guide RNA; the abstract points to the
    // potential for RNA-programmable genome editing.
    id: 'jinek-2012-science-cas9',
    title: 'A programmable dual RNA-guided DNA endonuclease in adaptive bacterial immunity',
    publisher: 'Science (AAAS); author manuscript in PubMed Central',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6286148/',
    published: '2012-06-28',
    accessed: '2026-12-04',
  },
  {
    // Nobel Prize in Chemistry 2020 to Emmanuelle Charpentier and Jennifer A. Doudna for the
    // development of a method for genome editing; CRISPR/Cas9 "genetic scissors" discovered in
    // 2012; a guide RNA takes Cas9 to the cut site; any DNA molecule can be cut at a
    // predetermined site; changing a gene now takes a few weeks (previously slow, sometimes
    // impossible); tracrRNA found in Streptococcus pyogenes; scissors recreated in a test tube;
    // use has exploded. In 2020: contributing to cancer immunotherapies, clinical trials for
    // sickle cell anaemia and beta thalassaemia, drought-tolerant crops; editing only in
    // specific tissues, since heritable editing of sex cells or embryos is prohibited; new
    // ethical issues. The poster prints no date (the PDF sits under 2022/06), so `published`
    // is omitted.
    id: 'kva-nobel-chemistry-2020-poster',
    title: 'The Nobel Prize 2020 in Chemistry — Genetic scissors: a tool for rewriting the code of life',
    publisher: 'The Royal Swedish Academy of Sciences',
    url: 'https://www.kva.se/app/uploads/2022/06/AffischChemistryENG2020.pdf',
    accessed: '2026-12-04',
  },
  {
    // 16 November 2023: Casgevy (exagamglogene autotemcel) authorised for sickle cell disease
    // and transfusion-dependent beta-thalassaemia, patients aged 12 and over; first licensed
    // medicine that uses CRISPR; bone marrow stem cells edited in a laboratory and infused back;
    // 28 of 29 eligible sickle cell patients free of severe pain crises for at least 12 months;
    // 39 of 42 thalassaemia patients without a red blood cell transfusion for at least 12 months.
    id: 'mhra-casgevy-2023',
    title:
      'MHRA authorises world-first gene therapy that aims to cure sickle-cell disease and transfusion-dependent β-thalassemia',
    publisher: 'Medicines and Healthcare products Regulatory Agency (MHRA), GOV.UK',
    url: 'https://www.gov.uk/government/news/mhra-authorises-world-first-gene-therapy-that-aims-to-cure-sickle-cell-disease-and-transfusion-dependent-thalassemia',
    published: '2023-11-16',
    accessed: '2026-12-04',
  },
  {
    // 8 December 2023: Casgevy and Lyfgenia approved; Casgevy is the first FDA-approved therapy
    // using CRISPR/Cas9, for sickle cell disease in patients 12 and older with recurrent
    // vaso-occlusive crises; about 100,000 people in the US have sickle cell disease.
    id: 'fda-casgevy-lyfgenia-2023',
    title: 'FDA Approves First Gene Therapies to Treat Patients with Sickle Cell Disease',
    publisher: 'U.S. Food and Drug Administration (FDA)',
    url: 'https://www.fda.gov/news-events/press-announcements/fda-approves-first-gene-therapies-treat-patients-sickle-cell-disease',
    published: '2023-12-08',
    accessed: '2026-12-04',
  },
  {
    // KJ, an infant with severe CPS1 deficiency (a urea cycle disorder), first dosed in late
    // February 2025 at six to seven months of age, follow-up doses in March and April 2025;
    // personalised CRISPR base-editing therapy delivered by lipid nanoparticles to the liver;
    // designed and manufactured within six months by CHOP and Penn Medicine; published in the
    // New England Journal of Medicine; NIH Somatic Cell Genome Editing Program support.
    id: 'chop-personalized-crispr-kj-2025',
    title:
      'World’s First Patient Treated with Personalized CRISPR Gene Editing Therapy at Children’s Hospital of Philadelphia',
    publisher: 'Children’s Hospital of Philadelphia (CHOP)',
    url: 'https://www.chop.edu/news/worlds-first-patient-treated-personalized-crispr-gene-editing-therapy-childrens-hospital',
    published: '2025-05-15',
    accessed: '2026-12-04',
  },
  {
    // One year on (February 2026): KJ walking and talking; three infusions February–April 2025
    // with no serious side effects; the treatment is not a cure; long-term monitoring continues;
    // umbrella trials beyond one-patient treatments are being designed. The page itself dates
    // the first dose to February 2026; it was February 2025 (see the 2025 release above).
    id: 'chop-kj-one-year-2026',
    title:
      'One-Year Anniversary of World’s First Personalized CRISPR Gene Therapy for Child with Rare Genetic Disease',
    publisher: 'Children’s Hospital of Philadelphia (CHOP)',
    url: 'https://www.chop.edu/news/one-year-anniversary-worlds-first-personalized-crispr-gene-therapy-child-rare-genetic-disease',
    published: '2026-02-24',
    accessed: '2026-12-04',
  },
  {
    // 23 February 2026: draft guidance on a "plausible mechanism" framework for individualised
    // therapies (genome editing, RNA-based therapies) when randomised trials are not feasible;
    // a product targeting different mutations in a single gene could be included in a single
    // application. The guidance page still listed it as a draft when accessed.
    id: 'fda-plausible-mechanism-framework-2026',
    title:
      'FDA Launches Framework for Accelerating Development of Individualized Therapies for Ultra-Rare Diseases',
    publisher: 'U.S. Food and Drug Administration (FDA)',
    url: 'https://www.fda.gov/news-events/press-announcements/fda-launches-framework-accelerating-development-individualized-therapies-ultra-rare-diseases',
    published: '2026-02-23',
    accessed: '2026-12-04',
  },
  {
    // At least 43 million NCD deaths in 2021, equivalent to 75% of non-pandemic-related deaths;
    // 18 million before age 70; main groups cardiovascular diseases, cancers, chronic
    // respiratory diseases, diabetes; tobacco, physical inactivity, harmful use of alcohol,
    // unhealthy diets and air pollution raise the risk; low-cost solutions exist to reduce
    // the common modifiable risk factors.
    id: 'who-ncd-fact-sheet-2025',
    title: 'Noncommunicable diseases — Fact sheet',
    publisher: 'World Health Organization (WHO)',
    url: 'https://www.who.int/news-room/fact-sheets/detail/noncommunicable-diseases',
    published: '2025-09-25',
    accessed: '2026-12-04',
  },
  {
    // UHC service coverage index rose from 54 to 71 between 2000 and 2023; progress slowed since
    // 2015; about 4.6 billion people not fully covered by essential health services in 2023;
    // 2.1 billion faced financial hardship in 2022, including 1.6 billion living in poverty or
    // pushed deeper into it by out-of-pocket health expenses; recommends publicly funded prepaid
    // coverage, less out-of-pocket spending and stronger primary health care.
    id: 'who-uhc-fact-sheet-2025',
    title: 'Universal health coverage (UHC) — Fact sheet',
    publisher: 'World Health Organization (WHO)',
    url: 'https://www.who.int/news-room/fact-sheets/detail/universal-health-coverage-(uhc)',
    published: '2025-12-05',
    accessed: '2026-12-04',
  },
  {
    // Projected shortfall of 11 million health workers by 2030, mostly in low- and
    // lower-middle-income countries. The page shows no publication date.
    id: 'who-health-workforce-topic',
    title: 'Health workforce — Health topic',
    publisher: 'World Health Organization (WHO)',
    url: 'https://www.who.int/health-topics/health-workforce',
    accessed: '2026-12-04',
  },
];
