const GOOGLE_SHEET_WEB_APP_URL = "https://script.google.com/macros/s/AKfycbzgpd3F4STzP210MfJcsQRHwZnLRLjp82w3sD7Efu2mNnyZ6h8dVE96j8TLGcp6YoDfMg/exec";

const wards = [
    "MICU", "CCU", "Med พิเศษเดี่ยวชั้น 14", "Med พิเศษรวมชั้น 12",
    "Med ส.ชาย ชั้น 11", "SEMI ชาย ชั้น 11", "SEMI หญิง ชั้น 10", "Stroke unit ชั้น 10",
    "อายุรกรรม หญิง ชั้น 10", "OBS ER", "ER med ชั้น 8", "AIIR"
];

const wardPhones = {
    "อายุรกรรม หญิง ชั้น 10": "81020",
    "Med ส.ชาย ชั้น 11": "81115",
    "OBS ER": "80110",
    "ER med ชั้น 8": "80809",
    "Stroke unit ชั้น 10": "81015",
    "SEMI ชาย ชั้น 11": "81105",
    "Med พิเศษเดี่ยวชั้น 14": "81410",
    "Med พิเศษรวมชั้น 12": "81205",
    "SEMI หญิง ชั้น 10": "81006",
    "MICU": "80407",
    "CCU": "80405",
    "AIIR": "4100"
};

const pharmacists = [
    "ภญ.เสาวภา ศิริกาญจน์ (แอน)", "ภญ.อรรถยา เปล่งสงวน (พี่แจน)", "ภญ.กนกพร ชูริกาวิทย์ (ใหม่)",
    "ภญ.รัตติยาพร แก้วสุ (แยม)", "ภญ.สุชญา ประเสริฐปั้น(ใบหม่อน)", "ภญ.วรางค์รัตน์ สุวรรณชาตรี (ตา)",
    "ภญ.จิราพร คำแก้ว (โอ๋)", "ภญ.ชญานิน กำลัง (ไหม)", "ภก.วีรพัชร พานทอง (กระต๊อบ)",
    "ภก.ธนณัฏฐ์ แสงอังคนาวิน (แบงค์)", "ภญ.สุกัลยา ยิตนรดิน (พี่สุ)", "ภญ.กนกกช บุศย์น้ำเพชร (พี่บีบ)",
    "ภญ.วราภรณ์ แสงวิเชียร (พี่ตุ๊ก)", "ภญ.ศุภานันท์ ปิงเจริญกิจกุล (โบว์)", "ภญ.ศศิธร มามีชัย (พี่กุ้ง)",
    "ภญ.อาทิตยา วงศาโรจน์ (พี่เก๋)", "ภญ.ปนัดดา ชูเย็น (ดิว)", "ภญ.ปัญญภรณ์ ทรงสุนทรวงศ์",
    "ภญ.ดาริกา อนุรักษ์ชนะพล (กุ๊ก)", "ภญ.อัชฌา เหมะจันทร (พี่ปลา)", "ภก.เทพนรินทร์ ช่างประเสริฐ",
    "ภญ.พรทิพย์ วรนัยพินิจ", "ภญ.วรมน พิเชียรโสภณ (แพร)", "ภญ.อัจฉรา ภัทรสมสกุล (อุ๊)",
    "ภก.สุทธิเกียรติ สำเภา (สุท)", "ภญ.จุติพร ร่วมใจ (จอย)", "ภญ.ชนม์นิภา กุมภคาม (ชนม์)",
    "ภก.ปัณณวิชญ์ เรืองพัฒนโกศล (ตีโต้)", "ภญ.ธนภรณ์ ล้อมมหาดไทย (อุ้ม)", "ภญ.นลินรัตน์ ลิ่วศรีวิไล (แพร)",
    "ภญ.ชนิดาภา ตันตินิยงคกุล (มิว)", "ภญ.แพรพลอย ดรุณวัติ", "ภก.กันตพงศ์ วงศ์เอกเกษม (ซัน)",
    "ภญ.ลลิตา แย้มสุริโยทัย (แจน)", "ภญ.มัญชุพร ยมศิริ (หมิว)", "ภญ.ภัทรานิษฐ์ หวังมีสรี (น้ำ)",
    "ภก.ฐาปกรณ์ เบี้ยกระโทก (ปป)", "ภญ.ธารญา โกฉัยพัฒน์ (พัชชา)", "ภก.วันเฉลิม มีมูซอ (อาร์ม)",
    "ภก.วิศรุต สมบูรณ์วงศ์ (มาร์ค)", "ภญ.ธนัชพร ชัยวัฒนกุล(นัท)"
];

let state = { pharmacist: "", startTime: null, endTime: null, wardData: {}, coldMeds: {}, calledWards: {} };
let activeWorkTab = "all";
let sortMode = "priority";
let isFinalizing = false;
let toastTimer = null;

let dashboardRawData = [];
let trendChartInstance = null;
let peakHourChartInstance = null;
let responseChartInstance = null;
let midnightTimer = null;

const elDate = document.getElementById('currentDate');
const elSelect = document.getElementById('pharmacistSelect');
const dashSelectPhar = document.getElementById('dashFilterPharmacist');
const btnStart = document.getElementById('startShiftBtn');
const btnEnd = document.getElementById('endShiftBtn');
const wardGrid = document.getElementById('wardGrid');
const sortModeBtn = document.getElementById('sortModeBtn');
const autoSaveStatus = document.getElementById('autoSaveStatus');
const pxToast = document.getElementById('pxToast');

