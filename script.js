// ===== Authentication Functions =====
function handleSignup() {
    const username = document.getElementById('username').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const messageEl = document.getElementById('message');

    // Validation
    if (!username || !email || !password) {
        showMessage(messageEl, 'All fields are required', 'error');
        return;
    }

    if (username.length < 3) {
        showMessage(messageEl, 'Username must be at least 3 characters', 'error');
        return;
    }

    if (password.length < 6) {
        showMessage(messageEl, 'Password must be at least 6 characters', 'error');
        return;
    }

    if (password !== confirmPassword) {
        showMessage(messageEl, 'Passwords do not match', 'error');
        return;
    }

    // Check if user already exists
    const users = JSON.parse(localStorage.getItem('cpuUsers') || '{}');
    if (users[email]) {
        showMessage(messageEl, 'Email already registered', 'error');
        return;
    }

    // Store user
    users[email] = {
        username: username,
        password: password
    };
    localStorage.setItem('cpuUsers', JSON.stringify(users));

    showMessage(messageEl, 'Account created successfully! Redirecting...', 'success');
    setTimeout(() => navigateTo('login.html'), 1500);
}

function handleLogin() {
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    const messageEl = document.getElementById('message');

    // Validation
    if (!email || !password) {
        showMessage(messageEl, 'Email and password are required', 'error');
        return;
    }

    // Check user
    const users = JSON.parse(localStorage.getItem('cpuUsers') || '{}');
    if (!users[email] || users[email].password !== password) {
        showMessage(messageEl, 'Invalid email or password', 'error');
        return;
    }

    // Store session
    localStorage.setItem('cpuUser', JSON.stringify({
        email: email,
        username: users[email].username
    }));

    showMessage(messageEl, 'Login successful! Redirecting...', 'success');
    setTimeout(() => navigateTo('dashboard.html'), 1500);
}

function handleLogout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('cpuUser');
        navigateTo('index.html');
    }
}

function checkAuth() {
    const user = localStorage.getItem('cpuUser');
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';

    // Pages that require authentication
    const protectedPages = ['dashboard.html', 'fcfs.html', 'sjf.html', 'srtf.html', 'roundrobin.html', 'compare.html'];

    if (protectedPages.includes(currentPage) && !user) {
        navigateTo('login.html');
    }
}

function displayUsername() {
    const user = JSON.parse(localStorage.getItem('cpuUser') || 'null');
    const userDisplay = document.getElementById('userDisplay');
    if (user && userDisplay) {
        userDisplay.textContent = `Welcome, ${user.username}!`;
    }
}

function showMessage(element, text, type) {
    element.textContent = text;
    element.className = `message ${type}`;
    if (type === 'error') {
        setTimeout(() => {
            element.className = 'message';
        }, 5000);
    }
}

// ===== Navigation =====
function navigateTo(page) {
    window.location.href = page;
}

// ===== Process Input Generation =====
function generateProcessInputs(algo) {
    const numProcesses = parseInt(document.getElementById('numProcesses').value) || 3;
    const container = document.getElementById('processInputs');
    container.innerHTML = '';

    for (let i = 0; i < numProcesses; i++) {
        const input = document.createElement('div');
        input.className = 'process-input-group';
        input.innerHTML = `
            <h4>Process P${i}</h4>
            <div class="process-input">
                <label>Arrival Time</label>
                <input type="number" class="arrival-${algo}" min="0" value="${i * 0}">
            </div>
            <div class="process-input">
                <label>Burst Time</label>
                <input type="number" class="burst-${algo}" min="1" value="${Math.floor(Math.random() * 8) + 1}">
            </div>
        `;
        container.appendChild(input);
    }
}

// ===== Data Collection Helper =====
function getProcessData(algo) {
    const numProcesses = parseInt(document.getElementById('numProcesses').value) || 3;
    const processes = [];

    const arrivalInputs = document.querySelectorAll(`.arrival-${algo}`);
    const burstInputs = document.querySelectorAll(`.burst-${algo}`);

    for (let i = 0; i < numProcesses; i++) {
        const arrival = parseInt(arrivalInputs[i].value) || 0;
        const burst = parseInt(burstInputs[i].value) || 1;

        processes.push({
            id: i,
            name: `P${i}`,
            arriovalTime: arrival,
            burstTime: burst,
            remainingTime: burst
        });
    }

    return processes;
}

