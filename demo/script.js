'use strict';

const REPORTS_DIR = 'reports/';

let activeRequest = null;
let activeAbcdeKey = null;   // currently-open ABCDE panel key

// ──────────────────────────────────────────
// Language (EN / DE)
// ──────────────────────────────────────────
// UI texts live here; report texts come from the engine, which stores a German copy
// next to each English one (feedback_de, action_de, note_de, ...).
const I18N = {
    en: {
        title: 'VR Evaluation Dashboard',
        loadingSessions: 'Loading session data...',
        selectSession: 'Select Student Session:',
        exampleSessions: 'Example sessions',
        uploadedSessions: 'Uploaded sessions',
        optAnnotated: 'Stufe 2 – Hypoglykämie Test 2 (Annotated)',
        optNoAnnotations: 'Stufe 2 – Hypoglykämie Test 2 (No Annotations)',
        uploadLog: 'Upload log',
        remove: 'Remove',
        totalScore: 'Total Score',
        downloadPdf: 'Download PDF',
        scoreSubtitle: 'out of 100 points | Pass threshold: 70',
        actionCoverage: 'Action Coverage',
        totalActions: 'Total Actions',
        evaluated: 'Evaluated',
        unknown: 'Unknown',
        viewUnknown: 'View Unknown Actions',
        scoreBreakdown: 'Score Breakdown',
        deductions: '(deductions)',
        abcdeTitle: 'Emergency Scheme — ABCDE',
        abcdeHint: 'Click a category for details',
        close: 'Close',
        feedbackLog: 'Feedback Log',
        criticalErrors: 'Critical Errors',
        criticalErrorsNote: 'The six most serious critical errors cap the score at 49 (Not passed). The others cost 3 points each.',
        errorCaps: 'caps score at 49',
        errorPoints: '−3 pts',

        session: 'Session', patient: 'Patient', date: 'Date', duration: 'Duration', decision: 'Decision',
        module: 'Module', na: 'n/a',
        verdict: 'Verdict',
        cappedAt: (before, reasons) => `Capped at 49 (score before cap: ${before}) — ${reasons}`,
        covered: pct => `${pct}% Covered`,
        allRecognised: 'None — all actions were recognised. 🎉',
        noFeedback: 'No feedback for this session.',
        noCriticalErrors: 'No critical errors 🎉',
        pts: n => `−${n} pts`,
        zeroPts: '✓ 0 pts',
        orderFollowed: '✓ Followed',
        orderNotFollowed: n => `✗ Not followed (${n})`,
        breakdown: { completeness: 'Completeness', timing: 'Timing', order: 'Order', critical_errors: 'Critical Errors' },
        abcde: { A_Airway: 'Airway', B_Breathing: 'Breathing', C_Circulation: 'Circulation', D_Disability: 'Disability', E_Exposure: 'Exposure' },
        callForHelp: 'Call for help / escalation',
        actionsDone: (done, total) => `${done}/${total} actions done`,
        noDeductions: 'No deductions',
        helpCalled: time => `Called ${time}`,
        helpLate: time => `Called late ${time}`,
        helpNotCalled: 'Not called',
        feedbackOnly: 'Feedback only, no points',
        details: '▼ details',
        noActionData: 'No detailed action data available for this category.',
        thAction: 'Action', thResult: 'Result', thTime: 'Time', thPoints: 'Points Deducted', thNote: 'Note / Reason',
        sumCompleted: 'Completed', sumMissed: 'Missed', sumLate: 'Late',
        sumTotal: 'Total actions in category', sumPoints: 'Points deducted',
        status: { 'Not passed': 'Not passed', Fail: 'Not passed' },
        loading: name => `Loading ${name}...`,
        loadFailed: 'Could not load report',
        notFound: path => `${path} not found.`,

        confirmRemove: name => `Remove "${name}"? Its log and report will be deleted from this computer.`,
        removed: name => `Removed ${name}.`,
        removeFailed: name => `${name} could not be removed. Please check that the app is still running.`,
        tooLarge: (name, mb) => `${name} is too large (limit ${mb} MB).`,
        scoring: name => `Scoring ${name}...`,
        duplicate: label => `This log is already available as "${label}", so it wasn't added again.`,
        added: (name, score, verdict) => `Added ${name}: ${score} / 100, ${verdict}.`,
        uploadFailed: name => `${name} could not be uploaded. Please check that the app is still running.`,

        pdf: {
            title: 'VR Training Evaluation Report',
            checklistTitle: 'ABCDE rules checklist',
            timelineTitle: 'Session timeline',
            continued: '(continued)',
            scenario: 'Scenario',
            durationValue: (d, n, unknown) => `${d} · ${n} actions` + (unknown ? `, ${unknown} not recognised` : ', all recognised'),
            caseSummary: 'Case summary',
            passMark: 'Pass mark 70',
            of100: 'of 100',
            capped: (before, reasons) => `The actions earned ${before} points. The score is capped at 49 because: ${reasons}.`,
            atOrAbove: score => `${score} of 100 points, at or above the pass mark.`,
            below: score => `${score} of 100 points, below the pass mark.`,
            pointsLost: parts => `Points lost for ${parts}.`,
            orderLine: n => `Order: ${n} rule${n === 1 ? '' : 's'} not followed (no points, see page 2).`,
            noPointsLost: 'No points were lost.',
            criticalCount: n => `${n} critical error${n === 1 ? '' : 's'} (see page 2).`,
            lostParts: { completeness: 'missing steps', timing: 'timing', order: 'order', critical_errors: 'critical errors' },
            glance: 'ABCDE at a glance',
            tile: {
                done: time => `Done ${time}`, inTime: time => `In time ${time}`, late: time => `Late ${time}`,
                all: n => `All ${n} steps done`, some: (k, n) => `${k} of ${n} steps`, none: 'Not done',
            },
            doneWell: 'Done well',
            toImprove: 'To improve',
            inTime: name => `${name} in time`,
            limitAt: (time, min) => `${time}, limit ${min} min`,
            groupComplete: (letter, name) => `${letter} ${name}: all steps done`,
            noCritical: 'No critical errors',
            noCriticalSub: 'No safety-relevant mistake was found.',
            rule: 'Rule:',
            more: n => `+ ${n} more in the checklist on page 2`,
            nothingToImprove: 'Nothing to improve was found.',
            nothingDoneWell: 'No step was completed in time.',
            statusWord: { Missed: 'not done', Late: 'late', Insufficient: 'insufficient', 'Wrong Order': 'wrong order' },
            checklistIntro: "The rules from the doctor's documents that apply to this scenario, and what happened in this session.",
            thRule: 'Rule',
            thSession: 'This session',
            general: 'Feedback only: no points',
            critical: n => `Critical errors: ${n}`,
            furtherDeductions: 'Other errors (feedback only, no points)',
            st: {
                done: time => time ? `Done ${time}` : 'Done', notDone: 'Not done', late: time => `Late ${time}`,
                notRequired: 'Not required', kept: 'Rule followed', violated: 'Order not followed', na: 'Not applicable',
                partial: (k, n) => `${k} of ${n}`, insufficient: 'Insufficient', occurred: 'Occurred', capped: 'Score capped at 49', minus3: '−3 points',
                deducted: 'Error',
            },
            missing: list => `missing: ${list}`,
            lateItems: list => `late: ${list}`,
            doneAt: time => `done at ${time}`,
            rules: {
                'Physician contact': 'Call the physician within 2 min',
                'Airway check (open/look/listen/feel)': 'Check the airway. A patient who speaks does not count.',
                'Breathing assessment': 'Check breathing',
                'Lung auscultation': 'Auscultate the lungs',
                'Pulse check': 'Check the pulse',
                'Capillary refill (ReCap)': 'Check capillary refill (ReCap)',
                monitoring: 'Monitoring within 5 min: blood pressure and 3-lead ECG',
                'Monitoring: pulse oximetry': 'Apply the pulse oximeter (SpO2) within 5 min',
                'Monitoring: temperature': 'Measure the temperature within 5 min',
                'Venous access (PVK)': 'Venous access within 5 min',
                'Infusion': 'Infusion within 6 min',
                'GCS / Neurological assessment': 'Assess GCS / neurology within 5 min',
                'Blood sugar measurement': 'Measure blood sugar when GCS is below 15 or the neurological exam shows a pathology',
                'Undress patient for examination': 'Undress the patient for examination',
                'Shock position': 'Shock position when shock signs are found',
                'Blood samples': 'Take blood samples with the venous access',
                balancedFluid: 'Give 1 litre of balanced electrolyte solution',
                'Red cell concentrates requested': 'Request red cell concentrates',
                BGA: 'Blood gas analysis (BGA) within 10 min: bleeding scenario only',
                FAST: 'FAST ultrasound within 10 min: bleeding scenario only',
                BREATHING_BEFORE_PULSE: 'Check breathing before pulse or palpation',
                MEDICATION_AFTER_MONITORING: 'No medication before monitoring',
                MEDICATION_AFTER_ASSESSMENT: 'No medication before the ABC assessment',
                PALPATION_BEFORE_FAST: 'Palpate before the FAST ultrasound',
                PREPARED_INFUSION_GIVEN: 'Give a prepared infusion',
                ABCDE_SEQUENCE: 'Assess A, B, C and D in this order',
            },
            orderDetail: {
                BREATHING_BEFORE_PULSE: c => c.status === 'violated'
                    ? `${c.action === 'palpation' ? 'palpation' : 'pulse'} ${c.first}, breathing ${c.second || 'never'}`
                    : `breathing first, at ${c.first}`,
                MEDICATION_AFTER_MONITORING: c => `medication ${c.first}, monitoring ${c.second || 'never'}`,
                MEDICATION_AFTER_ASSESSMENT: c => `medication ${c.first}, assessment ${c.second || 'never'}`,
                PALPATION_BEFORE_FAST: c => `palpation ${c.second}, FAST ${c.first}`,
                PREPARED_INFUSION_GIVEN: c => c.status === 'kept' ? 'prepared and given' : 'prepared, never given',
                ABCDE_SEQUENCE: c => c.sequence,
            },
            tlHeading: 'What happened when (minutes)',
            rows: { help: 'Help', A: 'Airway', B: 'Breathing', C: 'Circulation', D: 'Disability', E: 'Exposure', tx: 'Treatment', other: 'Other' },
            never: 'never',
            neverDone: 'never done',
            bloodSugar: 'Blood sugar',
            normal70: '70 normal',
            beforeBreathing: what => `${what === 'palpation' ? 'palpation' : 'pulse'} before breathing`,
            legend: {
                ok: 'done in time', late: 'late, wrong order or incomplete', missed: 'never done',
                na: 'not required', tx: 'treatment', info: 'other action', limit: "doctor's time limit",
            },
            keyMoments: 'Key moments',
            thTime: 'Time', thStep: 'Step', thWhat: "What happened · who · doctor's comment", thAssessment: 'Assessment',
            who: { trainee: 'trainee', delegated: 'delegated', both: 'trainee + delegated' },
            doctor: 'Doctor:',
            verdict: {
                inTime: 'In time', done: 'Done', late: 'Late', order: 'Too early', partial: (k, n) => `${k} of ${n}`,
                na: 'Not required', not_necessary: 'Not necessary', tx: 'Treatment',
                notScored: 'Not scored', orderNotFollowed: 'Order not followed',
            },
            limitRule: min => `Limit ${min} min.`,
            orderRule: 'Breathing (B) should come before this.',
            naRule: 'Not required in this scenario.',
            notNecessaryRule: 'Feedback only, no deduction.',
            notScoredRule: "No rule scores this action; see the doctor's comment.",
            npcLeftRule: 'An NPC was sent out, not the trainee, so the patient was not left alone.',
            sequenceRule: letters => `Came before ${letters}; ABCDE order is A, B, C, D (no points).`,
            missingRule: list => `Missing: ${list}.`,
            lateRule: list => `Late: ${list}.`,
            chipHelp: 'Help',
            keyStep: 'ABCDE step the action belongs to',
            keyHelp: 'Call for help / escalation',
            keyTx: 'Treatment: oxygen, medication, fluids or glucose given',
            keyOther: 'Other action, outside A–E',
            footer: 'VR Medical Evaluator · Report',
            page: (i, n) => `Page ${i} of ${n}`,
            filePrefix: 'Evaluation_',
        },
        errors: {
            ADRENALINE_WITH_CIRCULATION:      'Adrenaline while the patient still has circulation',
            UNINDICATED_ANESTHESIA_INDUCTION: 'Anaesthesia induction drug without an intubation',
            INDUCTION_DRUG_IN_ARREST:         'Anaesthesia induction drug during cardiac arrest',
            INTUBATION_WITHOUT_CAPNOGRAPHY:   'Intubation without capnography verification (ERC 2025)',
            INTUBATION_WITHOUT_AIRWAY_CHECK:  'Intubation before explicit airway check',
            INTUBATION_WITHOUT_INDUCTION:     'Intubation without anaesthesia induction while circulation exists',
            MISSED_CPR_INDICATION:            'CPR never started after arrest (BP not measurable or HR < 30)',
            SHOCK_POSITION_WITHOUT_INDICATION:'Shock position placed without prior pulse/recap-time check',
            SHOCK_POSITION_DYSPNOEA_ANGINA:   'Shock position with dyspnoea / angina pectoris',
            LEFT_PATIENT_ALONE:               'Trainee left the patient alone',
            OXYGEN_CHEST_PAIN_WITHOUT_INDICATION: 'Oxygen in myocardial infarction with SpO2 > 90%',
            SKIPPED_OXYGEN_CRITICAL_PATIENT:  'Oxygen omitted despite critical SpO2 (< 90%)',
            WRONG_DECISION_PCI:               'Wrong management decision: PCI / coronary angiography activated',
            MISSING_STEP_MONITORING:          'No monitoring equipment applied at all',
        },
    },
    de: {
        title: 'VR-Auswertungs-Dashboard',
        loadingSessions: 'Sitzungsdaten werden geladen...',
        selectSession: 'Sitzung auswählen:',
        exampleSessions: 'Beispielsitzungen',
        uploadedSessions: 'Hochgeladene Sitzungen',
        optAnnotated: 'Stufe 2 – Hypoglykämie Test 2 (mit Anmerkungen)',
        optNoAnnotations: 'Stufe 2 – Hypoglykämie Test 2 (ohne Anmerkungen)',
        uploadLog: 'Log hochladen',
        remove: 'Entfernen',
        totalScore: 'Gesamtpunktzahl',
        downloadPdf: 'PDF herunterladen',
        scoreSubtitle: 'von 100 Punkten | Bestehensgrenze: 70',
        actionCoverage: 'Erfasste Aktionen',
        totalActions: 'Aktionen gesamt',
        evaluated: 'Bewertet',
        unknown: 'Unbekannt',
        viewUnknown: 'Unbekannte Aktionen anzeigen',
        scoreBreakdown: 'Punkteabzüge',
        deductions: '(nach Art)',
        abcdeTitle: 'Notfallschema — ABCDE',
        abcdeHint: 'Für Details eine Kategorie anklicken',
        close: 'Schließen',
        feedbackLog: 'Feedback',
        criticalErrors: 'Kritische Fehler',
        criticalErrorsNote: 'Die sechs schwersten kritischen Fehler begrenzen die Punktzahl auf 49 (nicht bestanden). Die anderen kosten je 3 Punkte.',
        errorCaps: 'begrenzt auf 49',
        errorPoints: '−3 Pkt.',

        session: 'Sitzung', patient: 'Patient', date: 'Datum', duration: 'Dauer', decision: 'Entscheidung',
        module: 'Modul', na: 'k. A.',
        verdict: 'Ergebnis',
        cappedAt: (before, reasons) => `Auf 49 begrenzt (Punkte vor der Begrenzung: ${before}) — ${reasons}`,
        covered: pct => `${String(pct).replace('.', ',')} % erfasst`,
        allRecognised: 'Keine — alle Aktionen wurden erkannt. 🎉',
        noFeedback: 'Kein Feedback für diese Sitzung.',
        noCriticalErrors: 'Keine kritischen Fehler 🎉',
        pts: n => `−${n} Pkt.`,
        zeroPts: '✓ 0 Pkt.',
        orderFollowed: '✓ Eingehalten',
        orderNotFollowed: n => `✗ Nicht eingehalten (${n})`,
        breakdown: { completeness: 'Vollständigkeit', timing: 'Zeit', order: 'Reihenfolge', critical_errors: 'Kritische Fehler' },
        abcde: { A_Airway: 'Atemweg', B_Breathing: 'Atmung', C_Circulation: 'Kreislauf', D_Disability: 'Neurologie', E_Exposure: 'Exploration' },
        callForHelp: 'Hilfe rufen / Eskalation',
        actionsDone: (done, total) => `${done}/${total} Aktionen erledigt`,
        noDeductions: 'Keine Abzüge',
        helpCalled: time => `Gerufen ${time}`,
        helpLate: time => `Spät gerufen ${time}`,
        helpNotCalled: 'Nicht gerufen',
        feedbackOnly: 'Nur Feedback, keine Punkte',
        details: '▼ Details',
        noActionData: 'Für diese Kategorie liegen keine Detaildaten vor.',
        thAction: 'Aktion', thResult: 'Ergebnis', thTime: 'Zeit', thPoints: 'Punktabzug', thNote: 'Hinweis / Grund',
        sumCompleted: 'Erledigt', sumMissed: 'Versäumt', sumLate: 'Verspätet',
        sumTotal: 'Aktionen in der Kategorie', sumPoints: 'Punktabzug',
        status: {
            Completed: 'Erledigt', Missed: 'Versäumt', Late: 'Verspätet', 'Not Required': 'Nicht erforderlich',
            Passed: 'Bestanden', 'Wrong Order': 'Falsche Reihenfolge', Insufficient: 'Unzureichend',
            Pass: 'Bestanden', 'Not passed': 'Nicht bestanden', Fail: 'Nicht bestanden', Unknown: 'Unbekannt',
        },
        loading: name => `${name} wird geladen...`,
        loadFailed: 'Bericht konnte nicht geladen werden',
        notFound: path => `${path} nicht gefunden.`,

        confirmRemove: name => `"${name}" entfernen? Log und Bericht werden von diesem Computer gelöscht.`,
        removed: name => `${name} entfernt.`,
        removeFailed: name => `${name} konnte nicht entfernt werden. Bitte prüfen, ob die App noch läuft.`,
        tooLarge: (name, mb) => `${name} ist zu groß (Grenze ${mb} MB).`,
        scoring: name => `${name} wird bewertet...`,
        duplicate: label => `Dieses Log ist bereits als "${label}" vorhanden und wurde nicht erneut hinzugefügt.`,
        added: (name, score, verdict) => `${name} hinzugefügt: ${score} / 100, ${verdict}.`,
        uploadFailed: name => `${name} konnte nicht hochgeladen werden. Bitte prüfen, ob die App noch läuft.`,

        pdf: {
            title: 'VR-Trainingsauswertungsbericht',
            checklistTitle: 'ABCDE-Regel-Checkliste',
            timelineTitle: 'Zeitverlauf der Sitzung',
            continued: '(Fortsetzung)',
            scenario: 'Szenario',
            durationValue: (d, n, unknown) => `${d} · ${n} Aktionen` + (unknown ? `, ${unknown} nicht erkannt` : ', alle erkannt'),
            caseSummary: 'Fallzusammenfassung',
            passMark: 'Bestehensgrenze 70',
            of100: 'von 100',
            capped: (before, reasons) => `Die Aktionen ergaben ${before} Punkte. Die Punktzahl ist auf 49 begrenzt wegen: ${reasons}.`,
            atOrAbove: score => `${score} von 100 Punkten, auf oder über der Bestehensgrenze.`,
            below: score => `${score} von 100 Punkten, unter der Bestehensgrenze.`,
            pointsLost: parts => `Punktabzug für ${parts}.`,
            orderLine: n => `Reihenfolge: ${n} Regel${n === 1 ? '' : 'n'} nicht eingehalten (keine Punkte, siehe Seite 2).`,
            noPointsLost: 'Es gab keinen Punktabzug.',
            criticalCount: n => `${n} kritische${n === 1 ? 'r' : ''} Fehler (siehe Seite 2).`,
            lostParts: { completeness: 'fehlende Schritte', timing: 'Zeit', order: 'Reihenfolge', critical_errors: 'kritische Fehler' },
            glance: 'ABCDE auf einen Blick',
            tile: {
                done: time => `Erledigt ${time}`, inTime: time => `Rechtzeitig ${time}`, late: time => `Verspätet ${time}`,
                all: n => `Alle ${n} Schritte erledigt`, some: (k, n) => `${k} von ${n} Schritten`, none: 'Nicht erledigt',
            },
            doneWell: 'Gut gemacht',
            toImprove: 'Verbesserungspotenzial',
            inTime: name => `${name} rechtzeitig`,
            limitAt: (time, min) => `${time}, Grenze ${min} min`,
            groupComplete: (letter, name) => `${letter} ${name}: alle Schritte erledigt`,
            noCritical: 'Keine kritischen Fehler',
            noCriticalSub: 'Es wurde kein sicherheitsrelevanter Fehler gefunden.',
            rule: 'Regel:',
            more: n => `+ ${n} weitere in der Checkliste auf Seite 2`,
            nothingToImprove: 'Es wurde nichts zu verbessern gefunden.',
            nothingDoneWell: 'Kein Schritt wurde rechtzeitig erledigt.',
            statusWord: { Missed: 'nicht erledigt', Late: 'verspätet', Insufficient: 'unzureichend', 'Wrong Order': 'falsche Reihenfolge' },
            checklistIntro: 'Die Regeln aus den Dokumenten des Arztes, die für dieses Szenario gelten, und was in dieser Sitzung passiert ist.',
            thRule: 'Regel',
            thSession: 'Diese Sitzung',
            general: 'Nur Feedback: keine Punkte',
            critical: n => `Kritische Fehler: ${n}`,
            furtherDeductions: 'Weitere Fehler (nur Feedback, keine Punkte)',
            st: {
                done: time => time ? `Erledigt ${time}` : 'Erledigt', notDone: 'Nicht erledigt', late: time => `Verspätet ${time}`,
                notRequired: 'Nicht erforderlich', kept: 'Regel eingehalten', violated: 'Reihenfolge nicht eingehalten', na: 'Nicht zutreffend',
                partial: (k, n) => `${k} von ${n}`, insufficient: 'Unzureichend', occurred: 'Aufgetreten', capped: 'Punktzahl auf 49 begrenzt', minus3: '−3 Punkte',
                deducted: 'Fehler',
            },
            missing: list => `fehlt: ${list}`,
            lateItems: list => `verspätet: ${list}`,
            doneAt: time => `erledigt um ${time}`,
            rules: {
                'Physician contact': 'Arzt innerhalb von 2 min verständigen',
                'Airway check (open/look/listen/feel)': 'Atemweg kontrollieren. Dass der Patient spricht, zählt nicht.',
                'Breathing assessment': 'Atmung prüfen',
                'Lung auscultation': 'Lunge auskultieren',
                'Pulse check': 'Puls tasten',
                'Capillary refill (ReCap)': 'Rekapillarisierungszeit prüfen (ReCap)',
                monitoring: 'Monitoring innerhalb von 5 min: Blutdruck und 3-Kanal-EKG',
                'Monitoring: pulse oximetry': 'Pulsoxymeter (SpO2) innerhalb von 5 min anlegen',
                'Monitoring: temperature': 'Temperatur innerhalb von 5 min messen',
                'Venous access (PVK)': 'Venöser Zugang innerhalb von 5 min',
                'Infusion': 'Infusion innerhalb von 6 min',
                'GCS / Neurological assessment': 'GCS / Neurologie innerhalb von 5 min erheben',
                'Blood sugar measurement': 'Blutzucker messen, wenn der GCS unter 15 liegt oder die neurologische Untersuchung auffällig ist',
                'Undress patient for examination': 'Patient zur Untersuchung entkleiden',
                'Shock position': 'Schocklagerung bei Schockzeichen',
                'Blood samples': 'Blutentnahme mit dem venösen Zugang',
                balancedFluid: '1 Liter balancierte Vollelektrolytlösung geben',
                'Red cell concentrates requested': 'Erythrozytenkonzentrate anfordern',
                BGA: 'Blutgasanalyse (BGA) innerhalb von 10 min: nur im Blutungsszenario',
                FAST: 'FAST-Sonographie innerhalb von 10 min: nur im Blutungsszenario',
                BREATHING_BEFORE_PULSE: 'Atmung vor Puls und Palpation prüfen',
                MEDICATION_AFTER_MONITORING: 'Keine Medikamente vor dem Monitoring',
                MEDICATION_AFTER_ASSESSMENT: 'Keine Medikamente vor der ABC-Beurteilung',
                PALPATION_BEFORE_FAST: 'Palpation vor der FAST-Sonographie',
                PREPARED_INFUSION_GIVEN: 'Eine vorbereitete Infusion auch geben',
                ABCDE_SEQUENCE: 'A, B, C und D in dieser Reihenfolge beurteilen',
            },
            orderDetail: {
                BREATHING_BEFORE_PULSE: c => c.status === 'violated'
                    ? `${c.action === 'palpation' ? 'Palpation' : 'Puls'} ${c.first}, Atmung ${c.second || 'nie'}`
                    : `Atmung zuerst, um ${c.first}`,
                MEDICATION_AFTER_MONITORING: c => `Medikament ${c.first}, Monitoring ${c.second || 'nie'}`,
                MEDICATION_AFTER_ASSESSMENT: c => `Medikament ${c.first}, Beurteilung ${c.second || 'nie'}`,
                PALPATION_BEFORE_FAST: c => `Palpation ${c.second}, FAST ${c.first}`,
                PREPARED_INFUSION_GIVEN: c => c.status === 'kept' ? 'vorbereitet und gegeben' : 'vorbereitet, nie gegeben',
                ABCDE_SEQUENCE: c => c.sequence,
            },
            tlHeading: 'Was wann passiert ist (Minuten)',
            rows: { help: 'Hilfe', A: 'Atemweg', B: 'Atmung', C: 'Kreislauf', D: 'Neurologie', E: 'Exploration', tx: 'Behandlung', other: 'Sonstiges' },
            never: 'nie',
            neverDone: 'nie erledigt',
            bloodSugar: 'Blutzucker',
            normal70: '70 normal',
            beforeBreathing: what => `${what === 'palpation' ? 'Palpation' : 'Puls'} vor Atmung`,
            legend: {
                ok: 'rechtzeitig erledigt', late: 'verspätet, falsche Reihenfolge oder unvollständig', missed: 'nie erledigt',
                na: 'nicht erforderlich', tx: 'Behandlung', info: 'sonstige Aktion', limit: 'Zeitgrenze des Arztes',
            },
            keyMoments: 'Schlüsselmomente',
            thTime: 'Zeit', thStep: 'Schritt', thWhat: 'Was passiert ist · wer · Kommentar des Arztes', thAssessment: 'Bewertung',
            who: { trainee: 'Teilnehmer', delegated: 'delegiert', both: 'Teilnehmer + delegiert' },
            doctor: 'Arzt:',
            verdict: {
                inTime: 'Rechtzeitig', done: 'Erledigt', late: 'Verspätet', order: 'Zu früh', partial: (k, n) => `${k} von ${n}`,
                na: 'Nicht erforderlich', not_necessary: 'Nicht notwendig', tx: 'Behandlung',
                notScored: 'Nicht bewertet', orderNotFollowed: 'Reihenfolge nicht eingehalten',
            },
            limitRule: min => `Grenze ${min} min.`,
            orderRule: 'Die Atmung (B) gehört vor diesen Schritt.',
            naRule: 'In diesem Szenario nicht erforderlich.',
            notNecessaryRule: 'Nur Feedback, kein Abzug.',
            notScoredRule: 'Keine Regel bewertet diese Aktion; siehe Kommentar des Arztes.',
            npcLeftRule: 'Ein NPC wurde hinausgeschickt, nicht der Teilnehmer; der Patient war nicht allein.',
            sequenceRule: letters => `Kam vor ${letters}; die ABCDE-Reihenfolge ist A, B, C, D (keine Punkte).`,
            missingRule: list => `Fehlt: ${list}.`,
            lateRule: list => `Verspätet: ${list}.`,
            chipHelp: 'Hilfe',
            keyStep: 'ABCDE-Schritt, zu dem die Aktion gehört',
            keyHelp: 'Hilfe rufen / Eskalation',
            keyTx: 'Behandlung: Sauerstoff, Medikamente, Infusionen oder Glukose gegeben',
            keyOther: 'Sonstige Aktion, außerhalb von A–E',
            footer: 'VR Medical Evaluator · Bericht',
            page: (i, n) => `Seite ${i} von ${n}`,
            filePrefix: 'Auswertung_',
        },
        errors: {
            ADRENALINE_WITH_CIRCULATION:      'Adrenalin, obwohl der Patient noch einen Kreislauf hat',
            UNINDICATED_ANESTHESIA_INDUCTION: 'Narkoseeinleitungsmedikament ohne Intubation',
            INDUCTION_DRUG_IN_ARREST:         'Narkoseeinleitungsmedikament im Kreislaufstillstand',
            INTUBATION_WITHOUT_CAPNOGRAPHY:   'Intubation ohne Lagekontrolle per Kapnographie (ERC 2025)',
            INTUBATION_WITHOUT_AIRWAY_CHECK:  'Intubation vor ausdrücklicher Atemwegskontrolle',
            INTUBATION_WITHOUT_INDUCTION:     'Intubation ohne Narkoseeinleitung bei erhaltenem Kreislauf',
            MISSED_CPR_INDICATION:            'Keine CPR nach Kreislaufstillstand (Blutdruck nicht messbar oder HF < 30)',
            SHOCK_POSITION_WITHOUT_INDICATION:'Schocklagerung ohne vorherige Puls-/Rekapillarisierungskontrolle',
            SHOCK_POSITION_DYSPNOEA_ANGINA:   'Schocklagerung bei Dyspnoe / Angina pectoris',
            LEFT_PATIENT_ALONE:               'Patient allein gelassen',
            OXYGEN_CHEST_PAIN_WITHOUT_INDICATION: 'Sauerstoff beim Myokardinfarkt mit SpO2 > 90 %',
            SKIPPED_OXYGEN_CRITICAL_PATIENT:  'Kein Sauerstoff trotz kritischer SpO2 (< 90 %)',
            WRONG_DECISION_PCI:               'Falsche Entscheidung: PCI / Koronarangiographie aktiviert',
            MISSING_STEP_MONITORING:          'Überhaupt kein Monitoring angelegt',
        },
    },
};

