const MONITORING_CRITERIA = [
    {
        no: 1,
        title: "Sənədlərin düzgün aparılması, mövzunun meyarlara, plana uyğunluğu",
        maxScore: 5
    },
    {
        no: 2,
        title: "Mövzunu bilmə səviyyəsi, müəllimin ümumi savadlılığı.",
        maxScore: 10
    },
    {
        no: 3,
        title: "Müəllimin pedaqoji və metodiki ustalıq səviyyəsi; empatiyası",
        maxScore: 5
    },
    {
        no: 4,
        title: "Müəllimin nitq qabiliyyəti, xarici görünüşü, davranış tərzi",
        maxScore: 10
    },
    {
        no: 5,
        title: "Tədris olunan mövzunun tələbələrin bilik səviyyəsinə uyğun çatdırılması",
        maxScore: 10
    },
    {
        no: 6,
        title: "Problem situasiyası. Problemin qoyuluşu və həllinin təşkili",
        maxScore: 5
    },
    {
        no: 7,
        title: "Tələbə aktivliyi, tələbələrin dərsdə iştirakı, maraq və intizamı",
        maxScore: 5
    },
    {
        no: 8,
        title: "Materialın tam izahı, qrup işinin təşkili",
        maxScore: 10
    },
    {
        no: 9,
        title: "Əyani və texniki vəsaitlərdən, yeni təlim texnologiyalardan istifadə",
        maxScore: 10
    },
    {
        no: 10,
        title: "Dərsin mərhələli və sistemli quruluşu",
        maxScore: 10
    },
    {
        no: 11,
        title: "Diskussiya və fəal müzakirə mühiti",
        maxScore: 10
    },
    {
        no: 12,
        title: "Tələbə məmnuniyyəti (ən azı 3 (üç) tələbənin 10 bal üzərindən müəllimin dərsinə verdiyi qiymətlərin ortalaması)",
        maxScore: 10
    }
];

function formatDateDDMMYYYY(dateStr) {
    if (!dateStr) return "";
    const str = String(dateStr).trim();

    const isoMatch = str.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);
    if (isoMatch) {
        const year = isoMatch[1];
        const month = isoMatch[2].padStart(2, "0");
        const day = isoMatch[3].padStart(2, "0");
        return `${day}.${month}.${year}`;
    }

    const dmyMatch = str.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/);
    if (dmyMatch) {
        const day = dmyMatch[1].padStart(2, "0");
        const month = dmyMatch[2].padStart(2, "0");
        const year = dmyMatch[3];
        return `${day}.${month}.${year}`;
    }

    return str;
}

function calculateTotalScore(scoresObj) {
    if (!scoresObj || typeof scoresObj !== 'object') return 0;
    const rawSum = MONITORING_CRITERIA.reduce((sum, item) => {
        const val = Number(scoresObj[item.no]);
        if (Number.isNaN(val)) return sum;
        const clamped = Math.max(0, Math.min(item.maxScore, val));
        return sum + clamped;
    }, 0);
    return Math.round(rawSum * 100) / 100;
}

function getScoreLevelBadge(score) {
    if (score >= 80) {
        return {
            label: "Əla",
            classes: "bg-emerald-100 text-emerald-800 border-emerald-200"
        };
    }
    if (score >= 65) {
        return {
            label: "Yaxşı",
            classes: "bg-sky-100 text-sky-800 border-sky-200"
        };
    }
    if (score >= 50) {
        return {
            label: "Kafi",
            classes: "bg-amber-100 text-amber-800 border-amber-200"
        };
    }
    return {
        label: "qeyri-kafi",
        classes: "bg-rose-100 text-rose-800 border-rose-200"
    };
}