// ===== FCFS Algorithm =====
function calculateFCFS() {
    const processes = getProcessData('fcfs');
    const results = [];
    let currentTime = 0;

    // Sort by arrival time
    processes.sort((a, b) => a.arriovalTime - b.arriovalTime);

    const ganttData = [];

    for (let process of processes) {
        const startTime = Math.max(currentTime, process.arriovalTime);
        const completionTime = startTime + process.burstTime;
        const turnaroundTime = completionTime - process.arriovalTime;
        const waitingTime = turnaroundTime - process.burstTime;

        results.push({
            name: process.name,
            arriovalTime: process.arriovalTime,
            burstTime: process.burstTime,
            startTime: startTime,
            completionTime: completionTime,
            turnaroundTime: turnaroundTime,
            waitingTime: waitingTime
        });

        ganttData.push({
            name: process.name,
            start: startTime,
            duration: process.burstTime,
            id: process.id
        });

        currentTime = completionTime;
    }

    displayResults(results, ganttData, currentTime);
}

// ===== SJF Algorithm (Non-Preemptive) =====
function calculateSJF() {
    const processes = getProcessData('sjf');
    let currentTime = 0;
    const completed = [];
    const results = [];
    const ganttData = [];
    const remaining = processes.map(p => ({ ...p }));

    // Sort by arrival time first
    remaining.sort((a, b) => a.arriovalTime - b.arriovalTime);

    while (completed.length < remaining.length) {
        // Find available processes
        const available = remaining.filter(p => !completed.includes(p.id) && p.arriovalTime <= currentTime);

        if (available.length === 0) {
            // Find next arriving process
            const next = remaining.find(p => !completed.includes(p.id));
            if (next) {
                currentTime = next.arriovalTime;
                continue;
            }
        }

        // Select process with shortest burst time
        available.sort((a, b) => a.burstTime - b.burstTime);
        const process = available[0];

        const startTime = currentTime;
        const completionTime = startTime + process.burstTime;
        const turnaroundTime = completionTime - process.arriovalTime;
        const waitingTime = turnaroundTime - process.burstTime;

        results.push({
            name: process.name,
            arriovalTime: process.arriovalTime,
            burstTime: process.burstTime,
            startTime: startTime,
            completionTime: completionTime,
            turnaroundTime: turnaroundTime,
            waitingTime: waitingTime
        });

        ganttData.push({
            name: process.name,
            start: startTime,
            duration: process.burstTime,
            id: process.id
        });

        completed.push(process.id);
        currentTime = completionTime;
    }

    displayResults(results, ganttData, currentTime);
}

// ===== SRTF Algorithm (Preemptive SJF) =====
function calculateSRTF() {
    const processes = getProcessData('srtf');
    const results = {};
    const remaining = processes.map(p => ({ ...p }));
    const ganttData = [];
    let currentTime = 0;
    let completed = 0;

    // Initialize results
    remaining.forEach(p => {
        results[p.id] = {
            name: p.name,
            arriovalTime: p.arriovalTime,
            burstTime: p.burstTime,
            startTime: null,
            completionTime: null,
            turnaroundTime: null,
            waitingTime: null
        };
    });

    while (completed < remaining.length) {
        // Get available processes with remaining time
        const available = remaining.filter(p => p.arriovalTime <= currentTime && p.remainingTime > 0);

        if (available.length === 0) {
            // Jump to next arrival
            const next = remaining.find(p => p.remainingTime > 0 && p.arriovalTime > currentTime);
            if (next) {
                currentTime = next.arriovalTime;
                continue;
            }
        }

        // Select process with shortest remaining time
        available.sort((a, b) => a.remainingTime - b.remainingTime);
        const process = available[0];

        if (results[process.id].startTime === null) {
            results[process.id].startTime = currentTime;
        }

        const previousTime = currentTime;
        const slice = 1;
        process.remainingTime -= slice;
        currentTime += slice;

        if (process.remainingTime === 0) {
            results[process.id].completionTime = currentTime;
            results[process.id].turnaroundTime = currentTime - process.arriovalTime;
            results[process.id].waitingTime = results[process.id].turnaroundTime - process.burstTime;
            completed++;
        }

        ganttData.push({
            name: process.name,
            start: previousTime,
            duration: slice,
            id: process.id
        });
    }

    const resultsArray = remaining.map(p => results[p.id]);
    displayResults(resultsArray, ganttData, currentTime);
}