// ?lang=de in the address wins, then the last choice on this computer, then English
let lang = 'en';
try {
    const saved = localStorage.getItem('vr-eval-lang');
    if (saved === 'en' || saved === 'de') lang = saved;
} catch (err) { /* storage blocked: stay on English */ }
const urlLang = new URLSearchParams(location.search).get('lang');
if (urlLang === 'en' || urlLang === 'de') lang = urlLang;

// UI text; a function entry is called with the given arguments
function t(key, ...args) {
    const value = I18N[lang][key] ?? I18N.en[key];
    return typeof value === 'function' ? value(...args) : value;
}

// Report status values ("Missed", "Pass", ...) — English is the engine's own wording
function tStatus(value) {
    return (I18N[lang].status || {})[value] || value;
}

// A report text with its German copy stored under "<field>_de"
function tField(obj, field) {
    return (lang === 'de' && obj[`${field}_de`]) || obj[field];
}

// Report lists with a German copy, e.g. feedback / feedback_de
function tList(report, field) {
    const de = report[`${field}_de`];
    return (lang === 'de' && Array.isArray(de)) ? de : (report[field] || []);
}

function applyStaticTexts() {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-label]').forEach(el => { el.label = t(el.dataset.i18nLabel); });
    document.querySelectorAll('[data-i18n-title]').forEach(el => { el.title = t(el.dataset.i18nTitle); });
    const uploaded = document.getElementById('uploaded-group');
    if (uploaded) uploaded.label = t('uploadedSessions');
    document.querySelectorAll('.lang-switch button').forEach(b => {
        b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
    });
}

