document.addEventListener('DOMContentLoaded', () => {
    // -------------------------------------------------------------
    // DOM ELEMENTS
    // -------------------------------------------------------------
    const htmlElement = document.documentElement;
    const themeToggleBtn = document.getElementById('theme-toggle');
    const form = document.getElementById('registration-form');
    
    // Step navigation buttons
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    const editBtn = document.getElementById('edit-btn');
    const submitBtn = document.getElementById('submit-btn');
    
    // Step sections
    const steps = [
        document.getElementById('step-1-content'),
        document.getElementById('step-2-content'),
        document.getElementById('step-3-content'),
        document.getElementById('step-4-content')
    ];
    
    // Step indicators and progress fill
    const stepIndicators = document.querySelectorAll('.step-indicator');
    const progressFill = document.getElementById('progress-bar-fill');
    
    // Form Inputs
    const fullNameInput = document.getElementById('full-name');
    const ageInput = document.getElementById('age');
    const genderInputs = document.getElementsByName('gender');
    const citySelect = document.getElementById('city');
    const tradingStyleSelect = document.getElementById('trading-style');
    const tradingLevelSelect = document.getElementById('trading-level');
    const marketCheckboxes = document.getElementsByName('markets');
    const motivationTextarea = document.getElementById('motivation');
    const confirmCheck = document.getElementById('confirm-check');
    
    // Summary Fields
    const recapName = document.getElementById('recap-name');
    const recapAge = document.getElementById('recap-age');
    const recapGender = document.getElementById('recap-gender');
    const recapCity = document.getElementById('recap-city');
    const recapStyle = document.getElementById('recap-style');
    const recapLevel = document.getElementById('recap-level');
    const recapMarkets = document.getElementById('recap-markets');
    const recapMotivation = document.getElementById('recap-motivation');

    // State Variables
    let currentStep = 1;
    const totalSteps = 4;

    // -------------------------------------------------------------
    // THEME MANAGEMENT (LIGHT / DARK MODE)
    // -------------------------------------------------------------
    const savedTheme = localStorage.getItem('theme') || 'dark';
    htmlElement.setAttribute('data-theme', savedTheme);
    
    themeToggleBtn.addEventListener('click', () => {
        const currentTheme = htmlElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        htmlElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
    });

    // -------------------------------------------------------------
    // LOCALSTORAGE PERSISTENCE (AUTO-SAVE / LOAD)
    // -------------------------------------------------------------
    const STORAGE_KEY = 'tradeko_form_draft';

    // Save current form state to localStorage
    function saveFormDraft() {
        const selectedGender = Array.from(genderInputs).find(r => r.checked)?.value || '';
        const selectedMarkets = Array.from(marketCheckboxes).filter(c => c.checked).map(c => c.value);
        
        const draftData = {
            fullName: fullNameInput.value,
            age: ageInput.value,
            gender: selectedGender,
            city: citySelect.value,
            tradingStyle: tradingStyleSelect.value,
            tradingLevel: tradingLevelSelect.value,
            markets: selectedMarkets,
            motivation: motivationTextarea.value,
            confirmCheck: confirmCheck.checked
        };
        
        localStorage.setItem(STORAGE_KEY, JSON.stringify(draftData));
    }

    // Restore form values from localStorage
    function loadFormDraft() {
        const savedDataString = localStorage.getItem(STORAGE_KEY);
        if (!savedDataString) return;
        
        try {
            const data = JSON.parse(savedDataString);
            
            if (data.fullName !== undefined) fullNameInput.value = data.fullName;
            if (data.age !== undefined) ageInput.value = data.age;
            
            if (data.gender) {
                const radio = Array.from(genderInputs).find(r => r.value === data.gender);
                if (radio) radio.checked = true;
            }

            if (data.city !== undefined) citySelect.value = data.city;
            
            if (data.tradingStyle !== undefined) tradingStyleSelect.value = data.tradingStyle;
            if (data.tradingLevel !== undefined) tradingLevelSelect.value = data.tradingLevel;
            
            if (data.markets && Array.isArray(data.markets)) {
                marketCheckboxes.forEach(cb => {
                    cb.checked = data.markets.includes(cb.value);
                });
            }
            
            if (data.motivation !== undefined) motivationTextarea.value = data.motivation;
            if (data.confirmCheck !== undefined) confirmCheck.checked = data.confirmCheck;
            
        } catch (e) {
            console.error("Erreur lors de la lecture de la sauvegarde automatique :", e);
        }
    }

    // Bind event listeners for real-time saving
    const inputsToWatch = [fullNameInput, ageInput, citySelect, tradingStyleSelect, tradingLevelSelect, motivationTextarea, confirmCheck];
    inputsToWatch.forEach(input => {
        input.addEventListener('input', saveFormDraft);
        input.addEventListener('change', saveFormDraft);
    });
    
    genderInputs.forEach(radio => {
        radio.addEventListener('change', saveFormDraft);
    });
    
    marketCheckboxes.forEach(cb => {
        cb.addEventListener('change', saveFormDraft);
    });

    // Load form draft on init
    loadFormDraft();

    // -------------------------------------------------------------
    // INPUT VALIDATION LOGIC
    // -------------------------------------------------------------
    
    // Help helper function to set error styling
    function toggleError(inputElement, errorElementId, isError) {
        const formGroup = inputElement.closest('.form-group');
        if (isError) {
            formGroup.classList.add('has-error');
        } else {
            formGroup.classList.remove('has-error');
        }
    }

    // Validates Step 1: Full name, Age, Gender
    function validateStep1() {
        let isValid = true;
        
        // Full Name Validation
        if (!fullNameInput.value.trim()) {
            toggleError(fullNameInput, 'error-full-name', true);
            isValid = false;
        } else {
            toggleError(fullNameInput, 'error-full-name', false);
        }
        
        // Age Validation (Required and >= 18)
        const ageVal = parseInt(ageInput.value, 10);
        if (isNaN(ageVal) || ageVal < 18 || ageVal > 100) {
            toggleError(ageInput, 'error-age', true);
            isValid = false;
        } else {
            toggleError(ageInput, 'error-age', false);
        }
        
        // Gender Validation
        const genderSelected = Array.from(genderInputs).some(r => r.checked);
        if (!genderSelected) {
            toggleError(genderInputs[0], 'error-gender', true);
            isValid = false;
        } else {
            toggleError(genderInputs[0], 'error-gender', false);
        }

        // City Validation
        if (!citySelect.value) {
            toggleError(citySelect, 'error-city', true);
            isValid = false;
        } else {
            toggleError(citySelect, 'error-city', false);
        }
        
        return isValid;
    }

    // Validates Step 2: Trading Style, Trading Level, Markets
    function validateStep2() {
        let isValid = true;
        
        // Trading Style
        if (!tradingStyleSelect.value) {
            toggleError(tradingStyleSelect, 'error-trading-style', true);
            isValid = false;
        } else {
            toggleError(tradingStyleSelect, 'error-trading-style', false);
        }
        
        // Trading Level
        if (!tradingLevelSelect.value) {
            toggleError(tradingLevelSelect, 'error-trading-level', true);
            isValid = false;
        } else {
            toggleError(tradingLevelSelect, 'error-trading-level', false);
        }
        
        // Markets checkbox selection (At least one)
        const marketSelected = Array.from(marketCheckboxes).some(cb => cb.checked);
        if (!marketSelected) {
            toggleError(document.getElementById('markets-checkbox-group'), 'error-markets', true);
            isValid = false;
        } else {
            toggleError(document.getElementById('markets-checkbox-group'), 'error-markets', false);
        }
        
        return isValid;
    }

    // Validates Step 3: Terms Checkbox
    function validateStep3() {
        let isValid = true;
        
        // Confirm Check
        if (!confirmCheck.checked) {
            toggleError(confirmCheck, 'error-confirm-check', true);
            isValid = false;
        } else {
            toggleError(confirmCheck, 'error-confirm-check', false);
        }
        
        return isValid;
    }

    // Master function directing validation by step
    function validateStep(step) {
        if (step === 1) return validateStep1();
        if (step === 2) return validateStep2();
        if (step === 3) return validateStep3();
        return true; // Step 4 (recap) is read-only
    }

    // -------------------------------------------------------------
    // PROGRESS / NAVIGATION ENGINE
    // -------------------------------------------------------------
    
    // Updates UI step contents, buttons visibility and progress bar
    function updateStepUI() {
        // Show active content, hide others
        steps.forEach((stepContent, index) => {
            if (index + 1 === currentStep) {
                stepContent.classList.add('active');
            } else {
                stepContent.classList.remove('active');
            }
        });
        
        // Update Step indicators (Active and Completed states)
        stepIndicators.forEach((indicator, index) => {
            const stepNum = index + 1;
            indicator.classList.remove('active', 'completed');
            
            if (stepNum === currentStep) {
                indicator.classList.add('active');
            } else if (stepNum < currentStep) {
                indicator.classList.add('completed');
            }
        });
        
        // Adjust the linear progress bar percentage
        // 4 steps = 25%, 50%, 75%, 100%
        const fillPercentage = (currentStep / totalSteps) * 100;
        progressFill.style.width = `${fillPercentage}%`;
        
        // Button visibility logic
        if (currentStep === 1) {
            prevBtn.style.display = 'none';
            editBtn.style.display = 'none';
            nextBtn.style.display = 'inline-flex';
            submitBtn.style.display = 'none';
        } else if (currentStep === 2 || currentStep === 3) {
            prevBtn.style.display = 'inline-flex';
            editBtn.style.display = 'none';
            nextBtn.style.display = 'inline-flex';
            submitBtn.style.display = 'none';
        } else if (currentStep === 4) {
            prevBtn.style.display = 'none';
            editBtn.style.display = 'inline-flex'; // Lets user edit back
            nextBtn.style.display = 'none';
            submitBtn.style.display = 'inline-flex'; // Final whatsapp trigger
            
            // Build Recap data visual details
            generateRecap();
        }
    }

    // Builds the step 4 summary text inputs dynamically
    function generateRecap() {
        recapName.textContent = fullNameInput.value || '-';
        recapAge.textContent = `${ageInput.value} ans` || '-';
        recapGender.textContent = Array.from(genderInputs).find(r => r.checked)?.value || '-';
        recapCity.textContent = citySelect.value || '-';
        recapStyle.textContent = tradingStyleSelect.value || '-';
        recapLevel.textContent = tradingLevelSelect.value || '-';
        
        const activeMarkets = Array.from(marketCheckboxes).filter(cb => cb.checked).map(cb => cb.value);
        recapMarkets.textContent = activeMarkets.join(', ') || '-';
        
        const motivationVal = motivationTextarea.value.trim();
        if (motivationVal) {
            recapMotivation.textContent = `"${motivationVal}"`;
            recapMotivation.closest('.recap-row').style.display = 'flex';
        } else {
            recapMotivation.closest('.recap-row').style.display = 'none';
        }
    }

    // Next button logic
    nextBtn.addEventListener('click', () => {
        if (validateStep(currentStep)) {
            currentStep++;
            updateStepUI();
            
            // Smoothly scroll form header into view
            document.getElementById('enrollment').scrollIntoView({ behavior: 'smooth' });
        }
    });

    // Previous button logic
    prevBtn.addEventListener('click', () => {
        if (currentStep > 1) {
            currentStep--;
            updateStepUI();
            document.getElementById('enrollment').scrollIntoView({ behavior: 'smooth' });
        }
    });

    // Edit button on Recap step: goes back to step 1
    editBtn.addEventListener('click', () => {
        currentStep = 1;
        updateStepUI();
        document.getElementById('enrollment').scrollIntoView({ behavior: 'smooth' });
    });

    // -------------------------------------------------------------
    // WHATSAPP INTEGRATION & FORM SUBMISSION
    // -------------------------------------------------------------
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Final sanity check validation
        if (!validateStep1() || !validateStep2() || !validateStep3()) {
            currentStep = 1;
            updateStepUI();
            return;
        }
        
        // Capture final clean inputs
        const fullName = fullNameInput.value.trim();
        const age = ageInput.value.trim();
        const gender = Array.from(genderInputs).find(r => r.checked)?.value || '';
        const city = citySelect.value;
        const tradingStyle = tradingStyleSelect.value;
        const tradingLevel = tradingLevelSelect.value;
        const activeMarkets = Array.from(marketCheckboxes).filter(cb => cb.checked).map(cb => cb.value).join(', ');
        
        // Construct pre-filled WhatsApp message matching exact required template
        const whatsappMessage = 
`Bonjour,

Je souhaite intégrer la Communauté Privée des Traders Congolais.

Nom complet : ${fullName}
Âge : ${age}
Sexe : ${gender}
Ville : ${city}
Style de trading : ${tradingStyle}
Niveau en trading : ${tradingLevel}
Marchés tradés : ${activeMarkets}

Je confirme vouloir rejoindre la communauté et effectuer le paiement unique de 2000 XAF donnant accès à vie.

Merci de m'indiquer la procédure de paiement.`;

        // URL encode parameters
        const encodedMessage = encodeURIComponent(whatsappMessage);
        const whatsappUrl = `https://wa.me/242067108877?text=${encodedMessage}`;
        
        // Clear draft from localStorage on success submission to avoid stale data
        localStorage.removeItem(STORAGE_KEY);
        
        // Perform redirection
        window.location.href = whatsappUrl;
    });

    // Initialize UI layout on script load
    updateStepUI();
});