// ===== Round Robin Algorithm =====
function calculateRR() {
    const processes = getProcessData('rr');
    const timeQuantum = parseInt(document.getElementById('timeQuantum').value) || 4;
    const results = {};
    const queue = processes.map(p => ({ ...p })).sort((a, b) => a.arriovalTime - b.arriovalTime);
    const ganttData = [];
    let currentTime = 0;

    // Initialize results
    processes.forEach(p => {
        results[p.id] = {
            name: p.name,
            arriovalTime: p.arriovalTime,
            burstTime: p.burstTime,
            startTime: null,
            completionTime: null,
            turnaroundTime: null,
            waitingTime: null
        };
    });

    const ready = [];
    let queueIndex = 0;

    while (queueIndex < queue.length || ready.length > 0) {
        // Add arrived processes to ready queue
        while (queueIndex < queue.length && queue[queueIndex].arriovalTime <= currentTime) {
            ready.push(queue[queueIndex]);
            queueIndex++;
        }

        if (ready.length === 0) {
            // No process ready, jump to next arrival
            if (queueIndex < queue.length) {
                currentTime = queue[queueIndex].arriovalTime;
                ready.push(queue[queueIndex]);
                queueIndex++;
            }
        }

        if (ready.length > 0) {
            const process = ready.shift();

            if (results[process.id].startTime === null) {
                results[process.id].startTime = currentTime;
            }

            const timeSlice = Math.min(timeQuantum, process.remainingTime);
            const previousTime = currentTime;

            process.remainingTime -= timeSlice;
            currentTime += timeSlice;

            ganttData.push({
                name: process.name,
                start: previousTime,
                duration: timeSlice,
                id: process.id
            });

            // Add newly arrived processes
            while (queueIndex < queue.length && queue[queueIndex].arriovalTime <= currentTime) {
                ready.push(queue[queueIndex]);
                queueIndex++;
            }

            if (process.remainingTime > 0) {
                ready.push(process);
            } else {
                results[process.id].completionTime = currentTime;
                results[process.id].turnaroundTime = currentTime - process.arriovalTime;
                results[process.id].waitingTime = results[process.id].turnaroundTime - process.burstTime;
            }
        }
    }

    const resultsArray = processes.map(p => results[p.id]);
    displayResults(resultsArray, ganttData, currentTime);
}

