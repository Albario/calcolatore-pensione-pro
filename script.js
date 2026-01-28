let myChart = null; // Variabile globale per gestire il reset del grafico

function calculate() {
    const currentAge = parseInt(document.getElementById('currentAge').value);
    const retirementAge = parseInt(document.getElementById('retirementAge').value);
    const initialCapital = parseFloat(document.getElementById('initialCapital').value) || 0;
    const monthlyDeposit = parseFloat(document.getElementById('monthlyDeposit').value) || 0;
    const annualReturn = parseFloat(document.getElementById('annualReturn').value) / 100;

    if (isNaN(currentAge) || isNaN(retirementAge) || currentAge >= retirementAge) {
        alert("Inserisci età valide!");
        return;
    }

    const years = retirementAge - currentAge;
    let labels = [];
    let dataPoints = [];
    let currentBalance = initialCapital;
    const monthlyRate = annualReturn / 12;

    // Calcolo anno per anno per il grafico
    for (let i = 0; i <= years; i++) {
        labels.push("Età: " + (currentAge + i));
        dataPoints.push(Math.round(currentBalance));

        // Calcolo dell'interesse per i 12 mesi successivi
        for (let m = 0; m < 12; m++) {
            currentBalance = (currentBalance + monthlyDeposit) * (1 + monthlyRate);
        }
    }

    // Aggiorna i testi
    document.getElementById('displayRetirementAge').innerText = retirementAge;
    document.getElementById('totalResult').innerText = "€ " + dataPoints[dataPoints.length - 1].toLocaleString('it-IT');

    // Rendering del Grafico
    renderChart(labels, dataPoints);
}

function renderChart(labels, data) {
    const ctx = document.getElementById('growthChart').getContext('2d');

    // Se il grafico esiste già, distruggilo prima di crearne uno nuovo (evita bug grafici)
    if (myChart) {
        myChart.destroy();
    }

    myChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Crescita Capitale (€)',
                data: data,
                borderColor: '#10b981',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                fill: true,
                tension: 0.4, // Rende la linea curva e moderna
                pointRadius: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { callback: (value) => '€' + value.toLocaleString() }
                }
            }
        }
    });
}

async function generatePDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    // 1. Cattura l'immagine del grafico dal canvas HTML
    const chartCanvas = document.getElementById('growthChart');
    const chartImage = chartCanvas.toDataURL("image/png", 1.0);

    // Recupero dati (come prima)
    const etaAttuale = document.getElementById('currentAge').value;
    const etaPensione = document.getElementById('retirementAge').value;
    const capitaleIniziale = document.getElementById('initialCapital').value || 0;
    const risparmioMensile = document.getElementById('monthlyDeposit').value;
    const totaleFinale = document.getElementById('totalResult').innerText;

    // --- DESIGN PDF ---
    
    // Intestazione Blu
    doc.setFillColor(30, 58, 138);
    doc.rect(0, 0, 210, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.text("Report Proiezione Finanziaria", 20, 25);

    // Riepilogo Dati
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(14);
    doc.text("Dati del Piano:", 20, 55);
    doc.setFontSize(11);
    doc.text([
        `Età di inizio: ${etaAttuale} anni`,
        `Età pensionamento: ${etaPensione} anni`,
        `Risparmio mensile: €${risparmioMensile}`,
        `Capitale Finale Stimato: ${totaleFinale}`
    ], 20, 65);

    // 2. INSERIMENTO DEL GRAFICO NEL PDF
    doc.setFontSize(14);
    doc.text("Proiezione della Crescita:", 20, 105);
    // addImage(immagine, formato, x, y, larghezza, altezza)
    doc.addImage(chartImage, 'PNG', 20, 110, 170, 80);

    // Disclaimer e Consigli (Sotto il grafico)
    doc.setFontSize(10);
    doc.setTextColor(100);
    const avviso = "Questo grafico mostra l'effetto dell'interesse composto nel tempo. La curva esponenziale evidenzia come i rendimenti accelerino negli ultimi anni.";
    doc.text(doc.splitTextToSize(avviso, 170), 20, 200);

    doc.setFontSize(8);
    doc.setTextColor(100);
    const disclaimer = "Nota legale: Le simulazioni non costituiscono garanzia di rendimento. I dati sono stime basate su proiezioni matematiche.";
    doc.text(doc.splitTextToSize(disclaimer, 170), 20, 240);

    // Footer
    doc.setFontSize(10);
    doc.setTextColor(30, 58, 138);
    doc.text("Analisi generata su www.iltuosito.it", 20, 270);

    doc.save(`Analisi_Pensione_${etaPensione}.pdf`);
}


window.onload = function() {
    // Controlla se l'utente ha già dato il consenso
    if (!localStorage.getItem('privacyAccepted')) {
        document.getElementById('privacy-banner').style.display = 'block';
    }
};

function acceptPrivacy() {
    localStorage.setItem('privacyAccepted', 'true');
    document.getElementById('privacy-banner').style.display = 'none';
    // Qui caricheresti gli script di pubblicità (AdSense)
    console.log("Cookie pubblicitari attivati");
}

function closePrivacy() {
    document.getElementById('privacy-banner').style.display = 'none';
    console.log("Solo cookie tecnici");
}

// Funzione per aprire il banner
function openPrivacy() {
    document.getElementById('privacy-banner').style.display = 'block';
}

// Funzione per aprire il banner
function openPrivacy() {
    const banner = document.getElementById('privacy-banner');
    if (banner) {
        banner.style.display = 'block';
    }
}

// Funzione per salvare il consenso
function saveConsent(type) {
    const consentData = {
        choice: type,
        timestamp: new Date().toISOString(),
        version: "1.0",
        userAgent: navigator.userAgent
    };

    localStorage.setItem('user_privacy_consent', JSON.stringify(consentData));
    console.log("Consenso registrato:", consentData);

    const banner = document.getElementById('privacy-banner');
    if (banner) {
        banner.style.display = 'none';
    }
    
    if (type === 'all') {
        enableTracking();
    }
}

// UNICO punto di ingresso per il controllo al caricamento
document.addEventListener('DOMContentLoaded', () => {
    // 1. Controllo Privacy
    if (!localStorage.getItem('user_privacy_consent')) {
        openPrivacy();
    }

    // 2. Se l'utente aveva già accettato tutto in passato, attiva il tracking
    const saved = localStorage.getItem('user_privacy_consent');
    if (saved) {
        const data = JSON.parse(saved);
        if (data.choice === 'all') {
            enableTracking();
        }
    }
});

function enableTracking() {
    console.log("Script pubblicitari caricati.");
    // Qui andrà il codice di AdSense quando lo avrai
}