function getCallInfo(ward) {
    const val = state.calledWards && state.calledWards[ward];
    if (!val) return null;
    if (val === true) return { time: '-', ts: 0 };
    return val;
}

function getMinutesSince(ts) {
    if (!ts) return null;
    return Math.max(0, Math.floor((Date.now() - ts) / 60000));
}

// ใช้รูปแบบ HH:MM คงที่ ไม่เพี้ยนตาม locale ของเครื่อง
function formatTimeObj(dateObj) {
    return `${String(dateObj.getHours()).padStart(2, '0')}:${String(dateObj.getMinutes()).padStart(2, '0')}`;
}

function formatNowTime() {
    return formatTimeObj(new Date());
}

function formatDurationMins(mins) {
    if (mins === null || isNaN(mins)) return '-';
    if (mins < 60) return `${mins} นาที`;
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m > 0 ? `${h} ชม. ${m} น.` : `${h} ชม.`;
}

function buildCallDataPayload() {
    const result = {};
    wards.forEach(w => {
        const info = getCallInfo(w);
        if (info && info.time && info.time !== '-') {
            result[w] = info.time;
        }
    });
    return result;
}

function calcDiffMins(callStr, pickupStr) {
    if (!callStr || !pickupStr) return null;
    if (String(pickupStr).trim() === '23:59') return null; // ไม่นับรายการปิดเวรอัตโนมัติ
    const callObj = extractTime(callStr);
    const pickupObj = extractTime(pickupStr);
    if (!callObj || !pickupObj) return null;
    const diff = (pickupObj.h * 60 + pickupObj.m) - (callObj.h * 60 + callObj.m);
    return diff >= 0 ? diff : null;
}

function parseJsonSafe(str) {
    if (!str) return {};
    try {
        const obj = JSON.parse(str);
        return (obj && typeof obj === 'object') ? obj : {};
    } catch (e) {
        return {};
    }
}

function showToast(msg) {
    if (!pxToast) return;
    pxToast.innerText = msg;
    pxToast.classList.remove('hidden');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        pxToast.classList.add('hidden');
    }, 2200);
}

function isShiftActive() {
    return Boolean(state.pharmacist && state.startTime && !state.endTime);
}

function checkCrossDayAndAutoSave() {
    if (!isShiftActive() || isFinalizing) return false;
    const shiftDate = new Date(state.startTime).toDateString();
    const today = new Date().toDateString();
    if (shiftDate !== today) {
        autoFinalizeShift();
        return true;
    }
    return false;
}

function init() {
    const dateStr = new Date().toLocaleDateString('th-TH', {
        year: 'numeric', month: 'long', day: 'numeric', era: 'short'
    }).replace('พ.ศ.', 'พ.ศ. ');
    elDate.innerText = dateStr;

    pharmacists.forEach(name => {
        elSelect.add(new Option(name, name));
        dashSelectPhar.add(new Option(name, name));
    });

    const saved = localStorage.getItem('shiftState');
    if (saved) {
        try {
            state = JSON.parse(saved);
        } catch (e) {
            localStorage.removeItem('shiftState');
        }
        if (!state.wardData) state.wardData = {};
        if (!state.coldMeds) state.coldMeds = {};
        if (!state.calledWards) state.calledWards = {};

        if (isShiftActive()) {
            if (!checkCrossDayAndAutoSave()) {
                renderWorkUI();
                setupMidnightTimer();
            }
        }
    }

    document.querySelectorAll('#workflowTabs .px-tab').forEach(btn => {
        btn.addEventListener('click', () => {
            activeWorkTab = btn.dataset.tab;
            document.querySelectorAll('#workflowTabs .px-tab').forEach(b => {
                const isActive = b === btn;
                b.classList.toggle('active', isActive);
                b.setAttribute('aria-selected', String(isActive));
            });
            renderWards(true);
        });
    });

    sortModeBtn.addEventListener('click', () => {
        sortMode = (sortMode === 'priority') ? 'default' : 'priority';
        sortModeBtn.innerText = sortMode === 'priority' ? '⇅ คิวโทรอยู่บนสุด' : '⇅ เรียงตามลำดับ Ward';
        sortModeBtn.classList.toggle('sort-default', sortMode === 'default');
        renderWards(true);
    });
}

async function autoFinalizeShift() {
    if (isFinalizing) return;
    isFinalizing = true;
    if (midnightTimer) clearTimeout(midnightTimer);

    document.body.innerHTML = '<div style="display:flex; height:100vh; align-items:center; justify-content:center; background:linear-gradient(135deg, #00F260 0%, #0575E6 100%); padding:20px;"><h2 style="color:white; text-align:center; font-family:Kanit, sans-serif; background:rgba(255,255,255,0.2); padding:30px; border-radius:12px; border:3px solid white; backdrop-filter:blur(10px); box-shadow:6px 6px 0 rgba(0,0,0,0.2);">⏳ ตรวจพบว่าข้ามวันแล้ว<br>กำลังบันทึกและเคลียร์เวรของเมื่อวานอัตโนมัติ...</h2></div>';

    wards.forEach(w => {
        if (!state.wardData[w]) {
            state.wardData[w] = '23:59';
        }
    });

    const payload = {
        date: new Date(state.startTime).toLocaleDateString('th-TH'),
        pharmacist: state.pharmacist,
        startTime: formatTimeObj(new Date(state.startTime)),
        endTime: '23:59',
        wardData: JSON.stringify(state.wardData),
        callData: JSON.stringify(buildCallDataPayload())
    };

    try {
        await fetch(GOOGLE_SHEET_WEB_APP_URL, {
            method: 'POST', mode: 'no-cors',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
    } catch (error) {}

    localStorage.removeItem('shiftState');
    location.reload();
}

function setupMidnightTimer() {
    if (midnightTimer) clearTimeout(midnightTimer);
    const now = new Date();
    const midnight = new Date(now);
    midnight.setHours(24, 0, 0, 0);
    midnightTimer = setTimeout(() => {
        autoFinalizeShift();
    }, midnight - now);
}

setInterval(() => {
    checkCrossDayAndAutoSave();
}, 30 * 1000);

document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
        if (!checkCrossDayAndAutoSave() && isShiftActive()) {
            renderWards(true);
        }
    }
});