// ===== Display Results =====
function displayResults(results, ganttData, totalTime) {
    const resultsSection = document.getElementById('results');
    const ganttChart = document.getElementById('ganttChart');
    const resultsTable = document.getElementById('resultsTable');

    // Calculate metrics
    const avgWaitingTime = (results.reduce((sum, r) => sum + r.waitingTime, 0) / results.length).toFixed(2);
    const avgTurnaroundTime = (results.reduce((sum, r) => sum + r.turnaroundTime, 0) / results.length).toFixed(2);
    const utilization = ((results.reduce((sum, r) => sum + r.burstTime, 0) / totalTime) * 100).toFixed(2);

    // Update metric cards
    document.getElementById('awt').textContent = avgWaitingTime;
    document.getElementById('att').textContent = avgTurnaroundTime;
    document.getElementById('utilization').textContent = utilization + '%';

    // Generate Gantt Chart
    ganttChart.innerHTML = '';
    let lastStart = 0;

    // Consolidate consecutive same processes
    const consolidated = [];
    for (let i = 0; i < ganttData.length; i++) {
        if (i === 0) {
            consolidated.push({ ...ganttData[i] });
        } else if (consolidated[consolidated.length - 1].name === ganttData[i].name) {
            consolidated[consolidated.length - 1].duration += ganttData[i].duration;
        } else {
            consolidated.push({ ...ganttData[i] });
        }
    }

    const maxTime = Math.max(...consolidated.map(g => g.start + g.duration));

    consolidated.forEach((item, index) => {
        const block = document.createElement('div');
        block.className = `gantt-block color-p${item.id % 10}`;
        const widthPercent = (item.duration / maxTime) * 100;
        block.style.width = widthPercent + '%';
        block.textContent = item.name;
        block.style.animationDelay = `${index * 0.1}s`;
        ganttChart.appendChild(block);
    });

    // Populate results table
    resultsTable.innerHTML = '';
    results.forEach(result => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${result.name}</td>
            <td>${result.arriovalTime}</td>
            <td>${result.burstTime}</td>
            <td>${result.startTime}</td>
            <td>${result.completionTime}</td>
            <td>${result.turnaroundTime}</td>
            <td>${result.waitingTime}</td>
        `;
        resultsTable.appendChild(row);
    });

    resultsSection.style.display = 'block';
    resultsSection.scrollIntoView({ behavior: 'smooth' });
}

// ===== Reset Functions =====
function resetFCFS() {
    generateProcessInputs('fcfs');
    document.getElementById('results').style.display = 'none';
}

function resetSJF() {
    generateProcessInputs('sjf');
    document.getElementById('results').style.display = 'none';
}

function resetSRTF() {
    generateProcessInputs('srtf');
    document.getElementById('results').style.display = 'none';
}

function resetRR() {
    generateProcessInputs('rr');
    document.getElementById('results').style.display = 'none';
}

// ===== Comparison Functions =====
function compareAllAlgorithms() {
    const processes = getProcessData('compare');
    const timeQuantum = parseInt(document.getElementById('timeQuantum').value) || 4;

    // Run all algorithms
    const fcfsResult = runFCFS(processes);
    const sjfResult = runSJF(processes);
    const srtfResult = runSRTF(processes);
    const rrResult = runRR(processes, timeQuantum);

    // Display comparison
    displayComparison(fcfsResult, sjfResult, srtfResult, rrResult);
}

function runFCFS(processes) {
    const results = [];
    let currentTime = 0;
    const ganttData = [];
    const sorted = processes.map(p => ({ ...p, remainingTime: p.burstTime })).sort((a, b) => a.arriovalTime - b.arriovalTime);

    for (let process of sorted) {
        const startTime = Math.max(currentTime, process.arriovalTime);
        const completionTime = startTime + process.burstTime;
        const turnaroundTime = completionTime - process.arriovalTime;
        const waitingTime = turnaroundTime - process.burstTime;

        results.push({
            name: process.name,
            arriovalTime: process.arriovalTime,
            burstTime: process.burstTime,
            startTime: startTime,
            completionTime: completionTime,
            turnaroundTime: turnaroundTime,
            waitingTime: waitingTime
        });

        ganttData.push({
            name: process.name,
            start: startTime,
            duration: process.burstTime,
            id: process.id
        });

        currentTime = completionTime;
    }

    const avgWaiting = parseFloat((results.reduce((sum, r) => sum + r.waitingTime, 0) / results.length).toFixed(2));
    const avgTurnaround = parseFloat((results.reduce((sum, r) => sum + r.turnaroundTime, 0) / results.length).toFixed(2));
    const utilization = parseFloat(((results.reduce((sum, r) => sum + r.burstTime, 0) / currentTime) * 100).toFixed(2));

    return {
        name: 'FCFS',
        avgWaiting,
        avgTurnaround,
        utilization,
        results,
        ganttData,
        totalTime: currentTime
    };
}

function runSJF(processes) {
    const results = [];
    let currentTime = 0;
    const ganttData = [];
    const completed = [];
    const remaining = processes.map(p => ({ ...p, remainingTime: p.burstTime }));

    remaining.sort((a, b) => a.arriovalTime - b.arriovalTime);

    while (completed.length < remaining.length) {
        const available = remaining.filter(p => !completed.includes(p.id) && p.arriovalTime <= currentTime);

        if (available.length === 0) {
            const next = remaining.find(p => !completed.includes(p.id));
            if (next) {
                currentTime = next.arriovalTime;
                continue;
            }
        }

        available.sort((a, b) => a.burstTime - b.burstTime);
        const process = available[0];

        const startTime = currentTime;
        const completionTime = startTime + process.burstTime;
        const turnaroundTime = completionTime - process.arriovalTime;
        const waitingTime = turnaroundTime - process.burstTime;

        results.push({
            name: process.name,
            arriovalTime: process.arriovalTime,
            burstTime: process.burstTime,
            startTime: startTime,
            completionTime: completionTime,
            turnaroundTime: turnaroundTime,
            waitingTime: waitingTime
        });

        ganttData.push({
            name: process.name,
            start: startTime,
            duration: process.burstTime,
            id: process.id
        });

        completed.push(process.id);
        currentTime = completionTime;
    }

    const avgWaiting = parseFloat((results.reduce((sum, r) => sum + r.waitingTime, 0) / results.length).toFixed(2));
    const avgTurnaround = parseFloat((results.reduce((sum, r) => sum + r.turnaroundTime, 0) / results.length).toFixed(2));
    const utilization = parseFloat(((results.reduce((sum, r) => sum + r.burstTime, 0) / currentTime) * 100).toFixed(2));

    return {
        name: 'SJF',
        avgWaiting,
        avgTurnaround,
        utilization,
        results,
        ganttData,
        totalTime: currentTime
    };
}

function runSRTF(processes) {
    const remaining = processes.map(p => ({ ...p, remainingTime: p.burstTime }));
    const results = {};
    const ganttData = [];
    let currentTime = 0;
    let completed = 0;

    remaining.forEach(p => {
        results[p.id] = {
            name: p.name,
            arriovalTime: p.arriovalTime,
            burstTime: p.burstTime,
            startTime: null,
            completionTime: null,
            turnaroundTime: null,
            waitingTime: null
        };
    });

    while (completed < remaining.length) {
        const available = remaining.filter(p => p.arriovalTime <= currentTime && p.remainingTime > 0);

        if (available.length === 0) {
            const next = remaining.find(p => p.remainingTime > 0 && p.arriovalTime > currentTime);
            if (next) {
                currentTime = next.arriovalTime;
                continue;
            }
        }

        available.sort((a, b) => a.remainingTime - b.remainingTime);
        const process = available[0];

        if (results[process.id].startTime === null) {
            results[process.id].startTime = currentTime;
        }

        const previousTime = currentTime;
        const slice = 1;
        process.remainingTime -= slice;
        currentTime += slice;

        if (process.remainingTime === 0) {
            results[process.id].completionTime = currentTime;
            results[process.id].turnaroundTime = currentTime - process.arriovalTime;
            results[process.id].waitingTime = results[process.id].turnaroundTime - process.burstTime;
            completed++;
        }

        ganttData.push({
            name: process.name,
            start: previousTime,
            duration: slice,
            id: process.id
        });
    }

    const resultsArray = remaining.map(p => results[p.id]);
    const avgWaiting = parseFloat((resultsArray.reduce((sum, r) => sum + r.waitingTime, 0) / resultsArray.length).toFixed(2));
    const avgTurnaround = parseFloat((resultsArray.reduce((sum, r) => sum + r.turnaroundTime, 0) / resultsArray.length).toFixed(2));
    const utilization = parseFloat(((resultsArray.reduce((sum, r) => sum + r.burstTime, 0) / currentTime) * 100).toFixed(2));

    return {
        name: 'SRTF',
        avgWaiting,
        avgTurnaround,
        utilization,
        results: resultsArray,
        ganttData,
        totalTime: currentTime
    };
}

function runRR(processes, timeQuantum) {
    const results = {};
    const queue = processes.map(p => ({ ...p, remainingTime: p.burstTime })).sort((a, b) => a.arriovalTime - b.arriovalTime);
    const ganttData = [];
    let currentTime = 0;

    processes.forEach(p => {
        results[p.id] = {
            name: p.name,
            arriovalTime: p.arriovalTime,
            burstTime: p.burstTime,
            startTime: null,
            completionTime: null,
            turnaroundTime: null,
            waitingTime: null
        };
    });

    const ready = [];
    let queueIndex = 0;

    while (queueIndex < queue.length || ready.length > 0) {
        while (queueIndex < queue.length && queue[queueIndex].arriovalTime <= currentTime) {
            ready.push(queue[queueIndex]);
            queueIndex++;
        }

        if (ready.length === 0) {
            if (queueIndex < queue.length) {
                currentTime = queue[queueIndex].arriovalTime;
                ready.push(queue[queueIndex]);
                queueIndex++;
            }
        }

        if (ready.length > 0) {
            const process = ready.shift();

            if (results[process.id].startTime === null) {
                results[process.id].startTime = currentTime;
            }

            const timeSlice = Math.min(timeQuantum, process.remainingTime);
            const previousTime = currentTime;

            process.remainingTime -= timeSlice;
            currentTime += timeSlice;

            ganttData.push({
                name: process.name,
                start: previousTime,
                duration: timeSlice,
                id: process.id
            });

            while (queueIndex < queue.length && queue[queueIndex].arriovalTime <= currentTime) {
                ready.push(queue[queueIndex]);
                queueIndex++;
            }

            if (process.remainingTime > 0) {
                ready.push(process);
            } else {
                results[process.id].completionTime = currentTime;
                results[process.id].turnaroundTime = currentTime - process.arriovalTime;
                results[process.id].waitingTime = results[process.id].turnaroundTime - process.burstTime;
            }
        }
    }

    const resultsArray = processes.map(p => results[p.id]);
    const avgWaiting = parseFloat((resultsArray.reduce((sum, r) => sum + r.waitingTime, 0) / resultsArray.length).toFixed(2));
    const avgTurnaround = parseFloat((resultsArray.reduce((sum, r) => sum + r.turnaroundTime, 0) / resultsArray.length).toFixed(2));
    const utilization = parseFloat(((resultsArray.reduce((sum, r) => sum + r.burstTime, 0) / currentTime) * 100).toFixed(2));

    return {
        name: 'Round Robin',
        avgWaiting,
        avgTurnaround,
        utilization,
        results: resultsArray,
        ganttData,
        totalTime: currentTime
    };
}

function displayComparison(fcfs, sjf, srtf, rr) {
    const algorithms = [fcfs, sjf, srtf, rr];
    const resultsSection = document.getElementById('results');

    // Display comparison table
    const comparisonTable = document.getElementById('comparisonTable');
    comparisonTable.innerHTML = '';

    algorithms.forEach(algo => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><strong>${algo.name}</strong></td>
            <td>${algo.avgWaiting} ms</td>
            <td>${algo.avgTurnaround} ms</td>
            <td>${algo.utilization}%</td>
        `;
        comparisonTable.appendChild(row);
    });

    // Find best algorithm (by average waiting time)
    const best = algorithms.reduce((prev, current) => 
        prev.avgWaiting < current.avgWaiting ? prev : current
    );

    const bestAlgoDiv = document.getElementById('bestAlgo');
    bestAlgoDiv.innerHTML = `
        <h3>🏆 Best Algorithm: ${best.name}</h3>
        <p><strong>Average Waiting Time:</strong> ${best.avgWaiting} ms</p>
        <p><strong>Analysis:</strong> ${getBestAlgoAnalysis(best.name, algorithms)}</p>
    `;

    // Display Gantt charts
    displayGanttComparison(fcfs, 'ganttFCFS');
    displayGanttComparison(sjf, 'ganttSJF');
    displayGanttComparison(srtf, 'ganttSRTF');
    displayGanttComparison(rr, 'ganttRR');

    // Display analysis
    const analysisDiv = document.getElementById('analysis');
    analysisDiv.innerHTML = getDetailedAnalysis(algorithms);

    resultsSection.style.display = 'block';
    resultsSection.scrollIntoView({ behavior: 'smooth' });
}