const RAW_SPECIALTIES_LIST = [
    "Turizm sahəsində iaşə üzrə mütəxəssis",
    "Mühafizəçi 6 aylıq",
    "Bitkiçilik mütəxəssisi (Çiyələk bitkisinin becərilməsi) 1 illik",
    "Avtomobil mühərriklərinin yığıcısı 6 aylıq",
    "Bitkiçilik mütəxəssisi (Yağlı bitkilərin əkini) 1 illik",
    "Plastik boru qaynaqçısı 6 aylıq",
    "Turizm sahəsində iaşə üzrə mütəxəssis 1 illik",
    "Video çəkiliş üzrə operator 1 illik",
    "Kiber təhlükəsizlik",
    "Kargüzarlıq və ofis xidmətləri üzrə mütəxəssis 1 illik",
    "Xalçaçı 1 illik",
    "Avtomobil diaqnostikası və təmiri ustası",
    "Elektrik və hibrid avtomobillərin texniki qulluğu və təmiri üzrə texnik",
    "Günəş panelləri quraşdırıcısı və təmirçisi",
    "Avtomobillərin təmiri çilingəri",
    "Dərzi 2 illik",
    "Proqramla idarə edilən sənaye avadanlıqlarının texniki istismarı",
    "Kompüter şəbəkələri və şəbəkə inzibatçılığı",
    "Arıçı",
    "İnformasiya texnologiyaları üzrə texniki dəstək mütəxəssisi",
    "Avtomobillərin təmiri çilingəri-avtomobil sürücüsü",
    "Qida və içki üzrə nəzarətçi",
    "Geniş profilli traktorçu-maşinist, təmirçi-çilingər, avtomobil sürücüsü (BC kateqoriyası)",
    "Kənd təsərrüfatı məhsullarının istehsalı üzrə fermer",
    "Mühasibat uçotu",
    "Kompüter sistemlərində proqramlaşdırma",
    "Dərzi 1 illik",
    "Kombi-kondisioner ustası 1 illik",
    "Rabitə quraşdırıcısı-kabelçi 1 illik",
    "Çilingər-santexnik 1 illik",
    "Mexaniki yığma işləri üzrə çilingər 1 illik",
    "Elektrik avadanlıqlarına xidmət və təmir üzrə elektrik montyoru 1 illik",
    "Elektrik qaz qaynaqçısı 1 illik",
    "Laborant-mikrobioloq 1 illik",
    "Aşpaz",
    "Qənnadçı, şirniyyatçı",
    "Mehmanxana və restoran işinin təşkili və idarə edilməsi",
    "Aşpaz 1 illik",
    "Satış və marketinq",
    "Baytarlıq və heyvandarlıq işi",
    "Dayə 1 illik",
    "Geyim üzrə dizayner 1 illik",
    "Qənnadçı, şirniyyatçı 1 illik",
    "Sığorta işçisi 1 illik",
    "Sənayedə quraşdırma işləri üzrə usta 1 illik",
    "İnteryer və eksteryerin bədii tərtibatçısı 1 illik",
    "Avtomobil üzrə elektrik",
    "Bərbər-vizajist-manikürçü 1 illik",
    "Əməliyyatçı-mühasib 1 illik",
    "İnformasiya Kommunikasiya texnologiyaları üzrə texnik",
    "Binaların tikintisi və istismarı"
];

const SPECIALTIES_LIST = Array.from(
    new Set(RAW_SPECIALTIES_LIST.map(s => String(s || '').trim().replace(/\s+/g, ' ')).filter(Boolean))
);