setInterval(() => {
    if (isShiftActive() && wards.some(w => !state.wardData[w] && getCallInfo(w))) {
        renderWards(true);
    }
}, 60 * 1000);

setInterval(() => {
    if (isShiftActive()) {
        saveState();
        if (autoSaveStatus) {
            autoSaveStatus.innerText = `SAVED ${formatNowTime()}`;
        }
    }
}, 30 * 60 * 1000);

function saveState() {
    localStorage.setItem('shiftState', JSON.stringify(state));
}

function updateQuestAndCounts() {
    const total = wards.length;
    let countDone = 0;
    let countCalled = 0;
    let countCold = 0;
    let countWait = 0;

    const progressBar = document.getElementById('questProgressBar');
    progressBar.innerHTML = '';

    wards.forEach(w => {
        const done = Boolean(state.wardData[w]);
        const called = Boolean(getCallInfo(w));
        const cold = Boolean(state.coldMeds && state.coldMeds[w]);

        if (done) {
            countDone++;
        } else {
            if (called) countCalled++;
            else countWait++;
            if (cold) countCold++;
        }
    });

    for (let i = 0; i < total; i++) {
        const block = document.createElement('div');
        block.className = 'px-block';
        if (i < countDone) block.classList.add('filled');
        else if (i < countDone + countCalled) block.classList.add('called');
        progressBar.appendChild(block);
    }

    document.getElementById('questProgressText').innerText = `${countDone}/${total}`;
    document.getElementById('countAll').innerText = total;
    document.getElementById('countWait').innerText = countWait;
    document.getElementById('countCalled').innerText = countCalled;
    document.getElementById('countCold').innerText = countCold;
    document.getElementById('countDone').innerText = countDone;

    document.title = `(${countDone}/${total}) ระบบเช็คชื่อรับยาประจำวัน`;

    const allDone = countDone === total;
    document.getElementById('allDoneBanner').classList.toggle('hidden', !allDone);
    btnEnd.classList.toggle('ready-complete', allDone);
    btnEnd.innerText = allDone ? '🎉 ครบแล้ว! จบงานและบันทึก' : 'จบการทำงานและบันทึก';
}

function getSortedFilteredWards() {
    const filtered = wards.filter(ward => {
        const isDone = Boolean(state.wardData[ward]);
        const isCalled = Boolean(getCallInfo(ward));
        const isCold = Boolean(state.coldMeds && state.coldMeds[ward]);

        if (activeWorkTab === 'wait') return !isDone && !isCalled;
        if (activeWorkTab === 'called') return !isDone && isCalled;
        if (activeWorkTab === 'cold') return !isDone && isCold;
        if (activeWorkTab === 'done') return isDone;
        return true;
    });

    if (sortMode === 'default') return filtered;

    return filtered.slice().sort((a, b) => {
        const doneA = Boolean(state.wardData[a]);
        const doneB = Boolean(state.wardData[b]);
        const callA = getCallInfo(a);
        const callB = getCallInfo(b);

        const groupA = doneA ? 2 : (callA ? 0 : 1);
        const groupB = doneB ? 2 : (callB ? 0 : 1);

        if (groupA !== groupB) return groupA - groupB;

        if (groupA === 0) {
            const tsA = callA.ts || 0;
            const tsB = callB.ts || 0;
            if (tsA !== tsB) return tsA - tsB;
        }

        return wards.indexOf(a) - wards.indexOf(b);
    });
}

