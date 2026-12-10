require('dotenv').config();
const path = require('path');
const express = require('express');
const supabase = require('./config/supabase');

const app = express();
const PORT = process.env.PORT || 3000;

// EJS və statik fayl ayarları
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.json({ limit: '1mb' }));
app.use(express.static(__dirname));
app.use(express.static(path.join(__dirname, 'public')));

function getSubjectName(source) {
    if (!source || typeof source !== 'object') return '';
    return String(source.subjectName ?? source.subject_name ?? '').trim();
}

function mapDbToRecord(row) {
    const subjectName = getSubjectName(row);
    return {
        id: row.id,
        date: row.date || '',
        specialty: row.specialty || row.subject_or_group || '',
        subjectOrGroup: row.subject_or_group || row.specialty || '',
        subjectName,
        subject_name: subjectName,
        teacher: row.teacher || '',
        attendance: row.attendance ?? '—',
        inspector: row.inspector || '',
        lessonOrganization: row.lesson_organization || '',
        documentPreparation: row.document_preparation || '',
        deficiencies: row.deficiencies || row.observations || '',
        suggestions: row.suggestions || '',
        observations: row.observations || row.deficiencies || '',
        teacherNote: row.teacher_note || '',
        scores: row.scores && typeof row.scores === 'object' ? row.scores : {},
        totalScore: Number(row.total_score ?? 0)
    };
}

function mapRecordToDb(record) {
    const specialty = String(record.specialty || record.subjectOrGroup || '').trim();
    const subjectName = getSubjectName(record);
    const deficiencies = String(record.deficiencies || record.observations || '').trim();
    return {
        id: Number(record.id) || Date.now(),
        date: String(record.date || '').trim(),
        specialty,
        subject_or_group: specialty,
        subject_name: subjectName,
        teacher: String(record.teacher || '').trim(),
        attendance: record.attendance !== undefined && record.attendance !== ''
            ? String(record.attendance)
            : '—',
        inspector: String(record.inspector || '').trim(),
        lesson_organization: String(record.lessonOrganization || '').trim(),
        document_preparation: String(record.documentPreparation || '').trim(),
        deficiencies,
        suggestions: String(record.suggestions || '').trim(),
        observations: deficiencies,
        teacher_note: String(record.teacherNote || '').trim(),
        scores: record.scores && typeof record.scores === 'object' ? record.scores : {},
        total_score: Number(record.totalScore ?? 0)
    };
}

async function checkSupabaseConnection() {
    try {
        const { error } = await supabase
            .from('monitoring_records')
            .select('id')
            .limit(1);

        if (error) {
            console.error('❌ Supabase bağlantısında problem var:', error.message);
            return;
        }

        console.log('✅ Supabase bazasına uğurla qoşuldu! (cədvəl: monitoring_records)');
    } catch (err) {
        console.error('❌ Supabase bağlantı xətası:', err.message || err);
    }
}

// Səhifə marşrutları
app.get('/', (req, res) => {
    res.render('index');
});

app.get('/inzibati', (req, res) => {
    res.render('inzibati');
});

app.get('/teachers', (req, res) => {
    res.render('teacher');
});

app.get('/admin', (req, res) => {
    res.render('admin');
});

app.get('/index', (req, res) => {
    res.render('index');
});

// Bütün qeydləri gətir
app.get('/api/records', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('monitoring_records')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;
        res.json((data || []).map(mapDbToRecord));
    } catch (err) {
        console.error('GET /api/records xətası:', err);
        res.status(500).json({ error: 'Qeydlər oxunarkən xəta baş verdi.' });
    }
});

// Yeni qeyd əlavə et
app.post('/api/records', async (req, res) => {
    try {
        const dbPayload = mapRecordToDb(req.body || {});
        if (!dbPayload.teacher || !dbPayload.specialty || !dbPayload.date) {
            return res.status(400).json({ error: 'Tarix, ixtisas və müəllim adı mütləqdir.' });
        }

        const { data, error } = await supabase
            .from('monitoring_records')
            .insert([dbPayload])
            .select()
            .single();

        if (error) throw error;
        res.status(201).json(mapDbToRecord(data));
    } catch (err) {
        console.error('POST /api/records xətası:', err);
        res.status(500).json({ error: 'Qeyd bazaya yazılarkən xəta baş verdi.' });
    }
});

// Mövcud qeydi yenilə
app.put('/api/records/:id', async (req, res) => {
    try {
        const idNum = Number(req.params.id);
        const incoming = { ...(req.body || {}), id: idNum };
        const dbPayload = mapRecordToDb(incoming);
        delete dbPayload.id;

        const { data, error } = await supabase
            .from('monitoring_records')
            .update(dbPayload)
            .eq('id', idNum)
            .select()
            .single();

        if (error) throw error;
        res.json(mapDbToRecord(data));
    } catch (err) {
        console.error('PUT /api/records/:id xətası:', err);
        res.status(500).json({ error: 'Qeyd yenilənərkən xəta baş verdi.' });
    }
});

// Müəllim izahatını yenilə
app.patch('/api/records/:id/note', async (req, res) => {
    try {
        const idNum = Number(req.params.id);
        const teacherNote = String(req.body?.teacherNote ?? '').trim();

        const { data, error } = await supabase
            .from('monitoring_records')
            .update({ teacher_note: teacherNote })
            .eq('id', idNum)
            .select()
            .single();

        if (error) throw error;
        res.json(mapDbToRecord(data));
    } catch (err) {
        console.error('PATCH /api/records/:id/note xətası:', err);
        res.status(500).json({ error: 'İzahat yenilənərkən xəta baş verdi.' });
    }
});

// Qeydi sil
app.delete('/api/records/:id', async (req, res) => {
    try {
        const idNum = Number(req.params.id);
        const { error } = await supabase
            .from('monitoring_records')
            .delete()
            .eq('id', idNum);

        if (error) throw error;
        res.json({ success: true, id: idNum });
    } catch (err) {
        console.error('DELETE /api/records/:id xətası:', err);
        res.status(500).json({ error: 'Qeyd silinərkən xəta baş verdi.' });
    }
});

app.listen(PORT, async () => {
    console.log(`LDPTM serveri işləyir: http://localhost:${PORT}`);
    await checkSupabaseConnection();
});