const RAW_TEACHERS_LIST = [
    "Nurullayev Kamran ÜFM",
    "Babayeva Sevda ÜFM",
    "Ağayeva Sevda ÜFM",
    "Canizadə Milana ÜFM",
    "Quliyeva Nərmin ÜFM",
    "Şiriyeva Pərvin ÜFM",
    "Tağıyeva Səadət ÜFM",
    "Rəhimov Əjdər ÜFM",
    "Kişizadə Arzu ÜFM",
    "Rəşidbəyli Şəbnəm ÜFM",
    "İsrafilova Xəyalə ÜFM",
    "Nəsirli Rüqayyə ÜFM",
    "Əliyeva Arzu ÜFM",
    "Babakişiyeva Firuzə ÜFM",
    "Süleymanova Zülfiyyə ÜFM",
    "Baxşızadə Məryəm ÜFM",
    "Məmmədli Məmməd ÜFM",
    "Axundzadə Günel ÜFM",
    "Lətifova Nailə ÜFM",
    "İskəndərzadə İlahə ÜFM",
    "Həbibli Elnurə ÜFM",
    "Abbasov Pərvin ÜFM",
    "Əlizadə Jalə İFM",
    "Əliyeva Təranə İFM",
    "Hüseynova Şəhla İFM",
    "Əliyev Ruslan İFM",
    "Əlizadə Milana İFM",
    "Sayadova Xəyalə İFM",
    "Tağızadə Mehriban İFM",
    "Kazımova Arzu İFM",
    "Həsənova Günay İFM",
    "Əliyev Pərviz İFM",
    "Məmiyeva Sevinc İFM",
    "Məmmədzadə Əmrah İFM",
    "Hüseynzadə Nəsibə İFM",
    "Tağızadə Lalə İFM",
    "Vəliyev Məsud İFM",
    "Cavadzadə Sadiqə İFM",
    "Məmmədova Şəfəq İFM",
    "Cabbarov İqrar İFM",
    "Axundov Bəxtiyar İFM",
    "Səfərova Sədəf İFM",
    "Babazadə Ruqayyə İFM",
    "Səmədzadə Ruxsarə İFM",
    "Beytullayev Sarvan İFM",
    "Hüseynli Aysu İFM",
    "Hüseynzadə Fatimə İFM",
    "Salayzadə Arzu İFM",
    "Mehtizadə Mirkamran İFM",
    "Cabbarlı Türkan İFM",
    "Məmmədli Gülnar İFM",
    "Əhədova Rahilə İFM",
    "Fərzəliyeva Ülkər İFM",
    "Qasımov Fikrət İFM",
    "Zeynalov Rəşad İFM",
    "Səfərov Bəxtiyar İFM",
    "Məmmədov Adəm İFM",
    "Mehdizadə Ramazan İFM",
    "Vəliyev Nazim İFM",
    "Əhmədli Rəvanə İFM",
    "Babazadə Nuray İFM",
    "Babayeva Yeganə İFM",
    "Abdullazadə Kamran İFM",
    "Əliyev Xaqani İFM",
    "Əliyeva Gültac İTU",
    "Əsədzadə Fərid İTU",
    "Məmmədov Elşən İTU",
    "Məhərrəmova Pünhanə İTU",
    "İbrahimov Kəlbi İTU",
    "Zeynalov Mətləb İTU",
    "Həsənov Elçin İTU",
    "Zeynallı Ağakərim İTU",
    "Məmmədov Ruslan İTU",
    "Həsənzadə Elvin İTU",
    "Suidimzadə Nahid İTU",
    "Əliyev Ramil İTU",
    "Rzayeva Günəş İTU",
    "Rəhmanov Ramid İTU",
    "Hüseynova Diləfruz İTU",
    "Hüseynov Nurlan İTU",
    "Babayev Yaşar İTU",
    "Kərimli Aytac İTU",
    "Nəcəfova Lalə İTU",
    "Babayeva Lalə İTU",
    "Cabbarlı Aysu İTU",
    "Axundzadə Aygün İTU",
    "Əskərov Zəfər İTU",
    "Abdullayev Ramal İTU",
    "Usmonova Nodira İTU",
    "Məmmədov Rəfail İTU",
    "Davudov Etimad İTU",
    "Qafarov Oruc İTU",
    "Rəhimov Namiq İTU",
    "Cabbarova Şəbnəm İTU",
    "Cabbarlı Cəlal İTU",
    "Şənmədov Ağakərim İTU",
    "Zeynallı Zəfər İTU",
    "Məmmədova Fəridə İTU",
    "Həbibli Mirxanım İTU",
    "Tağıyev Xalıqveri İTU"
];

const TEACHERS_LIST = Array.from(
    new Set(RAW_TEACHERS_LIST.map(t => String(t || '').trim().replace(/\s+/g, ' ')).filter(Boolean))
);

function populateSpecialtySelect(selectId, defaultOptionText = "İxtisas seçin...") {
    const selectEl = document.getElementById(selectId);
    if (!selectEl) return;

    const currentValue = selectEl.value;
    selectEl.innerHTML = `<option value="">${defaultOptionText}</option>`;

    SPECIALTIES_LIST.forEach(item => {
        const option = document.createElement('option');
        option.value = item;
        option.textContent = item;
        selectEl.appendChild(option);
    });

    if (currentValue) {
        const exists = Array.from(selectEl.options).some(opt => opt.value === currentValue);
        if (!exists) {
            const customOption = document.createElement('option');
            customOption.value = currentValue;
            customOption.textContent = currentValue;
            selectEl.appendChild(customOption);
        }
        selectEl.value = currentValue;
    }
}

function getMergedTeachersList(extraRecords = []) {
    const fromRecords = (Array.isArray(extraRecords) ? extraRecords : [])
        .map(r => (r && r.teacher ? String(r.teacher).trim().replace(/\s+/g, ' ') : ""))
        .filter(Boolean);

    return Array.from(new Set([...TEACHERS_LIST, ...fromRecords]))
        .sort((a, b) => a.localeCompare(b, 'az'));
}