function renderWards(preserveScroll = true) {
    const prevScrollY = preserveScroll ? window.scrollY : 0;
    const prevMinHeight = wardGrid.style.minHeight;
    if (preserveScroll && wardGrid.offsetHeight > 0) {
        wardGrid.style.minHeight = `${wardGrid.offsetHeight}px`;
    }

    updateQuestAndCounts();
    wardGrid.innerHTML = "";

    const displayWards = getSortedFilteredWards();

    if (displayWards.length === 0) {
        const emptyMsgMap = {
            wait: 'เยี่ยมมาก! โทรแจ้งครบทุก Ward ที่รอแล้วครับ 🎉',
            called: 'ยังไม่มี Ward ที่โทรแจ้ง — กดที่เบอร์โทรบนการ์ดได้เลยครับ',
            cold: 'ตอนนี้ไม่มี Ward ที่มียาเย็นค้างรับครับ ❄️',
            done: 'ยังไม่มี Ward ที่มารับยาครับ'
        };
        const emptyEl = document.createElement('div');
        emptyEl.className = 'px-empty-state';
        emptyEl.innerText = emptyMsgMap[activeWorkTab] || 'ไม่พบรายการ';
        wardGrid.appendChild(emptyEl);
    } else {
        displayWards.forEach(ward => {
            const isCompleted = Boolean(state.wardData[ward]);
            const isCold = Boolean(state.coldMeds && state.coldMeds[ward]);
            const callInfo = getCallInfo(ward);
            const isCalled = Boolean(callInfo);

            const card = document.createElement('div');
            card.className = 'ward-card';
            if (isCold) card.classList.add('has-cold-med');
            if (isCalled) card.classList.add('called-ward');
            if (isCompleted) card.classList.add('completed');

            const topBadge = document.createElement('div');
            topBadge.className = 'ward-top-badge';
            if (!isCompleted) {
                if (isCalled) {
                    const bCall = document.createElement('span');
                    bCall.className = 'px-mini-badge badge-top-called';
                    bCall.innerText = '▲ โทรแล้ว';
                    topBadge.appendChild(bCall);
                }
                if (isCold) {
                    const bCold = document.createElement('span');
                    bCold.className = 'px-mini-badge badge-top-cold';
                    bCold.innerText = isCalled ? 'พกกระเป๋าเย็น' : 'ยาเย็น';
                    topBadge.appendChild(bCold);
                }
            }

            const title = document.createElement('h3');
            title.innerText = ward;

            const timeStr = document.createElement('div');
            timeStr.className = 'time-stamp';
            if (isCompleted) {
                const respDiff = (callInfo && callInfo.time !== '-') ? calcDiffMins(callInfo.time, state.wardData[ward]) : null;
                timeStr.innerText = respDiff !== null
                    ? `✔️ รับ ${state.wardData[ward]} (${respDiff} น.)`
                    : `✔️ รับยาแล้ว ${state.wardData[ward]}`;
            } else if (isCalled) {
                const waitMins = getMinutesSince(callInfo.ts);
                if (waitMins !== null && callInfo.time !== '-') {
                    timeStr.innerText = `โทร ${callInfo.time} (${waitMins === 0 ? 'เพิ่งโทร' : `รอ ${waitMins} น.`})`;
                } else {
                    timeStr.innerText = 'โทรแจ้งแล้ว รอรับยา';
                }
            } else if (isCold) {
                timeStr.innerText = 'รอโทรแจ้ง (มียาเย็น)';
            } else {
                timeStr.innerText = 'รอเช็ค / รอโทร';
            }

            const phoneBtn = document.createElement('button');
            phoneBtn.type = 'button';
            phoneBtn.className = 'ward-phone';
            phoneBtn.innerText = `📞 ${wardPhones[ward] || '-'}`;
            phoneBtn.title = isCalled ? 'กดอีกครั้งเพื่อยกเลิกสถานะโทรแล้ว' : 'กดเพื่อบันทึกว่าโทรแจ้ง Ward แล้ว';

            phoneBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                phoneBtn.blur();
                if (!state.endTime && !state.wardData[ward]) {
                    if (!state.calledWards) state.calledWards = {};
                    if (getCallInfo(ward)) {
                        delete state.calledWards[ward];
                        showToast(`ยกเลิกสถานะโทรแจ้ง ${ward}`);
                    } else {
                        state.calledWards[ward] = { time: formatNowTime(), ts: Date.now() };
                        showToast(
                            isCold
                                ? `📞 แจ้ง ${ward} (พกกระเป๋ายาเย็น) ▲ ขึ้นบนสุด`
                                : `📞 แจ้ง ${ward} แล้ว ▲ ขึ้นบนสุด`
                        );
                    }
                    saveState();
                    renderWards(true);
                }
            });

            const coldBtn = document.createElement('button');
            coldBtn.type = 'button';
            coldBtn.className = 'cold-btn';
            coldBtn.innerText = isCold ? '❄️ มียาเย็น (เอาออก)' : '➕ มียาเย็น';

            coldBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                coldBtn.blur();
                if (!state.endTime && !state.wardData[ward]) {
                    if (!state.coldMeds) state.coldMeds = {};
                    state.coldMeds[ward] = !state.coldMeds[ward];
                    showToast(
                        state.coldMeds[ward]
                            ? `❄️ ${ward}: มียาเย็น (แจ้งพกกระเป๋าตอนโทร)`
                            : `${ward}: ไม่มียาเย็นแล้ว`
                    );
                    saveState();
                    renderWards(true);
                }
            });

            card.addEventListener('click', () => {
                if (!state.endTime) {
                    if (!state.wardData[ward]) {
                        const nowStr = formatNowTime();
                        state.wardData[ward] = nowStr;
                        const resp = (callInfo && callInfo.time !== '-') ? calcDiffMins(callInfo.time, nowStr) : null;
                        showToast(resp !== null
                            ? `✔️ ${ward} รับยาแล้ว (รอ ${resp} นาที)`
                            : `✔️ ${ward} รับยาแล้ว (${nowStr})`
                        );
                    } else {
                        delete state.wardData[ward];
                        showToast(`↩️ ยกเลิกรับยา ${ward}`);
                    }
                    saveState();
                    renderWards(true);
                }
            });

            const bottomGroup = document.createElement('div');
            bottomGroup.appendChild(timeStr);
            bottomGroup.appendChild(phoneBtn);
            bottomGroup.appendChild(coldBtn);

            card.appendChild(topBadge);
            card.appendChild(title);
            card.appendChild(bottomGroup);
            wardGrid.appendChild(card);
        });
    }

    requestAnimationFrame(() => {
        wardGrid.style.minHeight = prevMinHeight || '';
        if (preserveScroll) {
            window.scrollTo(0, prevScrollY);
        }
    });
}