function setLanguage(next) {
    lang = next;
    try { localStorage.setItem('vr-eval-lang', next); } catch (err) { /* not remembered */ }
    applyStaticTexts();
    if (!window.currentReport) return;
    const openKey = activeAbcdeKey;
    populateDashboard(window.currentReport, window.currentFilename);
    if (openKey) document.getElementById(`tile-${openKey}`).click();
}

// ──────────────────────────────────────────
// Boot
// ──────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
    applyStaticTexts();
    document.querySelectorAll('.lang-switch button').forEach(b => {
        b.addEventListener('click', () => setLanguage(b.dataset.lang));
    });
    const sel = document.getElementById('report-select');
    loadReport(sel.value);
    sel.addEventListener('change', e => loadReport(e.target.value));
    document.getElementById('download-pdf-btn').addEventListener('click', generatePDF);
    document.getElementById('detail-panel-close').addEventListener('click', closeDetailPanel);
});

// ──────────────────────────────────────────
// Uploading a raw log
// ──────────────────────────────────────────
const MAX_UPLOAD_MB = 20;

// The button only appears with the app's own server; a plain static server can't score files.
async function initUpload() {
    let sessions;
    try {
        const res = await fetch('/api/uploads', { cache: 'no-store' });
        if (!res.ok) return;
        sessions = (await res.json()).sessions;
    } catch (err) {
        return;
    }
    addUploadedSessions(sessions);

    const btn = document.getElementById('upload-btn');
    const input = document.getElementById('upload-input');
    btn.hidden = false;
    btn.addEventListener('click', () => input.click());
    input.addEventListener('change', () => {
        const file = input.files[0];
        input.value = '';   // choosing the same file again still fires 'change'
        if (file) uploadLog(file);
    });
    document.getElementById('report-select').addEventListener('change', updateRemoveButton);
    document.getElementById('remove-btn').addEventListener('click', removeSelectedUpload);
}

// Only uploaded sessions can be removed; the examples have no button.
function updateRemoveButton() {
    const option = document.getElementById('report-select').selectedOptions[0];
    document.getElementById('remove-btn').hidden = !option || option.parentElement.id !== 'uploaded-group';
}

async function removeSelectedUpload() {
    const sel = document.getElementById('report-select');
    const option = sel.selectedOptions[0];
    const name = option.textContent;
    if (!window.confirm(t('confirmRemove', name))) return;

    const btn = document.getElementById('remove-btn');
    btn.disabled = true;
    try {
        const res = await fetch(`/api/upload?file=${option.value}`, { method: 'DELETE' });
        if (!res.ok) {
            showUploadStatus(`${name}: ${(await res.json()).error}`, true);
            return;
        }
        const group = option.parentElement;
        option.remove();
        if (group.children.length === 0) group.remove();
        sel.selectedIndex = 0;
        updateRemoveButton();
        await loadReport(sel.value);
        showUploadStatus(t('removed', name));
    } catch (err) {
        showUploadStatus(t('removeFailed', name), true);
    } finally {
        btn.disabled = false;
    }
}

function addUploadedSessions(sessions) {
    if (sessions.length === 0) return;
    const sel = document.getElementById('report-select');
    let group = document.getElementById('uploaded-group');
    if (!group) {
        group = document.createElement('optgroup');
        group.id = 'uploaded-group';
        group.label = t('uploadedSessions');
        sel.append(group);
    }
    const known = new Set(Array.from(group.children, o => o.value));
    sessions.forEach(s => {
        const value = encodeURIComponent(s.file);
        if (known.has(value)) return;
        const option = document.createElement('option');
        option.value = value;
        option.textContent = s.name;
        group.append(option);
    });
}

