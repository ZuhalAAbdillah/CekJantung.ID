// --- Multi-Step Form Logic ---
let currentStep = 1;
const totalSteps = 4;

function updateProgress() {
    const currentStepText = document.getElementById('current-step');
    const progressFill = document.getElementById('progress-fill');
    
    if(currentStepText) currentStepText.textContent = currentStep;
    
    const stepTitles = ["Tanda Vital Utama", "Hasil Laboratorium", "Gejala Klinis Lanjutan", "Pengaturan Sistem"];
    const stepTitleEl = document.getElementById('step-title');
    if(stepTitleEl) stepTitleEl.textContent = stepTitles[currentStep - 1];

    if(progressFill) {
        const percentage = (currentStep / totalSteps) * 100;
        progressFill.style.width = `${percentage}%`;
    }
}

function showStep(stepIndex) {
    // Sembunyikan semua step
    for (let i = 1; i <= totalSteps; i++) {
        const stepEl = document.getElementById(`step${i}`);
        if(stepEl) {
            stepEl.classList.add('step-hidden');
            stepEl.classList.remove('step-active');
        }
    }
    // Tampilkan step yang aktif
    const activeStep = document.getElementById(`step${stepIndex}`);
    if(activeStep) {
        activeStep.classList.remove('step-hidden');
        activeStep.classList.add('step-active');
    }
    
    updateProgress();
    
    // Update Buttons State
    const btnPrev = document.getElementById('btn-prev');
    const btnNextText = document.getElementById('btnText');
    if(btnPrev) btnPrev.disabled = (currentStep === 1);
    if(btnNextText) {
        if(currentStep === totalSteps) {
            btnNextText.textContent = "Proses Analisis";
        } else {
            btnNextText.textContent = "Selanjutnya";
        }
    }

    // Scroll ke atas form dengan animasi mulus
    const formEl = document.getElementById('predictionForm');
    if(formEl) formEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function validateStep(stepIndex) {
    const stepElement = document.getElementById(`step${stepIndex}`);
    if(!stepElement) return true;
    
    const inputs = stepElement.querySelectorAll('input, select');
    let isValid = true;
    
    for (let i = 0; i < inputs.length; i++) {
        if (!inputs[i].checkValidity()) {
            inputs[i].reportValidity();
            isValid = false;
            break; 
        }
    }
    
    return isValid;
}

document.addEventListener('DOMContentLoaded', () => {
    updateProgress();
    showStep(1); // Ensure first step is visible
    
    const btnNext = document.getElementById('btn-next');
    const btnPrev = document.getElementById('btn-prev');

    if(btnNext) {
        btnNext.addEventListener('click', async (e) => {
            // If it's a button type=button inside a form, it might submit, so prevent just in case.
            e.preventDefault(); 
            if (currentStep < totalSteps) {
                if(validateStep(currentStep)) {
                    currentStep++;
                    showStep(currentStep);
                }
            } else {
                // If it's the last step, submit the form
                if(validateStep(currentStep)) {
                    await submitForm();
                }
            }
        });
    }

    if(btnPrev) {
        btnPrev.addEventListener('click', (e) => {
            e.preventDefault();
            if (currentStep > 1) {
                currentStep--;
                showStep(currentStep);
            }
        });
    }
});


// --- Form Submission Logic ---
async function submitForm() {
    const formEl = document.getElementById('predictionForm');
    if (!formEl) return;

    // UI states
    const btnText = document.getElementById('btnText');
    const spinner = document.getElementById('spinner');
    const btnNext = document.getElementById('btn-next');
    
    if(btnText) btnText.style.display = 'none';
    if(spinner) spinner.style.display = 'block';
    if(btnNext) btnNext.disabled = true;
    
    // Collect data
    const formData = new FormData(formEl);
    const data = Object.fromEntries(formData.entries());
    
    for (let key in data) {
        data[key] = parseFloat(data[key]);
    }

    try {
        const response = await fetch('/api/predict', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        
        const result = await response.json();
        
        if (!response.ok) {
            throw new Error(result.error || 'Terjadi kesalahan pada server');
        }

        // Save result
        sessionStorage.setItem('predictionResult', JSON.stringify(result));
        
        // Redirect to detail page (REMOVED)
        // window.location.href = '/detail';
        // Tampilkan Modal secara langsung
        showResultModal(result);

    } catch (error) {
        alert('Error: ' + error.message);
        if(btnText) btnText.style.display = 'block';
        if(spinner) spinner.style.display = 'none';
        if(btnNext) btnNext.disabled = false;
    } 
}

// --- Floating Modal Logic ---

function showResultModal(data) {
    const overlay = document.getElementById('resultModalOverlay');
    const content = document.getElementById('resultModalContent');
    if (!overlay || !content) return;
    
    // 1. Populate Data
    document.getElementById('reportId').textContent = Math.floor(Math.random() * 9000) + 1000;

    const alertBanner = document.getElementById('alertBanner');
    const bgAlertIcon = document.getElementById('bgAlertIcon');
    const alertIconContainer = document.getElementById('alertIconContainer');
    const alertIcon = document.getElementById('alertIcon');
    const alertTitle = document.getElementById('alertTitle');
    const alertDesc = document.getElementById('alertDesc');
    const donutSvg = document.getElementById('donutSvg');
    const donutText = document.getElementById('donutText');

    if (data.prediction.class === 1) { // BERISIKO TINGGI
        alertBanner.className = "bento-card mb-8 bg-error-container border border-error/20 flex flex-col md:flex-row items-center gap-6 p-6 md:p-8 alert-pulse relative overflow-hidden transition-all duration-500";
        bgAlertIcon.className = "material-symbols-outlined text-[200px] text-error";
        bgAlertIcon.textContent = "warning";
        
        alertIconContainer.className = "bg-error text-on-error rounded-full p-4 flex-shrink-0 z-10 transition-colors";
        alertIcon.textContent = "warning";
        
        alertTitle.className = "font-display-lg text-[40px] md:text-display-lg text-error mb-2";
        alertTitle.textContent = "BERISIKO TINGGI";
        
        alertDesc.className = "font-body-lg text-body-lg text-on-error-container max-w-2xl";
        alertDesc.textContent = "Algoritma KNN mengindikasikan tingginya probabilitas risiko terhadap penyakit kardiovaskular berdasarkan kemiripan data Anda dengan kasus klinis historis.";
        
        donutSvg.classList.add('text-error');
        donutSvg.classList.remove('text-tertiary');
        donutText.style.fill = '#b80035';
    } else { // AMAN
        alertBanner.className = "bento-card mb-8 bg-tertiary-container border border-tertiary/20 flex flex-col md:flex-row items-center gap-6 p-6 md:p-8 relative overflow-hidden transition-all duration-500";
        bgAlertIcon.className = "material-symbols-outlined text-[200px] text-tertiary";
        bgAlertIcon.textContent = "verified";
        
        alertIconContainer.className = "bg-tertiary text-on-tertiary rounded-full p-4 flex-shrink-0 z-10 transition-colors";
        alertIcon.textContent = "verified";
        
        alertTitle.className = "font-display-lg text-[40px] md:text-display-lg text-tertiary mb-2";
        alertTitle.textContent = "RISIKO RENDAH";
        
        alertDesc.className = "font-body-lg text-body-lg text-on-tertiary-container max-w-2xl";
        alertDesc.textContent = "Algoritma KNN mengindikasikan probabilitas yang rendah terhadap penyakit kardiovaskular. Tetap jaga pola makan dan gaya hidup sehat Anda.";
        
        donutSvg.classList.add('text-tertiary');
        donutSvg.classList.remove('text-error');
        donutText.style.fill = '#006855';
    }

    // 2. Donut Chart
    const accuracy = Math.round(data.prediction.accuracy);
    donutText.textContent = accuracy + "%";
    
    // Reset path first for animation
    document.getElementById('donutPath').setAttribute('stroke-dasharray', `0, 100`);
    setTimeout(() => {
        document.getElementById('donutPath').setAttribute('stroke-dasharray', `${accuracy}, 100`);
    }, 400); // delay until modal opens

    // 3. Biomarkers
    const trestbps = data.user_input.trestbps;
    document.getElementById('valTrestbps').innerHTML = `${trestbps} <span class="font-label-sm text-label-sm text-on-surface-variant font-normal">mmHg</span>`;
    document.getElementById('barTrestbps').style.width = Math.min((trestbps / 200) * 100, 100) + '%';
    
    const chol = data.user_input.chol;
    document.getElementById('valChol').innerHTML = `${chol} <span class="font-label-sm text-label-sm text-on-surface-variant font-normal">mg/dL</span>`;
    document.getElementById('barChol').style.width = Math.min((chol / 400) * 100, 100) + '%';

    const thalach = data.user_input.thalach;
    document.getElementById('valThalach').innerHTML = `${thalach} <span class="font-label-sm text-label-sm text-on-surface-variant font-normal">bpm</span>`;
    document.getElementById('barThalach').style.width = Math.min((thalach / 200) * 100, 100) + '%';

    // Tabel KNN dan Normalisasi dipindahkan ke halaman detail, sehingga tidak diisi di sini.

    // 6. Show Modal Animations
    overlay.classList.remove('opacity-0', 'pointer-events-none');
    overlay.classList.add('opacity-100', 'pointer-events-auto');
    
    content.classList.remove('translate-y-full', 'md:scale-95');
    content.classList.add('translate-y-0', 'md:scale-100');
    
    // Reset Form button state while modal is open
    const btnText = document.getElementById('btnText');
    const spinner = document.getElementById('spinner');
    const btnNext = document.getElementById('btn-next');
    if(btnText) btnText.style.display = 'block';
    if(spinner) spinner.style.display = 'none';
    if(btnNext) btnNext.disabled = false;
}

function hideResultModal() {
    const overlay = document.getElementById('resultModalOverlay');
    const content = document.getElementById('resultModalContent');
    if (!overlay || !content) return;
    
    // Hide Modal Animations
    overlay.classList.remove('opacity-100', 'pointer-events-auto');
    overlay.classList.add('opacity-0', 'pointer-events-none');
    
    content.classList.remove('translate-y-0', 'md:scale-100');
    content.classList.add('translate-y-full', 'md:scale-95');
}

document.addEventListener('DOMContentLoaded', () => {
    const btnCloseTop = document.getElementById('btnCloseModalTop');
    const btnTutupHapus = document.getElementById('btnTutupHapus');
    const btnSimpan = document.getElementById('btnSimpanRiwayat');
    const btnLihatDetail = document.getElementById('btnLihatDetail');
    const formEl = document.getElementById('predictionForm');
    
    const handleTutupHapus = () => {
        if(confirm('Data analisis belum disimpan. Yakin ingin membuang hasil dan menutup?')) {
            hideResultModal();
            if(formEl) formEl.reset();
            currentStep = 1;
            showStep(1);
            sessionStorage.removeItem('predictionResult');
        }
    };

    if(btnCloseTop) btnCloseTop.addEventListener('click', handleTutupHapus);
    if(btnTutupHapus) btnTutupHapus.addEventListener('click', handleTutupHapus);
    
    if(btnLihatDetail) {
        btnLihatDetail.addEventListener('click', () => {
            window.location.href = '/detail';
        });
    }
    
    if(btnSimpan) {
        btnSimpan.addEventListener('click', () => {
            const resultData = sessionStorage.getItem('predictionResult');
            if (resultData) {
                // Logic to save to localStorage
                let history = JSON.parse(localStorage.getItem('saved_results') || '[]');
                history.push({
                    date: new Date().toISOString(),
                    data: JSON.parse(resultData)
                });
                localStorage.setItem('saved_results', JSON.stringify(history));
                alert('Berhasil disimpan ke Riwayat!');
            }
            hideResultModal();
            if(formEl) formEl.reset();
            currentStep = 1;
            showStep(1);
        });
    }

    // --- History Page Integration ---
    const btnHapusSemua = document.getElementById('btnHapusSemuaRiwayat');

    if(btnHapusSemua) {
        btnHapusSemua.addEventListener('click', () => {
            if(confirm("Yakin ingin menghapus seluruh riwayat analisis?")) {
                localStorage.removeItem('saved_results');
                renderHistory();
            }
        });
    }

    // Auto-render history if we are on the history page
    if (document.getElementById('historyListContainer')) {
        renderHistory();
    }
});

// --- History Logic ---



function renderHistory() {
    const container = document.getElementById('historyListContainer');
    if(!container) return;

    container.innerHTML = '';
    const history = JSON.parse(localStorage.getItem('saved_results') || '[]');

    if(history.length === 0) {
        container.innerHTML = `
            <div class="flex flex-col items-center justify-center h-full text-on-surface-variant opacity-70 p-8 text-center mt-12">
                <span class="material-symbols-outlined text-[64px] mb-4">inbox</span>
                <p class="font-body-lg text-body-lg">Belum ada riwayat analisis yang tersimpan.</p>
            </div>
        `;
        return;
    }

    // Sort descending by date
    history.sort((a, b) => new Date(b.date) - new Date(a.date));

    history.forEach((item, index) => {
        const isHighRisk = item.data.prediction.class === 1;
        const dateObj = new Date(item.date);
        const dateString = dateObj.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute:'2-digit' });

        const badgeClass = isHighRisk 
            ? "bg-error-container text-error border border-error/20" 
            : "bg-tertiary-container text-tertiary border border-tertiary/20";
        
        const badgeIcon = isHighRisk ? "warning" : "verified";
        const badgeText = isHighRisk ? "Berisiko Tinggi" : "Risiko Rendah";

        const card = document.createElement('div');
        card.className = "bg-surface rounded-2xl p-4 mb-4 shadow-sm border border-surface-variant flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all hover:shadow-md";
        
        card.innerHTML = `
            <div class="flex items-start sm:items-center gap-4">
                <div class="rounded-full p-3 ${badgeClass} hidden sm:block">
                    <span class="material-symbols-outlined">${badgeIcon}</span>
                </div>
                <div>
                    <div class="flex items-center gap-2 mb-1">
                        <span class="font-headline-md text-headline-md text-on-surface text-[16px]">Tes Risiko #${history.length - index}</span>
                        <span class="sm:hidden px-2 py-0.5 rounded-full text-[10px] font-bold ${badgeClass}">${badgeText}</span>
                    </div>
                    <p class="font-label-sm text-label-sm text-on-surface-variant flex items-center gap-1">
                        <span class="material-symbols-outlined text-[14px]">calendar_today</span> ${dateString}
                    </p>
                    <div class="mt-2 text-sm text-on-surface-variant hidden sm:block">
                        Status: <span class="font-semibold ${isHighRisk ? 'text-error' : 'text-tertiary'}">${badgeText}</span>
                    </div>
                </div>
            </div>
            <div class="flex flex-row sm:flex-col gap-2">
                <button type="button" onclick="viewHistoryItem(${index})" class="flex-1 bg-secondary-container text-on-secondary-container hover:bg-secondary hover:text-on-secondary transition-colors px-4 py-2 rounded-xl font-label-md text-label-md text-center">
                    Lihat Detail
                </button>
                <button type="button" onclick="deleteHistoryItem(${index})" class="flex-none sm:flex-1 text-error hover:bg-error-container border border-error/20 transition-colors px-4 py-2 rounded-xl font-label-md text-label-md text-center">
                    Hapus
                </button>
            </div>
        `;
        container.appendChild(card);
    });
}

window.viewHistoryItem = function(index) {
    const history = JSON.parse(localStorage.getItem('saved_results') || '[]');
    history.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    if(history[index]) {
        showResultModal(history[index].data);
    }
}

window.deleteHistoryItem = function(index) {
    if(confirm('Yakin ingin menghapus item riwayat ini?')) {
        let history = JSON.parse(localStorage.getItem('saved_results') || '[]');
        history.sort((a, b) => new Date(b.date) - new Date(a.date));
        
        history.splice(index, 1);
        localStorage.setItem('saved_results', JSON.stringify(history));
        
        renderHistory();
    }
}
