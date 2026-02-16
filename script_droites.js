document.addEventListener('DOMContentLoaded', () => {
    const MATERIAL_ID = "t8ey2dcz"; 
    
    const questions = [
        // --- 1. Droites ---
        {
            text: "Quelle est la position relative des droites (AB) et (DC) ?",
            options: ["Parallèles (Coplanaires)", "Sécantes (Coplanaires)", "Non Coplanaires"],
            correct: 0,
            feedbackCorrect: "Exact ! Elles sont parallèles et appartiennent au plan (ABCD).",
            feedbackWrong: "Regardez bien : elles ne se croisent pas et suivent la même direction."
        },
        {
            text: "Quelle est la position relative des droites (AD) et (CG) ?",
            options: ["Parallèles", "Sécantes", "Non Coplanaires"],
            correct: 2,
            feedbackCorrect: "Bravo ! Elles ne sont ni parallèles ni sécantes.",
            feedbackWrong: "Attention, elles ne sont pas dans le même plan."
        },
        {
            text: "Les droites (HF) et (AC) sont-elles coplanaires ?",
            options: ["Oui (Parallèles)", "Oui (Sécantes)", "Non (Non coplanaires)"],
            correct: 2,
            feedbackCorrect: "C'est ça. (HF) est 'en haut' et (AC) 'en bas', sans lien.",
            feedbackWrong: "Non. Imaginez un plan qui passe par (HF)... il ne contient pas (AC)."
        },

        // --- 2. Droites et Plans ---
        {
            text: "La droite (EF) et le plan (ABC) sont-ils :",
            options: ["Sécants", "Parallèles", "La droite est incluse dans le plan"],
            correct: 1, 
            feedbackCorrect: "Correct ! (EF) // (AB) et (AB) est dans le plan.",
            feedbackWrong: "Les plans (EFGH) et (ABCD) sont parallèles."
        },
        {
            text: "La droite (GC) et le plan (ABC) sont-ils :",
            options: ["Sécants", "Parallèles", "La droite est incluse dans le plan"],
            correct: 0, 
            feedbackCorrect: "Exact ! La droite coupe le plan au point C.",
            feedbackWrong: "(GC) est une arête verticale, le plan est la base."
        },
        {
            text: "La droite (DC) et le plan (ABC) sont-ils :",
            options: ["Sécants", "Parallèles", "La droite est incluse dans le plan"],
            correct: 2, 
            feedbackCorrect: "Bien vu ! (DC) fait partie du carré ABCD qui définit le plan.",
            feedbackSpecific: { 1: "Vrai, mais on peut être plus précis : la droite est INCLUSE dans le plan (ABC)." },
            feedbackWrong: "La droite (DC) est un bord de la face ABCD."
        },

        // --- 3. Points Coplanaires ---
        {
            text: "Les points A, C et H définissent-ils un plan ?",
            options: ["Oui", "Non"],
            correct: 0, 
            feedbackCorrect: "Oui ! 3 points non alignés définissent toujours un plan.",
            feedbackWrong: "Trois points forment toujours un triangle, donc un plan."
        },
        {
            text: "Les points A, C, G et E sont-ils coplanaires ?",
            options: ["Oui", "Non"],
            correct: 0, 
            feedbackCorrect: "Oui, c'est le plan diagonal (ACGE).",
            feedbackWrong: "Regardez les arêtes verticales (AE) et (CG). Elles sont parallèles."
        },
        {
            text: "La droite (EG) est-elle parallèle au plan (ABC) ?",
            options: ["Oui", "Non"],
            correct: 0, 
            feedbackCorrect: "Oui ! (EG) est dans la face du haut, parallèle à la face du bas.",
            feedbackWrong: "Le plan (ABC) est la base. (EG) est au plafond."
        },
        {
            text: "Les points A, B, G et H sont-ils coplanaires ?",
            options: ["Oui", "Non"],
            correct: 0, 
            feedbackCorrect: "Oui ! Ils forment un plan diagonal.",
            feedbackWrong: "Imaginez une coupe en diagonale du prisme."
        },
        {
            text: "Quelle est la position relative de (EH) et du plan (BCG) ?",
            options: ["Sécants", "Parallèles", "Incluse"],
            correct: 1, 
            feedbackCorrect: "Bravo. (EH) // (FG) et (FG) est dans le plan.",
            feedbackWrong: "(EH) est 'au fond à gauche', le plan est 'devant'."
        }
    ];

    let state = { currentIndex: 0, isLocked: false };

    const dom = {
        title: document.getElementById('question-title'),
        text: document.getElementById('question-text'),
        options: document.getElementById('options-container'),
        feedback: document.getElementById('feedback-message'),
        bar: document.getElementById('progress-bar'),
        nextBtn: document.getElementById('next-btn'),
        themeSwitch: document.querySelector('#checkbox'),
        scrollPanel: document.querySelector('.panel-content-scroll')
    };

    const params = {
        "appName": "3d", "width": 800, "height": 600, 
        "showToolBar": false, "showMenuBar": false, "showAlgebraInput": false, 
        "enableRightClick": false, "useBrowserForJS": true, 
        "material_id": MATERIAL_ID,
        "appletOnLoad": () => { console.log("GeoGebra chargé"); }
    };
    const applet = new GGBApplet(params, true);
    applet.inject('geogebra-container');

    dom.nextBtn.addEventListener('click', () => { 
        state.currentIndex++; 
        loadQuestion(); 
    });
    
    dom.themeSwitch.addEventListener('change', (e) => {
        document.documentElement.setAttribute('data-theme', e.target.checked ? 'light' : 'dark');
    });

    loadQuestion();

    function loadQuestion() {
        if (state.currentIndex >= questions.length) { showFinish(); return; }

        const q = questions[state.currentIndex];
        state.isLocked = false;
        
        dom.title.textContent = `Question ${state.currentIndex + 1} sur ${questions.length}`;
        setTimeout(() => {
            dom.bar.style.width = `${(state.currentIndex / questions.length) * 100}%`;
        }, 100);
        
        dom.text.textContent = q.text;
        dom.feedback.textContent = "";
        dom.nextBtn.style.display = "none";
        
        dom.options.innerHTML = "";
        q.options.forEach((opt, idx) => {
            const btn = document.createElement('button');
            btn.className = "option-btn";
            btn.textContent = opt;
            btn.onclick = () => checkAnswer(idx);
            dom.options.appendChild(btn);
        });
    }

    function checkAnswer(idx) {
        if (state.isLocked) return;
        state.isLocked = true;
        const q = questions[state.currentIndex];
        const btns = document.querySelectorAll('.option-btn');
        
        btns.forEach((b, i) => {
            b.disabled = true;
            if (i === q.correct) b.classList.add('correct');
            else if (i === idx) b.classList.add('wrong');
        });

        if (idx === q.correct) {
            dom.feedback.textContent = q.feedbackCorrect || "Correct !";
            dom.feedback.style.color = "var(--success-color)";
        } else {
            if (q.feedbackSpecific && q.feedbackSpecific[idx]) {
                dom.feedback.textContent = q.feedbackSpecific[idx];
                dom.feedback.style.color = "orange";
            } else {
                dom.feedback.textContent = q.feedbackWrong || "Incorrect.";
                dom.feedback.style.color = "var(--error-color)";
            }
        }
        dom.nextBtn.style.display = "inline-block";
        // Scroll automatique vers le bas pour voir le feedback
        dom.scrollPanel.scrollTop = dom.scrollPanel.scrollHeight;
    }

    function showFinish() {
        dom.scrollPanel.innerHTML = `
            <h2>Bravo !</h2>
            <p>Vous avez terminé cette série de questions.</p>
            <a href="index.html" class="start-button" style="text-align:center; display:block; margin-top:20px;">Retour au Menu</a>
        `;
        dom.bar.style.width = "100%";
    }
});
