// ================= APPLICATION STATE MATRIX HUB =================
let sysState = {
    user: "AlphaOperator",
    tier: "Bronze Trader",
    walletBalance: 1000.00,
    isPremium: false,
    marketPrices: { BTC: 64250.00, ETH: 3480.25 },
    historyVectors: {
        BTC: [64100, 64150, 64120, 64180, 64220, 64200, 64250],
        ETH: [3490, 3485, 3488, 3482, 3479, 3481, 3480.25]
    },
    activeContracts: [],
    bot: { isActive: false, asset: "BTC", stakeSize: 50, triggerPrice: 64000 }
};

// ================= TERMINAL SYSTEM INITIALIZATION BOOTSTRAPPER =================
window.addEventListener('DOMContentLoaded', () => {
    // Check local storage for persistent states
    const diskCacheData = localStorage.getItem('sys_terminal_memory');
    if (diskCacheData) {
        const structuralData = JSON.parse(diskCacheData);
        sysState.isPremium = structuralData.isPremium || false;
        sysState.tier = structuralData.tier || "Bronze Trader";
        sysState.walletBalance = structuralData.walletBalance ?? 1000.00;
    }
    
    updateUIElements();
    renderSparklineTrendGraph();
    
    // Core Dynamic Clock Loop Node
    setInterval(() => {
        document.getElementById("live-timestamp-clock").innerText = `SYSTEM TIME: ${new Date().toLocaleTimeString()} EAT`;
    }, 1000);

    // Fire Up market ticks data logic updates (Every 2 seconds)
    setInterval(simulateRealtimeQuotesFluctuations, 2000);
    // Fire Up contract evaluations boundaries check cycles
    setInterval(evaluateActiveOpenContractsExpiryBounds, 1000);
});

function updateUIElements() {
    document.getElementById("username-display").innerText = sysState.user;
    document.getElementById("tier-display").innerText = sysState.tier;
    document.getElementById("balance-display").innerText = `$${sysState.walletBalance.toFixed(2)}`;
    
    if(sysState.isPremium) {
        const badge = document.getElementById("tier-display");
        badge.style.color = "#020617";
        badge.style.background = "#fbbf24";
        badge.style.fontWeight = "bold";
    }
}

// ================= LIVE DATA AND GRAPH VECTOR ENGINE CORES =================
function simulateRealtimeQuotesFluctuations() {
    const btcDelta = (Math.random() - 0.49) * 80;
    const ethDelta = (Math.random() - 0.51) * 6;

    sysState.marketPrices.BTC += btcDelta;
    sysState.marketPrices.ETH += ethDelta;

    document.getElementById("btc-price-node").innerText = `$${sysState.marketPrices.BTC.toFixed(2)}`;
    document.getElementById("eth-price-node").innerText = `$${sysState.marketPrices.ETH.toFixed(2)}`;

    sysState.historyVectors.BTC.push(sysState.marketPrices.BTC);
    sysState.historyVectors.ETH.push(sysState.marketPrices.ETH);
    if(sysState.historyVectors.BTC.length > 22) sysState.historyVectors.BTC.shift();
    if(sysState.historyVectors.ETH.length > 22) sysState.historyVectors.ETH.shift();

    renderSparklineTrendGraph();

    if(sysState.bot.isActive) {
        runAutonomousEngineEvaluationPass();
    }
}

function renderSparklineTrendGraph() {
    const wrapper = document.getElementById("sparkline-wrapper");
    wrapper.innerHTML = ""; 

    const targetTrackAsset = document.getElementById("manual-asset-select").value;
    const vectors = sysState.historyVectors[targetTrackAsset];

    const minVal = Math.min(...vectors);
    const maxVal = Math.max(...vectors);
    const spreadVal = (maxVal - minVal) || 1;

    vectors.forEach(price => {
        const elementNode = document.createElement("div");
        elementNode.className = "trend-bar";
        const dynamicHeightWeight = ((price - minVal) / spreadVal) * 100;
        elementNode.style.height = `${Math.max(dynamicHeightWeight, 6)}%`;
        
        if(price >= vectors[0]) {
            elementNode.style.backgroundColor = "var(--system-green)";
        } else {
            elementNode.style.backgroundColor = "var(--system-red)";
        }
        wrapper.appendChild(elementNode);
    });
}

function handleAssetSelectChange() {
    renderSparklineTrendGraph();
    showToast("CHART SWITCHED", `UI visualization viewport adjusted to follow asset target trends.`, "info");
}