function showUploadStatus(message, isError = false) {
    const status = document.getElementById('upload-status');
    status.textContent = message;
    status.classList.toggle('error', isError);
    status.hidden = false;
}

async function uploadLog(file) {
    if (file.size > MAX_UPLOAD_MB * 1024 * 1024) {
        showUploadStatus(t('tooLarge', file.name, MAX_UPLOAD_MB), true);
        return;
    }
    const btn = document.getElementById('upload-btn');
    btn.disabled = true;
    showUploadStatus(t('scoring', file.name));
    try {
        const res = await fetch(`/api/upload?name=${encodeURIComponent(file.name)}`, { method: 'POST', body: file });
        const result = await res.json();
        if (!res.ok) {
            showUploadStatus(`${file.name}: ${result.error}`, true);
            return;
        }
        if (!result.duplicate) addUploadedSessions([result]);
        const sel = document.getElementById('report-select');
        sel.value = encodeURIComponent(result.file);
        updateRemoveButton();
        await loadReport(sel.value);
        if (result.duplicate) {
            const label = sel.selectedOptions[0].textContent;
            showUploadStatus(t('duplicate', label));
        } else {
            showUploadStatus(t('added', result.name, result.score, tStatus(result.verdict)));
        }
    } catch (err) {
        showUploadStatus(t('uploadFailed', file.name), true);
    } finally {
        btn.disabled = false;
    }
}

// ──────────────────────────────────────────
// Data loading
// ──────────────────────────────────────────
async function loadReport(filename) {
    if (activeRequest) activeRequest.abort();
    activeRequest = new AbortController();
    showLoading(filename);
    try {
        const res = await fetch(REPORTS_DIR + filename, { cache: 'no-store', signal: activeRequest.signal });
        if (!res.ok) throw new Error(`HTTP ${res.status} – ${t('notFound', REPORTS_DIR + filename)}`);
        const report = await res.json();
        window.currentReport = report;
        window.currentFilename = filename;
        populateDashboard(report, filename);
    } catch (err) {
        if (err.name === 'AbortError') return;
        showError(err.message);
    }
}

// ──────────────────────────────────────────
// Dashboard population
// ──────────────────────────────────────────
function populateDashboard(report, filename) {
    hideError();

    // Session info bar
    const info = report.session_info || {};
    const parts = [
        `${t('session')}: ${info.Modul || decodeURIComponent(filename).replace('_report.json', '')}`,
        info.Patient  ? `${t('patient')}: ${info.Patient}` : null,
        info.Datum    ? `${t('date')}: ${info.Datum}`       : null,
        `${t('duration')}: ${info.Dauer || t('na')}`,
        info.Entscheidung ? `${t('decision')}: ${info.Entscheidung}` : null,
    ].filter(Boolean);
    setText('session-info', parts.join('  ·  '));

    // Score ring
    animateScore(Number(report.overall_score) || 0);

    // Verdict badge
    const vb = document.getElementById('verdict-badge');
    const verdict = report.verdict || 'Unknown';
    vb.textContent = `${t('verdict')}: ${tStatus(verdict)}`;
    vb.className = `verdict-badge ${verdict === 'Pass' ? 'pass' : 'fail'}`;

    // Safety cap: explain a 49 even when there are no critical errors
    const cap = report.safety_cap || {};
    const capNote = document.getElementById('safety-cap-note');
    if (cap.applied) {
        capNote.textContent = t('cappedAt', cap.score_before_cap, capReasons(cap).join('; '));
        capNote.hidden = false;
    } else {
        capNote.hidden = true;
    }

    // Coverage
    const cov = report.coverage || {};
    setText('cov-total',   cov.total_actions    || 0);
    setText('cov-eval',    cov.evaluated_actions || 0);
    setText('cov-unknown', cov.unknown_actions   || 0);
    setText('cov-percent-text', t('covered', cov.coverage_percent || 0));
    document.getElementById('coverage-progress').style.width = `${cov.coverage_percent || 0}%`;

    const unknownList = document.getElementById('unknown-list');
    unknownList.replaceChildren();
    const ua = cov.unknown_action_list || [];
    if (ua.length === 0) {
        appendLi(unknownList, t('allRecognised'), 'empty');
    } else {
        ua.forEach(a => appendLi(unknownList, a));
    }

    // Score breakdown bars
    renderBreakdownBars(report.score_breakdown || {}, report.order_checks || []);

    // ABCDE grid (new interactive)
    renderAbcdeGrid(report);

    // Feedback log
    const feedback = document.getElementById('feedback-list');
    feedback.replaceChildren();
    const feedbackTexts = tList(report, 'feedback');
    if (feedbackTexts.length === 0) {
        appendLi(feedback, t('noFeedback'), 'empty');
    } else {
        feedbackTexts.forEach((f, i) => {
            const li = document.createElement('li');
            li.textContent = f;
            if (isErrorFeedback(report.feedback[i])) li.classList.add('fail');
            feedback.append(li);
        });
    }

    // Critical errors
    const errList = document.getElementById('critical-errors-list');
    errList.replaceChildren();
    const errs = report.critical_errors || [];
    const count = document.getElementById('critical-errors-count');
    if (count) {   // missing when the browser still has an older index.html cached
        count.textContent = errs.length;
        count.classList.toggle('none', errs.length === 0);
    }
    if (errs.length === 0) {
        appendLi(errList, t('noCriticalErrors'), 'empty');
    } else {
        const capped = capErrorCodes(report);
        errs.forEach(e => appendLi(errList, `${formatErrorCode(e)} (${capped.has(e) ? t('errorCaps') : t('errorPoints')})`));
    }

    // Close any open detail panel when switching reports
    closeDetailPanel();
}

// ──────────────────────────────────────────
// Score breakdown bars
// ──────────────────────────────────────────
const BAR_COLORS = {
    completeness: '#3b82f6',
    timing:       '#f59e0b',
    order:        '#8b5cf6',
    critical_errors: '#ef4444',
};

function renderBreakdownBars(sb, orderChecks) {
    const container = document.getElementById('score-breakdown-bars');
    container.replaceChildren();
    for (const [cat, pts] of Object.entries(sb)) {
        const label = t('breakdown')[cat] || cat.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase());
        let pct, value, valueClass = '';
        if (cat === 'order') {
            // Order costs no points; it is flagged: how many order rules were not followed
            const checked = orderChecks.filter(c => c.status !== 'n/a');
            const broken = checked.filter(c => c.status === 'violated').length;
            pct = checked.length ? Math.round(100 * broken / checked.length) : 0;
            value = broken ? t('orderNotFollowed', broken) : t('orderFollowed');
            valueClass = broken ? 'flag' : 'ok';
        } else {
            const deduction = (typeof pts === 'object' && pts !== null) ? (pts.points_deducted || 0) : (pts || 0);
            pct = Math.min(100, deduction);   // each deduction vs 100-pt scale
            value = deduction > 0 ? t('pts', deduction) : t('zeroPts');
        }
        const color = BAR_COLORS[cat] || '#9ca3af';

        const wrap = document.createElement('div');
        wrap.className = 'breakdown-bar-row';
        wrap.innerHTML = `
            <div class="breakdown-label">
                <span>${escHtml(label)}</span>
                <span class="${valueClass}">${escHtml(value)}</span>
            </div>
            <div class="breakdown-bar-bg">
                <div class="breakdown-bar-fill" style="width:${pct}%;background:${color}"></div>
            </div>`;
        container.append(wrap);
    }
}

// ──────────────────────────────────────────
// ABCDE interactive grid
// ──────────────────────────────────────────
const ABCDE_META = {
    A_Airway:      { letter: 'A', icon: '🫁' },
    B_Breathing:   { letter: 'B', icon: '💨' },
    C_Circulation: { letter: 'C', icon: '🫀' },
    D_Disability:  { letter: 'D', icon: '🧠' },
    E_Exposure:    { letter: 'E', icon: '👁' },
};

// The scored groups in display order: "Call for help / escalation" (procedure Step 5,
// outside the ABCDE; only in reports that have it), then A–E.
function scoreGroups(report) {
    const groups = [];
    const help = report.call_for_help;
    if (help) {
        groups.push({
            key: 'call_for_help',
            meta: { help: true, letter: '', icon: '📞', name: t('callForHelp') },
            bd: help,
            actions: help.actions || [],
        });
    }
    const breakdown = report.abcde_breakdown || {};
    const detail    = report.abcde_detail    || {};
    for (const [key, base] of Object.entries(ABCDE_META)) {
        groups.push({
            key,
            meta: { ...base, name: t('abcde')[key] },
            bd: breakdown[key] || {},
            actions: (detail[key] || {}).actions || [],
        });
    }
    return groups;
}

function renderAbcdeGrid(report) {
    const grid = document.getElementById('abcde-grid');
    grid.replaceChildren();
    activeAbcdeKey = null;

    for (const { key, meta, bd, actions } of scoreGroups(report)) {
        const passed  = bd.status === 'Passed';
        const deducted = bd.points_deducted || 0;

        const total     = actions.length;
        const completed = actions.filter(a => a.result === 'Completed').length;

        const tile = document.createElement('div');
        tile.className = `abcde-tile ${passed ? 'pass' : 'fail'}${meta.help ? ' help' : ''}`;
        tile.id = `tile-${key}`;
        tile.dataset.key = key;
        tile.setAttribute('role', 'button');
        tile.setAttribute('tabindex', '0');
        tile.setAttribute('aria-expanded', 'false');
        // Calling for help costs no points: the tile only says whether and when
        const helpTime = (actions[0] || {}).time;
        const badge = meta.help
            ? (bd.status === 'Passed' ? '✓ ' + t('helpCalled', helpTime)
                : bd.status === 'Late' ? '✗ ' + t('helpLate', helpTime) : '✗ ' + t('helpNotCalled'))
            : (passed ? '✓ ' + tStatus('Passed') : '✗ ' + tStatus(bd.status));
        const pointsLine = meta.help
            ? `<span class="tile-meta">${t('feedbackOnly')}</span>`
            : deducted > 0 ? `<span class="tile-deduction">${t('pts', deducted)}</span>`
            : `<span style="color:#10b981;font-size:.8rem;font-weight:600">${t('noDeductions')}</span>`;
        tile.innerHTML = `
            <div class="tile-header">
                <span class="tile-letter">${meta.help ? '<i class="fa-solid fa-phone"></i>' : meta.letter}</span>
                <span class="tile-name">${meta.name}</span>
            </div>
            <span class="tile-badge">${badge}</span><br>
            <span class="tile-meta">${t('actionsDone', completed, total)}</span><br>
            ${pointsLine}
            <span class="tile-expand-hint">${t('details')}</span>`;

        tile.addEventListener('click',  () => toggleDetailPanel(key, actions, meta, bd));
        tile.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') toggleDetailPanel(key, actions, meta, bd); });
        grid.append(tile);
    }
}

