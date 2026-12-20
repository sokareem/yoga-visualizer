// Shared source strings. Every claim in the pose data references one of these,
// or names a specific text or teacher. See researchNotes.md before release.

// Traditional layer: classical Hatha teaching, used for chakra scoring.
export const TRADITIONAL_HATHA = "Classical Hatha teaching (chakra system)";

// Research layer: published literature. These are starting references and
// must be checked by a human before release (see researchNotes.md).
export const SLOW_BREATHING_AUTONOMIC =
  "Zaccaro et al. 2018, Front Hum Neurosci, 'How Breath-Control Can Change Your Life'";
export const SLOW_BREATHING_PHYSIOLOGY =
  "Russo et al. 2017, Breathe, 'The physiological effects of slow breathing in the healthy human'";
export const SLOW_BREATHING_BAROREFLEX =
  "Bernardi et al. 2001, Eur Respir J, slow breathing and baroreflex sensitivity";
export const YOGA_VAGAL_TONE =
  "Tyagi & Cohen 2016, Front Psychol, 'Yoga and heart rate variability' review";
export const RESPIRATORY_VAGAL_MODEL =
  "Gerritsen & Band 2018, Front Hum Neurosci, respiratory vagal stimulation model";
export const MUSCLE_LOAD_HEART_RATE =
  "ACSM's Guidelines for Exercise Testing and Prescription, heart rate response to muscle load";
export const INTEROCEPTION_REVIEW =
  "Farb et al. 2015, Front Psychol 6:763, 'Interoception, contemplative practice, and health'";
export const FASCIA_MECHANICS =
  "Langevin, Churchill & Cipolla 2001, FASEB J 15(12):2275-2282, 'Mechanical signaling through connective tissue: a mechanism for the therapeutic effect of acupuncture'";

// Remote photoplethysmography (rPPG) and HRV measurement context for the
// Vitals check page. These are method references, not claims that a webcam
// estimate equals a medical device or that a vital measures an energy center.
export const RPPG_POS =
  "Wang, den Brinker, Stuijk & de Haan 2017, IEEE Trans Biomed Eng 64(7):1479-1491, doi:10.1109/TBME.2016.2609282, 'Algorithmic Principles of Remote PPG' (POS method)";
export const RPPG_CHROM =
  "de Haan & Jeanne 2013, IEEE Trans Biomed Eng 60(10):2878-2886, doi:10.1109/TBME.2013.2266196, 'Robust Pulse Rate From Chrominance-Based rPPG' (CHROM method)";
export const RPPG_GREEN =
  "Verkruysse, Svaasand & Nelson 2008, Opt Express 16(26):21434-21445, doi:10.1364/OE.16.021434, 'Remote plethysmographic imaging using ambient light' (green-channel method)";
export const RPPG_CARDIOCAM =
  "CardioCam browser rPPG engine (adityachaturvedii/cardiocam; Apache-2.0 per its LICENSE file; repository README says MIT), used locally for heart rate and breathing rate estimates";
export const RPPG_LIMITS =
  "Remote PPG estimates pulse from tiny skin colour changes in video. Motion, uneven light, skin tone, and camera compression can lower accuracy. Values are wellness estimates, not medical measurements.";
export const HRV_TASK_FORCE =
  "Task Force of the ESC and NASPE 1996, Circulation 93(5):1043-1065, doi:10.1161/01.CIR.93.5.1043, 'Heart rate variability: standards of measurement, physiological interpretation, and clinical use'";

// Traditional channel / emotion layer. Always traditional or symbolic.
export const TCM_CHANNELS =
  "Traditional Chinese Medicine channel theory (WHO international standard terminologies, 2022; jing-luo tradition)";
export const MERIDIAN_YOGA =
  "Modern Yin / Meridian Yoga teaching (Herrera, Meridian Systems Yoga; Yin Yoga lineage; varies by school)";
export const TCM_FIVE_EMOTIONS =
  "TCM Five Emotions (Huangdi Neijing, Suwen ch. 5; Chinese Medicine Hospital of Hong Kong summary)";
export const CHAKRA_EMOTION_THEME =
  "Contemporary yoga and wellness chakra themes (interpretive; not classical Sanskrit sources)";

// Research context for emotions, safety, and the limits of energy claims.
export const YOGA_ANXIETY_REVIEW =
  "Cramer et al. 2018, Depress Anxiety, 'Yoga for anxiety: a systematic review and meta-analysis of randomized controlled trials'";
export const YOGA_STRESS_REVIEW =
  "Pascoe, Thompson & Ski 2017, Psychoneuroendocrinology, meta-analysis of yoga and stress-related physiological measures";
export const YOGA_TRAUMA_REVIEW =
  "Cramer et al. 2018, BMC Psychiatry, meta-analysis of yoga for PTSD and trauma-related symptoms";
export const INVERSION_IOP =
  "Baskaran et al. 2006, Ophthalmology, headstand and intraocular pressure; Jasien et al. 2015, PLOS ONE, four inverted yoga poses and intraocular pressure";
export const YOGA_ADVERSE_EVENTS =
  "Cramer, Krucoff & Dobos 2013, PLOS ONE, 'Adverse events associated with yoga: a systematic review'";
export const MEDITATION_ADVERSE_EVENTS =
  "Farias et al. 2020, Acta Psychiatr Scand 142(5):374-393, 'Adverse events in meditation practices and meditation-based therapies: a systematic review'";

// Kemetic Yoga layer: a modern tradition (1970s) inspired by ancient Egyptian
// temple images. Historical continuity claims are traditional and debated.
export const KEMETIC_YOGA_TRADITION =
  "Modern Kemetic Yoga tradition (Dr. Asar Hapi and Yirser Ra Hotep, Chicago, 1970s; Yirser Ra Hotep, 'Kemetic Yoga: Resurrection of an African Legacy', Gaia 2016; 'Kemetic Yoga Origins', YogaSkills 2022)";
export const KEMETIC_YOGA_HISTORY =
  "SAGE Encyclopedia of African Cultural Heritage in North America, 'Yoga, Kemetic' (2015); Wikipedia, 'Kemetic yoga' (accessed 19 December 2026; accuracy disputed); Yirser Ra Hotep, Gaia 2016";
export const KEMETIC_YOGA_POSES =
  "Modern Kemetic Yoga pose descriptions: Yirser Ra Hotep, 'Pose of Immortality', Yoga Chicago (2004); Gaia (2016); yogajala.com Kemetic Yoga guide; goodnet.org Kemetic Yoga overview (2021). These are modern interpretations, not ancient instructions.";
export const KEMETIC_TRADITIONAL_CROSSMAP =
  "Traditional / symbolic cross-map: the app's shared chakra and TCM channel layers applied to Kemetic Yoga poses for display; not classical Kemetic teaching and not measured anatomy.";
