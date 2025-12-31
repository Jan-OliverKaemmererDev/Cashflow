// Globale Variablen
var currentBalance = 0;
var hamsterradUI;
var fasttrackUI;

// Funktion zum Speichern ALLER Daten (Bargeld + Formularfelder)
function saveData() {
    var inputs = document.querySelectorAll('input');
    var formData = {};
    for (var i = 0; i < inputs.length; i++) {
        formData[inputs[i].id] = inputs[i].value;
    }

    var data = {
        balance: currentBalance,
        ledgerHtml: document.getElementById('ledger-body').innerHTML,
        fields: formData
    };
    localStorage.setItem('cashflowData', JSON.stringify(data));
}

// Funktion zum Laden ALLER Daten
function loadData() {
    var saved = localStorage.getItem('cashflowData');
    if (saved) {
        var data = JSON.parse(saved);
        
        currentBalance = data.balance;
        document.getElementById('ledger-body').innerHTML = data.ledgerHtml;
        document.getElementById('current-balance').innerText = currentBalance.toLocaleString() + " €";
        
        if (data.fields) {
            for (var id in data.fields) {
                var field = document.getElementById(id);
                if (field) {
                    field.value = data.fields[id];
                }
            }
        }
    }
}

// Berechnung Phase 1: Hamsterrad [cite: 1]
function updateHamsterrad() {
    var salary = parseFloat(document.getElementById('salary').value) || 0; // [cite: 7]
    var passiveDiv = parseFloat(document.getElementById('passive-div').value) || 0; // [cite: 9]
    var passiveBiz = parseFloat(document.getElementById('passive-biz').value) || 0; // [cite: 11]
    
    var taxes = parseFloat(document.getElementById('exp-tax').value) || 0; // [cite: 17]
    var rent = parseFloat(document.getElementById('exp-rent').value) || 0; // [cite: 18]
    var loans = parseFloat(document.getElementById('exp-loans').value) || 0; // [cite: 19, 20]
    var childCount = parseFloat(document.getElementById('child-count').value) || 0; // [cite: 22]
    var childCost = parseFloat(document.getElementById('child-cost').value) || 0; // [cite: 22]

    var totalPassive = passiveDiv + passiveBiz; // [cite: 29]
    var totalExpenses = taxes + rent + loans + (childCount * childCost); // [cite: 16]
    var monthlyCashflow = (salary + totalPassive) - totalExpenses; // [cite: 33]

    document.getElementById('total-passive').innerText = totalPassive.toLocaleString() + " €";
    document.getElementById('total-expenses').innerText = totalExpenses.toLocaleString() + " €";
    document.getElementById('monthly-cashflow').innerText = monthlyCashflow.toLocaleString() + " €";

    var msg = document.getElementById('exit-message');
    // Regel: Passives Einkommen > Gesamte Ausgaben [cite: 37]
    if (totalPassive > totalExpenses && totalExpenses > 0) {
        msg.innerText = "Glückwunsch! Du bist raus aus dem Hamsterrad!"; // [cite: 38]
        msg.style.color = "green";
        document.getElementById('ft-start-passive').value = totalPassive;
    } else {
        msg.innerText = "";
    }
    saveData();
}

// Berechnung Phase 2: Überholspur [cite: 45]
function updateFastTrack() {
    var startPassive = parseFloat(document.getElementById('ft-start-passive').value) || 0; // [cite: 58]
    var newCashflow = parseFloat(document.getElementById('ft-new-cashflow').value) || 0; // [cite: 64]
    
    var baseFT = Math.round(startPassive / 1000) * 1000; // [cite: 59, 60]
    var initialFTIncome = baseFT * 100; // [cite: 51, 56]
    
    var ftGoal = initialFTIncome + 50000; // [cite: 48, 53]
    var currentFT = initialFTIncome + newCashflow; // [cite: 68]

    document.getElementById('ft-goal').innerText = ftGoal.toLocaleString() + " €";
    document.getElementById('ft-current').innerText = currentFT.toLocaleString() + " €";
    saveData();
}

// Bargeld-Transaktion hinzufügen [cite: 70, 71]
function addTransaction() {
    var descInput = document.getElementById('ledger-desc');
    var amountInput = document.getElementById('ledger-amount');
    var description = descInput.value || "Transaktion";
    var amount = parseFloat(amountInput.value) || 0;

    if (amount === 0) return;

    currentBalance += amount;
    var tbody = document.getElementById('ledger-body');
    var row = tbody.insertRow(0);
    
    row.insertCell(0).innerText = description;
    var cellAmount = row.insertCell(1);
    cellAmount.innerText = (amount > 0 ? "+" : "") + amount.toLocaleString() + " €";
    cellAmount.className = amount >= 0 ? "positiv" : "negativ";
    row.insertCell(2).innerText = currentBalance.toLocaleString() + " €";

    document.getElementById('current-balance').innerText = currentBalance.toLocaleString() + " €";
    
    descInput.value = "";
    amountInput.value = "";
    saveData();
}

function resetGame() {
    if (confirm("Alle Daten löschen und neues Spiel starten?")) {
        localStorage.removeItem('cashflowData');
        location.reload();
    }
}

// Initialisierung
window.onload = function() {
    hamsterradUI = document.getElementById('hamsterrad-ui');
    fasttrackUI = document.getElementById('fasttrack-ui');
    
    loadData();
    updateHamsterrad();

    // Event Listener für alle Inputs
    var allInputs = document.querySelectorAll('input');
    for (var i = 0; i < allInputs.length; i++) {
        allInputs[i].addEventListener('input', function() {
            updateHamsterrad();
            updateFastTrack();
        });
    }

    document.getElementById('btn-add-transaction').addEventListener('click', addTransaction);
    
    document.getElementById('btn-hamsterrad').addEventListener('click', function() {
        this.classList.add('active');
        document.getElementById('btn-fasttrack').classList.remove('active');
        hamsterradUI.classList.remove('hidden');
        fasttrackUI.classList.add('hidden');
    });

    document.getElementById('btn-fasttrack').addEventListener('click', function() {
        this.classList.add('active');
        document.getElementById('btn-hamsterrad').classList.remove('active');
        fasttrackUI.classList.remove('hidden');
        hamsterradUI.classList.add('hidden');
        updateFastTrack();
    });
};

function rollDice() {
    var dice = document.getElementById('dice');
    
    // Start der Animation
    dice.classList.add('rolling');
    
    // Nach 600ms stoppen und Ergebnis anzeigen
    setTimeout(function() {
        dice.classList.remove('rolling');
        var roll = Math.floor(Math.random() * 6) + 1;
        
        // Drehe den Würfel zur entsprechenden Seite
        var x = 0, y = 0;
        switch(roll) {
            case 1: x = 0;   y = 0;   break;
            case 6: x = 0;   y = 180; break;
            case 3: x = 0;   y = -90; break;
            case 4: x = 0;   y = 90;  break;
            case 2: x = -90; y = 0;   break;
            case 5: x = 90;  y = 0;   break;
        }
        
        // Zufällige zusätzliche Drehungen für Realismus
        x += (Math.floor(Math.random() * 3) * 360);
        y += (Math.floor(Math.random() * 3) * 360);
        
        dice.style.transform = 'rotateX(' + x + 'deg) rotateY(' + y + 'deg)';
    }, 600);
}