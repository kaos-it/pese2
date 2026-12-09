const defaultRecords = [
    {
        id: 1733150001,
        inspector: "Tədris hissə müdiri - Məmmədov Elçin",
        teacher: "Həsənova Aynur",
        subjectOrGroup: "İKT - Qrup 102",
        date: "01.12.2026",
        scores: {
            1: 5,
            2: 9,
            3: 4,
            4: 9,
            5: 9,
            6: 4,
            7: 5,
            8: 9,
            9: 8,
            10: 9,
            11: 8,
            12: 8
        },
        totalScore: 87,
        observations: "Dərs planı hazırdır, tələbələrin iştirakı fəaldır. 9-cu və 12-ci meyarlar üzrə əlavə vəsait və rəy toplamaq tövsiyə olunur.",
        teacherNote: "Növbəti dərsdə əlavə elektron resurslardan və tələbə rəy sorğusundan istifadə edəcəyəm."
    }
];

function isFirebaseConfigured() {
    const fb = SYSTEM_CONFIG?.firebase;
    return (
        typeof firebase !== 'undefined' &&
        fb &&
        fb.apiKey &&
        !fb.apiKey.startsWith('SIZIN_') &&
        fb.databaseURL &&
        !fb.databaseURL.includes('SIZIN_PROJECT')
    );
}

let useFirebase = false;
let db = null;
let cachedRecords = [];
const listeners = new Set();

function normalizeRecord(rec) {
    const scores = rec.scores || {};
    const totalScore = calculateTotalScore(scores);
    const formattedDate = typeof formatDateDDMMYYYY === "function"
        ? formatDateDDMMYYYY(rec.date)
        : (rec.date || "");

    return {
        ...rec,
        date: formattedDate,
        scores,
        totalScore,
        teacherNote: rec.teacherNote || ""
    };
}

function readLocalRecords() {
    const raw = localStorage.getItem(SYSTEM_CONFIG.fallbackKey);
    if (!raw) {
        const seeded = defaultRecords.map(normalizeRecord);
        localStorage.setItem(SYSTEM_CONFIG.fallbackKey, JSON.stringify(seeded));
        return seeded;
    }
    try {
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed.map(normalizeRecord) : defaultRecords.map(normalizeRecord);
    } catch {
        return defaultRecords.map(normalizeRecord);
    }
}

function writeLocalRecords(records) {
    localStorage.setItem(SYSTEM_CONFIG.fallbackKey, JSON.stringify(records));
}

function notifyListeners() {
    listeners.forEach(cb => cb(cachedRecords));
}

function initStorage() {
    cachedRecords = readLocalRecords().sort((a, b) => Number(b.id) - Number(a.id));

    if (!isFirebaseConfigured()) {
        useFirebase = false;
        notifyListeners();
        return;
    }

    try {
        if (!firebase.apps.length) {
            firebase.initializeApp(SYSTEM_CONFIG.firebase);
        }
        db = firebase.database();
        useFirebase = true;

        db.ref(SYSTEM_CONFIG.storagePath).on('value', (snapshot) => {
            const val = snapshot.val();
            if (!val) {
                cachedRecords = [];
            } else {
                cachedRecords = Object.values(val)
                    .map(normalizeRecord)
                    .sort((a, b) => Number(b.id) - Number(a.id));
            }
            writeLocalRecords(cachedRecords);
            notifyListeners();
        }, () => {
            useFirebase = false;
            cachedRecords = readLocalRecords().sort((a, b) => Number(b.id) - Number(a.id));
            notifyListeners();
        });
    } catch {
        useFirebase = false;
        notifyListeners();
    }
}

initStorage();

function subscribeRecords(callback) {
    listeners.add(callback);
    callback(cachedRecords);
}

function getRecords() {
    return cachedRecords;
}

async function addRecordToDb(record) {
    const normalized = normalizeRecord(record);
    if (useFirebase && db) {
        await db.ref(`${SYSTEM_CONFIG.storagePath}/${normalized.id}`).set(normalized);
        return;
    }
    const updated = [normalized, ...getRecords()].sort((a, b) => Number(b.id) - Number(a.id));
    cachedRecords = updated;
    writeLocalRecords(updated);
    notifyListeners();
}

async function updateRecordInDb(id, patchObj) {
    const existing = getRecords().find(r => String(r.id) === String(id));
    if (!existing) return;

    const merged = normalizeRecord({ ...existing, ...patchObj });

    if (useFirebase && db) {
        await db.ref(`${SYSTEM_CONFIG.storagePath}/${id}`).update(merged);
        return;
    }

    const updated = getRecords().map(r => (String(r.id) === String(id) ? merged : r));
    cachedRecords = updated;
    writeLocalRecords(updated);
    notifyListeners();
}

async function updateTeacherNoteInDb(id, noteText) {
    return updateRecordInDb(id, { teacherNote: noteText });
}

async function deleteRecordFromDb(id) {
    if (useFirebase && db) {
        await db.ref(`${SYSTEM_CONFIG.storagePath}/${id}`).remove();
        return;
    }
    const updated = getRecords().filter(r => String(r.id) !== String(id));
    cachedRecords = updated;
    writeLocalRecords(updated);
    notifyListeners();
}

function printSingleRecordCard(cardId) {
    document.querySelectorAll('.record-card').forEach(el => el.classList.remove('print-target'));
    const target = document.getElementById(cardId);
    if (target) {
        target.classList.add('print-target');
        document.body.classList.add('printing-single');
        window.print();
        setTimeout(() => {
            document.body.classList.remove('printing-single');
            target.classList.remove('print-target');
        }, 300);
    }
}