function displayGanttComparison(algo, elementId) {
    const ganttChart = document.getElementById(elementId);
    ganttChart.innerHTML = '';

    const consolidated = [];
    for (let i = 0; i < algo.ganttData.length; i++) {
        if (i === 0) {
            consolidated.push({ ...algo.ganttData[i] });
        } else if (consolidated[consolidated.length - 1].name === algo.ganttData[i].name) {
            consolidated[consolidated.length - 1].duration += algo.ganttData[i].duration;
        } else {
            consolidated.push({ ...algo.ganttData[i] });
        }
    }

    const maxTime = Math.max(...consolidated.map(g => g.start + g.duration));

    consolidated.forEach((item, index) => {
        const block = document.createElement('div');
        block.className = `gantt-block color-p${item.id % 10}`;
        const widthPercent = (item.duration / maxTime) * 100;
        block.style.width = widthPercent + '%';
        block.textContent = item.name;
        block.style.animationDelay = `${index * 0.1}s`;
        ganttChart.appendChild(block);
    });
}

function getBestAlgoAnalysis(bestName, algorithms) {
    const algo = algorithms.find(a => a.name === bestName);
    const descriptions = {
        'FCFS': `${bestName} has the lowest average waiting time (${algo.avgWaiting} ms) in this scenario. Despite being the simplest algorithm, it performs well when processes have similar burst times and arrive in favorable order.`,
        'SJF': `${bestName} shows the lowest average waiting time (${algo.avgWaiting} ms). This non-preemptive algorithm is optimal for minimizing waiting time when all process information is available upfront.`,
        'SRTF': `${bestName} achieves the best performance with average waiting time of ${algo.avgWaiting} ms. Being preemptive, it can interrupt longer jobs when shorter ones arrive, maximizing efficiency.`,
        'Round Robin': `${bestName} performs competitively with average waiting time of ${algo.avgWaiting} ms. This fair scheduling algorithm ensures no process starvation and is ideal for interactive systems where fairness is important.`
    };
    return descriptions[bestName] || 'Algorithm performs best in this scenario.';
}