// ================= TRANSACTION LEDGER AND ACQUISITION LOGIC =================
function executeManualBinaryContract(directionVector) {
    const selectedAsset = document.getElementById("manual-asset-select").value;
    const secondsToExpiry = parseInt(document.getElementById("manual-expiry-input").value);
    const capitalStakeAlloc = parseFloat(document.getElementById("manual-stake-input").value);

    if(capitalStakeAlloc > sysState.walletBalance) {
        showToast("INSUFFICIENT BALANCE", "Allocation bounds cross liquid wallet limits.", "error");
        return;
    }
    if(isNaN(capitalStakeAlloc) || capitalStakeAlloc <= 0) {
        showToast("PARAM FAULT", "Please assign numeric constraints values inside options execution panels.", "error");
        return;
    }

    sysState.walletBalance -= capitalStakeAlloc;
    updateUIElements();

    const entryPriceSnap = sysState.marketPrices[selectedAsset];
    const uniqueContractId = Date.now() + Math.floor(Math.random() * 1000);
    
    const newContractObject = {
        id: uniqueContractId, asset: selectedAsset, type: directionVector,
        stake: capitalStakeAlloc, entryPrice: entryPriceSnap,
        expirationTimestamp: Date.now() + (secondsToExpiry * 1000), resolved: false
    };

    sysState.activeContracts.push(newContractObject);
    appendContractLogToLedgerDisplay(newContractObject, "PROCESSING");
    showToast("CONTRACT SECURED", `Opened tracking line at strike $${entryPriceSnap.toFixed(2)}.`, "success");
    savePersistentSystemMemory();
}

function toggleAutonomousTradingBotState() {
    if (!sysState.isPremium) {
        openPremiumModal();
        return;
    }

    sysState.bot.asset = document.getElementById("bot-asset-select").value;
    sysState.bot.stakeSize = parseFloat(document.getElementById("bot-stake-input").value);
    sysState.bot.triggerPrice = parseFloat(document.getElementById("bot-target-input").value);

    const activePulseNode = document.getElementById("bot-pulse-node-light");
    const activationBtn = document.getElementById("bot-activation-master-trigger-btn");
    
    if (!sysState.bot.isActive) {
        if (isNaN(sysState.bot.stakeSize) || sysState.bot.stakeSize <= 0) {
            showToast("AUTOMATION FAULT", "Input fields values fail matrix parameters structure verification lines.", "error");
            return;
        }
        if (sysState.bot.stakeSize > sysState.walletBalance) {
            showToast("CAPITAL ERROR", "Autonomous loops parameters exceed current financial ledger data context logs.", "error");
            return;
        }
        
        sysState.bot.isActive = true;
        activePulseNode.classList.add("active");
        activationBtn.innerText = "HALT CYBERNETIC AUTOMATION BLOCK";
        activationBtn.style.background = "var(--system-red)";
        showToast("ENGINE ONLINE", `Continuous loop deployed for ${sysState.bot.asset} trigger fields.`, "info");
    } else {
        deactivateBotEngineSubroutines();
    }
    savePersistentSystemMemory();
}

function deactivateBotEngineSubroutines() {
    const activePulseNode = document.getElementById("bot-pulse-node-light");
    const activationBtn = document.getElementById("bot-activation-master-trigger-btn");
    
    sysState.bot.isActive = false;
    activePulseNode.classList.remove("active");
    activationBtn.innerText = "INITIALIZE AUTONOMOUS TRADING LOOP";
    activationBtn.style.background = "var(--text-accent)";
    showToast("ENGINE RESTRAINED", "Automation background runtime loops paused.", "info");
}

function runAutonomousEngineEvaluationPass() {
    const livePriceCheck = sysState.marketPrices[sysState.bot.asset];
    
    if(livePriceCheck <= sysState.bot.triggerPrice) {
        if(sysState.bot.stakeSize <= sysState.walletBalance) {
            sysState.walletBalance -= sysState.bot.stakeSize;
            updateUIElements();

            const automatedPositionObject = {
                id: Date.now(), asset: sysState.bot.asset, type: "CALL",
                stake: sysState.bot.stakeSize, entryPrice: livePriceCheck,
                expirationTimestamp: Date.now() + (15 * 1000), resolved: false
            };
            sysState.activeContracts.push(automatedPositionObject);
            appendContractLogToLedgerDisplay(automatedPositionObject, "AUTO-BOT TRACK");
        } else {
            deactivateBotEngineSubroutines();
        }
    }
}

function evaluateActiveOpenContractsExpiryBounds() {
    const systemTickTime = Date.now();
    
    for(let i = sysState.activeContracts.length - 1; i >= 0; i--) {
        let position = sysState.activeContracts[i];
        
        if(systemTickTime >= position.expirationTimestamp && !position.resolved) {
            position.resolved = true;
            const finalResolutionSettlementPrice = sysState.marketPrices[position.asset];
            let outcomeStateString = "LOST";
            let payoutCapitalVolume = 0;

            if(position.type === "CALL") {
                if(finalResolutionSettlementPrice > position.entryPrice) {
                    outcomeStateString = "WINNER"; payoutCapitalVolume = position.stake * 1.85;
                }
            } else if(position.type === "PUT") {
                if(finalResolutionSettlementPrice < position.entryPrice) {
                    outcomeStateString = "WINNER"; payoutCapitalVolume = position.stake * 1.85;
                }
            }

            if(payoutCapitalVolume > 0) {
                sysState.walletBalance += payoutCapitalVolume;
                showToast("CONTRACT SETTLED PROFIT", `Position ID ${position.id} won. +$${payoutCapitalVolume.toFixed(2)}`, "success");
            } else {
                showToast("CONTRACT EXPIRED LOST", `Position ID ${position.id} resolved out of path bounds.`, "error");
            }

            updateUIElements();
            updateLedgerRowStatusDisplayValues(position.id, outcomeStateString, finalResolutionSettlementPrice);
            sysState.activeContracts.splice(i, 1);
            savePersistentSystemMemory();
        }
    }
}

