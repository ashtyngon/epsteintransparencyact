// ─────────────────────────────────────────────────────────────────────────────
// Accountability scorecard data
//
// The homepage counter ("how many prosecuted / faced consequences / are in jail")
// is computed from THIS list — every headline number is backed by a named person
// here, so the counts are auditable and easy to keep honest.
//
// Scope is deliberately NARROW: count only people named in the Epstein files for
// their connection to HIM — associates, friends, clients, enablers — who have faced a
// real, verified consequence: a criminal charge, imprisonment, or the loss of a job or
// formal title (a resignation, a firing, or being stripped of a title). Intangible or
// reputational hits — a lost honor, honorary post, charity patronage, ordinary board seat,
// or public standing — do NOT count; the chair of an organization does. Two groups are also deliberately EXCLUDED:
//   • officials whose job consequences stem from investigating, prosecuting, or
//     handling the case (e.g. a fired Attorney General, a resigned plea-deal prosecutor);
//   • people who merely appear in the files — being named is not a consequence.
// Each entry carries its source URL in a comment.
// To change what the counters show, edit this list — add/remove a person and the
// totals follow.
//
// Flags (a person can carry several — the buckets are not mutually exclusive):
//   charged    — formally charged with a crime (includes those later convicted)
//   investigated — formally a suspect in an open police investigation, not indicted (not counted)
//   convicted  — criminally convicted
//   arrested   — arrested / under criminal investigation but not (yet) charged
//   imprisoned — currently incarcerated in connection with the case
//   lostRole   — lost a job or a formal title (resigned, was fired, or was stripped of a title)
// ─────────────────────────────────────────────────────────────────────────────

export interface AccountabilityOutcome {
  name: string;
  slug?: string; // people/<slug> profile id, if one exists (link rendered only when it does)
  year: number;
  charged?: boolean;
  investigated?: boolean;
  convicted?: boolean;
  arrested?: boolean;
  imprisoned?: boolean;
  lostRole?: boolean;
  consequence: string; // short headline label, e.g. "Fired as U.S. Attorney General"
  detail: string; // one-sentence explanation
}

