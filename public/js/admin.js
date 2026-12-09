let isAdminLoggedIn = false;
let editingRecordId = null;
const expandedAdminCriteriaRows = new Set();

function escapeHtml(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function getAdminTeacherNames() {
    if (typeof getMergedTeachersList === "function") {
        return getMergedTeachersList(getRecords());
    }
    return [];
}

function renderTeacherDropdownItems(filterText = '') {
    const listEl = document.getElementById('teacher-dropdown-list');
    if (!listEl) return;

    const query = filterText.toLowerCase().trim();
    const matches = getAdminTeacherNames().filter(name =>
        !query || name.toLowerCase().includes(query)
    );

    if (matches.length === 0) {
        listEl.innerHTML = `
            <div class="px-3 py-2.5 text-xs text-[#75686d] italic">
                Uyğun müəllim tapılmadı — yeni ad kimi qeyd ediləcək.
            </div>
        `;
        return;
    }

    listEl.innerHTML = matches.map(name => `
        <button type="button"
            data-teacher-name="${escapeHtml(name)}"
            class="teacher-option-btn w-full text-left px-3.5 py-2 text-xs font-medium text-[#1f1a1d] hover:bg-rose-50 hover:text-[#7f1d1d] transition">
            ${escapeHtml(name)}
        </button>
    `).join('');

    listEl.querySelectorAll('.teacher-option-btn').forEach(btn => {
        btn.addEventListener('mousedown', (e) => {
            e.preventDefault();
            const inputEl = document.getElementById('teacherName');
            if (inputEl) inputEl.value = btn.getAttribute('data-teacher-name') || '';
            listEl.classList.add('hidden');
        });
    });
}

function openAllTeachersDropdown() {
    const listEl = document.getElementById('teacher-dropdown-list');
    if (!listEl) return;

    renderTeacherDropdownItems('');
    listEl.classList.remove('hidden');
}

function filterTeacherDropdown() {
    const inputEl = document.getElementById('teacherName');
    const listEl = document.getElementById('teacher-dropdown-list');
    if (!inputEl || !listEl) return;

    renderTeacherDropdownItems(inputEl.value);
    listEl.classList.remove('hidden');
}

document.addEventListener('click', (e) => {
    const wrapper = document.getElementById('teacher-combobox-wrapper');
    const listEl = document.getElementById('teacher-dropdown-list');
    if (wrapper && listEl && !wrapper.contains(e.target)) {
        listEl.classList.add('hidden');
    }
});

subscribeRecords(() => {
    if (isAdminLoggedIn) {
        if (typeof populateSpecialtySelect === "function") {
            populateSpecialtySelect('specialtySelect', 'İxtisas seçin...');
        }
        const listEl = document.getElementById('teacher-dropdown-list');
        if (listEl && !listEl.classList.contains('hidden')) {
            const currentVal = document.getElementById('teacherName')?.value || '';
            renderTeacherDropdownItems(currentVal);
        }
        updateAdminStats();
        renderAdminList();
    }
});

function toggleAdminCriteriaRow(id) {
    const key = String(id);
    if (expandedAdminCriteriaRows.has(key)) {
        expandedAdminCriteriaRows.delete(key);
    } else {
        expandedAdminCriteriaRows.add(key);
    }
    renderAdminList();
}

function updateAdminStats() {
    const records = getRecords();
    const totalEl = document.getElementById('stat-total-records');
    const avgEl = document.getElementById('stat-avg-score');
    const expEl = document.getElementById('stat-explained-count');

    if (!totalEl || !avgEl || !expEl) return;

    const count = records.length;
    totalEl.textContent = count;

    if (count === 0) {
        avgEl.textContent = "0 / 100";
        expEl.textContent = "0";
        return;
    }

    const sum = records.reduce((acc, r) => acc + calculateTotalScore(r.scores), 0);
    const avg = Math.round((sum / count) * 10) / 10;
    const explainedCount = records.filter(r => r.teacherNote && r.teacherNote.trim().length > 0).length;

    avgEl.textContent = `${avg} / 100`;
    expEl.textContent = `${explainedCount} / ${count}`;
}

function renderCriteriaFormRows(existingScores = {}) {
    const tbody = document.getElementById('admin-criteria-tbody');
    if (!tbody) return;

    tbody.innerHTML = MONITORING_CRITERIA.map(item => {
        const currentVal = existingScores[item.no] !== undefined ? existingScores[item.no] : 0;
        return `
            <tr class="hover:bg-[#faf7f5] transition">
                <td class="py-1.5 px-2.5 text-center text-xs font-semibold text-[#75686d]">${escapeHtml(item.no)}.</td>
                <td class="py-1.5 px-3 text-xs sm:text-[13px] text-[#1f1a1d]">${escapeHtml(item.title)}</td>
                <td class="py-1.5 px-2.5 text-center text-xs font-semibold text-[#7f1d1d]">${escapeHtml(item.maxScore)}</td>
                <td class="py-1.5 px-2.5 text-center">
                    <input type="number"
                        id="score-${escapeHtml(item.no)}"
                        min="0"
                        max="${escapeHtml(item.maxScore)}"
                        step="0.5"
                        value="${escapeHtml(currentVal)}"
                        oninput="updateAdminLiveTotal()"
                        class="w-16 px-1.5 py-1 rounded-lg border border-[#cbbab1] bg-[#faf7f5] text-center text-xs font-bold text-[#1f1a1d] focus:outline-none focus:ring-2 focus:ring-[#7f1d1d]">
                </td>
            </tr>
        `;
    }).join('');

    updateAdminLiveTotal();
}

function collectScoresFromForm() {
    const scores = {};
    MONITORING_CRITERIA.forEach(item => {
        const input = document.getElementById(`score-${item.no}`);
        let val = parseFloat(input ? input.value : 0);
        if (Number.isNaN(val) || val < 0) val = 0;
        if (val > item.maxScore) val = item.maxScore;
        val = Math.round(val * 100) / 100;
        if (input) input.value = val;
        scores[item.no] = val;
    });
    return scores;
}

function updateAdminLiveTotal() {
    const scores = collectScoresFromForm();
    const total = calculateTotalScore(scores);

    const topEl = document.getElementById('admin-live-total');
    const botEl = document.getElementById('admin-live-total-footer');
    if (topEl) topEl.textContent = total;
    if (botEl) botEl.textContent = total;
}

function verifyAdmin(e) {
    e.preventDefault();
    const inputCode = document.getElementById('admin-password').value.trim();
    const errorEl = document.getElementById('login-error');

    if (inputCode === SYSTEM_CONFIG.adminCode) {
        isAdminLoggedIn = true;
        errorEl.classList.add('hidden');
        document.getElementById('admin-password').value = '';
        document.getElementById('admin-login-box').classList.add('hidden');
        document.getElementById('admin-dashboard').classList.remove('hidden');
        if (typeof populateSpecialtySelect === "function") {
            populateSpecialtySelect('specialtySelect', 'İxtisas seçin...');
        }
        renderTeacherDropdownItems('');
        renderCriteriaFormRows();
        updateAdminStats();
        renderAdminList();
    } else {
        errorEl.classList.remove('hidden');
    }
}

function logoutAdmin() {
    isAdminLoggedIn = false;
    cancelEditMode();
    document.getElementById('admin-login-box').classList.remove('hidden');
    document.getElementById('admin-dashboard').classList.add('hidden');
}

function setSpecialtyValue(value) {
    if (typeof populateSpecialtySelect === "function") {
        populateSpecialtySelect('specialtySelect', 'İxtisas seçin...');
    }
    const select = document.getElementById('specialtySelect');
    if (!select) return;
    const exists = Array.from(select.options).some(opt => opt.value === value);
    if (value && !exists) {
        const customOpt = document.createElement('option');
        customOpt.value = value;
        customOpt.textContent = value;
        select.appendChild(customOpt);
    }
    select.value = value || '';
}

function startEditRecord(id) {
    const record = getRecords().find(r => String(r.id) === String(id));
    if (!record) return;

    editingRecordId = record.id;
    document.getElementById('monitoringDate').value = formatDateDDMMYYYY(record.date || '');
    setSpecialtyValue(record.specialty || record.subjectOrGroup || '');
    document.getElementById('teacherName').value = record.teacher || '';
    document.getElementById('attendancePercent').value = record.attendance ?? '';
    document.getElementById('inspectorName').value = record.inspector || '';
    document.getElementById('lessonOrganization').value = record.lessonOrganization || '';
    document.getElementById('documentPreparation').value = record.documentPreparation || '';
    document.getElementById('deficiencies').value = record.deficiencies || record.observations || '';
    document.getElementById('suggestions').value = record.suggestions || '';
    document.getElementById('teacherNoteInput').value = record.teacherNote || '';

    renderCriteriaFormRows(record.scores || {});

    document.getElementById('form-mode-title').textContent = `Monitorinq Qeydini Redaktə Et (${record.teacher})`;
    document.getElementById('submit-record-btn').textContent = "Dəyişiklikləri Yadda Saxla";
    document.getElementById('cancel-edit-btn').classList.remove('hidden');

    document.getElementById('admin-form-card').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function cancelEditMode() {
    editingRecordId = null;
    const form = document.querySelector('#admin-form-card form');
    if (form) form.reset();
    renderCriteriaFormRows({});
    document.getElementById('form-mode-title').textContent = "Yeni Monitorinq Qeydi";
    document.getElementById('submit-record-btn').textContent = "Monitorinqi Yadda Saxla";
    document.getElementById('cancel-edit-btn').classList.add('hidden');
}

async function submitMonitoringForm(e) {
    e.preventDefault();

    const scores = collectScoresFromForm();
    const totalScore = calculateTotalScore(scores);
    const rawDate = document.getElementById('monitoringDate').value.trim();
    const specialtyVal = document.getElementById('specialtySelect').value.trim();
    const attendanceRaw = parseFloat(document.getElementById('attendancePercent').value);
    const attendanceVal = Number.isNaN(attendanceRaw)
        ? 0
        : Math.max(0, Math.min(100, Math.round(attendanceRaw * 10) / 10));

    const deficienciesVal = document.getElementById('deficiencies').value.trim();
    const suggestionsVal = document.getElementById('suggestions').value.trim();
    const lessonOrgVal = document.getElementById('lessonOrganization').value.trim();
    const docPrepVal = document.getElementById('documentPreparation').value.trim();
    const teacherNoteVal = document.getElementById('teacherNoteInput').value.trim();

    const payload = {
        date: formatDateDDMMYYYY(rawDate),
        specialty: specialtyVal,
        subjectOrGroup: specialtyVal,
        teacher: document.getElementById('teacherName').value.trim(),
        attendance: attendanceVal,
        inspector: document.getElementById('inspectorName').value.trim(),
        lessonOrganization: lessonOrgVal,
        documentPreparation: docPrepVal,
        deficiencies: deficienciesVal,
        suggestions: suggestionsVal,
        observations: deficienciesVal,
        teacherNote: teacherNoteVal,
        scores,
        totalScore
    };

    if (editingRecordId !== null) {
        await updateRecordInDb(editingRecordId, payload);
        cancelEditMode();
    } else {
        await addRecordToDb({
            id: Date.now(),
            ...payload
        });
        e.target.reset();
        renderCriteriaFormRows({});
    }

    document.getElementById('teacher-dropdown-list')?.classList.add('hidden');
    renderTeacherDropdownItems('');
    updateAdminStats();
    renderAdminList();
}

async function deleteRecord(id) {
    if (!confirm("Bu monitorinq qeydini silmək istədiyinizə əminsiniz?")) return;
    if (String(editingRecordId) === String(id)) {
        cancelEditMode();
    }
    await deleteRecordFromDb(id);
    renderTeacherDropdownItems('');
    updateAdminStats();
    renderAdminList();
}

function renderAdminList() {
    const tbody = document.getElementById('admin-records-tbody');
    if (!tbody) return;

    const query = (document.getElementById('adminSearchInput')?.value || '').toLowerCase().trim();
    const records = getRecords().filter(r => {
        if (!query) return true;
        const formattedDate = formatDateDDMMYYYY(r.date).toLowerCase();
        const specialty = (r.specialty || r.subjectOrGroup || '').toLowerCase();
        const deficiencies = (r.deficiencies || r.observations || '').toLowerCase();
        const suggestions = (r.suggestions || '').toLowerCase();
        return (
            (r.teacher || '').toLowerCase().includes(query) ||
            specialty.includes(query) ||
            (r.inspector || '').toLowerCase().includes(query) ||
            formattedDate.includes(query) ||
            deficiencies.includes(query) ||
            suggestions.includes(query) ||
            (r.teacherNote || '').toLowerCase().includes(query)
        );
    });

    if (records.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="11" class="py-8 px-4 text-center text-sm text-[#75686d]">
                    Uyğun monitorinq qeydi tapılmadı.
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = records.map(r => {
        const total = calculateTotalScore(r.scores);
        const badge = getScoreLevelBadge(total);
        const displayDate = formatDateDDMMYYYY(r.date);
        const specialtyText = r.specialty || r.subjectOrGroup || "—";
        const attendanceText = r.attendance !== undefined && r.attendance !== "" ? `${r.attendance}%` : "—";
        const lessonOrgText = r.lessonOrganization || "—";
        const docPrepText = r.documentPreparation || "—";
        const deficienciesText = r.deficiencies || r.observations || "—";
        const suggestionsText = r.suggestions || "—";
        const teacherNoteText = r.teacherNote || "";
        const isExpanded = expandedAdminCriteriaRows.has(String(r.id));
        const safeId = escapeHtml(r.id);

        const criteriaDetailList = MONITORING_CRITERIA.map(c => {
            const val = (r.scores && r.scores[c.no] !== undefined) ? r.scores[c.no] : 0;
            return `
                <div class="flex items-start justify-between gap-2 py-1.5 px-2.5 rounded bg-[#faf7f5] border border-[#ece3de]">
                    <span class="text-[#1f1a1d]"><strong class="text-[#7f1d1d]">${escapeHtml(c.no)}.</strong> ${escapeHtml(c.title)}</span>
                    <span class="font-bold text-[#481322] shrink-0">${escapeHtml(val)} / ${escapeHtml(c.maxScore)}</span>
                </div>
            `;
        }).join('');

        return `
            <tr class="hover:bg-[#faf7f5] align-top transition text-xs">
                <td class="py-3 px-3 font-semibold text-[#1f1a1d] whitespace-nowrap">${escapeHtml(displayDate)}</td>
                <td class="py-3 px-3 font-medium text-[#481322] min-w-[130px] leading-snug">${escapeHtml(specialtyText)}</td>
                <td class="py-3 px-3 font-bold text-[#1f1a1d] min-w-[140px] leading-snug">
                    <div>${escapeHtml(r.teacher)}</div>
                    <div class="text-[11px] font-normal text-[#75686d] mt-0.5">Yoxlayan: ${escapeHtml(r.inspector)}</div>
                </td>
                <td class="py-3 px-3 text-center font-bold text-[#5c1d2e] whitespace-nowrap">${escapeHtml(attendanceText)}</td>
                <td class="py-3 px-3 text-[#43393d] min-w-[155px] leading-relaxed">${escapeHtml(lessonOrgText)}</td>
                <td class="py-3 px-3 text-[#43393d] min-w-[155px] leading-relaxed">${escapeHtml(docPrepText)}</td>
                <td class="py-3 px-3 text-[#43393d] min-w-[165px] leading-relaxed">${escapeHtml(deficienciesText)}</td>
                <td class="py-3 px-3 text-[#43393d] min-w-[150px] leading-relaxed">${escapeHtml(suggestionsText)}</td>
                <td class="py-3 px-3 min-w-[180px] leading-relaxed">
                    ${teacherNoteText
                        ? `<span class="inline-block bg-emerald-50 text-emerald-900 border border-emerald-200 px-2 py-1 rounded text-[11px]">${escapeHtml(teacherNoteText)}</span>`
                        : `<span class="text-[#75686d] italic text-[11px]">İzahat yoxdur</span>`
                    }
                </td>
                <td class="py-3 px-3 text-center whitespace-nowrap">
                    <div class="font-extrabold text-[#481322] text-xs sm:text-[13px]">${escapeHtml(total)} / 100</div>
                    <div class="mt-1">
                        <span class="inline-block text-[10px] leading-tight px-1.5 py-0.5 rounded border font-semibold ${escapeHtml(badge.classes)}">${escapeHtml(badge.label)}</span>
                    </div>
                    <button type="button" onclick="toggleAdminCriteriaRow('${safeId}')"
                        class="mt-1.5 px-2 py-1 rounded bg-rose-50 text-[#7f1d1d] hover:bg-rose-100 border border-rose-200 text-[11px] font-semibold transition no-print">
                        ${isExpanded ? "Gizlə" : "12 meyar"}
                    </button>
                </td>
                <td class="py-3 px-3 text-center whitespace-nowrap no-print">
                    <div class="flex flex-col gap-1">
                        <button type="button" onclick="startEditRecord('${safeId}')"
                            class="px-2 py-1 rounded bg-amber-50 text-amber-900 hover:bg-amber-100 border border-amber-200 text-[11px] font-semibold transition">
                            Redaktə
                        </button>
                        <button type="button" onclick="deleteRecord('${safeId}')"
                            class="px-2 py-1 rounded bg-red-50 text-red-700 hover:bg-red-100 border border-red-200 text-[11px] font-semibold transition">
                            Sil
                        </button>
                    </div>
                </td>
            </tr>
            ${isExpanded ? `
                <tr class="bg-[#fffdfb]">
                    <td colspan="11" class="p-4 border-t border-b border-[#cbbab1]">
                        <div class="flex items-center justify-between mb-2">
                            <span class="text-xs font-extrabold text-[#481322]">
                                ${escapeHtml(r.teacher)} — 12 Meyar üzrə Bal Bölgüsü (Yekun: ${escapeHtml(total)} / 100)
                            </span>
                            <button type="button" onclick="toggleAdminCriteriaRow('${safeId}')"
                                class="text-xs font-semibold text-[#7f1d1d] hover:underline">
                                Bağla
                            </button>
                        </div>
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                            ${criteriaDetailList}
                        </div>
                    </td>
                </tr>
            ` : ""}
        `;
    }).join('');
}