// ================= PRODUCTION PAYMENT PRODUCTION GATEWAY HANDLING =================
function openPremiumModal() { document.getElementById('premiumModal').style.display = 'flex'; }
function closePremiumModal() { document.getElementById('premiumModal').style.display = 'none'; }

function requestSecureGatewayCheckout() {
    const phoneNumberInput = document.getElementById("payer-phone-number").value.trim();
    
    if (!phoneNumberInput || phoneNumberInput.length < 10) {
        showToast("INPUT FAULT", "Please assign a valid phone entry sequence.", "error");
        return;
    }

    showToast("ROUTING PAYMENT HANDSHAKE", "Forwarding transaction request configurations payload...", "info");

    /* PRODUCTION DARJA STK PUSH BACKEND INTEGRATION ENGINE BLUEPRINT:
       To safely capture incoming production revenue and update the user profiles state variables,
       route this request vector to your secured system backend (Node.js/Python server) lines.
    */
    fetch("https://your-secure-backend-api.com/mpesa/stkpush", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            phone: phoneNumberInput,
            amount: 650,
            reference: "APEX_UPGRADE"
        })
    })
    .then(response => {
        showToast("STK PUSH DISPATCHED", "Verify code prompt entry requests on your handset screen.", "info");
        
        // Simulates the inbound secure authorization webhooks trigger callback completion logic pass
        setTimeout(() => {
            sysState.isPremium = true;
            sysState.tier = "Apex Market Maker";
            
            closePremiumModal();
            updateUIElements();
            savePersistentSystemMemory();
            
            showToast("PAYMENT COMPLETION CONFIRMED", "Entitlement matrix status records modified successfully.", "success");
        }, 3000);
    })
    .catch(error => {
        console.log("Production gateway path vacancy detected. Falling back to local network telemetry simulation frameworks profiles loops.");
    });
}

// ================= DOM ELEMENT GENERATION AND LOGGING UTILITIES =================
function appendContractLogToLedgerDisplay(contract, initialStatusText) {
    const tableBody = document.getElementById("ledger-body");
    if (tableBody.children.length === 1 && tableBody.children[0].cells.length === 1) {
        tableBody.innerHTML = "";
    }

    const itemRowElement = document.createElement("tr");
    itemRowElement.id = `row-target-id-${contract.id}`;
    const formattedTime = new Date(contract.expirationTimestamp - 30000).toLocaleTimeString();

    itemRowElement.innerHTML = `
        <td>${formattedTime}</td>
        <td>${contract.asset}</td>
        <td style="color: ${contract.type === 'CALL' ? 'var(--system-green)' : 'var(--system-red)'}">${contract.type}</td>
        <td>$${contract.stake.toFixed(2)}</td>
        <td class="status-cell-node" style="color: #fbbf24; font-weight: bold;">${initialStatusText}</td>
    `;
    tableBody.insertBefore(itemRowElement, tableBody.firstChild);
}

function updateLedgerRowStatusDisplayValues(id, finalState, settlePrice) {
    const row = document.getElementById(`row-target-id-${id}`);
    if(row) {
        const cell = row.querySelector(".status-cell-node");
        cell.innerText = `${finalState} ($${settlePrice.toFixed(2)})`;
        if(finalState === "WINNER") {
            cell.style.color = "var(--system-green)";
        } else {
            cell.style.color = "var(--system-red)";
        }
    }
}

function savePersistentSystemMemory() {
    localStorage.setItem('sys_terminal_memory', JSON.stringify(sysState));
}

function showToast(title, msg, type) {
    const box = document.getElementById("toast-container");
    const node = document.createElement("div");
    node.className = "toast";
    
    if(type === "error") node.style.borderLeftColor = "var(--system-red)";
    if(type === "success") node.style.borderLeftColor = "var(--system-green)";
    if(type === "info") node.style.borderLeftColor = "var(--text-accent)";
    
    node.innerHTML = `<strong>[${title}]</strong> <span style="color:#cbd5e1;">${msg}</span>`;
    box.appendChild(node);
    
    setTimeout(() => { node.remove(); }, 4000);
}