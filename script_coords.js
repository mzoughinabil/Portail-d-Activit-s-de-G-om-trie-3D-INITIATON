document.addEventListener('DOMContentLoaded', () => {
    const MATERIAL_ID = "xdemwnhr"; 

    const pointsToFind = [
        { name: 'C' }, { name: 'F' }, { name: 'H' }, { name: 'G' },
        { name: 'M', mode: 'pro' }, { name: 'O', mode: 'pro' }
    ];

    const state = {
        ggbApplet: null,
        currentPointIndex: 0,
        helpUsesRemaining: 2,
        appStatus: 'LOADING',
        currentTheme: 'dark',
        score: 0
    };

    const dom = {
        html: document.documentElement,
        verifyBtn: document.getElementById('verify-btn'),
        helpBtn: document.getElementById('help-btn'),
        skipBtn: document.getElementById('skip-btn'),
        feedbackMsg: document.getElementById('feedback-message'),
        pointNameSpan: document.getElementById('point-name'),
        xInput: document.getElementById('x-coord'),
        yInput: document.getElementById('y-coord'),
        zInput: document.getElementById('z-coord'),
        helpCountSpan: document.getElementById('help-count'),
        progressBar: document.getElementById('progress-bar'),
        toggleSwitch: document.querySelector('#checkbox'),
        scrollPanel: document.querySelector('.panel-content-scroll')
    };
    const allButtons = [dom.verifyBtn, dom.helpBtn, dom.skipBtn];

    const sleep = ms => new Promise(res => setTimeout(res, ms));

    const setAppStatus = (newStatus) => {
        state.appStatus = newStatus;
        const isBusy = newStatus !== 'WAITING_FOR_INPUT';
        allButtons.forEach(btn => btn.disabled = isBusy);
        if (!isBusy && state.helpUsesRemaining > 0) {
            dom.helpBtn.disabled = false;
        }
    };

    dom.verifyBtn.addEventListener('click', handleVerification);
    dom.helpBtn.addEventListener('click', handleHelp);
    dom.skipBtn.addEventListener('click', handleSkip);
    dom.toggleSwitch.addEventListener('change', handleThemeSwitch);

    async function handleVerification() {
        if (state.appStatus !== 'WAITING_FOR_INPUT') return;
        setAppStatus('TRANSITIONING');

        const userCoords = { x: parseFloat(dom.xInput.value), y: parseFloat(dom.yInput.value), z: parseFloat(dom.zInput.value) };
        if (Object.values(userCoords).some(isNaN)) {
            showFeedback("Veuillez entrer des nombres valides.", "orange");
            setAppStatus('WAITING_FOR_INPUT');
            return;
        }

        const currentPoint = pointsToFind[state.currentPointIndex];
        const pointName = currentPoint.name;
        const correctCoords = { 
            x: state.ggbApplet.getXcoord(pointName), 
            y: state.ggbApplet.getYcoord(pointName), 
            z: state.ggbApplet.getZcoord(pointName) 
        };
        
        const isCorrect = userCoords.x === correctCoords.x && userCoords.y === correctCoords.y && userCoords.z === correctCoords.z;

        if (state.ggbApplet.exists('P_temp')) state.ggbApplet.deleteObject('P_temp');

        if (isCorrect) {
            showFeedback("Correct ! Excellent travail.", 'var(--success-color)');
            state.score++;
            const originalSize = state.ggbApplet.getPointSize(pointName);
            state.ggbApplet.setAnimating(pointName, true);
            state.ggbApplet.setPointSize(pointName, 9);
            state.ggbApplet.setColor(pointName, 0, 255, 0);
            await sleep(1200);
            state.ggbApplet.setAnimating(pointName, false);
            state.ggbApplet.setPointSize(pointName, originalSize);
            state.ggbApplet.setColor(pointName, 0, 0, 255);
            await moveToNextStep();
        } else {
            showFeedback("Réponse incorrecte. Réessayez ou utilisez le bouton Aide.", 'var(--error-color)');
            state.ggbApplet.evalCommand(`P_temp = (${userCoords.x}, ${userCoords.y}, ${userCoords.z})`);
            state.ggbApplet.setColor('P_temp', 255, 0, 0);
            state.ggbApplet.setLabelVisible('P_temp', false);
            setAppStatus('WAITING_FOR_INPUT');
        }
    }

    async function moveToNextStep() {
        state.currentPointIndex++;
        updateProgressBar();

        if (state.currentPointIndex >= pointsToFind.length) {
            showFinishPage();
            return;
        }

        const isProTransition = pointsToFind[state.currentPointIndex].mode === 'pro' && (!pointsToFind[state.currentPointIndex - 1].mode || pointsToFind[state.currentPointIndex - 1].mode !== 'pro');
        if (isProTransition) {
            state.currentTheme = 'pro';
            dom.html.setAttribute('data-theme', state.currentTheme);
            dom.toggleSwitch.disabled = true;
            showFeedback("Excellent ! Passage au Mode Pro !", 'var(--success-color-pro)');
            state.helpUsesRemaining = 1;
            updateHelpButton();
            await sleep(2000);
        }

        updateActivityUI();
        setAppStatus('WAITING_FOR_INPUT');
    }

    function handleHelp() {
        if (state.appStatus !== 'WAITING_FOR_INPUT' || state.helpUsesRemaining <= 0) return;
        state.helpUsesRemaining--;
        const pointName = pointsToFind[state.currentPointIndex].name;
        dom.xInput.value = state.ggbApplet.getXcoord(pointName);
        dom.yInput.value = state.ggbApplet.getYcoord(pointName);
        dom.zInput.value = state.ggbApplet.getZcoord(pointName);
        showFeedback("Voici la réponse. Essayez de la comprendre.", 'var(--accent-color)');
        updateHelpButton();
    }
    
    async function handleSkip() {
        if (state.appStatus !== 'WAITING_FOR_INPUT') return;
        setAppStatus('TRANSITIONING');
        showFeedback(`Le point ${pointsToFind[state.currentPointIndex].name} a été passé.`, 'orange');
        await sleep(1200);
        await moveToNextStep();
    }

    function handleThemeSwitch(e) {
        state.currentTheme = e.target.checked ? 'light' : 'dark';
        dom.html.setAttribute('data-theme', state.currentTheme);
    }

    function updateActivityUI() {
        const point = pointsToFind[state.currentPointIndex];
        dom.pointNameSpan.textContent = point.name;
        if (point.mode === 'pro') dom.pointNameSpan.innerHTML = `Mode Pro : ${point.name}`;
        dom.xInput.value = ''; dom.yInput.value = ''; dom.zInput.value = '';
        dom.xInput.focus();
        showFeedback('', 'white');
    }

    function updateHelpButton() {
        dom.helpCountSpan.textContent = state.helpUsesRemaining;
        dom.helpBtn.disabled = state.helpUsesRemaining <= 0;
    }

    function updateProgressBar() {
        const progress = (state.currentPointIndex / pointsToFind.length) * 100;
        dom.progressBar.style.width = `${progress}%`;
    }

    function showFeedback(message, color) {
        dom.feedbackMsg.textContent = message;
        dom.feedbackMsg.style.color = color;
    }

    function showFinishPage() {
        dom.scrollPanel.innerHTML = `
            <div style="text-align: center;">
                <h2 style="color: var(--success-color-pro); font-size: 2rem; margin-bottom: 1rem;">Félicitations !</h2>
                <div style="font-size: 4rem; margin: 1rem 0;">🏆</div>
                <p style="font-size: 1.2rem; margin-bottom: 2rem;">
                    Vous avez trouvé tous les points.<br>
                    Score final : <strong>${state.score} / ${pointsToFind.length}</strong>
                </p>
                <a href="index.html" class="start-button" style="display: inline-block; text-decoration: none;">Retour au Menu</a>
            </div>
        `;
        dom.progressBar.style.width = "100%";
    }

    const params = {
        "appName": "3d", "width": 800, "height": 600, 
        "showToolBar": false, "showMenuBar": false, "showAlgebraInput": false, 
        "enableRightClick": false, "useBrowserForJS": true, 
        "material_id": MATERIAL_ID,
        "appletOnLoad": function(api) {
            console.log("Applet GeoGebra chargée !");
            state.ggbApplet = api;
            setAppStatus('WAITING_FOR_INPUT');
        }
    };
    
    dom.toggleSwitch.checked = false;
    dom.html.setAttribute('data-theme', state.currentTheme);
    updateActivityUI();
    updateHelpButton();
    updateProgressBar();
    setAppStatus('LOADING');

    const applet = new GGBApplet(params, true);
    applet.inject('geogebra-container');
});
