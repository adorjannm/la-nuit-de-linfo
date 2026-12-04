import type { Source } from '@/domain/types';

/**
 * Sources for the Health gallery (H1–H4 and the Research Pipeline). Same rules as `planet.ts`:
 * primary or reputable institutional sources only, and every fact an exhibit states must be on
 * the linked page. The comment above each entry lists the facts it backs, as read on 2026-12-04.
 * IDs carry a `health-` prefix so they never collide with sources other galleries add.
 */
export const healthSources: Source[] = [
  // ── H1 Routine livestock antibiotics ──────────────────────────────────────────────────────
  {
    // Since 28 January 2022 Regulation (EU) 2019/6 applies: a ban on the preventive use of
    // antimicrobials in groups of animals, restrictions on metaphylactic use, and a ban on using
    // antimicrobials to promote growth. The feed-additive prohibition of antibiotics as growth
    // promoters has been effective since 1 January 2006.
    id: 'health-ec-vet-medicines-faq',
    title: 'Frequently asked questions (FAQs) on the EU regulation on veterinary medicines',
    publisher: 'European Commission, Directorate-General for Health and Food Safety',
    url: 'https://food.ec.europa.eu/animals/animal-health/veterinary-medicines/questions-and-answers_en',
    accessed: '2026-12-04',
  },
  {
    // Guidance for Industry #213: eliminating growth-promotion use of medically important
    // antimicrobials and bringing feed or water products under veterinary oversight; GFI #263
    // brings the products still sold over the counter under veterinary oversight.
    id: 'health-fda-antimicrobial-policies-animals',
    title: 'FDA Policies: Antimicrobial Drugs for Animals',
    publisher: 'U.S. Food and Drug Administration (FDA)',
    url: 'https://www.fda.gov/animal-veterinary/antimicrobial-resistance/fda-policies-antimicrobial-drugs-animals',
    accessed: '2026-12-04',
  },
  {
    // Antimicrobials are used in people, animals and plants; their misuse and overuse drive the
    // development of drug-resistant pathogens; the Global Action Plan works through a One Health
    // approach. Fact sheet dated 16 July 2026.
    id: 'health-who-amr-fact-sheet',
    title: 'Antimicrobial resistance — Fact sheet',
    publisher: 'World Health Organization (WHO)',
    url: 'https://www.who.int/news-room/fact-sheets/detail/antimicrobial-resistance',
    published: '2026-07-16',
    accessed: '2026-12-04',
  },
  {
    // Joint FAO, UNEP, WHO and WOAH release: political declaration at the UN General Assembly
    // high-level meeting; target to cut the estimated 4.95 million human deaths associated with
    // AMR each year by 10% by 2030; commitment to meaningfully reduce the quantity of
    // antimicrobials used globally in agri-food systems by 2030; UNEP's Executive Director says
    // the environment plays a significant role in the development, spread and transmission of AMR.
    id: 'health-unga-amr-declaration-2024',
    title: 'World leaders commit to decisive action on antimicrobial resistance',
    publisher: 'World Health Organization (WHO), with FAO, UNEP and WOAH',
    url: 'https://www.who.int/news/item/26-09-2024-world-leaders-commit-to-decisive-action-on-antimicrobial-resistance',
    published: '2024-09-26',
    accessed: '2026-12-04',
  },

  // ── H2 Animal-based medical research ──────────────────────────────────────────────────────
  {
    // EU legislation on animals in science: the first directive was replaced by Directive
    // 2010/63/EU; built on the Three Rs (replacement, reduction, refinement), applied when
    // animals are still needed in research and testing; EU law sets a final goal of full
    // replacement of animals.
    id: 'health-ec-animals-in-science',
    title: 'Animals in science',
    publisher: 'European Commission, Directorate-General for Environment',
    url: 'https://environment.ec.europa.eu/topics/chemicals/animals-science_en',
    accessed: '2026-12-04',
  },
  {
    // EMA supports the 3Rs in medicine testing; where animal testing is still needed, studies
    // should be designed to reduce and refine animal use; new approach methodologies include in
    // vitro (cell-based) systems and computer modelling.
    id: 'health-ema-ethical-animal-use',
    title: 'Ethical use of animals in medicine testing',
    publisher: 'European Medicines Agency (EMA)',
    url: 'https://www.ema.europa.eu/en/human-regulatory-overview/research-development/ethical-use-animals-medicine-testing',
    accessed: '2026-12-04',
  },
  {
    // 10 April 2025: animal testing requirements for monoclonal antibodies and other drugs to be
    // reduced, refined or potentially replaced with human-relevant methods such as AI-based
    // computational models, organoid toxicity testing and human organ model-based lab testing;
    // published with a "Roadmap to Reducing Animal Testing in Preclinical Safety Studies".
    id: 'health-fda-animal-testing-roadmap-2025',
    title: 'FDA Announces Plan to Phase Out Animal Testing Requirement for Monoclonal Antibodies and Other Drugs',
    publisher: 'U.S. Food and Drug Administration (FDA)',
    url: 'https://www.fda.gov/news-events/press-announcements/fda-announces-plan-phase-out-animal-testing-requirement-monoclonal-antibodies-and-other-drugs',
    published: '2025-04-10',
    accessed: '2026-12-04',
  },

  // ── H3 Health wearables ───────────────────────────────────────────────────────────────────
  {
    // Survey of June 2019: roughly one in five US adults (21%) regularly wear a smartwatch or
    // fitness tracker; 41% find it acceptable for makers to share users' data with medical
    // researchers, 35% unacceptable, 22% unsure.
    id: 'health-pew-wearables-2020',
    title: 'About one-in-five Americans use a smart watch or fitness tracker',
    publisher: 'Pew Research Center',
    url: 'https://www.pewresearch.org/short-reads/2020/01/09/about-one-in-five-americans-use-a-smart-watch-or-fitness-tracker/',
    published: '2020-01-09',
    accessed: '2026-12-04',
  },
  {
    // De Novo DEN180044 "ECG App", requester Apple Inc., decision 11 September 2018,
    // "electrocardiograph software for over-the-counter use". The companion Irregular Rhythm
    // Notification Feature (DEN180042) was granted the same day.
    id: 'health-fda-denovo-ecg-app-2018',
    title: 'Device Classification Under Section 513(f)(2) (De Novo): ECG App, DEN180044',
    publisher: 'U.S. Food and Drug Administration (FDA), CDRH database',
    url: 'https://www.accessdata.fda.gov/scripts/cdrh/cfdocs/cfpmn/denovo.cfm?id=DEN180044',
    published: '2018-09-11',
    accessed: '2026-12-04',
  },
  {
    // Apple Heart Study, published in NEJM: more than 400,000 participants enrolled in eight
    // months; 0.52% received an irregular pulse notification; 84% positive predictive value
    // against a simultaneous ECG patch; 34% of notified participants had AF on the patch about two
    // weeks later; sponsored by Apple.
    id: 'health-stanford-apple-heart-study-2019',
    title:
      'Through Apple Heart Study, Stanford Medicine researchers show wearable technology can help detect atrial fibrillation',
    publisher: 'Stanford Medicine News Center',
    url: 'https://med.stanford.edu/news/all-news/2019/11/through-apple-heart-study--stanford-medicine-researchers-show-we.html',
    published: '2019-11-13',
    accessed: '2026-12-04',
  },
  {
    // Bent, Goldstein, Kibbe, Dunn, npj Digital Medicine 3:18 (2020): absolute heart-rate error
    // during activity was on average 30% higher than at rest; device and activity condition were
    // significantly associated with error; no statistically significant difference across skin
    // tones in this study.
    id: 'health-bent-2020-optical-hr',
    title: 'Investigating sources of inaccuracy in wearable optical heart rate sensors',
    publisher: 'npj Digital Medicine (PubMed Central)',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7010823/',
    published: '2020-02-10',
    accessed: '2026-12-04',
  },
  {
    // CDRH compliance policy for low-risk products intended only to maintain or encourage a
    // healthy lifestyle; such general wellness software is not a device under the statute.
    // Final guidance, January 2026.
    id: 'health-fda-general-wellness-2026',
    title: 'General Wellness: Policy for Low Risk Devices',
    publisher: 'U.S. Food and Drug Administration (FDA)',
    url: 'https://www.fda.gov/regulatory-information/search-fda-guidance-documents/general-wellness-policy-low-risk-devices',
    published: '2026-01-06',
    accessed: '2026-12-04',
  },
  {
    // GDPR Article 4(15): data concerning health; Article 9(1): processing of data concerning
    // health is prohibited unless an exception applies, such as explicit consent (Article 9(2)(a)).
    id: 'health-gdpr-2016',
    title: 'Regulation (EU) 2016/679 (General Data Protection Regulation)',
    publisher: 'Official Journal of the European Union (EUR-Lex)',
    url: 'https://eur-lex.europa.eu/eli/reg/2016/679/oj',
    published: '2016-04-27',
    accessed: '2026-12-04',
  },

  // ── H4 Genetic and cellular therapies ─────────────────────────────────────────────────────
  {
    // Jinek et al., Science 337:816–821 (online 28 June 2012): a dual RNA guides Cas9 to cut target
    // DNA, engineerable into a single guide RNA; points to RNA-programmable genome editing.
    // Same paper the D6 Human Body draft verified.
    id: 'health-jinek-2012-cas9',
    title: 'A programmable dual RNA-guided DNA endonuclease in adaptive bacterial immunity',
    publisher: 'Science (AAAS); author manuscript in PubMed Central',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6286148/',
    published: '2012-06-28',
    accessed: '2026-12-04',
  },
  {
    // Kymriah (tisagenlecleucel): approval letter of 30 August 2017; a CD19-directed genetically
    // modified autologous T-cell immunotherapy; first indication: patients up to 25 years of age
    // with B-cell precursor acute lymphoblastic leukaemia that is refractory or in second or later
    // relapse.
    id: 'health-fda-kymriah',
    title: 'KYMRIAH (tisagenlecleucel)',
    publisher: 'U.S. Food and Drug Administration (FDA)',
    url: 'https://www.fda.gov/vaccines-blood-biologics/cellular-gene-therapy-products/kymriah',
    published: '2017-08-30',
    accessed: '2026-12-04',
  },
  {
    // 16 November 2023: Casgevy is the first medicine to be licensed that uses CRISPR, for sickle
    // cell disease and transfusion-dependent β-thalassaemia in patients aged 12 and over.
    id: 'health-mhra-casgevy-2023',
    title:
      'MHRA authorises world-first gene therapy that aims to cure sickle-cell disease and transfusion-dependent β-thalassemia',
    publisher: 'Medicines and Healthcare products Regulatory Agency (MHRA), GOV.UK',
    url: 'https://www.gov.uk/government/news/mhra-authorises-world-first-gene-therapy-that-aims-to-cure-sickle-cell-disease-and-transfusion-dependent-thalassemia',
    published: '2023-11-16',
    accessed: '2026-12-04',
  },
  {
    // 8 December 2023: Casgevy is the first FDA-approved therapy using CRISPR/Cas9; patients' own
    // blood stem cells are collected, modified and given back; patients must first undergo
    // myeloablative conditioning (high-dose chemotherapy); patients 12 years and older.
    id: 'health-fda-casgevy-2023',
    title: 'FDA Approves First Gene Therapies to Treat Patients with Sickle Cell Disease',
    publisher: 'U.S. Food and Drug Administration (FDA)',
    url: 'https://www.fda.gov/news-events/press-announcements/fda-approves-first-gene-therapies-treat-patients-sickle-cell-disease',
    published: '2023-12-08',
    accessed: '2026-12-04',
  },
  {
    // The high cost of these treatments makes it difficult for state Medicaid agencies to pay for
    // them; the model negotiates outcomes-based agreements with manufacturers to increase Medicaid
    // beneficiaries' access, starting with sickle cell disease gene therapies.
    id: 'health-cms-cgt-access-model',
    title: 'CGT Access (Cell and Gene Therapy Access) Model',
    publisher: 'Centers for Medicare & Medicaid Services (CMS)',
    url: 'https://www.cms.gov/priorities/innovation/innovation-models/cgt',
    accessed: '2026-12-04',
  },

  {
    // KJ, an infant with severe CPS1 deficiency (a urea cycle disorder), first dosed in February
    // 2025; a personalised CRISPR base-editing therapy designed and manufactured within six months
    // by CHOP and Penn Medicine. Verified for the D6 Human Body draft.
    id: 'health-chop-personalized-crispr-2025',
    title:
      'World’s First Patient Treated with Personalized CRISPR Gene Editing Therapy at Children’s Hospital of Philadelphia',
    publisher: 'Children’s Hospital of Philadelphia (CHOP)',
    url: 'https://www.chop.edu/news/worlds-first-patient-treated-personalized-crispr-gene-editing-therapy-childrens-hospital',
    published: '2025-05-15',
    accessed: '2026-12-04',
  },
  {
    // 23 February 2026: draft guidance on a "plausible mechanism" framework for individualised
    // therapies (genome editing, RNA-based therapies) when randomised trials are not feasible.
    // Verified for the D6 Human Body draft.
    id: 'health-fda-individualized-therapies-2026',
    title:
      'FDA Launches Framework for Accelerating Development of Individualized Therapies for Ultra-Rare Diseases',
    publisher: 'U.S. Food and Drug Administration (FDA)',
    url: 'https://www.fda.gov/news-events/press-announcements/fda-launches-framework-accelerating-development-individualized-therapies-ultra-rare-diseases',
    published: '2026-02-23',
    accessed: '2026-12-04',
  },

  // ── Research Pipeline (supporting installation) ───────────────────────────────────────────
  {
    // Five steps: Discovery and Development; Preclinical Research; Clinical Research; FDA Drug
    // Review; FDA Post-Market Drug Safety Monitoring.
    id: 'health-fda-drug-development-process',
    title: 'The Drug Development Process',
    publisher: 'U.S. Food and Drug Administration (FDA)',
    url: 'https://www.fda.gov/patients/learn-about-drug-and-device-approvals/drug-development-process',
    accessed: '2026-12-04',
  },
  {
    // Preclinical research is in vitro or in vivo; before testing a drug in people, researchers
    // must find out whether it has the potential to cause serious harm.
    id: 'health-fda-step-2-preclinical',
    title: 'Step 2: Preclinical Research',
    publisher: 'U.S. Food and Drug Administration (FDA)',
    url: 'https://www.fda.gov/patients/drug-development-process/step-2-preclinical-research',
    accessed: '2026-12-04',
  },
  {
    // Clinical trials follow a series from early, small-scale Phase 1 studies to late-stage,
    // large-scale Phase 3 studies; Phase 4 follows approval.
    id: 'health-fda-step-3-clinical',
    title: 'Step 3: Clinical Research',
    publisher: 'U.S. Food and Drug Administration (FDA)',
    url: 'https://www.fda.gov/patients/drug-development-process/step-3-clinical-research',
    accessed: '2026-12-04',
  },
  {
    // In 2023 about 4.6 billion people were not fully covered by essential health services; in
    // 2022, 2.1 billion faced financial hardship from health spending. Fact sheet of 5 December 2025.
    id: 'health-who-uhc-fact-sheet-2025',
    title: 'Universal health coverage (UHC) — Fact sheet',
    publisher: 'World Health Organization (WHO)',
    url: 'https://www.who.int/news-room/fact-sheets/detail/universal-health-coverage-(uhc)',
    published: '2025-12-05',
    accessed: '2026-12-04',
  },
];