function renderWorkUI() {
    document.getElementById('setupSection').classList.add('hidden');
    document.getElementById('workSection').classList.remove('hidden');
    document.getElementById('pharmacistBadge').classList.remove('hidden');
    document.getElementById('badgeName').innerText = `ผู้ปฏิบัติงาน ${state.pharmacist.split(' ')[0]}`;
    if (autoSaveStatus) {
        autoSaveStatus.classList.remove('hidden');
        autoSaveStatus.innerText = 'AUTO-SAVE ON';
    }
    renderWards(false);
}

btnStart.addEventListener('click', () => {
    if (!elSelect.value) return alert("กรุณาเลือกชื่อเภสัชกรครับ");
    state.pharmacist = elSelect.value;
    state.startTime = new Date().toISOString();
    state.endTime = null;
    state.wardData = {};
    state.coldMeds = {};
    state.calledWards = {};
    activeWorkTab = 'all';
    sortMode = 'priority';
    saveState();
    renderWorkUI();
    setupMidnightTimer();
});

btnEnd.addEventListener('click', async () => {
    if (isFinalizing) return;

    const pendingWards = wards.filter(w => !state.wardData[w]);
    let confirmMsg = `🎉 รับยาครบทั้ง ${wards.length} Ward แล้ว!\nยืนยันจบเวรและบันทึกข้อมูล?`;

    if (pendingWards.length > 0) {
        confirmMsg = `⚠️ ยังมี ${pendingWards.length} Ward ที่ยังไม่ได้รับยา:\n• ${pendingWards.join('\n• ')}\n\nยืนยันจบเวรและบันทึกข้อมูลเลยหรือไม่?`;
    }

    if (confirm(confirmMsg)) {
        isFinalizing = true;
        state.endTime = new Date().toISOString();
        saveState();
        if (midnightTimer) clearTimeout(midnightTimer);

        const syncStatus = document.getElementById('syncStatus');
        syncStatus.innerText = "⏳ กำลังบันทึกข้อมูล...";
        btnEnd.disabled = true;

        const payload = {
            date: new Date(state.startTime).toLocaleDateString('th-TH'),
            pharmacist: state.pharmacist,
            startTime: formatTimeObj(new Date(state.startTime)),
            endTime: formatTimeObj(new Date(state.endTime)),
            wardData: JSON.stringify(state.wardData),
            callData: JSON.stringify(buildCallDataPayload())
        };

        try {
            await fetch(GOOGLE_SHEET_WEB_APP_URL, {
                method: 'POST', mode: 'no-cors',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            syncStatus.innerText = "✅ บันทึกสำเร็จ!";
            setTimeout(() => {
                localStorage.removeItem('shiftState');
                location.reload();
            }, 1800);
        } catch (error) {
            isFinalizing = false;
            btnEnd.disabled = false;
            state.endTime = null;
            saveState();
            syncStatus.innerText = "❌ บันทึกไม่สำเร็จ โปรดลองใหม่";
        }
    }
});

/* ================= Dashboard Admin & Stats ================= */
document.getElementById('showLoginBtn').addEventListener('click', () => {
    document.getElementById('setupSection').classList.add('hidden');
    document.getElementById('loginSection').classList.remove('hidden');
});
document.getElementById('cancelLoginBtn').addEventListener('click', () => {
    document.getElementById('loginSection').classList.add('hidden');
    document.getElementById('setupSection').classList.remove('hidden');
});
document.getElementById('closeDashBtn').addEventListener('click', () => {
    document.getElementById('dashboardSection').classList.add('hidden');
    document.getElementById('setupSection').classList.remove('hidden');
});

const btnTabOverview = document.getElementById('tabOverview');
const btnTabDaily = document.getElementById('tabDaily');
const tabOverviewContent = document.getElementById('overviewTabContent');
const tabDailyContent = document.getElementById('dailyTabContent');

btnTabOverview.addEventListener('click', () => {
    btnTabOverview.classList.add('active-tab');
    btnTabDaily.classList.remove('active-tab');
    tabOverviewContent.classList.remove('hidden');
    tabDailyContent.classList.add('hidden');
});

btnTabDaily.addEventListener('click', () => {
    btnTabDaily.classList.add('active-tab');
    btnTabOverview.classList.remove('active-tab');
    tabDailyContent.classList.remove('hidden');
    tabOverviewContent.classList.add('hidden');
});

document.getElementById('loginBtn').addEventListener('click', async () => {
    const pass = document.getElementById('adminPass').value;
    if (!pass) return alert("กรุณาใส่รหัสผ่าน");
    const loginStatus = document.getElementById('loginStatus');
    loginStatus.innerText = "⏳ กำลังดึงข้อมูล...";

    try {
        const response = await fetch(`${GOOGLE_SHEET_WEB_APP_URL}?action=login&pass=${encodeURIComponent(pass)}`);
        const result = await response.json();

        if (result.status === "success") {
            dashboardRawData = result.data;
            document.getElementById('loginSection').classList.add('hidden');
            document.getElementById('dashboardSection').classList.remove('hidden');
            document.getElementById('adminPass').value = '';
            loginStatus.innerText = '';

            calculateDashboardStats();
            populateDailySelect();
        } else {
            loginStatus.innerText = "❌ รหัสผ่านไม่ถูกต้อง";
        }
    } catch (err) {
        loginStatus.innerText = "❌ เชื่อมต่อล้มเหลว";
    }
});

document.getElementById('dashFilterTime').addEventListener('change', calculateDashboardStats);
document.getElementById('dashFilterPharmacist').addEventListener('change', calculateDashboardStats);

function extractTime(str) {
    if (!str) return null;
    const match = String(str).match(/(\d{1,2})[:.](\d{2})/);
    return match ? {
        h: parseInt(match[1], 10),
        m: parseInt(match[2], 10),
        raw: `${match[1].padStart(2, '0')}:${match[2].padStart(2, '0')}`
    } : null;
}

// ดึงแผนที่ Response Time ของ 1 แถว (ใช้คอลัมน์ G ก่อน ถ้าไม่มีค่อยคำนวณจาก F + E)
function getRowResponseMap(row) {
    const wardData = parseJsonSafe(row[4]);
    const callData = parseJsonSafe(row[5]);
    const savedResp = parseJsonSafe(row[6]);

    const result = {};
    wards.forEach(w => {
        if (savedResp[w] !== undefined && savedResp[w] !== '' && !isNaN(Number(savedResp[w]))) {
            if (String(wardData[w] || '').trim() !== '23:59') {
                result[w] = Number(savedResp[w]);
            }
        } else if (callData[w] && wardData[w]) {
            const diff = calcDiffMins(callData[w], wardData[w]);
            if (diff !== null) result[w] = diff;
        }
    });
    return result;
}

function calculateDashboardStats() {
    const daysLimit = parseInt(document.getElementById('dashFilterTime').value, 10);
    const pharFilter = document.getElementById('dashFilterPharmacist').value;

    let filteredData = dashboardRawData.slice(1);
    const now = new Date();

    filteredData = filteredData.filter(row => {
        if (!row[0]) return false;
        if (pharFilter !== 'all' && row[1] !== pharFilter) return false;

        const dateParts = String(row[0]).split('/');
        if (dateParts.length === 3) {
            let year = parseInt(dateParts[2], 10);
            if (year > 2400) year -= 543;
            const rowDate = new Date(year, parseInt(dateParts[1], 10) - 1, parseInt(dateParts[0], 10));
            const diffDays = (now - rowDate) / (1000 * 60 * 60 * 24);
            if (diffDays > daysLimit) return false;
        }
        return true;
    });

    const chartsSec = document.getElementById('chartsSection');
    const wardSec = document.getElementById('wardStatsSection');
    const leaderSec = document.getElementById('pharmacistLeaderboard');
    const personalSec = document.getElementById('personalHistorySection');
    const elAvgResp = document.getElementById('statAvgResponse');

    document.getElementById('statTotalShifts').innerText = filteredData.length;

    // คำนวณเวลาปฏิบัติงานเฉลี่ยและ Response Time เฉลี่ยรวม (ใช้ได้ทั้งภาพรวมและรายบุคคล)
    let totalShiftMins = 0;
    let validShiftCount = 0;
    let totalRespMins = 0;
    let totalRespCount = 0;

    filteredData.forEach(row => {
        const startObj = extractTime(row[2]);
        const endObj = extractTime(row[3]);
        if (startObj && endObj) {
            let diff = (endObj.h * 60 + endObj.m) - (startObj.h * 60 + startObj.m);
            if (diff < 0) diff += 24 * 60;
            totalShiftMins += diff;
            validShiftCount++;
        }

        const respMap = getRowResponseMap(row);
        for (const w in respMap) {
            totalRespMins += respMap[w];
            totalRespCount++;
        }
    });

    document.getElementById('statAvgDuration').innerText = validShiftCount > 0
        ? formatDurationMins(Math.round(totalShiftMins / validShiftCount))
        : '-';
    if (elAvgResp) {
        elAvgResp.innerText = totalRespCount > 0
            ? formatDurationMins(Math.round(totalRespMins / totalRespCount))
            : '-';
    }

    if (pharFilter === 'all') {
        chartsSec.classList.remove('hidden');
        wardSec.classList.remove('hidden');
        leaderSec.classList.remove('hidden');
        personalSec.classList.add('hidden');

        const wardStats = {};
        const respStats = {};
        wards.forEach(w => {
            wardStats[w] = { totalMins: 0, count: 0 };
            respStats[w] = { totalMins: 0, count: 0 };
        });
        const peakHours = {};
        const pharCounts = {};

        filteredData.forEach(row => {
            const pName = row[1];
            if (pName) pharCounts[pName] = (pharCounts[pName] || 0) + 1;

            const startObj = extractTime(row[2]);
            const wardData = parseJsonSafe(row[4]);
            if (startObj) {
                const startMins = startObj.h * 60 + startObj.m;
                for (const w in wardData) {
                    if (String(wardData[w]).trim() === '23:59') continue;
                    const wObj = extractTime(wardData[w]);
                    if (wObj) {
                        if (wardStats[w]) {
                            let wardMins = wObj.h * 60 + wObj.m;
                            if (wardMins < startMins) wardMins += (24 * 60);
                            wardStats[w].totalMins += (wardMins - startMins);
                            wardStats[w].count += 1;
                        }
                        const hStr = `${wObj.h.toString().padStart(2, '0')}:00`;
                        peakHours[hStr] = (peakHours[hStr] || 0) + 1;
                    }
                }
            }

            const respMap = getRowResponseMap(row);
            for (const w in respMap) {
                if (respStats[w]) {
                    respStats[w].totalMins += respMap[w];
                    respStats[w].count += 1;
                }
            }
        });

        const ranking = [];
        const respRanking = [];
        for (const w in wardStats) {
            if (wardStats[w].count > 0) {
                ranking.push({ ward: w, avgMins: Math.round(wardStats[w].totalMins / wardStats[w].count) });
            }
            if (respStats[w].count > 0) {
                respRanking.push({
                    ward: w,
                    avgMins: Math.round(respStats[w].totalMins / respStats[w].count),
                    count: respStats[w].count
                });
            }
        }
        ranking.sort((a, b) => a.avgMins - b.avgMins);
        respRanking.sort((a, b) => a.avgMins - b.avgMins);

        const fastList = document.getElementById('fastestWardsList');
        const slowList = document.getElementById('slowestWardsList');
        fastList.innerHTML = '';
        slowList.innerHTML = '';

        if (ranking.length === 0) {
            fastList.innerHTML = '<li>ไม่มีข้อมูล</li>';
            slowList.innerHTML = '<li>ไม่มีข้อมูล</li>';
        } else {
            ranking.slice(0, 5).forEach(r => {
                fastList.innerHTML += `<li><strong>${r.ward}</strong> <span style="color:#059669;">(${r.avgMins} นาที)</span></li>`;
            });
            ranking.slice(-5).reverse().forEach(r => {
                slowList.innerHTML += `<li><strong>${r.ward}</strong> <span style="color:#dc2626;">(${r.avgMins} นาที)</span></li>`;
            });
        }

        const fastRespList = document.getElementById('fastestResponseList');
        const slowRespList = document.getElementById('slowestResponseList');
        if (fastRespList && slowRespList) {
            fastRespList.innerHTML = '';
            slowRespList.innerHTML = '';
            if (respRanking.length === 0) {
                fastRespList.innerHTML = '<li>ยังไม่มีข้อมูลเวลาโทร</li>';
                slowRespList.innerHTML = '<li>ยังไม่มีข้อมูลเวลาโทร</li>';
            } else {
                respRanking.slice(0, 5).forEach(r => {
                    fastRespList.innerHTML += `<li><strong>${r.ward}</strong> <span style="color:#0284c7;">(${r.avgMins} น. · ${r.count} ครั้ง)</span></li>`;
                });
                respRanking.slice(-5).reverse().forEach(r => {
                    slowRespList.innerHTML += `<li><strong>${r.ward}</strong> <span style="color:#b91c1c;">(${r.avgMins} น. · ${r.count} ครั้ง)</span></li>`;
                });
            }
        }

        const lBoard = Object.entries(pharCounts).sort((a, b) => b[1] - a[1]);
        const lList = document.getElementById('leaderboardList');
        lList.innerHTML = '';
        lBoard.slice(0, 5).forEach((item, index) => {
            const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : '👏';
            lList.innerHTML += `<li class="leaderboard-item"><span>${medal} ${item[0]}</span> <strong>${item[1]} เวร</strong></li>`;
        });

        drawCharts(ranking, peakHours, respRanking);
    } else {
        chartsSec.classList.add('hidden');
        wardSec.classList.add('hidden');
        leaderSec.classList.add('hidden');
        personalSec.classList.remove('hidden');

        let historyHTML = '';
        filteredData.slice().reverse().forEach(row => {
            const dateStr = row[0];
            const startObj = extractTime(row[2]);
            const endObj = extractTime(row[3]);
            const start = startObj ? startObj.raw : '-';
            const end = endObj ? endObj.raw : '-';

            const respMap = getRowResponseMap(row);
            const respVals = Object.values(respMap);
            const respTag = respVals.length > 0
                ? `<span style="color:#dc2626; font-size:0.88rem;"> · 📞 เฉลี่ย ${Math.round(respVals.reduce((a, b) => a + b, 0) / respVals.length)} น.</span>`
                : '';

            historyHTML += `<div class="history-item"><span>📅 ${dateStr}</span><span><span style="color:#059669;">⏱️ ${start} - ${end}</span>${respTag}</span></div>`;
        });

        document.getElementById('shiftHistoryList').innerHTML = historyHTML || '<p class="text-center">ไม่มีข้อมูล</p>';
    }
}

function drawCharts(rankingData, peakHoursData, respRankingData) {
    if (trendChartInstance) trendChartInstance.destroy();
    if (peakHourChartInstance) peakHourChartInstance.destroy();
    if (responseChartInstance) responseChartInstance.destroy();

    const ctxTrend = document.getElementById('trendChart').getContext('2d');
    trendChartInstance = new Chart(ctxTrend, {
        type: 'bar',
        data: {
            labels: rankingData.map(d => d.ward),
            datasets: [{
                label: 'เวลาเฉลี่ยนับจากเริ่มเวร (นาที)',
                data: rankingData.map(d => d.avgMins),
                backgroundColor: 'rgba(16, 185, 129, 0.6)',
                borderColor: 'rgba(16, 185, 129, 1)',
                borderWidth: 1,
                borderRadius: 4
            }]
        },
        options: { responsive: true, maintainAspectRatio: false }
    });

    const ctxPeak = document.getElementById('peakHourChart').getContext('2d');
    const sortedHours = Object.keys(peakHoursData).sort();
    peakHourChartInstance = new Chart(ctxPeak, {
        type: 'line',
        data: {
            labels: sortedHours,
            datasets: [{
                label: 'จำนวน Ward ที่มารับยา',
                data: sortedHours.map(h => peakHoursData[h]),
                backgroundColor: 'rgba(5, 117, 230, 0.2)',
                borderColor: 'rgba(5, 117, 230, 1)',
                fill: true,
                tension: 0.4
            }]
        },
        options: { responsive: true, maintainAspectRatio: false }
    });

    const respCanvas = document.getElementById('responseTimeChart');
    if (respCanvas) {
        const ctxResp = respCanvas.getContext('2d');
        responseChartInstance = new Chart(ctxResp, {
            type: 'bar',
            data: {
                labels: respRankingData.map(d => d.ward),
                datasets: [{
                    label: 'Response Time เฉลี่ย (นาที)',
                    data: respRankingData.map(d => d.avgMins),
                    backgroundColor: 'rgba(239, 68, 68, 0.65)',
                    borderColor: 'rgba(220, 38, 38, 1)',
                    borderWidth: 1,
                    borderRadius: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: { y: { beginAtZero: true } }
            }
        });
    }
}

function populateDailySelect() {
    const select = document.getElementById('dailyDateSelect');
    select.innerHTML = '<option value="">-- เลือกเวรที่ต้องการดู --</option>';

    for (let i = dashboardRawData.length - 1; i > 0; i--) {
        const row = dashboardRawData[i];
        if (!row[0]) continue;
        const dateStr = row[0];
        const phar = row[1] ? String(row[1]).split(' ')[0] : 'ไม่ระบุ';
        const start = extractTime(row[2]) ? extractTime(row[2]).raw : '-';

        const option = document.createElement('option');
        option.value = i;
        option.innerText = `📅 ${dateStr} | เภสัชกร: ${phar} (เริ่ม ${start})`;
        select.appendChild(option);
    }
}

document.getElementById('dailyDateSelect').addEventListener('change', (e) => {
    const rowIdx = e.target.value;
    const infoContainer = document.getElementById('dailyShiftInfo');
    const noDataMsg = document.getElementById('dailyNoDataMsg');
    const grid = document.getElementById('dailyWardGrid');
    const dailyRespSummary = document.getElementById('dailyResponseSummary');

    if (!rowIdx) {
        infoContainer.classList.add('hidden');
        noDataMsg.classList.remove('hidden');
        return;
    }

    infoContainer.classList.remove('hidden');
    noDataMsg.classList.add('hidden');

    const row = dashboardRawData[rowIdx];
    document.getElementById('dailyPharName').innerText = `เภสัชกร: ${row[1] || '-'}`;

    const startObj = extractTime(row[2]);
    const endObj = extractTime(row[3]);
    document.getElementById('dailyShiftTime').innerText = `${startObj ? startObj.raw : '-'} ถึง ${endObj ? endObj.raw : '-'}`;

    const parsedWards = parseJsonSafe(row[4]);
    const parsedCalls = parseJsonSafe(row[5]);
    const respMap = getRowResponseMap(row);

    const respVals = Object.values(respMap);
    if (dailyRespSummary) {
        dailyRespSummary.innerText = respVals.length > 0
            ? `${formatDurationMins(Math.round(respVals.reduce((a, b) => a + b, 0) / respVals.length))} (${respVals.length} Ward)`
            : 'ยังไม่มีข้อมูลเวลาโทร';
    }

    grid.innerHTML = '';
    wards.forEach(w => {
        const rawPickup = parsedWards[w];
        const isAutoClosed = String(rawPickup || '').trim() === '23:59';
        const isCompleted = Boolean(rawPickup) && !isAutoClosed;
        const wTimeObj = isCompleted ? extractTime(rawPickup) : null;
        const timeDisplay = isAutoClosed
            ? '23:59 (ปิดเวร)'
            : (wTimeObj ? `รับ ${wTimeObj.raw}` : 'ไม่มารับยา');

        const callStr = parsedCalls[w];
        const respMins = respMap[w];
        let callHtml = '';
        if (callStr) {
            if (respMins !== undefined) {
                const badgeClass = respMins <= 15 ? 'daily-resp-badge resp-fast' : 'daily-resp-badge';
                callHtml = `<div class="${badgeClass}">📞 โทร ${callStr} → รอ ${respMins} น.</div>`;
            } else {
                callHtml = `<div class="daily-resp-badge resp-miss">📞 โทร ${callStr} (ยังไม่รับ)</div>`;
            }
        } else {
            const phoneDisplay = wardPhones[w] ? `📞 ${wardPhones[w]}` : `📞 -`;
            callHtml = `<div class="ward-phone" style="font-size:0.8rem; margin-top:4px;">${phoneDisplay}</div>`;
        }

        const card = document.createElement('div');
        card.className = `ward-card readonly ${isCompleted ? 'completed' : ''}`;
        card.innerHTML = `
            <h3 style="font-size:1rem; margin-bottom:6px;">${w}</h3>
            <div>
                <div class="time-stamp" style="font-size:0.88rem; padding:4px; ${!isCompleted ? 'background:rgba(239,68,68,0.2); color:#dc2626;' : ''}">${timeDisplay}</div>
                ${callHtml}
            </div>
        `;
        grid.appendChild(card);
    });
});

init();
