/**
 * Multilingual Emergency First Aid & Voice Triage Content
 * Languages: English (en), Telugu (te), Hindi (hi), Odia (or)
 *
 * SAFETY PRINCIPLES:
 * - Strictly conservative basic first-aid guidance.
 * - Never diagnoses injuries or replaces trained medical professionals.
 * - Never recommends food, water, or medication to an unconscious person.
 * - Always warns against moving a seriously injured person unless in immediate danger.
 * - Never claims an ambulance has been automatically contacted.
 */

export const LANGUAGE_OPTIONS = [
  { code: 'en', locale: 'en-IN', nativeName: 'English', label: 'English' },
  { code: 'te', locale: 'te-IN', nativeName: 'తెలుగు', label: 'Telugu' },
  { code: 'hi', locale: 'hi-IN', nativeName: 'हिन्दी', label: 'Hindi' },
  { code: 'or', locale: 'or-IN', nativeName: 'ଓଡ଼ିଆ', label: 'Odia' }
];

export const FIRST_AID_CONTENT = {
  en: {
    heroEyebrow: 'Stage 02 · Bystander First Aid & Voice Triage',
    heroTitle: 'Emergency First Aid',
    heroDesc:
      'Calm, step-by-step first-aid guidance with multilingual voice readout to help bystanders stay safe while contacting emergency services.',
    backHome: 'Back to Overview',

    callTitle: 'Call 112 or 108 Immediately for a Real Emergency',
    callSub:
      'GoldenLink does NOT call or dispatch an ambulance automatically. Tap a button below to dial using your phone.',
    call112: 'Call 112',
    call108: 'Call 108',
    call112Sub: 'Emergency',
    call108Sub: 'Ambulance',

    disclaimerTitle: 'Basic First-Aid Guidance — Not Medical Advice',
    disclaimerBody:
      'This tool provides conservative general guidance only. It does not diagnose injuries or replace trained medical professionals or emergency dispatcher instructions.',

    languageLabel: 'Select Language',
    readAloud: 'Read Aloud',
    stopVoice: 'Stop Voice',
    autoReadLabel: 'Auto-read questions',
    speakingLabel: 'Speaking…',
    voiceUnsupported: 'Voice readout (Web Speech API) is not supported in this browser. All written instructions remain available.',
    voiceFallback: 'No native {lang} voice is installed on this device. Your browser will use a default voice or you can read the text directly.',
    voiceError: 'Voice playback could not start on this browser. Please follow the written steps.',

    startTitle: 'Emergency First Aid & 3-Step Triage',
    startDesc:
      'Answer three quick Yes/No questions to see conservative priority guidance while you wait for emergency responders. Stay calm and check that the scene is safe first.',
    startButton: 'Emergency First Aid',
    startHint: 'Takes less than 30 seconds · Works with touch or optional voice readout',

    stepLabel: 'Step {current} of {total}',
    yes: 'Yes',
    no: 'No',
    back: 'Previous Question',
    startAgain: 'Start Again',
    hospitalFinderLink: 'Find Nearby Hospitals (Stage 3)',

    questions: {
      responding: {
        shortLabel: 'Responding',
        prompt: 'Is the injured person responding?',
        hint: 'Gently tap their shoulder and ask loudly if they are okay. Do not shake their neck or head.'
      },
      breathing: {
        shortLabel: 'Breathing normally',
        prompt: 'Is the person breathing normally?',
        hint: 'Look for normal chest movement and listen for regular breathing for a few seconds. Occasional gasps are not normal breathing.'
      },
      bleeding: {
        shortLabel: 'Severe bleeding',
        prompt: 'Is there severe bleeding?',
        hint: 'Look for blood pooling on the ground, soaking through clothing, or spurting heavily from a wound.'
      }
    },

    resultsTitle: 'Conservative First-Aid Guidance',
    resultsSubtitle:
      'These steps are based on the answers you selected. GoldenLink does not diagnose injuries — follow emergency dispatcher instructions and call 112 / 108.',
    yourAnswersLabel: 'Your Triage Answers',
    noContactReminder: 'Reminder: No ambulance has been contacted by this app. Please dial 112 or 108 yourself if this is a real emergency.',
    allGuidesTitle: 'Quick Reference First-Aid Guides',
    allGuidesSubtitle: 'Always visible in your selected language — no triage required to read.',

    resultBadges: {
      urgent: 'Immediate Action — Call 112 / 108',
      caution: 'Monitor Closely — Call 112 / 108',
      stable: 'Stay Calm — Keep Observing'
    },

    safetyHeading: 'Critical Do-Not Rules',
    safetyRules: [
      'Do NOT give food, water, or medication to an unconscious or drowsy person.',
      'Do NOT move a seriously injured person unless there is immediate danger (such as fire, smoke, or oncoming traffic).',
      'Do NOT remove helmets or deeply embedded objects unless advised by emergency medical professionals.'
    ],

    guides: {
      notBreathing: {
        badge: 'Urgent',
        severity: 'urgent',
        title: 'Not Breathing Normally',
        steps: [
          'Call 112 or 108 immediately and put the phone on speaker mode.',
          'Follow the emergency dispatcher’s exact step-by-step instructions.',
          'If trained and instructed by the dispatcher, begin CPR (firm, steady chest compressions at the center of the chest).',
          'If an AED (defibrillator) is nearby and appropriate, turn it on and follow its voice prompts.',
          'Continue following dispatcher guidance until professional responders take over.'
        ],
        warning: 'Never diagnose on your own. Give CPR or use an AED only where appropriate and guided by training or a dispatcher.'
      },
      severeBleeding: {
        badge: 'Urgent',
        severity: 'urgent',
        title: 'Severe Bleeding',
        steps: [
          'Ensure your own safety and call 112 or 108 if not already calling.',
          'Apply firm, direct pressure directly onto the wound using a clean cloth, gauze, or sterile dressing.',
          'Keep steady pressure continuously. If blood soaks through, place another clean cloth on top without lifting the first one.',
          'Follow emergency dispatcher instructions while keeping the person warm and calm.',
          'Do not give food, water, or medicine while waiting for medical help.'
        ],
        warning: 'Do not pull out embedded glass or sharp objects. Apply gentle pressure around the object instead.'
      },
      unconsciousBreathing: {
        badge: 'Caution',
        severity: 'caution',
        title: 'Unconscious but Breathing Normally',
        steps: [
          'Call 112 or 108 immediately and keep watching their breathing continuously.',
          'Check carefully: if a neck or spine injury is suspected, avoid moving them unless there is immediate danger.',
          'Only if there is no suspected neck/spine injury and they are vomiting or struggling to keep the airway clear, gently place them on their side (recovery position) if trained.',
          'Loosen tight clothing around the neck/waist and protect them from cold or traffic.',
          'If their breathing stops or becomes abnormal, follow emergency dispatcher instructions right away.'
        ],
        warning: 'Do NOT give food, water, or medication to an unconscious person.'
      },
      neckSpine: {
        badge: 'Safety Warning',
        severity: 'caution',
        title: 'Suspected Neck or Spine Injury',
        steps: [
          'Assume possible neck or spine injury after any road crash or hard impact.',
          'Avoid unnecessary movement — keep the person lying still in the position found.',
          'Calmly encourage them not to turn their head or try to sit or stand up.',
          'Warn nearby traffic and wait for trained 108 ambulance personnel equipped to stabilize the spine.',
          'Only move the person if there is immediate life-threatening danger such as fire or fast-moving traffic.'
        ],
        warning: 'Moving a person with a spinal injury can worsen harm. Wait for trained responders whenever safe.'
      },
      respondingStable: {
        badge: 'Observe',
        severity: 'stable',
        title: 'Person Is Responding, Breathing Normally & No Severe Bleeding',
        steps: [
          'Even if the person appears okay, road crash injuries may not show immediately — call 112 or 108 or seek medical assessment.',
          'Help them stay calm, warm, and still until help arrives.',
          'Watch continuously for dizziness, confusion, trouble breathing, or worsening pain.',
          'Avoid unnecessary movement if they complain of neck, back, or severe limb pain.',
          'Do not offer food, water, or pain medication before medical evaluation.'
        ],
        warning: 'If breathing or responsiveness changes at any moment, press Start Again and call 112 / 108 immediately.'
      }
    }
  },

  te: {
    heroEyebrow: 'దశ 02 · తక్షణ ప్రథమ చికిత్స & వాయిస్ ట్రయాజ్',
    heroTitle: 'అత్యవసర ప్రథమ చికిత్స',
    heroDesc:
      'అత్యవసర సేవలను సంప్రదిస్తున్న సమయంలో సహాయపడే వ్యక్తులకు శాంతంగా, సులభంగా అర్థమయ్యే ప్రథమ చికిత్స మార్గదర్శకం మరియు వాయిస్ రీడౌట్.',
    backHome: 'హోమ్‌కు తిరిగి వెళ్లండి',

    callTitle: 'నిజమైన అత్యవసర పరిస్థితిలో వెంటనే 112 లేదా 108 కు కాల్ చేయండి',
    callSub:
      'GoldenLink అంబులెన్స్‌కు ఆటోమేటిక్‌గా కాల్ చేయదు. మీ ఫోన్ ద్వారా కాల్ చేయడానికి కింది బటన్ నొక్కండి.',
    call112: '112 కు కాల్',
    call108: '108 కు కాల్',
    call112Sub: 'అత్యవసరం',
    call108Sub: 'అంబులెన్స్',

    disclaimerTitle: 'ప్రాథమిక ప్రథమ చికిత్స మార్గదర్శకం — వైద్య సలహా కాదు',
    disclaimerBody:
      'ఇది కేవలం సాధారణ, సురక్షిత ప్రథమ చికిత్స సమాచారం మాత్రమే. ఇది గాయాలను నిర్ధారించదు మరియు శిక్షణ పొందిన వైద్యులు లేదా అత్యవసర డిస్పాచర్ సూచనలకు ప్రత్యామ్నాయం కాదు.',

    languageLabel: 'భాషను ఎంచుకోండి',
    readAloud: 'వాయిస్‌లో వినండి',
    stopVoice: 'వాయిస్ ఆపండి',
    autoReadLabel: 'ప్రశ్నలను ఆటోగా చదవండి',
    speakingLabel: 'చదువుతోంది…',
    voiceUnsupported: 'ఈ బ్రౌజర్‌లో వాయిస్ రీడౌట్ (Web Speech API) అందుబాటులో లేదు. రాతపూర్వక సూచనలను అనుసరించండి.',
    voiceFallback: 'ఈ పరికరంలో {lang} వాయిస్ ప్యాక్ లేదు. బ్రౌజర్ డిఫాల్ట్ వాయిస్ ఉపయోగిస్తుంది లేదా నేరుగా చదవండి.',
    voiceError: 'వాయిస్ ప్లే చేయలేకపోయింది. దయచేసి రాతపూర్వక సూచనలను అనుసరించండి.',

    startTitle: 'అత్యవసర ప్రథమ చికిత్స & 3-దశల ట్రయాజ్',
    startDesc:
      'అత్యవసర సహాయం వచ్చే వరకు ప్రాథమిక సూచనలు పొందడానికి మూడు సులభమైన అవును/కాదు ప్రశ్నలకు సమాధానం ఇవ్వండి. ముందుగా పరిసరాలు సురక్షితంగా ఉన్నాయని నిర్ధారించండి.',
    startButton: 'అత్యవసర ప్రథమ చికిత్స',
    startHint: '30 సెకన్ల లోపే పూర్తవుతుంది · టచ్ లేదా వాయిస్ సహాయంతో',

    stepLabel: 'దశ {current} / {total}',
    yes: 'అవును',
    no: 'కాదు',
    back: 'మునుపటి ప్రశ్న',
    startAgain: 'మళ్లీ ప్రారంభించండి',
    hospitalFinderLink: 'సమీప ఆసుపత్రులు చూడండి (దశ 3)',

    questions: {
      responding: {
        shortLabel: 'స్పందిస్తున్నారా',
        prompt: 'గాయపడిన వ్యక్తి స్పందిస్తున్నారా?',
        hint: 'భుజాన్ని నెమ్మదిగా తట్టి, గట్టిగా “మీరు బాగున్నారా?” అని అడగండి. మెడ లేదా తలను ఊపవద్దు.'
      },
      breathing: {
        shortLabel: 'సాధారణ శ్వాస',
        prompt: 'ఆ వ్యక్తి సాధారణంగా శ్వాస తీసుకుంటున్నారా?',
        hint: 'కొన్ని సెకన్ల పాటు ఛాతీ కదలిక మరియు సాధారణ శ్వాసను గమనించండి. అప్పుడప్పుడు గాలి పీల్చుకోవడం సాధారణ శ్వాస కాదు.'
      },
      bleeding: {
        shortLabel: 'తీవ్ర రక్తస్రావం',
        prompt: 'తీవ్రమైన రక్తస్రావం ఉందా?',
        hint: 'నేలపై రక్తం చేరడం, బట్టలు తడిసిపోవడం లేదా గాయం నుండి వేగంగా రక్తం రావడం ఉందో చూడండి.'
      }
    },

    resultsTitle: 'సురక్షిత ప్రథమ చికిత్స మార్గదర్శకం',
    resultsSubtitle:
      'మీ సమాధానాల ఆధారంగా ప్రాథమిక సూచనలు చూపబడ్డాయి. GoldenLink గాయాలను నిర్ధారించదు — 112 / 108 కు కాల్ చేసి డిస్పాచర్ సూచనలను పాటించండి.',
    yourAnswersLabel: 'మీ సమాధానాలు',
    noContactReminder: 'గమనిక: ఈ యాప్ అంబులెన్స్‌ను సంప్రదించలేదు. నిజమైన అత్యవసర పరిస్థితిలో 112 లేదా 108 కు మీరే కాల్ చేయండి.',
    allGuidesTitle: 'త్వరిత ప్రథమ చికిత్స సూచనలు',
    allGuidesSubtitle: 'మీరు ఎంచుకున్న భాషలో ఎప్పుడైనా అందుబాటులో ఉంటాయి.',

    resultBadges: {
      urgent: 'తక్షణ చర్య — 112 / 108 కు కాల్ చేయండి',
      caution: 'జాగ్రత్తగా గమనించండి — 112 / 108 కు కాల్ చేయండి',
      stable: 'శాంతంగా ఉండి గమనిస్తూ ఉండండి'
    },

    safetyHeading: 'చేయకూడని ముఖ్యమైన పనులు',
    safetyRules: [
      'స్పృహ లేని లేదా మగతగా ఉన్న వ్యక్తికి ఆహారం, నీరు లేదా మందులు ఇవ్వకండి.',
      'తక్షణ ప్రమాదం (అగ్ని, పొగ లేదా ట్రాఫిక్) లేకపోతే తీవ్రంగా గాయపడిన వ్యక్తిని కదపకండి.',
      'వైద్య నిపుణులు చెప్పినప్పుడే తప్ప హెల్మెట్ లేదా గాయంలో దిగిన వస్తువులను తీయకండి.'
    ],

    guides: {
      notBreathing: {
        badge: 'అత్యవసరం',
        severity: 'urgent',
        title: 'సాధారణంగా శ్వాస తీసుకోవడం లేదు',
        steps: [
          'వెంటనే 112 లేదా 108 కు కాల్ చేసి ఫోన్ స్పీకర్ ఆన్ చేయండి.',
          'అత్యవసర డిస్పాచర్ చెప్పే సూచనలను స్పష్టంగా పాటించండి.',
          'మీకు శిక్షణ ఉంటే మరియు డిస్పాచర్ సూచిస్తే మాత్రమే CPR (ఛాతీ మధ్యలో గట్టిగా, స్థిరంగా నొక్కడం) ప్రారంభించండి.',
          'దగ్గరలో AED (డిఫిబ్రిలేటర్) ఉంటే అవసరమైనప్పుడు దానిని ఆన్ చేసి వాయిస్ సూచనలను పాటించండి.',
          'వైద్య బృందం వచ్చే వరకు డిస్పాచర్ సూచనలను కొనసాగించండి.'
        ],
        warning: 'స్వంతంగా వ్యాధి నిర్ధారణ చేయవద్దు. శిక్షణ లేదా డిస్పాచర్ మార్గదర్శకంతోనే CPR/AED ఉపయోగించండి.'
      },
      severeBleeding: {
        badge: 'అత్యవసరం',
        severity: 'urgent',
        title: 'తీవ్రమైన రక్తస్రావం',
        steps: [
          'మీ భద్రతను నిర్ధారించుకుని 112 లేదా 108 కు కాల్ చేయండి.',
          'శుభ్రమైన గుడ్డ లేదా డ్రెస్సింగ్‌తో గాయంపై గట్టిగా నేరుగా ఒత్తిడి పెట్టండి.',
          'ఒత్తిడిని స్థిరంగా కొనసాగించండి. రక్తం బయటకు వస్తే మొదటి గుడ్డను తీయకుండా దానిపై మరో శుభ్రమైన గుడ్డ ఉంచండి.',
          'అత్యవసర డిస్పాచర్ సూచనలను పాటిస్తూ వ్యక్తిని వెచ్చగా మరియు శాంతంగా ఉంచండి.',
          'వైద్య సహాయం వచ్చే వరకు ఆహారం, నీరు లేదా మందులు ఇవ్వకండి.'
        ],
        warning: 'గాయంలో దిగిన గాజు లేదా పదునైన వస్తువులను లాగవద్దు. దాని చుట్టూ జాగ్రత్తగా ఒత్తిడి పెట్టండి.'
      },
      unconsciousBreathing: {
        badge: 'జాగ్రత్త',
        severity: 'caution',
        title: 'స్పృహ లేదు కానీ సాధారణంగా శ్వాస తీసుకుంటున్నారు',
        steps: [
          'వెంటనే 112 లేదా 108 కు కాల్ చేసి శ్వాసను నిరంతరం గమనిస్తూ ఉండండి.',
          'మెడ లేదా వెన్నెముక గాయం ఉందని అనుమానిస్తే, తక్షణ ప్రమాదం లేకపోతే వారిని కదపకండి.',
          'మెడ/వెన్నెముక గాయం లేనప్పుడు మరియు వాంతి వంటి సమస్య ఉంటే, మీకు శిక్షణ ఉంటే మాత్రమే జాగ్రత్తగా ఒక వైపుకు తిప్పండి.',
          'మెడ/నడుము దగ్గర బిగుతైన బట్టలను వదులు చేయండి మరియు చలి లేదా ట్రాఫిక్ నుండి రక్షించండి.',
          'శ్వాస ఆగిపోయినా లేదా మారినా వెంటనే డిస్పాచర్ సూచనలను పాటించండి.'
        ],
        warning: 'స్పృహ లేని వ్యక్తికి ఆహారం, నీరు లేదా మందులు ఎప్పుడూ ఇవ్వకండి.'
      },
      neckSpine: {
        badge: 'భద్రతా హెచ్చరిక',
        severity: 'caution',
        title: 'మెడ లేదా వెన్నెముక గాయం అనుమానం',
        steps: [
          'ఏ రోడ్డు ప్రమాదంలోనైనా మెడ లేదా వెన్నెముక గాయం ఉండే అవకాశం ఉందని భావించండి.',
          'అనవసరంగా కదపకండి — వ్యక్తి ఉన్న స్థితిలోనే నిశ్శబ్దంగా ఉంచండి.',
          'తల తిప్పవద్దని, లేచి కూర్చోవద్దని లేదా నిలబడవద్దని శాంతంగా చెప్పండి.',
          'సమీప ట్రాఫిక్‌ను హెచ్చరించి, శిక్షణ పొందిన 108 సిబ్బంది వచ్చే వరకు వేచి ఉండండి.',
          'అగ్ని లేదా వాహనాల వంటి తక్షణ ప్రాణాపాయం ఉంటే తప్ప వ్యక్తిని కదపకండి.'
        ],
        warning: 'వెన్నెముక గాయపడిన వ్యక్తిని కదపడం వల్ల ప్రమాదం పెరగవచ్చు. సురక్షితంగా ఉన్నంత వరకు నిపుణుల కోసం వేచి ఉండండి.'
      },
      respondingStable: {
        badge: 'గమనించండి',
        severity: 'stable',
        title: 'స్పందిస్తున్నారు, సాధారణ శ్వాస ఉంది & తీవ్ర రక్తస్రావం లేదు',
        steps: [
          'వ్యక్తి బాగానే కనిపించినా అంతర్గత గాయాలు ఉండవచ్చు — 112 లేదా 108 కు కాల్ చేయండి లేదా వైద్య పరీక్ష చేయించండి.',
          'సహాయం వచ్చే వరకు వారిని శాంతంగా, వెచ్చగా, కదలకుండా ఉంచండి.',
          'తలతిరగడం, గందరగోళం, శ్వాస ఇబ్బంది లేదా నొప్పి పెరుగుతోందా అని గమనిస్తూ ఉండండి.',
          'మెడ, వీపు లేదా అవయవాల నొప్పి ఉంటే అనవసరంగా కదపకండి.',
          'వైద్య పరీక్షకు ముందు ఆహారం, నీరు లేదా నొప్పి మందులు ఇవ్వకండి.'
        ],
        warning: 'శ్వాస లేదా స్పృహలో మార్పు వస్తే వెంటనే “మళ్లీ ప్రారంభించండి” నొక్కి 112 / 108 కు కాల్ చేయండి.'
      }
    }
  },

  hi: {
    heroEyebrow: 'चरण 02 · प्राथमिक उपचार एवं वॉयस ट्रायज',
    heroTitle: 'आपातकालीन प्राथमिक उपचार',
    heroDesc:
      'आपातकालीन सेवाओं से संपर्क करते समय प्रत्यक्षदर्शियों की सुरक्षित मदद के लिए सरल, चरण-दर-चरण प्राथमिक उपचार मार्गदर्शन और वॉयस रीडआउट।',
    backHome: 'होम पर लौटें',

    callTitle: 'वास्तविक आपात स्थिति में तुरंत 112 या 108 पर कॉल करें',
    callSub:
      'GoldenLink अपने आप एम्बुलेंस को कॉल या डिस्पैच नहीं करता। अपने फोन से कॉल करने के लिए नीचे बटन दबाएँ।',
    call112: '112 कॉल करें',
    call108: '108 कॉल करें',
    call112Sub: 'आपातकाल',
    call108Sub: 'एम्बुलेंस',

    disclaimerTitle: 'बुनियादी प्राथमिक उपचार जानकारी — चिकित्सीय सलाह नहीं',
    disclaimerBody:
      'यह केवल सामान्य एवं सुरक्षित प्राथमिक उपचार मार्गदर्शन है। यह चोट का निदान नहीं करता और प्रशिक्षित डॉक्टर या आपातकालीन डिस्पैचर के निर्देशों का विकल्प नहीं है।',

    languageLabel: 'भाषा चुनें',
    readAloud: 'आवाज़ में सुनें',
    stopVoice: 'आवाज़ रोकें',
    autoReadLabel: 'प्रश्न अपने आप पढ़ें',
    speakingLabel: 'बोला जा रहा है…',
    voiceUnsupported: 'इस ब्राउज़र में वॉयस रीडआउट (Web Speech API) समर्थित नहीं है। सभी लिखित निर्देश उपलब्ध हैं।',
    voiceFallback: 'इस डिवाइस पर {lang} वॉयस पैक उपलब्ध नहीं है। डिफ़ॉल्ट आवाज़ उपयोग होगी या आप सीधे पढ़ सकते हैं।',
    voiceError: 'वॉयस प्ले नहीं हो सका। कृपया लिखित निर्देशों का पालन करें।',

    startTitle: 'आपातकालीन प्राथमिक उपचार और 3-चरण ट्रायज',
    startDesc:
      'आपातकालीन सहायता आने तक सुरक्षित मार्गदर्शन देखने के लिए तीन सरल हाँ/नहीं प्रश्नों के उत्तर दें। पहले सुनिश्चित करें कि स्थान सुरक्षित है।',
    startButton: 'आपातकालीन प्राथमिक उपचार',
    startHint: '30 सेकंड से कम समय · टच या वैकल्पिक वॉयस रीडआउट के साथ',

    stepLabel: 'चरण {current} / {total}',
    yes: 'हाँ',
    no: 'नहीं',
    back: 'पिछला प्रश्न',
    startAgain: 'फिर से शुरू करें',
    hospitalFinderLink: 'नज़दीकी अस्पताल खोजें (चरण 3)',

    questions: {
      responding: {
        shortLabel: 'प्रतिक्रिया',
        prompt: 'क्या घायल व्यक्ति प्रतिक्रिया दे रहा है?',
        hint: 'कंधे पर हल्के से थपथपाकर ज़ोर से पूछें कि क्या वे ठीक हैं। गर्दन या सिर को न हिलाएँ।'
      },
      breathing: {
        shortLabel: 'सामान्य साँस',
        prompt: 'क्या व्यक्ति सामान्य रूप से साँस ले रहा है?',
        hint: 'कुछ सेकंड तक सीने की सामान्य गति और साँस को देखें। रुक-रुक कर हाँफना सामान्य साँस नहीं है।'
      },
      bleeding: {
        shortLabel: 'गंभीर रक्तस्राव',
        prompt: 'क्या गंभीर रक्तस्राव (तेज़ खून बहना) हो रहा है?',
        hint: 'देखें कि क्या ज़मीन पर खून जमा हो रहा है, कपड़े भीग गए हैं या घाव से तेज़ी से खून बह रहा है।'
      }
    },

    resultsTitle: 'सुरक्षित प्राथमिक उपचार मार्गदर्शन',
    resultsSubtitle:
      'यह जानकारी आपके चुने हुए उत्तरों पर आधारित है। GoldenLink निदान नहीं करता — 112 / 108 पर कॉल करें और डिस्पैचर के निर्देश मानें।',
    yourAnswersLabel: 'आपके ट्रायज उत्तर',
    noContactReminder: 'याद रखें: इस ऐप ने किसी एम्बुलेंस से संपर्क नहीं किया है। वास्तविक आपात स्थिति में कृपया स्वयं 112 या 108 डायल करें।',
    allGuidesTitle: 'त्वरित प्राथमिक उपचार निर्देश',
    allGuidesSubtitle: 'आपकी चुनी गई भाषा में हमेशा उपलब्ध।',

    resultBadges: {
      urgent: 'तत्काल कदम — 112 / 108 कॉल करें',
      caution: 'ध्यान से निगरानी रखें — 112 / 108 कॉल करें',
      stable: 'शांत रहें और लगातार नज़र रखें'
    },

    safetyHeading: 'क्या बिल्कुल न करें',
    safetyRules: [
      'बेहोश या सुस्त व्यक्ति को भोजन, पानी या दवा कभी न दें।',
      'जब तक तत्काल खतरा (आग, धुआँ या ट्रैफ़िक) न हो, गंभीर घायल व्यक्ति को न हिलाएँ।',
      'चिकित्सा विशेषज्ञों की सलाह के बिना हेलमेट या घाव में धँसी वस्तुएँ न निकालें।'
    ],

    guides: {
      notBreathing: {
        badge: 'अति आवश्यक',
        severity: 'urgent',
        title: 'सामान्य रूप से साँस नहीं ले रहा है',
        steps: [
          'तुरंत 112 या 108 पर कॉल करें और फोन स्पीकर पर रखें।',
          'आपातकालीन डिस्पैचर के चरण-दर-चरण निर्देशों का पालन करें।',
          'यदि आप प्रशिक्षित हैं और डिस्पैचर कहें, तो ही CPR (छाती के बीच में मज़बूत और नियमित दबाव) शुरू करें।',
          'यदि पास में AED उपलब्ध और उपयुक्त हो, तो उसे चालू करके उसके वॉइस निर्देश मानें।',
          'प्रशिक्षित टीम के पहुँचने तक डिस्पैचर के अनुसार सहायता जारी रखें।'
        ],
        warning: 'स्वयं कोई चिकित्सीय निदान न करें। केवल प्रशिक्षण या डिस्पैचर के मार्गदर्शन में ही CPR/AED का उपयोग करें।'
      },
      severeBleeding: {
        badge: 'अति आवश्यक',
        severity: 'urgent',
        title: 'गंभीर रक्तस्राव',
        steps: [
          'अपनी सुरक्षा सुनिश्चित करें और 112 या 108 पर कॉल करें।',
          'साफ़ कपड़े या ड्रेसिंग से घाव पर सीधा और मज़बूत दबाव बनाए रखें।',
          'लगातार दबाव रखें। यदि खून कपड़े से बाहर आए, तो पहले कपड़े को हटाए बिना ऊपर से दूसरा साफ़ कपड़ा रखें।',
          'डिस्पैचर के निर्देश मानते हुए घायल व्यक्ति को शांत और गर्म रखें।',
          'चिकित्सीय मदद मिलने तक भोजन, पानी या दवा न दें।'
        ],
        warning: 'घाव में धँसी काँच या नुकीली वस्तु को बाहर न खींचें; उसके आसपास हल्का दबाव बनाएँ।'
      },
      unconsciousBreathing: {
        badge: 'सावधानी',
        severity: 'caution',
        title: 'बेहोश है लेकिन सामान्य रूप से साँस ले रहा है',
        steps: [
          'तुरंत 112 या 108 पर कॉल करें और साँस पर लगातार नज़र रखें।',
          'यदि गर्दन या रीढ़ की चोट का संदेह है, तो तत्काल खतरा न होने पर व्यक्ति को न हिलाएँ।',
          'केवल तभी जब गर्दन/रीढ़ की चोट का संदेह न हो और उल्टी/साँस मार्ग का जोखिम हो, प्रशिक्षित होने पर व्यक्ति को सावधानी से करवट (रिकवरी पोजीशन) में लिटाएँ।',
          'गले/कमर के तंग कपड़े ढीले करें और ठंड या ट्रैफ़िक से बचाएँ।',
          'यदि साँस रुक जाए या असामान्य हो जाए, तो तुरंत डिस्पैचर के निर्देश मानें।'
        ],
        warning: 'बेहोश व्यक्ति को भोजन, पानी या दवा बिल्कुल न दें।'
      },
      neckSpine: {
        badge: 'सुरक्षा चेतावनी',
        severity: 'caution',
        title: 'गर्दन या रीढ़ की चोट का संदेह',
        steps: [
          'किसी भी सड़क दुर्घटना के बाद गर्दन या रीढ़ की चोट की संभावना मानें।',
          'अनावश्यक हिलना-डुलना न करें — व्यक्ति को उसी स्थिति में स्थिर रखें।',
          'उन्हें शांत स्वर में सिर न घुमाने और उठने/बैठने की कोशिश न करने के लिए कहें।',
          'ट्रैफ़िक को सचेत करें और रीढ़ को स्थिर करने वाले प्रशिक्षित 108 कर्मियों का इंतज़ार करें।',
          'केवल आग या तेज़ ट्रैफ़िक जैसे तत्काल जानलेवा खतरे में ही व्यक्ति को हटाएँ।'
        ],
        warning: 'रीढ़ की चोट वाले व्यक्ति को हिलाने से नुकसान बढ़ सकता है। सुरक्षित होने पर विशेषज्ञों का इंतज़ार करें।'
      },
      respondingStable: {
        badge: 'निगरानी',
        severity: 'stable',
        title: 'प्रतिक्रिया दे रहा है, सामान्य साँस है और गंभीर रक्तस्राव नहीं है',
        steps: [
          'व्यक्ति ठीक लगे तो भी अंदरूनी चोट हो सकती है — 112 या 108 पर कॉल करें या चिकित्सीय जाँच कराएँ।',
          'सहायता आने तक उन्हें शांत, गर्म और स्थिर रखें।',
          'चक्कर आना, भ्रम, साँस की तकलीफ़ या बढ़ते दर्द के लिए लगातार निगरानी रखें।',
          'गर्दन, पीठ या अंगों में तेज़ दर्द हो तो अनावश्यक मूवमेंट न करें।',
          'डॉक्टरी जाँच से पहले भोजन, पानी या दर्द की दवा न दें।'
        ],
        warning: 'यदि साँस या होश में कोई बदलाव आए, तो तुरंत “फिर से शुरू करें” दबाएँ और 112 / 108 पर कॉल करें।'
      }
    }
  },

  or: {
    heroEyebrow: 'ପର୍ଯ୍ୟାୟ 02 · ପ୍ରାଥମିକ ଚିକିତ୍ସା ଓ ଭଏସ୍ ଟ୍ରାୟଜ୍',
    heroTitle: 'ଜରୁରୀ ପ୍ରାଥମିକ ଚିକିତ୍ସା',
    heroDesc:
      'ଜରୁରୀ ସେବାକୁ ଯୋଗାଯୋଗ କରିବା ସମୟରେ ସହାୟତାକାରୀମାନଙ୍କ ପାଇଁ ଶାନ୍ତ, ସହଜ ପ୍ରାଥମିକ ଚିକିତ୍ସା ମାର୍ଗଦର୍ଶିକା ଏବଂ ଭଏସ୍ ପଠନ ସୁବିଧା।',
    backHome: 'ହୋମ୍‌କୁ ଫେରନ୍ତୁ',

    callTitle: 'ପ୍ରକୃତ ଜରୁରୀ ପରିସ୍ଥିତିରେ ତୁରନ୍ତ 112 କିମ୍ବା 108 କୁ କଲ୍ କରନ୍ତୁ',
    callSub:
      'GoldenLink ଆପେଆପେ ଆମ୍ବୁଲାନ୍ସକୁ କଲ୍ କରେ ନାହିଁ। ଆପଣଙ୍କ ଫୋନ୍‌ରୁ କଲ୍ କରିବାକୁ ତଳେ ଥିବା ବଟନ୍ ଦବାନ୍ତୁ।',
    call112: '112 କଲ୍ କରନ୍ତୁ',
    call108: '108 କଲ୍ କରନ୍ତୁ',
    call112Sub: 'ଜରୁରୀକାଳୀନ',
    call108Sub: 'ଆମ୍ବୁଲାନ୍ସ',

    disclaimerTitle: 'ମୌଳିକ ପ୍ରାଥମିକ ଚିକିତ୍ସା ସୂଚନା — ଡାକ୍ତରୀ ପରାମର୍ଶ ନୁହେଁ',
    disclaimerBody:
      'ଏହା କେବଳ ସାଧାରଣ ଓ ସୁରକ୍ଷିତ ପ୍ରାଥମିକ ଚିକିତ୍ସା ମାର୍ଗଦର୍ଶିକା। ଏହା କୌଣସି ଆଘାତ ନିର୍ଣ୍ଣୟ କରେ ନାହିଁ କିମ୍ବା ପ୍ରଶିକ୍ଷିତ ଡାକ୍ତର/ଡିସ୍ପାଚରଙ୍କ ବିକଳ୍ପ ନୁହେଁ।',

    languageLabel: 'ଭାଷା ବାଛନ୍ତୁ',
    readAloud: 'ସ୍ୱରରେ ଶୁଣନ୍ତୁ',
    stopVoice: 'ସ୍ୱର ବନ୍ଦ କରନ୍ତୁ',
    autoReadLabel: 'ପ୍ରଶ୍ନ ଆପେଆପେ ପଢ଼ନ୍ତୁ',
    speakingLabel: 'ପଢ଼ାଯାଉଛି…',
    voiceUnsupported: 'ଏହି ବ୍ରାଉଜରରେ ଭଏସ୍ ରିଡଆଉଟ୍ (Web Speech API) ସମର୍ଥିତ ନୁହେଁ। ଲିଖିତ ନିର୍ଦ୍ଦେଶାବଳୀ ଉପଲବ୍ଧ ଅଛି।',
    voiceFallback: 'ଏହି ଡିଭାଇସ୍‌ରେ {lang} ଭଏସ୍ ପ୍ୟାକ୍ ନାହିଁ। ବ୍ରାଉଜର ଡିଫଲ୍ଟ ସ୍ୱର ବ୍ୟବହାର ହେବ କିମ୍ବା ସିଧାସଳଖ ପଢ଼ନ୍ତୁ।',
    voiceError: 'ସ୍ୱର ଚାଲିପାରିଲା ନାହିଁ। ଦୟାକରି ଲିଖିତ ନିର୍ଦ୍ଦେଶ ପାଳନ କରନ୍ତୁ।',

    startTitle: 'ଜରୁରୀ ପ୍ରାଥମିକ ଚିକିତ୍ସା ଓ 3-ପର୍ଯ୍ୟାୟ ଟ୍ରାୟଜ୍',
    startDesc:
      'ଜରୁରୀ ସହାୟତା ଆସିବା ପର୍ଯ୍ୟନ୍ତ ସୁରକ୍ଷିତ ମାର୍ଗଦର୍ଶିକା ପାଇବାକୁ ତିନୋଟି ସହଜ ହଁ/ନାଁ ପ୍ରଶ୍ନର ଉତ୍ତର ଦିଅନ୍ତୁ। ପ୍ରଥମେ ସ୍ଥାନ ସୁରକ୍ଷିତ ଅଛି କି ଯାଞ୍ଚ କରନ୍ତୁ।',
    startButton: 'ଜରୁରୀ ପ୍ରାଥମିକ ଚିକିତ୍ସା',
    startHint: '30 ସେକେଣ୍ଡରୁ କମ୍ ସମୟ · ଟଚ୍ କିମ୍ବା ଭଏସ୍ ସହାୟତା ସହିତ',

    stepLabel: 'ପର୍ଯ୍ୟାୟ {current} / {total}',
    yes: 'ହଁ',
    no: 'ନାଁ',
    back: 'ପୂର୍ବ ପ୍ରଶ୍ନ',
    startAgain: 'ପୁଣି ଆରମ୍ଭ କରନ୍ତୁ',
    hospitalFinderLink: 'ନିକଟସ୍ଥ ହସ୍ପିଟାଲ୍ ଖୋଜନ୍ତୁ (ପର୍ଯ୍ୟାୟ 3)',

    questions: {
      responding: {
        shortLabel: 'ପ୍ରତିକ୍ରିୟା',
        prompt: 'ଆହତ ବ୍ୟକ୍ତି ପ୍ରତିକ୍ରିୟା ଦେଉଛନ୍ତି କି?',
        hint: 'କାନ୍ଧକୁ ଆସ୍ତେ ଛୁଇଁ ଜୋର୍‌ରେ ପଚାରନ୍ତୁ ସେ ଠିକ୍ ଅଛନ୍ତି କି। ବେକ କିମ୍ବା ମୁଣ୍ଡକୁ ହଲାନ୍ତୁ ନାହିଁ।'
      },
      breathing: {
        shortLabel: 'ସାଧାରଣ ଶ୍ୱାସ',
        prompt: 'ବ୍ୟକ୍ତିଜଣକ ସାଧାରଣ ଭାବରେ ଶ୍ୱାସ ନେଉଛନ୍ତି କି?',
        hint: 'କିଛି ସେକେଣ୍ଡ ଛାତିର ଗତି ଓ ଶ୍ୱାସ ଲକ୍ଷ୍ୟ କରନ୍ତୁ। ମଝିରେ ମଝିରେ ହାପେଇବା ସାଧାରଣ ଶ୍ୱାସ ନୁହେଁ।'
      },
      bleeding: {
        shortLabel: 'ଗୁରୁତର ରକ୍ତସ୍ରାବ',
        prompt: 'ଗୁରୁତର ରକ୍ତସ୍ରାବ ହେଉଛି କି?',
        hint: 'ଭୂମିରେ ରକ୍ତ ଜମିବା, କପଡ଼ା ଭିଜିଯିବା କିମ୍ବା କ୍ଷତରୁ ଅଧିକ ରକ୍ତ ବାହାରୁଥିବା ଦେଖନ୍ତୁ।'
      }
    },

    resultsTitle: 'ସୁରକ୍ଷିତ ପ୍ରାଥମିକ ଚିକିତ୍ସା ମାର୍ଗଦର୍ଶିକା',
    resultsSubtitle:
      'ଏହା ଆପଣଙ୍କ ଉତ୍ତର ଉପରେ ଆଧାରିତ ପ୍ରାଥମିକ ସୂଚନା। GoldenLink ରୋଗ ନିର୍ଣ୍ଣୟ କରେ ନାହିଁ — 112 / 108 କୁ କଲ୍ କରି ଡିସ୍ପାଚରଙ୍କ ନିର୍ଦ୍ଦେଶ ପାଳନ କରନ୍ତୁ।',
    yourAnswersLabel: 'ଆପଣଙ୍କ ଉତ୍ତର',
    noContactReminder: 'ସୂଚନା: ଏହି ଆପ୍ କୌଣସି ଆମ୍ବୁଲାନ୍ସ ସହିତ ଯୋଗାଯୋଗ କରିନାହିଁ। ପ୍ରକୃତ ଜରୁରୀ ପରିସ୍ଥିତିରେ ନିଜେ 112 କିମ୍ବା 108 ଡାଏଲ୍ କରନ୍ତୁ।',
    allGuidesTitle: 'ତ୍ୱରିତ ପ୍ରାଥମିକ ଚିକିତ୍ସା ନିର୍ଦ୍ଦେଶାବଳୀ',
    allGuidesSubtitle: 'ଆପଣ ବାଛିଥିବା ଭାଷାରେ ସର୍ବଦା ଉପଲବ୍ଧ।',

    resultBadges: {
      urgent: 'ତୁରନ୍ତ ପଦକ୍ଷେପ — 112 / 108 କଲ୍ କରନ୍ତୁ',
      caution: 'ସତର୍କ ଭାବରେ ନଜର ରଖନ୍ତୁ — 112 / 108 କଲ୍ କରନ୍ତୁ',
      stable: 'ଶାନ୍ତ ରୁହନ୍ତୁ ଓ ଲକ୍ଷ୍ୟ କରନ୍ତୁ'
    },

    safetyHeading: 'କ’ଣ ଆଦୌ କରିବେ ନାହିଁ',
    safetyRules: [
      'ଅଚେତ କିମ୍ବା ଝୁମୁଥିବା ବ୍ୟକ୍ତିଙ୍କୁ ଖାଦ୍ୟ, ପାଣି କିମ୍ବା ଔଷଧ ଦିଅନ୍ତୁ ନାହିଁ।',
      'ତୁରନ୍ତ ବିପଦ (ନିଆଁ, ଧୂଆଁ କିମ୍ବା ଟ୍ରାଫିକ୍) ନ ଥିଲେ ଗୁରୁତର ଆହତ ବ୍ୟକ୍ତିଙ୍କୁ ଘୁଞ୍ଚାନ୍ତୁ ନାହିଁ।',
      'ଡାକ୍ତରୀ ବିଶେଷଜ୍ଞଙ୍କ ପରାମର୍ଶ ବିନା ହେଲମେଟ୍ କିମ୍ବା କ୍ଷତରେ ଫସିଥିବା ବସ୍ତୁ ବାହାର କରନ୍ତୁ ନାହିଁ।'
    ],

    guides: {
      notBreathing: {
        badge: 'ଅତି ଜରୁରୀ',
        severity: 'urgent',
        title: 'ସାଧାରଣ ଭାବରେ ଶ୍ୱାସ ନେଉନାହାନ୍ତି',
        steps: [
          'ତୁରନ୍ତ 112 କିମ୍ବା 108 କୁ କଲ୍ କରି ଫୋନ୍ ସ୍ପିକର୍ ଅନ୍ କରନ୍ତୁ।',
          'ଜରୁରୀ ଡିସ୍ପାଚରଙ୍କ ନିର୍ଦ୍ଦେଶକୁ ଧ୍ୟାନର ସହ ପାଳନ କରନ୍ତୁ।',
          'ପ୍ରଶିକ୍ଷିତ ହୋଇଥିଲେ ଓ ଡିସ୍ପାଚର କହିଲେ ହିଁ CPR (ଛାତି ମଝିରେ ଦୃଢ଼ ଓ ନିୟମିତ ଚାପ) ଆରମ୍ଭ କରନ୍ତୁ।',
          'ପାଖରେ AED ଉପଲବ୍ଧ ଓ ଉପଯୁକ୍ତ ଥିଲେ ଅନ୍ କରି ତା’ର ଭଏସ୍ ନିର୍ଦ୍ଦେଶ ପାଳନ କରନ୍ତୁ।',
          'ପ୍ରଶିକ୍ଷିତ ଦଳ ଆସିବା ପର୍ଯ୍ୟନ୍ତ ଡିସ୍ପାଚରଙ୍କ ନିର୍ଦ୍ଦେଶ ଅନୁଯାୟୀ ଚାଲୁ ରଖନ୍ତୁ।'
        ],
        warning: 'ନିଜେ ନିର୍ଣ୍ଣୟ କରନ୍ତୁ ନାହିଁ। କେବଳ ପ୍ରଶିକ୍ଷଣ କିମ୍ବା ଡିସ୍ପାଚରଙ୍କ ମାର୍ଗଦର୍ଶନରେ CPR/AED ବ୍ୟବହାର କରନ୍ତୁ।'
      },
      severeBleeding: {
        badge: 'ଅତି ଜରୁରୀ',
        severity: 'urgent',
        title: 'ଗୁରୁତର ରକ୍ତସ୍ରାବ',
        steps: [
          'ନିଜର ସୁରକ୍ଷା ସୁନିଶ୍ଚିତ କରନ୍ତୁ ଏବଂ 112 କିମ୍ବା 108 କୁ କଲ୍ କରନ୍ତୁ।',
          'ସଫା କପଡ଼ା କିମ୍ବା ଡ୍ରେସିଂ ସାହାଯ୍ୟରେ କ୍ଷତ ଉପରେ ସିଧା ଓ ଦୃଢ଼ ଚାପ ଦିଅନ୍ତୁ।',
          'ଲଗାତାର ଚାପ ରଖନ୍ତୁ। ରକ୍ତ ଭିଜିଗଲେ ପ୍ରଥମ କପଡ଼ା ନ ଉଠାଇ ତା’ ଉପରେ ଆଉ ଏକ ସଫା କପଡ଼ା ରଖନ୍ତୁ।',
          'ଡିସ୍ପାଚରଙ୍କ ନିର୍ଦ୍ଦେଶ ପାଳନ କରି ବ୍ୟକ୍ତିଙ୍କୁ ଶାନ୍ତ ଓ ଉଷ୍ମ ରଖନ୍ତୁ।',
          'ଡାକ୍ତରୀ ସହାୟତା ଆସିବା ପର୍ଯ୍ୟନ୍ତ ଖାଦ୍ୟ, ପାଣି କିମ୍ବା ଔଷଧ ଦିଅନ୍ତୁ ନାହିଁ।'
        ],
        warning: 'କ୍ଷତରେ ଫସିଥିବା କାଚ କିମ୍ବା ଧାରୁଆ ବସ୍ତୁ ଟାଣନ୍ତୁ ନାହିଁ; ତା’ ଚାରିପାଖରେ ସତର୍କତାର ସହ ଚାପ ଦିଅନ୍ତୁ।'
      },
      unconsciousBreathing: {
        badge: 'ସତର୍କତା',
        severity: 'caution',
        title: 'ଅଚେତ କିନ୍ତୁ ସାଧାରଣ ଶ୍ୱାସ ନେଉଛନ୍ତି',
        steps: [
          'ତୁରନ୍ତ 112 କିମ୍ବା 108 କୁ କଲ୍ କରି ଶ୍ୱାସ ଉପରେ ଲଗାତାର ନଜର ରଖନ୍ତୁ।',
          'ବେକ କିମ୍ବା ମେରୁଦଣ୍ଡ ଆଘାତର ସନ୍ଦେହ ଥିଲେ ତୁରନ୍ତ ବିପଦ ନ ଥିବା ପର୍ଯ୍ୟନ୍ତ ଘୁଞ୍ଚାନ୍ତୁ ନାହିଁ।',
          'କେବଳ ବେକ/ମେରୁଦଣ୍ଡ ଆଘାତ ନ ଥିଲେ ଓ ବାନ୍ତି/ଶ୍ୱାସ ଅବରୋଧର ଆଶଙ୍କା ଥିଲେ, ପ୍ରଶିକ୍ଷିତ ହୋଇଥିଲେ ହିଁ ଆସ୍ତେ କଡ଼କୁ ଶୁଆନ୍ତୁ।',
          'ବେକ/ଅଣ୍ଟାର ଟାଣ କପଡ଼ା ଢିଲା କରନ୍ତୁ ଓ ଥଣ୍ଡା କିମ୍ବା ଟ୍ରାଫିକ୍‌ରୁ ରକ୍ଷା କରନ୍ତୁ।',
          'ଶ୍ୱାସ ବନ୍ଦ ହେଲେ ବା ବଦଳିଲେ ତୁରନ୍ତ ଡିସ୍ପାଚରଙ୍କ ନିର୍ଦ୍ଦେଶ ପାଳନ କରନ୍ତୁ।'
        ],
        warning: 'ଅଚେତ ବ୍ୟକ୍ତିଙ୍କୁ ଖାଦ୍ୟ, ପାଣି କିମ୍ବା ଔଷଧ ଆଦୌ ଦିଅନ୍ତୁ ନାହିଁ।'
      },
      neckSpine: {
        badge: 'ସୁରକ୍ଷା ସତର୍କତା',
        severity: 'caution',
        title: 'ବେକ କିମ୍ବା ମେରୁଦଣ୍ଡ ଆଘାତର ସନ୍ଦେହ',
        steps: [
          'ଯେକୌଣସି ସଡ଼କ ଦୁର୍ଘଟଣା ପରେ ବେକ କିମ୍ବା ମେରୁଦଣ୍ଡ ଆଘାତର ସମ୍ଭାବନା ଧରନ୍ତୁ।',
          'ଅନାବଶ୍ୟକ ଭାବରେ ଘୁଞ୍ଚାନ୍ତୁ ନାହିଁ — ବ୍ୟକ୍ତିଙ୍କୁ ସେଇ ସ୍ଥିତିରେ ସ୍ଥିର ରଖନ୍ତୁ।',
          'ମୁଣ୍ଡ ନ ବୁଲାଇବାକୁ ଓ ଉଠିବାକୁ/ବସିବାକୁ ଚେଷ୍ଟା ନ କରିବାକୁ ଶାନ୍ତ ଭାବରେ କୁହନ୍ତୁ।',
          'ଟ୍ରାଫିକ୍‌କୁ ସଚେତନ କରନ୍ତୁ ଓ ପ୍ରଶିକ୍ଷିତ 108 କର୍ମଚାରୀଙ୍କ ପାଇଁ ଅପେକ୍ଷା କରନ୍ତୁ।',
          'କେବଳ ନିଆଁ କିମ୍ବା ଦ୍ରୁତ ଟ୍ରାଫିକ୍ ଭଳି ତୁରନ୍ତ ଜୀବନନାଶକ ବିପଦ ଥିଲେ ହିଁ ଘୁଞ୍ଚାନ୍ତୁ।'
        ],
        warning: 'ମେରୁଦଣ୍ଡ ଆଘାତ ଥିବା ବ୍ୟକ୍ତିଙ୍କୁ ଘୁଞ୍ଚାଇଲେ କ୍ଷତି ବଢ଼ିପାରେ। ସୁରକ୍ଷିତ ଥିବା ପର୍ଯ୍ୟନ୍ତ ବିଶେଷଜ୍ଞଙ୍କ ପାଇଁ ଅପେକ୍ଷା କରନ୍ତୁ।'
      },
      respondingStable: {
        badge: 'ନଜର ରଖନ୍ତୁ',
        severity: 'stable',
        title: 'ପ୍ରତିକ୍ରିୟା ଦେଉଛନ୍ତି, ସାଧାରଣ ଶ୍ୱାସ ଅଛି ଓ ଗୁରୁତର ରକ୍ତସ୍ରାବ ନାହିଁ',
        steps: [
          'ବ୍ୟକ୍ତି ଠିକ୍ ଦେଖାଗଲେ ମଧ୍ୟ ଭିତରୁ ଆଘାତ ଥାଇପାରେ — 112 କିମ୍ବା 108 କୁ କଲ୍ କରନ୍ତୁ କିମ୍ବା ଡାକ୍ତରୀ ଯାଞ୍ଚ କରାନ୍ତୁ।',
          'ସହାୟତା ଆସିବା ପର୍ଯ୍ୟନ୍ତ ସେମାନଙ୍କୁ ଶାନ୍ତ, ଉଷ୍ମ ଓ ସ୍ଥିର ରଖନ୍ତୁ।',
          'ମୁଣ୍ଡ ବୁଲାଇବା, ଦ୍ୱନ୍ଦ୍ୱ, ଶ୍ୱାସ କଷ୍ଟ କିମ୍ବା ବଢ଼ୁଥିବା ଯନ୍ତ୍ରଣା ପାଇଁ ନଜର ରଖନ୍ତୁ।',
          'ବେକ, ପିଠି କିମ୍ବା ହାତଗୋଡ଼ରେ ଯନ୍ତ୍ରଣା ଥିଲେ ଅନାବଶ୍ୟକ ଘୁଞ୍ଚାନ୍ତୁ ନାହିଁ।',
          'ଡାକ୍ତରୀ ଯାଞ୍ଚ ପୂର୍ବରୁ ଖାଦ୍ୟ, ପାଣି କିମ୍ବା ଔଷଧ ଦିଅନ୍ତୁ ନାହିଁ।'
        ],
        warning: 'ଶ୍ୱାସ କିମ୍ବା ଚେତନାରେ ପରିବର୍ତ୍ତନ ହେଲେ ତୁରନ୍ତ “ପୁଣି ଆରମ୍ଭ କରନ୍ତୁ” ଦବାଇ 112 / 108 କୁ କଲ୍ କରନ୍ତୁ।'
      }
    }
  }
};

export const TRIAGE_STEP_ORDER = ['responding', 'breathing', 'bleeding'];

/**
 * Conservatively maps the three Yes/No answers to ordered first-aid guide IDs.
 * Never diagnoses injuries — only surfaces relevant safety & first-aid steps.
 */
export function evaluateTriageGuidance(answers) {
  const { responding, breathing, bleeding } = answers;
  const recommendedGuides = [];
  let level = 'stable';

  if (breathing === false) {
    recommendedGuides.push('notBreathing');
    level = 'urgent';
  }

  if (bleeding === true) {
    recommendedGuides.push('severeBleeding');
    level = 'urgent';
  }

  if (responding === false && breathing === true) {
    recommendedGuides.push('unconsciousBreathing');
    if (level !== 'urgent') level = 'caution';
  }

  // Always remind about potential neck/spine injury for road-crash victims
  if (responding === false || breathing === false || bleeding === true) {
    recommendedGuides.push('neckSpine');
  } else {
    recommendedGuides.push('respondingStable', 'neckSpine');
  }

  return { level, guideIds: recommendedGuides };
}