function toggleDetailPanel(key, actions, meta, bd) {
    if (activeAbcdeKey === key) {
        closeDetailPanel();
        return;
    }

    // Deactivate previous tile
    if (activeAbcdeKey) {
        const prev = document.getElementById(`tile-${activeAbcdeKey}`);
        if (prev) { prev.classList.remove('active'); prev.setAttribute('aria-expanded', 'false'); }
    }

    activeAbcdeKey = key;
    const tile = document.getElementById(`tile-${key}`);
    tile.classList.add('active');
    tile.setAttribute('aria-expanded', 'true');

    // Build panel
    const panel = document.getElementById('abcde-detail-panel');
    const title = document.getElementById('detail-panel-title');
    const body  = document.getElementById('detail-panel-body');

    title.textContent = meta.help ? `${meta.name} ${meta.icon}` : `${meta.letter} — ${meta.name} ${meta.icon}`;
    body.replaceChildren();

    if (!actions || actions.length === 0) {
        const p = document.createElement('p');
        p.style.cssText = 'padding:16px;color:#6b7280;font-style:italic';
        p.textContent = t('noActionData');
        body.append(p);
    } else {
        const table = document.createElement('table');
        table.className = 'action-table';
        table.innerHTML = `<thead><tr>
            <th>${t('thAction')}</th>
            <th>${t('thResult')}</th>
            <th>${t('thTime')}</th>
            <th>${t('thPoints')}</th>
            <th>${t('thNote')}</th>
        </tr></thead>`;
        const tbody = document.createElement('tbody');

        actions.forEach(a => {
            const tr = document.createElement('tr');
            const pillClass = a.result === 'Not Required' ? 'not-required' :
                              a.result === 'Wrong Order'  ? 'wrong-order'  : a.result;
            const pts = a.points_deducted > 0 ? t('pts', a.points_deducted) : '—';
            const note = tField(a, 'note');
            tr.innerHTML = `
                <td>${escHtml(tField(a, 'action'))}</td>
                <td><span class="result-pill ${pillClass}">${escHtml(tStatus(a.result))}</span></td>
                <td>${a.time ? escHtml(a.time) : '—'}</td>
                <td style="font-weight:${a.points_deducted > 0 ? 700 : 400};color:${a.points_deducted > 0 ? '#b91c1c' : '#6b7280'}">${pts}</td>
                <td>${note ? `<span class="action-note">${escHtml(note)}</span>` : '—'}</td>`;
            tbody.append(tr);
        });
        table.append(tbody);
        body.append(table);

        // Summary row
        const total     = actions.length;
        const completed = actions.filter(a => a.result === 'Completed').length;
        const missed    = actions.filter(a => a.result === 'Missed').length;
        const late      = actions.filter(a => a.result === 'Late').length;
        const summary = document.createElement('div');
        summary.style.cssText = 'padding:10px 14px;background:#f8fafc;border-top:1px solid #e5e7eb;font-size:0.8rem;color:#4b5563;display:flex;gap:18px;flex-wrap:wrap;';
        summary.innerHTML = `
            <span>✅ ${t('sumCompleted')}: <b>${completed}</b></span>
            <span>❌ ${t('sumMissed')}: <b>${missed}</b></span>
            <span>⏱ ${t('sumLate')}: <b>${late}</b></span>
            <span>${t('sumTotal')}: <b>${total}</b></span>
            <span>${t('sumPoints')}: <b style="color:#b91c1c">−${bd.points_deducted || 0}</b></span>`;
        body.append(summary);
    }

    panel.classList.add('open');

    // Scroll panel into view smoothly
    setTimeout(() => panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 60);
}

function closeDetailPanel() {
    if (activeAbcdeKey) {
        const tile = document.getElementById(`tile-${activeAbcdeKey}`);
        if (tile) { tile.classList.remove('active'); tile.setAttribute('aria-expanded', 'false'); }
        activeAbcdeKey = null;
    }
    const panel = document.getElementById('abcde-detail-panel');
    panel.classList.remove('open');
    document.getElementById('detail-panel-body').replaceChildren();
}

// ──────────────────────────────────────────
// Score ring animation
// ──────────────────────────────────────────
const RING_COLORS = { good: '#10b981', ok: '#f59e0b', bad: '#ef4444' };
let scoreTimer = null;

function animateScore(target) {
    const el   = document.getElementById('total-score');
    const ring = document.querySelector('.progress-ring__circle');
    const circ = 2 * Math.PI * ring.r.baseVal.value;
    clearInterval(scoreTimer);

    const level = target >= 85 ? 'good' : target >= 70 ? 'ok' : 'bad';
    ring.style.stroke = RING_COLORS[level];
    ring.style.strokeDasharray  = `${circ} ${circ}`;
    ring.style.strokeDashoffset = `${circ}`;

    let current = 0;
    const step = Math.max(1, Math.round(target / 40));
    function render() {
        el.textContent = current;
        ring.style.strokeDashoffset = circ * (1 - current / 100);
    }
    render();
    scoreTimer = setInterval(() => {
        current = Math.min(target, current + step);
        render();
        if (current >= target) clearInterval(scoreTimer);
    }, 20);
}

// ──────────────────────────────────────────
// PDF report: page 1 summary, page 2 rules checklist, page 3 timeline and key moments
// ──────────────────────────────────────────
const PDF_COLORS = {
    ink: '#1d2633', ink2: '#5a6575', ink3: '#8a94a3', rule: '#e3e7ed', black: '#111418',
    navy: '#1e3050', navyBg: '#e8edf5',
    pass: '#0f6b4f', passBg: '#e3f3ec',
    fail: '#a32020', failBg: '#fbe7e7',
    late: '#8a5a0b', lateBg: '#fbf0dc',
    na: '#6b7280', naBg: '#eef0f3',
    track: '#f1f3f6', grid: '#eceff3',
};

// Timeline verdict -> mark in the PDF
const VERDICT_MARK = {
    ok: 'ok', late: 'late', order: 'late', partial: 'late',
    na: 'na', not_necessary: 'na', tx: 'tx', info: 'info',
};

// jsPDF's built-in Helvetica only has the Windows-1252 characters
const WIN_ANSI_EXTRA = '€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ';
function pdfSafe(text) {
    return Array.from(String(text ?? '')
        .replace(/₂/g, '2').replace(/→/g, '->').replace(/≥/g, '>=').replace(/≤/g, '<=').replace(/−/g, '-'))
        .filter(ch => ch.charCodeAt(0) <= 0xff || WIN_ANSI_EXTRA.includes(ch))
        .join('').replace(/\s{2,}/g, ' ').trim();
}

function sessionName(filename) {
    return decodeURIComponent(filename || 'report').split('/').pop().replace(/(_report)?\.json$/, '');
}

function generatePDF() {
    if (!window.currentReport) return;
    const doc = buildReportPdf(window.currentReport, window.currentFilename);
    doc.save(`${t('pdf').filePrefix}${sessionName(window.currentFilename)}.pdf`);
}