function getDetailedAnalysis(algorithms) {
    const sortedByWaiting = [...algorithms].sort((a, b) => a.avgWaiting - b.avgWaiting);
    const sortedByTurnaround = [...algorithms].sort((a, b) => a.avgTurnaround - b.avgTurnaround);

    let analysis = '<p>';
    analysis += `<strong>By Average Waiting Time:</strong><br>`;
    sortedByWaiting.forEach((algo, i) => {
        analysis += `${i + 1}. ${algo.name}: ${algo.avgWaiting} ms<br>`;
    });
    analysis += `</p>`;

    analysis += '<p>';
    analysis += `<strong>By Average Turnaround Time:</strong><br>`;
    sortedByTurnaround.forEach((algo, i) => {
        analysis += `${i + 1}. ${algo.name}: ${algo.avgTurnaround} ms<br>`;
    });
    analysis += `</p>`;

    analysis += '<p><strong>Key Insights:</strong><br>';
    analysis += '• Preemptive algorithms (SRTF, RR) react better to varying arrival times<br>';
    analysis += '• Non-preemptive algorithms (FCFS, SJF) have less overhead but less flexibility<br>';
    analysis += '• SJF typically performs best when process information is known<br>';
    analysis += '• RR provides fairness but may increase turnaround time<br>';
    analysis += '• Choose algorithm based on system requirements (throughput vs. fairness)<br>';
    analysis += '</p>';

    return analysis;
}

function resetComparison() {
    generateProcessInputs('compare');
    document.getElementById('results').style.display = 'none';
}