export const OUTCOMES: AccountabilityOutcome[] = [
  // ── Criminal: charged / convicted / imprisoned ──────────────────────────────
  {
    name: 'Ghislaine Maxwell',
    slug: 'ghislaine-maxwell',
    year: 2021,
    charged: true,
    convicted: true,
    imprisoned: true,
    consequence: 'Convicted; serving 20 years',
    detail: 'Convicted of sex trafficking in 2021 and serving a 20-year federal sentence. She is the only person in prison in connection with the case.',
  },
  {
    name: 'Jeffrey Epstein',
    slug: 'jeffrey-epstein',
    year: 2019,
    charged: true,
    convicted: true,
    consequence: 'Convicted (2008); died in custody',
    detail: 'Convicted on state charges in 2008 and indicted on federal sex-trafficking charges in 2019; died in custody before he could be tried.',
  },
  {
    name: 'Jean-Luc Brunel',
    slug: 'jean-luc-brunel',
    year: 2020,
    charged: true,
    consequence: 'Charged; died in custody',
    // https://ici.radio-canada.ca/article/info/1758435/jean-luc-brunel-arrete-viol-mineurs
    detail: 'French modeling agent and Epstein associate charged in France in December 2020 with rape of minors over 15 and sexual harassment. He died in custody in February 2022 before any trial.',
  },

  // ── Suspects in a Norwegian police investigation ("siktet", no indictment, so not counted as charged) ──
  {
    name: 'Thorbjørn Jagland',
    slug: 'thorbjorn-jagland',
    year: 2026,
    investigated: true,
    consequence: 'Under investigation in Norway',
    // https://www.nbcnews.com/politics/justice-department/epstein-files-fallout-resignations-firings-investigations-rcna259702
    // https://www.nettavisen.no/nyheter/uklart-nar-etterforskningen-av-torbjorn-jagland-er-ferdig/s/5-95-2937689
    detail: 'Former prime minister of Norway, formally a suspect since February 2026 in a Norwegian police investigation of gross corruption over his dealings with Epstein. He has not been indicted. He denies wrongdoing.',
  },
  {
    name: 'Mona Juul',
    slug: 'mona-juul',
    year: 2026,
    investigated: true,
    lostRole: true,
    consequence: 'Resigned as ambassador; under investigation',
    // https://www.pbs.org/newshour/world/norwegian-ambassador-resigns-amid-scrutiny-over-her-contacts-with-epstein
    // https://www.aljazeera.com/news/2026/2/24/epstein-files-the-arrests-and-the-resignations
    // https://www.vg.no/nyheter/i/vree75/dette-er-epstein-siktelsene-oekokrim-ville-holde-hemmelig
    detail: 'Resigned as Norway’s ambassador to Jordan and Iraq in February 2026. She is formally a suspect in a Norwegian police investigation of gross corruption over her dealings with Epstein. She has not been indicted and denies wrongdoing.',
  },
  {
    name: 'Terje Rød-Larsen',
    slug: 'terje-rod-larsen',
    year: 2020,
    investigated: true,
    lostRole: true,
    consequence: 'Resigned as IPI president; under investigation',
    // https://www.aa.com.tr/en/americas/factbox-epstein-files-trigger-political-fallout-across-europe-us/3828092
    // https://www.aljazeera.com/news/2026/2/24/epstein-files-the-arrests-and-the-resignations
    // https://www.vg.no/nyheter/i/vree75/dette-er-epstein-siktelsene-oekokrim-ville-holde-hemmelig
    detail: 'Resigned as president of the International Peace Institute in 2020 over his financial ties to Epstein. Since February 2026 he has been formally a suspect in a Norwegian police investigation of complicity in gross corruption. He has not been indicted and denies wrongdoing.',
  },

  // ── Arrested in 2026, under investigation (not charged) ─────────────────────
  {
    name: 'Andrew Mountbatten-Windsor',
    slug: 'prince-andrew',
    year: 2026,
    arrested: true,
    lostRole: true,
    consequence: 'Arrested; stripped of "Prince" title',
    // https://www.aljazeera.com/news/2026/2/20/police-search-ex-prince-andrews-home-a-day-after-his-arrest
    // https://uk.news.yahoo.com/andrew-mountbatten-windsor-formally-stripped-154410183.html
    detail: 'Former Prince Andrew was arrested on February 19, 2026 on suspicion of misconduct in public office and released under investigation. He has not been charged. The King removed his "Prince" title and "Royal Highness" style by Letters Patent dated November 3, 2025.',
  },
  {
    name: 'Peter Mandelson',
    slug: 'peter-mandelson',
    year: 2026,
    arrested: true,
    lostRole: true,
    consequence: 'Arrested; sacked as ambassador',
    // https://www.nbcnews.com/politics/justice-department/epstein-files-fallout-resignations-firings-investigations-rcna259702
    detail: 'Former U.K. ambassador to the U.S. arrested on February 23, 2026 on suspicion of misconduct in public office and released on bail. He has not been charged and denies wrongdoing. He was sacked as ambassador in September 2025.',
  },

  // ── Lost a job or a formal title (named in the files; not officials) ────────
  {
    name: 'Leon Black',
    slug: 'leon-black',
    year: 2021,
    lostRole: true,
    consequence: 'Resigned as Apollo CEO',
    // https://www.nbcnews.com/business/business-news/leon-black-quits-apollo-months-earlier-expected-following-jeffrey-epstein-n1261722
    detail: 'Left as CEO and chairman of Apollo Global Management in March 2021, two months after a review of the $158 million he paid Epstein for advice. He cited his health.',
  },
  {
    name: 'Jes Staley',
    slug: 'jes-staley',
    year: 2021,
    lostRole: true,
    consequence: 'Resigned as Barclays CEO',
    // https://www.fca.org.uk/news/press-releases/upper-tribunal-upholds-jes-staley-ban
    detail: 'Resigned as CEO of Barclays in 2021 over regulators’ findings about how he had characterized his relationship with Epstein; later banned from senior U.K. finance roles.',
  },
  {
    name: 'Joi Ito',
    slug: 'joi-ito',
    year: 2019,
    lostRole: true,
    consequence: 'Resigned from MIT',
    // https://www.pbs.org/newshour/nation/director-of-mits-media-lab-steps-down-over-epstein-ties
    detail: 'Resigned as director of the MIT Media Lab and as a professor on September 7, 2019 after reports on the lab’s fundraising from Epstein.',
  },
  {
    name: 'Elisa New',
    slug: 'elisa-new',
    year: 2025,
    lostRole: true,
    consequence: 'Lost ASU post and PBS show',
    // https://www.bostonglobe.com/2025/12/18/metro/epstein-summers-harvard-asu-poetry/
    // https://www.wgbh.org/news/local/2025-12-10/pbs-cuts-ties-with-tv-program-amid-probe-of-harvard-host-and-jeffrey-epstein
    detail: 'In December 2025 PBS stopped distributing her show "Poetry in America" and Arizona State University ended its agreement with her nonprofit, after her emails with Epstein were released.',
  },
  {
    name: 'Miroslav Lajčák',
    slug: 'miroslav-lajcak',
    year: 2026,
    lostRole: true,
    consequence: 'Resigned as Slovak security adviser',
    // https://www.nbcnews.com/politics/justice-department/epstein-files-fallout-resignations-firings-investigations-rcna259702
    // https://www.deseret.com/politics/2026/02/28/timeline-of-epstein-resignations/
    detail: 'Resigned as national security adviser to Slovakia’s prime minister on January 31, 2026 after his messages with Epstein were released.',
  },
  {
    name: 'Caroline Lang',
    slug: 'caroline-lang',
    year: 2026,
    lostRole: true,
    consequence: 'Resigned as head of producers’ union',
    // https://www.franceinfo.fr/monde/usa/affaire-jeffrey-epstein/affaire-epstein-la-fille-de-jack-lang-demissionne-du-syndicat-des-producteurs-independants-apres-des-revelations-sur-ses-liens-d-interets-avec-le-financier_7780355.html
    detail: 'Announced on February 2, 2026 that she was resigning as general delegate of the French independent producers’ union SPI after reports on her business ties to Epstein.',
  },
  {
    name: 'Joanna Rubinstein',
    slug: 'joanna-rubinstein',
    year: 2026,
    lostRole: true,
    consequence: 'Resigned as chair of Sweden for UNHCR',
    // https://www.svt.se/nyheter/inrikes/svenska-fn-toppen-joanna-rubinstein-lamnar-uppdrag
    // https://www.deseret.com/politics/2026/02/28/timeline-of-epstein-resignations/
    detail: 'Resigned as chair of the fundraising foundation Sweden for UNHCR in February 2026 after the files showed she had visited Epstein’s island.',
  },
  {
    name: 'David A. Ross',
    slug: 'david-a-ross',
    year: 2026,
    lostRole: true,
    consequence: 'Resigned from School of Visual Arts',
    // https://www.deseret.com/politics/2026/02/28/timeline-of-epstein-resignations/
    // https://time.com/7380275/epstein-files-resignations/
    detail: 'Resigned as chair of the MFA Art Practice program at the School of Visual Arts in New York in February 2026 after his emails with Epstein were released.',
  },
  {
    name: 'Brad Karp',
    slug: 'brad-karp',
    year: 2026,
    lostRole: true,
    consequence: 'Resigned as Paul Weiss chairman',
    // https://www.nbcnews.com/politics/justice-department/epstein-files-fallout-resignations-firings-investigations-rcna259702
    // https://time.com/7380275/epstein-files-resignations/
    detail: 'Stepped down as chairman of the law firm Paul Weiss on February 4, 2026 after his emails with Epstein were released. He stayed at the firm as a partner.',
  },
  {
    name: 'Peter Attia',
    slug: 'peter-attia',
    year: 2026,
    lostRole: true,
    consequence: 'Left David and CBS News',
    // https://www.nbcnews.com/politics/justice-department/epstein-files-fallout-resignations-firings-investigations-rcna259702
    // https://time.com/7380275/epstein-files-resignations/
    detail: 'Resigned as chief science officer of the protein bar company David in February 2026 after his emails with Epstein were released. He also left as a CBS News contributor on February 23, 2026.',
  },
  {
    name: 'Jack Lang',
    slug: 'jack-lang',
    year: 2026,
    lostRole: true,
    consequence: 'Resigned as Arab World Institute head',
    // https://www.nbcnews.com/politics/justice-department/epstein-files-fallout-resignations-firings-investigations-rcna259702
    // https://time.com/7380275/epstein-files-resignations/
    detail: 'Resigned as president of the Arab World Institute in Paris on February 7, 2026 as French authorities opened a financial investigation into his links with Epstein.',
  },
  {
    name: 'Letty Moss-Salentijn',
    slug: 'letty-moss-salentijn',
    year: 2026,
    lostRole: true,
    consequence: 'Lost Columbia vice dean post',
    // https://www.deseret.com/politics/2026/02/28/timeline-of-epstein-resignations/
    // https://www.thecollegefix.com/columbia-cuts-ties-with-officials-who-admitted-epsteins-girlfriend-by-irregular-process/
    detail: 'Columbia University ended her administrative roles at its dental college in February 2026 over the admission of Epstein’s girlfriend. She kept her tenured faculty post.',
  },
  {
    name: 'Kathryn Ruemmler',
    slug: 'kathryn-ruemmler',
    year: 2026,
    lostRole: true,
    consequence: 'Resigned as Goldman Sachs top lawyer',
    // https://www.nbcnews.com/politics/justice-department/epstein-files-fallout-resignations-firings-investigations-rcna259702
    // https://time.com/7380275/epstein-files-resignations/
    detail: 'Announced on February 12, 2026 that she would resign as chief legal officer and general counsel of Goldman Sachs, effective June 30, 2026, after her emails with Epstein were released.',
  },
  {
    name: 'Sultan Ahmed bin Sulayem',
    slug: 'sultan-ahmed-bin-sulayem',
    year: 2026,
    lostRole: true,
    consequence: 'Replaced as DP World chairman and CEO',
    // https://time.com/7380275/epstein-files-resignations/
    // https://www.aljazeera.com/news/2026/2/24/epstein-files-the-arrests-and-the-resignations
    detail: 'DP World replaced him as chairman and CEO on February 13, 2026 after his emails with Epstein were released.',
  },
  {
    name: 'Casey Wasserman',
    slug: 'casey-wasserman',
    year: 2026,
    lostRole: true,
    consequence: 'Gave up CEO post at his agency',
    // https://sportico.com/business/finance/2026/wasserman-sale-bidders-conflict-concerns-1234885541/
    // https://www.espn.com/olympics/story/_/id/48969633/casey-wasserman-says-resign-chair-2028-olympics
    detail: 'Announced on February 13, 2026 that he would step down as CEO of his talent agency and sell his stake after his 2003 emails with Ghislaine Maxwell were released. He remains chairman of the LA28 Olympics committee.',
  },
  {
    name: 'Thomas Pritzker',
    slug: 'thomas-pritzker',
    year: 2026,
    lostRole: true,
    consequence: 'Left as Hyatt executive chairman',
    // https://www.nbcnews.com/politics/justice-department/epstein-files-fallout-resignations-firings-investigations-rcna259702
    // https://time.com/7380275/epstein-files-resignations/
    detail: 'Announced on February 16, 2026 that he was leaving as executive chairman of Hyatt Hotels, citing his association with Epstein and Ghislaine Maxwell.',
  },
  {
    name: 'Bob Kerrey',
    slug: 'bob-kerrey',
    year: 2026,
    lostRole: true,
    consequence: 'Resigned as Monolith chairman',
    // https://www.ketv.com/article/nebraska-bob-kerrey-resigns-board-epstein-files/70484606
    // https://www.deseret.com/politics/2026/02/28/timeline-of-epstein-resignations/
    detail: 'The former U.S. senator resigned as board chair of the Nebraska energy company Monolith on February 20, 2026 after his emails with Epstein were released.',
  },
  {
    name: 'Richard Axel',
    slug: 'richard-axel',
    year: 2026,
    lostRole: true,
    consequence: 'Resigned as Columbia institute co-director',
    // https://time.com/7380275/epstein-files-resignations/
    detail: 'Resigned as co-director of Columbia University’s Zuckerman Institute and as a Howard Hughes Medical Institute investigator on February 24, 2026 over his association with Epstein.',
  },
  {
    name: 'Lawrence Summers',
    slug: 'lawrence-summers',
    year: 2026,
    lostRole: true,
    consequence: 'Retired from Harvard',
    // https://time.com/7380275/epstein-files-resignations/
    // https://www.wgbh.org/news/local/2026-02-25/larry-summers-to-exit-harvard
    detail: 'Resigned as co-director of a Harvard Kennedy School center on February 25, 2026 and said he would retire as a professor at the end of the academic year, after his emails with Epstein were released.',
  },
  {
    name: 'Børge Brende',
    slug: 'borge-brende',
    year: 2026,
    lostRole: true,
    consequence: 'Resigned as World Economic Forum head',
    // https://time.com/7380275/epstein-files-resignations/
    detail: 'Resigned as president and CEO of the World Economic Forum on February 26, 2026 after a review of his contacts with Epstein.',
  },
  {
    name: 'Leon Botstein',
    slug: 'leon-botstein',
    year: 2026,
    lostRole: true,
    consequence: 'Left Bard College',
    // https://www.npr.org/2026/05/02/nx-s1-5808942/
    // https://www.insidehighered.com/news/quick-takes/2026/10/07/botstein-resigns-new-epstein-allegations-surface
    detail: 'Retired as president of Bard College at the end of June 2026 after an outside review of his relationship with Epstein. He resigned his remaining roles at Bard in October 2026.',
  },
];

// Contextual constant: the central accountability gap. The DOJ has charged no new
// co-conspirators since it began releasing the files (House Judiciary testimony, 2026).
export const NEW_CHARGES_SINCE_RELEASE = 0;

export interface Scorecard {
  prosecuted: number; // criminally charged (incl. convicted)
  imprisoned: number; // currently incarcerated
  lostRole: number; // lost a job or a formal title (resigned, fired, or stripped of a title)
  arrested: number; // arrested & under investigation, not yet charged
  newChargesSinceRelease: number;
}

export function getScorecard(): Scorecard {
  return {
    prosecuted: OUTCOMES.filter((o) => o.charged).length,
    imprisoned: OUTCOMES.filter((o) => o.imprisoned).length,
    lostRole: OUTCOMES.filter((o) => o.lostRole).length,
    arrested: OUTCOMES.filter((o) => o.arrested && !o.charged).length,
    newChargesSinceRelease: NEW_CHARGES_SINCE_RELEASE,
  };
}