function buildReportPdf(r, filename) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const P = t('pdf');
    const C = PDF_COLORS;
    const M = 14, W = 182, BOTTOM = 279;
    const PT = 0.3528;   // mm per point
    const info = r.session_info || {};
    const tl = r.timeline || { moments: [], missed: [], blood_sugar: [], limits_s: [], duration_s: 0 };
    const groups = scoreGroups(r);
    let y = 0;

    // ── drawing primitives ──
    function font(size, style = 'normal', hex = C.ink) {
        doc.setFont('helvetica', style);
        doc.setFontSize(size);
        const c = hexToRgb(hex);
        doc.setTextColor(c.r, c.g, c.b);
    }
    function fill(hex) { const c = hexToRgb(hex); doc.setFillColor(c.r, c.g, c.b); }
    function stroke(hex, width = 0.2) {
        const c = hexToRgb(hex);
        doc.setDrawColor(c.r, c.g, c.b);
        doc.setLineWidth(width);
    }
    function wrap(text, width, size, style = 'normal') {
        doc.setFont('helvetica', style);
        doc.setFontSize(size);
        return doc.splitTextToSize(pdfSafe(text), width);
    }
    const lineH = (size, lh = 1.35) => size * PT * lh;
    // Wrapped text with its top at y0; returns the height used
    function para(text, x, y0, width, size, style = 'normal', hex = C.ink, lh = 1.35) {
        const lines = wrap(text, width, size, style);
        font(size, style, hex);
        lines.forEach((l, i) => doc.text(l, x, y0 + size * PT * 0.8 + i * lineH(size, lh)));
        return lines.length * lineH(size, lh);
    }
    function sec(text, x = M, y0 = y) {
        font(7.5, 'bold', C.ink3);
        doc.text(pdfSafe(text).toUpperCase(), x, y0 + 7.5 * PT * 0.8, { charSpace: 0.45 });
        return 5.5;
    }
    function band(title, slim) {
        const h = slim ? 11 : 16, size = slim ? 12 : 16;
        fill(C.black);
        doc.rect(0, 0, 210, h, 'F');
        font(size, 'bold', '#ffffff');
        doc.text(pdfSafe(title), M, h / 2 + size * PT * 0.35);
        return h;
    }
    function newPage(title) {
        doc.addPage();
        y = band(`${title} ${P.continued}`, true) + 7;
    }
    function mark(x, cy, kind, r = 1.4) {
        if (kind === 'na') {
            fill('#ffffff'); stroke(C.na, 0.4);
            doc.circle(x, cy, r * 0.9, 'FD');
        } else if (kind === 'tx') {
            fill(C.navy);
            doc.roundedRect(x - r, cy - r, 2 * r, 2 * r, 0.35, 0.35, 'F');
        } else if (kind === 'missed') {
            stroke(C.fail, 0.5);
            doc.line(x - r, cy - r, x + r, cy + r);
            doc.line(x - r, cy + r, x + r, cy - r);
        } else {
            fill({ ok: C.pass, late: C.late, bad: C.fail }[kind] || C.ink3);
            doc.circle(x, cy, kind === 'info' ? r * 0.75 : r, 'F');
        }
    }
    const statusColor = kind => ({ ok: C.pass, late: C.late, bad: C.fail, na: C.na, tx: C.navy }[kind] || C.ink2);
    function pill(cx, cy) {
        const w = 4.6, h = 2;
        fill('#ffffff'); stroke('#ffffff', 0.3);
        doc.roundedRect(cx - w / 2, cy - h / 2, w, h, h / 2, h / 2, 'S');
        doc.circle(cx - w / 2 + h / 2, cy, h / 2, 'F');
        doc.rect(cx - w / 2 + h / 2, cy - h / 2, w / 2 - h / 2, h, 'F');
    }
    function chip(x, yTop, row) {
        const w = 8, h = 4.8;
        if (row === 'tx') {
            fill(C.navy);
            doc.roundedRect(x, yTop, w, h, 0.9, 0.9, 'F');
            pill(x + w / 2, yTop + h / 2);
            return;
        }
        fill(C.naBg);
        doc.roundedRect(x, yTop, w, h, 0.9, 0.9, 'F');
        const label = row === 'help' ? P.chipHelp : row === 'other' ? '–' : row;
        font(row === 'help' ? 5.2 : 7.5, 'bold', C.ink);
        doc.text(pdfSafe(label), x + w / 2, yTop + h / 2 + (row === 'help' ? 0.7 : 1), { align: 'center' });
    }
    function arc(cx, cy, rad, from, to, hex, width) {
        if (to - from <= 0.001) return;
        stroke(hex, width);
        const n = Math.max(2, Math.ceil((to - from) * 120));
        const pts = [];
        for (let i = 0; i <= n; i++) {
            const a = (from + (to - from) * i / n) * 2 * Math.PI - Math.PI / 2;
            pts.push([cx + rad * Math.cos(a), cy + rad * Math.sin(a)]);
        }
        doc.lines(pts.slice(1).map((p, i) => [p[0] - pts[i][0], p[1] - pts[i][1]]), pts[0][0], pts[0][1], [1, 1], 'S');
    }

    // ── report data helpers ──
    const actionName = a => tField(a, 'action');
    // Pulse oximetry (B) and temperature (E) are monitoring items with a row of their
    // own; blood pressure and ECG share one monitoring row in C
    const ownRow = ['Monitoring: pulse oximetry', 'Monitoring: temperature'];
    const isMonitoring = a => a.action.startsWith('Monitoring:') && !ownRow.includes(a.action);
    const ruleFor = a => P.rules[a.action]
        || (isMonitoring(a) ? P.rules.monitoring : null)
        || (a.action.startsWith('Balanced electrolyte') ? P.rules.balancedFluid : null);
    const momentFor = name => tl.moments.find(m => m.action === name);
    const momentDetails = m => (m ? tField(m, 'details') : '') || '';
    const limitMin = name => ({ 'Physician contact': 2, 'GCS / Neurological assessment': 5, 'Venous access (PVK)': 5, 'Infusion': 6 })[name];
    const monitoringShort = a => actionName(a).replace(/^Monitoring: /, '').replace(/\s*\(.*\)$/, '');

    // ══════════ PAGE 1: SUMMARY ══════════
    y = band(P.title, false) + 8;
    const cov = r.coverage || {};
    const kvRows = [
        [t('session'), sessionName(filename)],
        [P.scenario, info.Patient],
        [t('module'), info.Modul || info['﻿Modul']],
        // old txt logs without a date carry the file name as "Datum"
        [t('date'), info.Datum !== sessionName(filename) ? info.Datum : null],
        [t('duration'), info.Dauer ? P.durationValue(info.Dauer, cov.total_actions || 0, cov.unknown_actions || 0) : null],
        [t('decision'), info.Entscheidung],
    ].filter(([, v]) => v);
    kvRows.forEach(([k, v]) => {
        font(9, 'normal', C.ink3);
        doc.text(pdfSafe(k), M, y + 3);
        y += para(v, M + 26, y, W - 26, 9, 'normal', C.ink, 1.3);
    });

    y += 5;
    y += sec(P.caseSummary);
    const summary = tField(r, 'case_summary');
    if (summary) {
        const h = para(summary, M + 4, y, W - 4, 9.2, 'normal', C.ink, 1.45);
        fill(C.black);
        doc.rect(M, y - 0.5, 0.9, h + 0.6, 'F');
        y += h;
    }

    // Score ring with the pass mark; a capped score also shows the points before the cap
    y += 7;
    const score = Number(r.overall_score) || 0;
    const cap = r.safety_cap || {};
    const ringD = 40, cx = M + ringD / 2, cy = y + ringD / 2, rad = ringD * 0.42, ringW = ringD * 0.09;
    doc.setLineCap('round');
    arc(cx, cy, rad, 0, 0.9999, C.naBg, ringW);
    if (cap.applied) arc(cx, cy, rad, 0, Math.min(1, cap.score_before_cap / 100), '#f3c9c9', ringW);
    arc(cx, cy, rad, 0, Math.min(1, score / 100), score >= 70 ? C.pass : C.fail, ringW);
    doc.setLineCap('butt');
    const tick = 0.7 * 2 * Math.PI - Math.PI / 2;
    stroke(C.ink, 0.6);
    doc.line(cx + (rad - ringW * 0.9) * Math.cos(tick), cy + (rad - ringW * 0.9) * Math.sin(tick),
             cx + (rad + ringW * 0.9) * Math.cos(tick), cy + (rad + ringW * 0.9) * Math.sin(tick));
    font(26, 'bold', C.ink);
    doc.text(String(score), cx, cy + 2.5, { align: 'center' });
    font(7.5, 'normal', C.ink3);
    doc.text(pdfSafe(P.of100), cx, cy + 7, { align: 'center' });

    const hx = M + ringD + 9, hw = W - ringD - 9;
    let hy = cy - 13;
    font(7.5, 'bold', C.ink2);
    doc.text(pdfSafe(P.passMark).toUpperCase(), hx, hy + 2.2, { charSpace: 0.3 });
    hy += 5;
    const lead = cap.applied ? P.capped(cap.score_before_cap, capReasons(cap).join('; '))
        : (score >= 70 ? P.atOrAbove(score) : P.below(score));
    hy += para(lead, hx, hy, hw, 11, 'normal', C.ink, 1.3) + 1.5;
    const sb = r.score_breakdown || {};
    const lost = Object.entries(P.lostParts)
        .filter(([k]) => (sb[k]?.points_deducted || 0) > 0)
        .map(([k, label]) => `${label} (${sb[k].points_deducted})`);
    hy += para(lost.length ? P.pointsLost(lost.join(', ')) : P.noPointsLost, hx, hy, hw, 8.5, 'normal', C.ink2);
    const brokenOrder = (r.order_checks || []).filter(c => c.status === 'violated').length;
    if (brokenOrder) hy += para(P.orderLine(brokenOrder), hx, hy + 0.5, hw, 8.5, 'bold', '#5b21b6') + 0.5;
    const errorCount = (r.critical_errors || []).length;
    if (errorCount) para(P.criticalCount(errorCount), hx, hy + 1, hw, 8.5, 'bold', C.fail);
    y += ringD + 7;

    // Tiles: call for help, then A–E
    y += sec(P.glance);
    const gap = 2.6, tileW = (W - gap * (groups.length - 1)) / groups.length, tileH = 21;
    groups.forEach((gr, i) => {
        const x = M + i * (tileW + gap);
        const acts = gr.actions.filter(a => a.result !== 'Not Required');
        const done = acts.filter(a => a.result === 'Completed');
        // Call for help has no points, so its colour comes from its status
        const kind = gr.meta.help
            ? ({ Passed: 'ok', Late: 'late' }[gr.bd.status] || 'bad')
            : (gr.bd.points_deducted || 0) === 0 ? 'ok' : done.length === 0 ? 'bad' : 'late';
        const bg = { ok: C.passBg, bad: C.failBg, late: C.lateBg }[kind];
        const fg = statusColor(kind);
        fill(bg);
        doc.roundedRect(x, y, tileW, tileH, 2.2, 2.2, 'F');
        let status;
        if (gr.meta.help) {
            const a = gr.actions[0] || {};
            status = a.result === 'Completed' ? P.tile.inTime(a.time) : a.result === 'Late' ? P.tile.late(a.time) : P.tile.none;
            font(7.2, 'bold', fg);
            const nameLines = wrap(gr.meta.name, tileW - 5, 7.2, 'bold');
            nameLines.slice(0, 3).forEach((l, k) => doc.text(l, x + 2.6, y + 5 + k * 3));
        } else {
            status = kind === 'ok'
                ? (acts.length === 1 && done[0].time ? P.tile.done(done[0].time) : P.tile.all(acts.length))
                : (done.length === 0 && acts.length === 1 ? P.tile.none : P.tile.some(done.length, acts.length));
            font(18, 'bold', fg);
            doc.text(gr.meta.letter, x + 2.6, y + 7.4);
            font(7.5, 'bold', fg);
            doc.text(pdfSafe(gr.meta.name), x + 2.6, y + 12);
        }
        const st = wrap(status, tileW - 5, 7, 'normal');
        font(7, 'normal', fg);
        st.slice(0, 2).forEach((l, k) => doc.text(l, x + 2.6, y + 15.8 + k * 2.9));
    });
    y += tileH + 8;

    // Done well / To improve
    const doneWell = [];
    const help = r.call_for_help;
    if (help && help.status === 'Passed' && help.actions[0]?.time) {
        doneWell.push({ head: P.inTime(t('callForHelp')), sub: P.limitAt(help.actions[0].time, 2) });
    }
    groups.filter(gr => !gr.meta.help).forEach(gr => {
        const acts = gr.actions.filter(a => a.result !== 'Not Required');
        if (acts.length && (gr.bd.points_deducted || 0) === 0) {
            doneWell.push({
                head: P.groupComplete(gr.meta.letter, gr.meta.name),
                sub: acts.map(a => `${actionName(a)}${a.time ? ' ' + a.time : ''}`).join(', '),
            });
        } else {
            acts.filter(a => a.result === 'Completed' && limitMin(a.action)).forEach(a => {
                doneWell.push({ head: P.inTime(actionName(a)), sub: P.limitAt(a.time, limitMin(a.action)) });
            });
        }
    });
    if ((r.critical_errors || []).length === 0) doneWell.push({ head: P.noCritical, sub: P.noCriticalSub });

    const improve = [];
    (r.critical_errors || []).forEach(code => improve.push({ kind: 'bad', head: formatErrorCode(code), weight: 100 }));
    if (help && help.status !== 'Passed') {
        const a = help.actions[0] || {};
        improve.push({
            kind: help.status === 'Late' ? 'late' : 'bad',
            head: `${t('callForHelp')}: ${P.statusWord[a.result] || tStatus(a.result)}`,
            sub: tField(a, 'note'), rule: ruleFor(a), weight: 8,
        });
    }
    groups.forEach(gr => gr.actions.filter(a => a.points_deducted > 0).forEach(a => {
        improve.push({
            kind: a.result === 'Late' ? 'late' : 'bad',
            head: `${actionName(a)}: ${P.statusWord[a.result] || tStatus(a.result)}`,
            sub: tField(a, 'note'),
            rule: ruleFor(a),
            weight: a.points_deducted,
        });
    }));
    (r.order_checks || []).filter(c => c.status === 'violated').forEach(c => improve.push({
        kind: 'late', head: P.rules[c.rule], sub: P.orderDetail[c.rule](c),
        weight: c.rule === 'ABCDE_SEQUENCE' ? 0 : 5,   // the sequence check costs no points
    }));
    Object.entries(r.further_diagnostics || {}).forEach(([name, d]) => {
        if (d.status === 'Missed' || d.status === 'Late') {
            improve.push({ kind: d.status === 'Late' ? 'late' : 'bad', head: `${name}: ${P.statusWord[d.status]}`,
                           rule: P.rules[name], weight: d.points_deducted || 0 });
        }
    });
    const extras = extraDeductions(r);
    extras.forEach(text => improve.push({ kind: 'bad', head: text, weight: 5 }));
    improve.sort((a, b) => b.weight - a.weight);

    function drawItems(items, x, y0, width, emptyText) {
        let yy = y0, shown = 0;
        if (items.length === 0) {
            para(emptyText, x, yy, width, 8.5, 'normal', C.ink2);
            return;
        }
        for (const it of items) {
            const tw = width - 4.5;
            const head = wrap(it.head, tw, 8.8, 'bold');
            const sub = it.sub ? wrap(it.sub, tw, 7.8) : [];
            const rule = it.rule ? wrap(`${P.rule} ${it.rule}`, tw - 3, 7.3) : [];
            const h = head.length * lineH(8.8) + sub.length * lineH(7.8) + (rule.length ? rule.length * lineH(7.3) + 3 : 0);
            if (yy + h > BOTTOM - 5 && shown > 0) {
                para(P.more(items.length - shown), x + 4.5, yy, tw, 7.5, 'italic', C.ink3);
                return;
            }
            mark(x + 1.3, yy + 1.9, it.kind || 'ok', 1.1);
            yy += para(it.head, x + 4.5, yy, tw, 8.8, 'bold');
            if (sub.length) yy += para(it.sub, x + 4.5, yy, tw, 7.8, 'normal', C.ink2);
            if (rule.length) {
                const rh = rule.length * lineH(7.3) + 1.6;
                fill(C.navyBg);
                doc.roundedRect(x + 4.5, yy + 0.6, tw, rh, 1, 1, 'F');
                para(`${P.rule} ${it.rule}`, x + 6, yy + 1.3, tw - 3, 7.3, 'normal', C.navy);
                yy += rh + 1.4;
            }
            yy += 3;
            shown++;
        }
    }
    const colW = (W - 8) / 2;
    sec(P.doneWell, M, y);
    sec(P.toImprove, M + colW + 8, y);
    y += 6;
    drawItems(doneWell.slice(0, 5), M, y, colW, P.nothingDoneWell);
    drawItems(improve, M + colW + 8, y, colW, P.nothingToImprove);

    // ══════════ PAGE 2: RULES CHECKLIST ══════════
    doc.addPage();
    y = band(P.checklistTitle, true) + 7;
    y += para(P.checklistIntro, M, y, W, 8.5, 'normal', C.ink2) + 4;

    const ruleW = W * 0.6, sessX = M + ruleW + 3, sessW = W - ruleW - 3;
    function checklistHead() {
        font(7, 'bold', C.ink3);
        doc.text(pdfSafe(P.thRule).toUpperCase(), M, y + 2.4, { charSpace: 0.3 });
        doc.text(pdfSafe(P.thSession).toUpperCase(), sessX, y + 2.4, { charSpace: 0.3 });
        y += 4;
        stroke(C.ink, 0.45);
        doc.line(M, y, M + W, y);
        y += 1;
    }
    function groupRow(title) {
        if (y + 14 > BOTTOM) { newPage(P.checklistTitle); checklistHead(); }
        fill(C.naBg);
        doc.rect(M, y, W, 5.6, 'F');
        font(8.5, 'bold', C.ink);
        doc.text(pdfSafe(title), M + 1.5, y + 3.9);
        y += 5.6;
    }
    function checkRow(rule, kind, status, detail) {
        const rl = wrap(rule, ruleW - 2, 8.5);
        const dl = detail ? wrap(detail, sessW - 4, 7.5) : [];
        const h = Math.max(rl.length * lineH(8.5), lineH(8.5) + dl.length * lineH(7.5)) + 2.2;
        if (y + h > BOTTOM) { newPage(P.checklistTitle); checklistHead(); }
        para(rule, M, y + 1.3, ruleW - 2, 8.5);
        mark(sessX + 1.1, y + 1.3 + 1.6, kind === 'bad' ? 'bad' : kind, 1);
        para(status, sessX + 3.4, y + 1.3, sessW - 3.4, 8.5, 'bold', statusColor(kind));
        if (dl.length) para(detail, sessX + 3.4, y + 1.3 + lineH(8.5), sessW - 4, 7.5, 'normal', C.ink2);
        y += h;
        stroke(C.rule, 0.2);
        doc.line(M, y, M + W, y);
    }
    function actionRow(a) {
        const m = momentFor(a.action);
        const [kind, status] = {
            Completed: ['ok', P.st.done(a.time)],
            Late: ['late', P.st.late(a.time)],
            Missed: ['bad', P.st.notDone],
            'Not Required': ['na', P.st.notRequired],
            Insufficient: ['bad', P.st.insufficient],
            'Wrong Order': ['late', tStatus('Wrong Order')],
        }[a.result] || ['info', tStatus(a.result)];
        const detail = a.result === 'Completed' ? (momentDetails(m) || tField(a, 'note')) : tField(a, 'note');
        checkRow(ruleFor(a) || actionName(a), kind, status, detail);
    }
    function orderRow(rule) {
        const c = (r.order_checks || []).find(x => x.rule === rule);
        if (!c) return;
        const violatedKind = rule === 'ABCDE_SEQUENCE' ? 'late' : 'bad';   // feedback only
        const [kind, status] = c.status === 'violated' ? [violatedKind, P.st.violated]
            : c.status === 'kept' ? ['ok', P.st.kept] : ['na', P.st.na];
        checkRow(P.rules[rule], kind, status, c.status === 'n/a' ? '' : P.orderDetail[rule](c));
    }
    function monitoringRow(acts) {
        if (!acts.length) return;
        const done = acts.filter(a => a.result === 'Completed');
        const missing = acts.filter(a => a.result === 'Missed').map(monitoringShort);
        const late = acts.filter(a => a.result === 'Late').map(a => `${monitoringShort(a)} ${a.time}`);
        const kind = done.length === acts.length ? 'ok' : done.length === 0 && !late.length ? 'bad' : 'late';
        const lastTime = done.map(a => a.time).sort((a, b) => toSeconds(a) - toSeconds(b)).pop();
        const status = kind === 'ok' ? P.st.done(lastTime) : P.st.partial(done.length, acts.length);
        const detail = [missing.length ? P.missing(missing.join(', ')) : '', late.length ? P.lateItems(late.join(', ')) : '']
            .filter(Boolean).join('; ');
        checkRow(P.rules.monitoring, kind, status, detail);
    }

    checklistHead();
    // A–E: the only rules that cost points
    groups.filter(gr => !gr.meta.help).forEach(gr => {
        groupRow(`${gr.meta.letter} · ${gr.meta.name}`);
        const mon = gr.actions.filter(isMonitoring);
        let monDone = false;
        gr.actions.forEach(a => {
            if (isMonitoring(a)) {
                if (!monDone) monitoringRow(mon);
                monDone = true;
            } else {
                actionRow(a);
            }
        });
    });
    // Everything else is feedback only
    groupRow(P.general);
    groups.filter(gr => gr.meta.help).forEach(gr => gr.actions.forEach(actionRow));
    ['ABCDE_SEQUENCE', 'BREATHING_BEFORE_PULSE', 'PREPARED_INFUSION_GIVEN',
     'MEDICATION_AFTER_MONITORING', 'MEDICATION_AFTER_ASSESSMENT'].forEach(orderRow);
    // BGA and FAST count only in the bleeding scenario (or when the scenario is unknown)
    const diagnosticsRequired = ['bleeding', 'unknown', undefined].includes(r.scenario);
    Object.entries(r.further_diagnostics || {}).forEach(([name, d]) => {
        const m = tl.moments.find(x => x.label.startsWith(name === 'BGA' ? 'Blood gas' : 'FAST'));
        if (!diagnosticsRequired && d.status === 'Passed') d = { ...d, status: 'Not Required' };
        const [kind, status] = {
            Passed: ['ok', P.st.done(m ? m.time : '')], Late: ['late', P.st.late(m ? m.time : '')],
            Missed: ['bad', P.st.notDone], 'Not Required': ['na', P.st.notRequired],
        }[d.status] || ['info', tStatus(d.status)];
        const detail = d.status === 'Not Required' && m ? P.doneAt(m.time) : '';
        checkRow(P.rules[name] || name, kind, status, detail);
    });
    orderRow('PALPATION_BEFORE_FAST');
    if ((r.critical_errors || []).length) {
        groupRow(P.critical(r.critical_errors.length));
        const capped = capErrorCodes(r);
        r.critical_errors.forEach(code => checkRow(formatErrorCode(code), 'bad', capped.has(code) ? P.st.capped : P.st.minus3, ''));
    }
    if (extras.length) {
        groupRow(P.furtherDeductions);
        extras.forEach(text => checkRow(text, 'bad', P.st.deducted, ''));
    }

    // ══════════ PAGE 3: TIMELINE + KEY MOMENTS ══════════
    doc.addPage();
    y = band(P.timelineTitle, true) + 7;
    y += sec(P.tlHeading);
    // ABCDE sequence: "D 0:44" -> ['C', 'B'] when D came before C and B
    const sequenceFlags = {};
    const seqCheck = (r.order_checks || []).find(c => c.rule === 'ABCDE_SEQUENCE' && c.status === 'violated');
    if (seqCheck) {
        const steps = [...seqCheck.sequence.matchAll(/([A-D]) (\d+:\d\d)/g)].map(x => ({ letter: x[1], time: x[2] }));
        steps.forEach((s, i) => {
            const later = steps.slice(i + 1).filter(o => o.letter < s.letter).map(o => o.letter);
            if (later.length) sequenceFlags[`${s.letter} ${s.time}`] = later;
        });
    }

    drawTimeline();
    drawKeyMoments();

    function drawTimeline() {
        const dur = Math.max(60, tl.duration_s || 0);
        const x0 = M + 25, x1 = M + W - 11, neverX = M + W - 4;
        const xs = s => x0 + (x1 - x0) * Math.min(Math.max(s, 0), dur) / dur;
        const rows = ['help', 'A', 'B', 'C', 'D', 'E', 'tx', 'other'];
        const rowH = 8.4, top = y + 7;
        const rowY = k => top + rowH / 2 + rows.indexOf(k) * rowH;
        const sugar = tl.blood_sugar || [];
        const sugarTop = top + rows.length * rowH + 3, sugarH = 18;
        const bottom = sugar.length ? sugarTop + sugarH : top + rows.length * rowH;

        // Rows as light alternating bands with a thin centre line
        rows.forEach((k, i) => {
            if (i % 2 === 0) {
                fill('#f6f7f9');
                doc.rect(M, top + i * rowH, W, rowH, 'F');
            }
            stroke(C.rule, 0.15);
            doc.line(x0, rowY(k), x1, rowY(k));
        });

        // Minute grid
        const stepMin = dur <= 900 ? 1 : dur <= 1800 ? 2 : 5;
        stroke(C.grid, 0.15);
        for (let m = 0; m * 60 <= dur; m += stepMin) doc.line(xs(m * 60), top, xs(m * 60), bottom);

        // The doctor's time limits: one continuous line each; labels that would
        // overlap move up a level
        doc.setLineDashPattern([1.2, 0.8], 0);
        stroke('#9aa6bb', 0.25);   // light, so the labels on top stay readable
        const limitLevels = [-Infinity, -Infinity];
        (tl.limits_s || []).filter(s => s < dur).forEach(s => {
            const x = xs(s);
            doc.line(x, top - 0.6, x, bottom);
            font(6, 'bold', C.navy);
            const text = `${s / 60} min`;
            const w = doc.getTextWidth(text);
            const level = limitLevels.findIndex(right => x - w / 2 > right + 1);
            if (level === -1) return;
            doc.text(text, x, top - 1.4 - level * 2.6, { align: 'center' });
            limitLevels[level] = x + w / 2;
        });
        doc.setLineDashPattern([], 0);

        rows.forEach(k => {
            if (k.length === 1) {
                font(8, 'bold', C.ink);
                doc.text(k, M, rowY(k) + 1);
                font(6.5, 'normal', C.ink2);
                doc.text(pdfSafe(P.rows[k]), M + 4, rowY(k) + 1);
            } else {
                font(7, 'bold', C.ink);
                doc.text(pdfSafe(P.rows[k]), M, rowY(k) + 1);
            }
        });

        // Each row keeps the right edge of its last label below and above the dots
        const labelEdge = {};
        rows.forEach(k => { labelEdge[k] = { below: -Infinity, above: -Infinity }; });

        // Pulse / palpation before breathing
        const order = (r.order_checks || []).find(c => c.rule === 'BREATHING_BEFORE_PULSE' && c.status === 'violated');
        if (order && order.second) {
            const fromRow = order.action === 'palpation' ? 'E' : 'C';
            const sx = xs(toSeconds(order.first)), sy = rowY(fromRow) - 1.6;
            const ex = xs(toSeconds(order.second)), ey = rowY('B') + 1.6;
            doc.setLineDashPattern([0.8, 0.6], 0);
            stroke(C.late, 0.3);
            const dx = ex - sx, dy = ey - sy;
            doc.lines([[dx * 0.3, dy, dx * 0.7, 0, dx, dy]], sx, sy, [1, 1], 'S');
            doc.setLineDashPattern([], 0);
            font(5.5, 'normal', C.late);
            const text = pdfSafe(P.beforeBreathing(order.action));
            doc.text(text, sx + 2, rowY('B') - 2.2);
            labelEdge.B.above = sx + 2 + doc.getTextWidth(text);
        }

        // Dots with their short names: below the dot, else above, else left out
        tl.moments.forEach(m => mark(xs(m.t), rowY(m.row), VERDICT_MARK[m.verdict] || 'info', 1.3));
        tl.moments.forEach(m => {
            let label = pdfSafe(tField(m, 'short') || '');
            if (!label) return;
            if (label.length > 18) label = label.slice(0, 17) + '…';
            const strong = m.row === 'D' && /\d/.test(label);
            font(5.3, strong ? 'bold' : 'normal', m.row === 'tx' ? C.navy : strong ? C.ink : C.ink2);
            const w = doc.getTextWidth(label);
            const lx = Math.min(Math.max(xs(m.t), x0 + w / 2), x1 - w / 2);
            const edges = labelEdge[m.row];
            const spot = lx - w / 2 > edges.below + 0.8 ? 'below' : lx - w / 2 > edges.above + 0.8 ? 'above' : null;
            if (!spot) return;
            doc.text(label, lx, rowY(m.row) + (spot === 'below' ? 3.6 : -2.2), { align: 'center' });
            edges[spot] = lx + w / 2;
        });

        // Never done: a cross at the end of the row
        rows.forEach(k => {
            const missed = (tl.missed || []).filter(x => x.row === k);
            if (!missed.length) return;
            mark(neverX, rowY(k), 'missed', 1.1);
            if (missed.length > 1) {
                font(5.5, 'bold', C.fail);
                doc.text(`${missed.length}x`, neverX + 1.8, rowY(k) + 0.8);
            }
            if (!tl.moments.some(m => m.row === k)) {
                font(6, 'normal', C.fail);
                const text = pdfSafe(`${tField(missed[0], 'label')} – ${P.neverDone}`);
                doc.text(doc.splitTextToSize(text, x1 - x0 - 10)[0], (x0 + x1) / 2, rowY(k) + 0.9, { align: 'center' });
            }
        });

        // Blood sugar curve
        if (sugar.length) {
            const maxV = Math.max(140, ...sugar.map(s => s.v)) * 1.08;
            const ys = v => sugarTop + sugarH - (v / maxV) * sugarH;
            font(7, 'bold', C.ink);
            doc.text(pdfSafe(P.bloodSugar), M, sugarTop + 7);
            font(6, 'normal', C.ink2);
            doc.text('mg/dL', M, sugarTop + 10);
            stroke('#d5dbe4', 0.25);
            doc.line(x0, sugarTop + sugarH, x1, sugarTop + sugarH);
            doc.setLineDashPattern([0.5, 0.8], 0);
            stroke(C.pass, 0.25);
            doc.line(x0, ys(70), x1, ys(70));
            doc.setLineDashPattern([], 0);
            font(5.5, 'normal', C.pass);
            doc.text(pdfSafe(P.normal70), x0 + 0.5, ys(70) - 0.8);
            const pts = sugar.map(s => [xs(s.t), ys(s.v)]);
            if (pts.length > 1) {
                stroke(C.navy, 0.45);
                doc.lines(pts.slice(1).map((p, i) => [p[0] - pts[i][0], p[1] - pts[i][1]]), pts[0][0], pts[0][1], [1, 1], 'S');
            }
            sugar.forEach((s, i) => {
                fill(s.v < 70 ? C.fail : C.pass);
                doc.circle(pts[i][0], pts[i][1], 0.75, 'F');
            });
            font(6, 'bold', C.ink);
            const first = sugar[0], last = sugar[sugar.length - 1];
            doc.text(`${first.v}`, pts[0][0] - 1.2, pts[0][1] + 0.8, { align: 'right' });
            if (sugar.length > 1) doc.text(`${last.v}`, pts[pts.length - 1][0], pts[pts.length - 1][1] - 1.6, { align: 'center' });
        }

        // minute labels
        font(6.5, 'normal', C.ink3);
        for (let m = 0; m * 60 <= dur; m += stepMin) {
            if (dur - m * 60 < 25 && m > 0) continue;
            doc.text(String(m), xs(m * 60), bottom + 3.5, { align: 'center' });
        }
        doc.text(pdfSafe(info.Dauer || toMmss(dur)), x1, bottom + 3.5, { align: 'center' });
        doc.text(pdfSafe(P.never), neverX, bottom + 3.5, { align: 'center' });
        y = bottom + 8;

        // legend
        let lx = M;
        const legend = [['ok', P.legend.ok], ['late', P.legend.late], ['missed', P.legend.missed],
                        ['na', P.legend.na], ['tx', P.legend.tx], ['info', P.legend.info], ['limit', P.legend.limit]];
        legend.forEach(([kind, text]) => {
            font(7, 'normal', C.ink2);
            const w = doc.getTextWidth(pdfSafe(text)) + 6.5;
            if (lx + w > M + W) { lx = M; y += 4.2; }
            if (kind === 'limit') {
                doc.setLineDashPattern([0.8, 0.6], 0);
                stroke(C.navy, 0.3);
                doc.line(lx, y - 0.8, lx + 4, y - 0.8);
                doc.setLineDashPattern([], 0);
            } else {
                mark(lx + 1.3, y - 0.9, kind, 1.1);
            }
            font(7, 'normal', C.ink2);
            doc.text(pdfSafe(text), lx + 4.6, y);
            lx += w + 3;
        });
        y += 8;
    }

    function drawKeyMoments() {
        const trivial = c => /^korrekt\.?$/i.test(c.trim());
        const rows = tl.moments.filter(m => m.verdict !== 'info' || (m.comments || []).some(c => !trivial(c)));
        const tX = M, chipX = M + 12, whatX = M + 24, whatW = 102, asX = M + 130, asW = W - 130;
        y += sec(P.keyMoments);
        function head() {
            font(6.3, 'bold', C.ink3);
            [[P.thTime, tX], [P.thStep, chipX], [P.thWhat, whatX], [P.thAssessment, asX]]
                .forEach(([text, x]) => doc.text(pdfSafe(text).toUpperCase(), x, y + 2.3, { charSpace: 0.12 }));
            y += 3.6;
            stroke(C.ink, 0.45);
            doc.line(M, y, M + W, y);
            y += 0.5;
        }
        head();
        rows.forEach(m => {
            const label = tField(m, 'label');
            const details = tField(m, 'details');
            const whoText = P.who[m.who] || '';
            const comments = (m.comments || []).map(c => `${P.doctor} ${c}`);
            let [vText, vKind, ruleText] = assessment(m);
            // First A–D check that came before an earlier letter (ABCDE sequence)
            const before = sequenceFlags[`${m.row} ${m.time}`];
            if (before && m.verdict !== 'order') {
                vText = vText ? `${vText} · ${P.verdict.orderNotFollowed}` : P.verdict.orderNotFollowed;
                vKind = 'late';
                ruleText = [P.sequenceRule(before.join(', ')), ruleText].filter(Boolean).join(' ');
            }

            const labelLines = wrap(label, whatW, 8.5, 'bold');
            const detailLines = details ? wrap(details, whatW, 8) : [];
            const commentLines = comments.map(c => wrap(c, whatW, 7.5, 'italic'));
            const whatH = labelLines.length * lineH(8.5) + detailLines.length * lineH(8)
                + commentLines.reduce((s, l) => s + l.length * lineH(7.5), 0);
            const asLines = ruleText ? wrap(ruleText, asW, 7.5) : [];
            const asH = (vText ? lineH(8) : 0) + asLines.length * lineH(7.5);
            const h = Math.max(whatH, asH, 5) + 2.6;
            if (y + h > BOTTOM) { newPage(P.timelineTitle); y += sec(P.keyMoments); head(); }

            const top = y + 1.3;
            font(8.5, 'bold', C.ink);
            doc.text(m.time, tX, top + 2.6);
            chip(chipX, top - 0.3, m.row);
            let wy = top;
            wy += para(label, whatX, wy, whatW, 8.5, 'bold');
            if (whoText) {
                font(8.5, 'bold');
                const lastW = doc.getTextWidth(labelLines[labelLines.length - 1]);
                font(6.5, 'normal', C.ink3);
                const fits = lastW + 2 + doc.getTextWidth(pdfSafe(whoText)) < whatW;
                if (fits) doc.text(pdfSafe(whoText), whatX + lastW + 2, wy - lineH(8.5) + 8.5 * PT * 0.8);
            }
            if (details) wy += para(details, whatX, wy, whatW, 8, 'normal', C.ink);
            comments.forEach(c => { wy += para(c, whatX, wy, whatW, 7.5, 'italic', C.ink2); });
            let ay = top;
            if (vText) ay += para(vText, asX, ay, asW, 8, 'bold', statusColor(vKind));
            if (ruleText) para(ruleText, asX, ay, asW, 7.5, 'normal', C.ink2);
            y += h;
            stroke(C.rule, 0.2);
            doc.line(M, y, M + W, y);
        });

        // chip key
        y += 3;
        if (y + 6 > BOTTOM) newPage(P.timelineTitle);
        let kx = M;
        [['C', P.keyStep], ['help', P.keyHelp], ['tx', P.keyTx], ['other', P.keyOther]].forEach(([row, text]) => {
            font(7, 'normal', C.ink2);
            const w = 9.5 + doc.getTextWidth(pdfSafe(text));
            if (kx + w > M + W) { kx = M; y += 6; }
            chip(kx, y, row);
            font(7, 'normal', C.ink2);
            doc.text(pdfSafe(text), kx + 9.5, y + 3.3);
            kx += w + 5;
        });
    }

    // Verdict text, its colour and the rule behind it
    function assessment(m) {
        const V = P.verdict;
        const limit = m.limit_s ? P.limitRule(m.limit_s / 60) : '';
        const note = tField(m, 'note') || '';
        switch (m.verdict) {
        case 'ok': return [m.limit_s ? V.inTime : V.done, 'ok', [limit, note].filter(Boolean).join(' ')];
        case 'late': return [V.late, 'late', [limit, note].filter(Boolean).join(' ')];
        case 'order': return [V.order, 'late', P.orderRule];
        case 'partial': {
            const missing = (lang === 'de' ? m.missing_de : m.missing) || [];
            const late = (lang === 'de' ? m.late_de : m.late) || [];
            return [V.partial(m.done, m.total), 'late',
                    [missing.length ? P.missingRule(missing.join(', ')) : '', late.length ? P.lateRule(late.join(', ')) : '', limit]
                        .filter(Boolean).join(' ')];
        }
        case 'na': return [V.na, 'na', P.naRule];
        case 'not_necessary': return [V.not_necessary, 'na', P.notNecessaryRule];
        case 'tx': return [V.tx, 'tx', ''];
        default:
            // Shown for the doctor's comment; no rule scores it
            if (m.code === 'LEAVE_ROOM' && m.who !== 'trainee') return [V.notScored, 'na', P.npcLeftRule];
            return [V.notScored, 'na', P.notScoredRule];
        }
    }

    // ── footers ──
    const pages = doc.getNumberOfPages();
    for (let i = 1; i <= pages; i++) {
        doc.setPage(i);
        stroke(C.rule, 0.3);
        doc.line(M, 285, M + W, 285);
        font(7, 'normal', C.ink3);
        doc.text(pdfSafe(P.footer), M, 289.5);
        doc.text(pdfSafe(P.page(i, pages)), M + W, 289.5, { align: 'right' });
    }
    return doc;
}

// Deductions that have no row of their own in the checklist: treatment errors
// ("ERROR: ..."), bleeding procedure steps and the 12-lead ECG order rule
function extraDeductions(r) {
    const texts = tList(r, 'feedback');
    return (r.feedback || [])
        .map((en, i) => [en, texts[i]])
        .filter(([en]) => /^(ERROR: |\[Procedure\] |\[Order\] 12-lead ECG)/.test(en))
        .map(([, text]) => text.replace(/^(ERROR|FEHLER): |^\[(Procedure|Ablauf|Order|Reihenfolge)\] /, ''));
}

function toSeconds(mmss) {
    const m = /^(\d+):(\d{2})$/.exec(mmss || '');
    return m ? Number(m[1]) * 60 + Number(m[2]) : 0;
}

function toMmss(seconds) {
    return `${Math.floor(seconds / 60)}:${String(Math.round(seconds % 60)).padStart(2, '0')}`;
}

// ──────────────────────────────────────────
// Helpers
// ──────────────────────────────────────────
function appendLi(parent, text, className = '') {
    const li = document.createElement('li');
    li.textContent = text;
    if (className) li.className = className;
    parent.append(li);
    return li;
}

function setText(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
}

function escHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;')
        .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function hexToRgb(hex) {
    const m = String(hex).replace('#', '').match(/.{2}/g);
    if (!m) return { r: 0, g: 0, b: 0 };
    return { r: parseInt(m[0], 16), g: parseInt(m[1], 16), b: parseInt(m[2], 16) };
}

function formatErrorCode(code) {
    return t('errors')[code] || code.replace(/_/g, ' ');
}

// Severity is read from the English text, which the German copy doesn't change
function isErrorFeedback(text) {
    return Boolean(text) && (text.startsWith('CRITICAL') || text.startsWith('ERROR'));
}

// Critical errors that capped the score (the doctor's six serious ones)
function capErrorCodes(report) {
    const reasons = (report.safety_cap || {}).reasons || [];
    return new Set(reasons.map(x => (/^Critical error: (\w+)$/.exec(x) || [])[1]).filter(Boolean));
}

// Safety cap reasons, with critical error codes written out
function capReasons(cap) {
    return tList(cap, 'reasons').map(reason =>
        reason.replace(/^(Critical error|Kritischer Fehler): (\w+)$/, (_, label, code) => `${label}: ${formatErrorCode(code)}`));
}

function showLoading(filename) {
    setText('session-info', t('loading', decodeURIComponent(filename)));
    setText('total-score', '--');
}

function showError(message) {
    const box = document.getElementById('load-error');
    box.textContent = message;
    box.hidden = false;
    setText('session-info', t('loadFailed'));
    setText('total-score', '--');
}

function hideError() {
    document.getElementById('load-error').hidden = true;
}