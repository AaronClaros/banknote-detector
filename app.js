/**
 * Detector Billetes Demonetizados Bolivia
 * Main Application JavaScript
 * 
 * Features:
 * - Camera access with getUserMedia API
 * - OCR using Tesseract.js v5 for serial number recognition
 * - Image preprocessing for better OCR accuracy
 * - Client-side demonetization checking
 * - Offline functionality via Service Worker
 */

// ============================================
// DEMONETIZED SERIAL RANGES DATABASE
// ============================================

const demonetizedRanges = {
    10: [ // Bs 10 - Blue
        [77100001, 77550000],
        [78000001, 78450000],
        [78900001, 96350000],
        [96350001, 96800000],
        [96800001, 97250000],
        [98150001, 98600000],
        [104900001, 105350000],
        [105350001, 105800000],
        [106700001, 107150000],
        [107600001, 108050000],
        [108350001, 108500000],
        [109400001, 109850000]
    ],
    20: [ // Bs 20 - Orange
        [87280145, 91646549],
        [96650001, 97100000],
        [99800001, 100250000],
        [100250001, 100700000],
        [109250001, 109700000],
        [110600001, 111050000],
        [111050001, 111500000],
        [111950001, 112400000],
        [112400001, 112850000],
        [112850001, 113300000],
        [114200001, 114650000],
        [114650001, 115100000],
        [115100001, 115550000],
        [118700001, 119150000],
        [119150001, 119600000],
        [120500001, 120950000]
    ],
    50: [ // Bs 50 - Purple
        [67250001, 67700000],
        [69050001, 69500000],
        [69500001, 69950000],
        [69950001, 70400000],
        [70400001, 70850000],
        [70850001, 71300000],
        [76310012, 85139995],
        [86400001, 86850000],
        [90900001, 91350000],
        [91800001, 92250000]
    ]
};

// ============================================
// APP STATE
// ============================================

const appState = {
    stream: null,
    isScanning: false,
    tesseractWorker: null,
    facingMode: 'environment', // 'environment' = rear camera, 'user' = front camera
    torchEnabled: false,
    lastScanTime: 0,
    scanCooldown: 2000, // Minimum time between scans (ms)
    retryCount: 0,
    maxRetries: 3,
    selectedDenomination: null, // User-selected denomination (10, 20, 50)
    currentMode: 'scan' // 'scan' or 'manual'
};

// ============================================
// DOM ELEMENTS
// ============================================

const elements = {
    // Camera elements
    video: document.getElementById('camera-video'),
    canvas: document.getElementById('capture-canvas'),
    cameraError: document.getElementById('camera-error'),
    
    // Buttons
    scanBtn: document.getElementById('scan-btn'),
    toggleCameraBtn: document.getElementById('toggle-camera-btn'),
    torchBtn: document.getElementById('torch-btn'),
    newScanBtn: document.getElementById('new-scan-btn'),
    
    // Denomination selector
    denominationButtons: document.querySelectorAll('.btn-denomination'),
    
    // Mode toggle
    modeToggle: document.getElementById('mode-toggle'),
    modeIcon: document.getElementById('mode-icon'),
    modeText: document.getElementById('mode-text'),
    
    // Sections
    scanSection: document.getElementById('scan-section'),
    manualSectionView: document.getElementById('manual-section-view'),
    
    // Status and results
    scanStatus: document.getElementById('scan-status'),
    resultSection: document.getElementById('result-section'),
    resultCard: document.getElementById('result-card'),
    resultIcon: document.getElementById('result-icon'),
    resultTitle: document.getElementById('result-title'),
    resultDenomination: document.getElementById('result-denomination'),
    resultSerial: document.getElementById('result-serial'),
    resultMessage: document.getElementById('result-message'),
    
    // Manual form
    manualForm: document.getElementById('manual-form'),
    manualDenomination: document.getElementById('manual-denomination'),
    manualSerial: document.getElementById('manual-serial'),
    
    // Install prompt
    installPrompt: document.getElementById('install-prompt'),
    installBtn: document.getElementById('install-btn'),
    installDismiss: document.getElementById('install-dismiss'),
    
    // Help modal
    helpModal: document.getElementById('help-modal'),
    helpBtn: document.getElementById('help-btn'),
    helpClose: document.getElementById('help-close'),
    
    // Update notification
    updateNotification: document.getElementById('update-notification'),
    updateBtn: document.getElementById('update-btn'),
    
    // Offline indicator
    offlineIndicator: document.getElementById('offline-indicator')
};

// ============================================
// INITIALIZATION
// ============================================

/**
 * Initialize the application
 */
async function initApp() {
    console.log('[App] Initializing...');
    
    // Register service worker
    registerServiceWorker();
    
    // Initialize camera
    await initCamera();
    
    // Initialize Tesseract worker
    await initTesseract();
    
    // Set up event listeners
    setupEventListeners();
    
    // Check for install prompt
    checkInstallPrompt();
    
    // Update offline indicator
    updateOfflineIndicator();
    
    // Check for app updates
    checkForUpdates();
    
    console.log('[App] Initialization complete');
}

/**
 * Register Service Worker
 */
function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('sw.js')
            .then((registration) => {
                console.log('[App] Service Worker registered:', registration.scope);
                
                // Check for updates
                registration.addEventListener('updatefound', () => {
                    const newWorker = registration.installing;
                    newWorker.addEventListener('statechange', () => {
                        if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                            console.log('[App] New version available');
                        }
                    });
                });
            })
            .catch((error) => {
                console.error('[App] Service Worker registration failed:', error);
            });
    } else {
        console.log('[App] Service Worker not supported');
    }
}

/**
 * Initialize camera access
 */
async function initCamera() {
    console.log('[App] Initializing camera...');
    
    try {
        // Stop any existing stream
        if (appState.stream) {
            appState.stream.getTracks().forEach(track => track.stop());
        }
        
        // Get camera stream with optimal settings for document scanning
        const constraints = {
            video: {
                facingMode: appState.facingMode,
                width: { ideal: 1920 },
                height: { ideal: 1080 },
                focusMode: 'continuous'
            },
            audio: false
        };
        
        appState.stream = await navigator.mediaDevices.getUserMedia(constraints);
        elements.video.srcObject = appState.stream;
        
        // Wait for video to be ready
        await new Promise((resolve) => {
            elements.video.onloadedmetadata = () => {
                resolve();
            };
        });
        
        // Hide error message
        elements.cameraError.classList.add('hidden');
        elements.video.classList.remove('hidden');
        
        console.log('[App] Camera initialized successfully');
        console.log('[App] Video dimensions:', elements.video.videoWidth, 'x', elements.video.videoHeight);
        
    } catch (error) {
        console.error('[App] Camera initialization failed:', error);
        showCameraError();
    }
}

/**
 * Show camera error message
 */
function showCameraError() {
    elements.cameraError.classList.remove('hidden');
    elements.video.classList.add('hidden');
}

/**
 * Initialize Tesseract OCR worker
 */
async function initTesseract() {
    console.log('[App] Initializing Tesseract...');
    
    try {
        // Create worker with Spanish language and better settings
        appState.tesseractWorker = await Tesseract.createWorker('spa', 1, {
            logger: m => {
                console.log('[Tesseract]', m);
                if (m.status === 'recognizing text') {
                    updateScanStatus(`Analizando... ${Math.round(m.progress * 100)}%`);
                }
            }
        });
        
        // Set OCR parameters for better number recognition
        await appState.tesseractWorker.setParameters({
            tessedit_char_whitelist: '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz ',
            preserve_interword_spaces: '1',
        });
        
        console.log('[App] Tesseract initialized successfully');
    } catch (error) {
        console.error('[App] Tesseract initialization failed:', error);
        updateScanStatus('Error al cargar OCR');
    }
}

/**
 * Set up event listeners
 */
function setupEventListeners() {
    // Scan button
    elements.scanBtn.addEventListener('click', handleScan);
    
    // Toggle camera button
    elements.toggleCameraBtn.addEventListener('click', toggleCamera);
    
    // Torch button
    elements.torchBtn.addEventListener('click', toggleTorch);
    
    // New scan button
    elements.newScanBtn.addEventListener('click', resetScan);
    
    // Denomination buttons
    elements.denominationButtons.forEach(btn => {
        btn.addEventListener('click', () => selectDenomination(btn));
    });
    
    // Mode toggle
    elements.modeToggle.addEventListener('click', toggleMode);
    
    // Help modal
    elements.helpBtn.addEventListener('click', showHelpModal);
    elements.helpClose.addEventListener('click', hideHelpModal);
    elements.helpModal.addEventListener('click', (e) => {
        if (e.target === elements.helpModal) hideHelpModal();
    });
    
    // Update button
    elements.updateBtn.addEventListener('click', updateApp);
    
    // Manual form
    elements.manualForm.addEventListener('submit', handleManualSubmit);
    
    // Install prompt
    elements.installDismiss.addEventListener('click', dismissInstallPrompt);
    
    // Network status
    window.addEventListener('online', updateOfflineIndicator);
    window.addEventListener('offline', updateOfflineIndicator);
    
    // Handle beforeinstallprompt
    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        window.deferredPrompt = e;
        showInstallPrompt();
    });
    
    // Handle app installed
    window.addEventListener('appinstalled', () => {
        window.deferredPrompt = null;
        hideInstallPrompt();
        console.log('[App] PWA was installed');
    });
}

// ============================================
// CAMERA FUNCTIONS
// ============================================

/**
 * Toggle between front and rear camera
 */
async function toggleCamera() {
    appState.facingMode = appState.facingMode === 'environment' ? 'user' : 'environment';
    await initCamera();
}

/**
 * Toggle torch/flashlight if available
 */
async function toggleTorch() {
    if (!appState.stream) return;
    
    const track = appState.stream.getVideoTracks()[0];
    
    try {
        const capabilities = track.getCapabilities();
        
        if (capabilities.torch) {
            appState.torchEnabled = !appState.torchEnabled;
            await track.applyConstraints({
                advanced: [{ torch: appState.torchEnabled }]
            });
            
            // Update button appearance
            elements.torchBtn.classList.toggle('active', appState.torchEnabled);
            console.log('[App] Torch:', appState.torchEnabled ? 'ON' : 'OFF');
        } else {
            console.log('[App] Torch not supported on this device');
            alert('Linterna no soportada en este dispositivo');
        }
    } catch (error) {
        console.error('[App] Torch toggle failed:', error);
    }
}

/**
 * Toggle between scan and manual modes
 */
function toggleMode() {
    if (appState.currentMode === 'scan') {
        // Switch to manual mode
        appState.currentMode = 'manual';
        elements.scanSection.classList.add('hidden');
        elements.manualSectionView.classList.remove('hidden');
        elements.modeIcon.textContent = '⌨️';
        elements.modeText.textContent = 'Manual';
        
        // Pause camera when switching to manual
        if (appState.stream) {
            appState.stream.getTracks().forEach(track => track.enabled = false);
        }
    } else {
        // Switch to scan mode
        appState.currentMode = 'scan';
        elements.manualSectionView.classList.add('hidden');
        elements.scanSection.classList.remove('hidden');
        elements.modeIcon.textContent = '📷';
        elements.modeText.textContent = 'Escanear';
        
        // Resume camera when switching to scan
        if (appState.stream) {
            appState.stream.getTracks().forEach(track => track.enabled = true);
        } else {
            initCamera();
        }
    }
    
    console.log('[App] Mode switched to:', appState.currentMode);
}

/**
 * Show help modal
 */
function showHelpModal() {
    elements.helpModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
}

/**
 * Hide help modal
 */
function hideHelpModal() {
    elements.helpModal.classList.add('hidden');
    document.body.style.overflow = '';
}

/**
 * Update app to new version
 */
async function updateApp() {
    if ('serviceWorker' in navigator) {
        const registration = await navigator.serviceWorker.ready;
        
        // Check for updates
        registration.update().then(() => {
            console.log('[App] Checking for updates...');
            
            // Listen for updatefound event
            registration.addEventListener('updatefound', () => {
                const newWorker = registration.installing;
                
                newWorker.addEventListener('statechange', () => {
                    if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                        // New version available
                        console.log('[App] New version found, activating...');
                        
                        // Skip waiting and activate new worker
                        newWorker.postMessage('skipWaiting');
                        
                        // Reload page to use new version
                        window.location.reload();
                    }
                });
            });
            
            // Hide update notification
            elements.updateNotification.classList.add('hidden');
        });
    }
}

/**
 * Check for app updates
 */
function checkForUpdates() {
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.ready.then((registration) => {
            // Check for updates every hour
            setInterval(() => {
                registration.update().then(() => {
                    console.log('[App] Checked for updates');
                });
            }, 3600000); // 1 hour
            
            // Listen for updatefound event
            registration.addEventListener('updatefound', () => {
                const newWorker = registration.installing;
                
                newWorker.addEventListener('statechange', () => {
                    if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                        // New version available
                        console.log('[App] New version available');
                        elements.updateNotification.classList.remove('hidden');
                    }
                });
            });
        });
    }
}

/**
 * Select denomination for scanning
 */
function selectDenomination(button) {
    const value = parseInt(button.dataset.value, 10);
    
    // Toggle selection
    if (appState.selectedDenomination === value) {
        // Deselect if already selected
        appState.selectedDenomination = null;
        button.classList.remove('active');
        console.log('[App] Denomination deselected');
    } else {
        // Select new denomination
        appState.selectedDenomination = value;
        
        // Update UI
        elements.denominationButtons.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        
        console.log('[App] Denomination selected: Bs', value);
    }
}

/**
 * Get selected denomination (user choice or auto-detected)
 */
function getSelectedDenomination() {
    return appState.selectedDenomination;
}

// ============================================
// OCR AND SCANNING
// ============================================

/**
 * Handle scan button click
 */
async function handleScan() {
    // Check cooldown
    const now = Date.now();
    if (now - appState.lastScanTime < appState.scanCooldown) {
        return;
    }
    appState.lastScanTime = now;
    
    // Check if Tesseract is ready
    if (!appState.tesseractWorker) {
        alert('El sistema de OCR no está listo. Usa el modo manual.');
        return;
    }
    
    // Reset retry count
    appState.retryCount = 0;
    
    // Show scanning status
    showScanningStatus();
    
    // Start scanning process
    await performScan();
}

/**
 * Perform scan with retry logic
 */
async function performScan() {
    try {
        // Capture frame and process
        const result = await processFrame();
        
        if (result) {
            showResult(result);
            appState.retryCount = 0;
        } else {
            // Retry if we haven't reached max retries
            if (appState.retryCount < appState.maxRetries) {
                appState.retryCount++;
                console.log(`[App] Retry ${appState.retryCount}/${appState.maxRetries}`);
                updateScanStatus(`Reintentando... (${appState.retryCount}/${appState.maxRetries})`);
                setTimeout(performScan, 500);
            } else {
                showScanError('No se pudo detectar el número de serie. Intenta de nuevo o usa el modo manual.');
                appState.retryCount = 0;
            }
        }
    } catch (error) {
        console.error('[App] Scan failed:', error);
        showScanError('Error durante el escaneo. Intenta de nuevo.');
        appState.retryCount = 0;
    }
}

/**
 * Preprocess image for better OCR
 */
function preprocessImage(canvas) {
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    
    // Get image data
    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;
    
    // Convert to grayscale and increase contrast
    for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        
        // Grayscale
        let gray = 0.299 * r + 0.587 * g + 0.114 * b;
        
        // Increase contrast
        const contrast = 1.5;
        const intercept = 128 * (1 - contrast);
        gray = contrast * gray + intercept;
        
        // Clamp values
        gray = Math.max(0, Math.min(255, gray));
        
        data[i] = gray;
        data[i + 1] = gray;
        data[i + 2] = gray;
    }
    
    // Put processed image back
    ctx.putImageData(imageData, 0, 0);
    
    return canvas;
}

/**
 * Capture video frame and run OCR
 */
async function processFrame() {
    const video = elements.video;
    const canvas = elements.canvas;
    const ctx = canvas.getContext('2d');
    
    // Set canvas dimensions to match video
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    
    console.log('[App] Processing frame:', canvas.width, 'x', canvas.height);
    
    // Draw video frame to canvas
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    // Preprocess image for better OCR
    preprocessImage(canvas);
    
    // Get image data as base64
    const imageData = canvas.toDataURL('image/jpeg', 0.95);
    
    console.log('[App] Running OCR...');
    updateScanStatus('Analizando...');
    
    try {
        // Run OCR
        const { data: { text } } = await appState.tesseractWorker.recognize(imageData);
        
        console.log('[App] OCR Raw Result:', text);
        logDebug('OCR Raw: ' + text);
        
        // Parse results
        const serialNumber = parseSerialNumber(text);
        const detectedDenomination = parseDenomination(text);
        const selectedDenomination = getSelectedDenomination();
        
        // Use selected denomination if available, otherwise use detected
        const denomination = selectedDenomination || detectedDenomination;
        
        console.log('[App] Parsed - Serial:', serialNumber, 'Detected Denom:', detectedDenomination, 'Selected Denom:', selectedDenomination);
        logDebug('Serial: ' + serialNumber + ' | Detected: ' + detectedDenomination + ' | Selected: ' + selectedDenomination);
        
        // If we have serial and denomination (either detected or selected), check demonetization
        if (serialNumber && denomination) {
            const isDemo = isDemonetized(denomination, serialNumber);
            return {
                denomination,
                serialNumber,
                isDemonetized: isDemo,
                rawText: text
            };
        }
        
        // If we only have serial, try to determine denomination
        if (serialNumber) {
            // If user selected a denomination, use that
            if (selectedDenomination) {
                const isDemo = isDemonetized(selectedDenomination, serialNumber);
                return {
                    denomination: selectedDenomination,
                    serialNumber,
                    isDemonetized: isDemo,
                    rawText: text
                };
            }
            
            // Otherwise, try each denomination
            for (const denom of [10, 20, 50]) {
                if (isDemonetized(denom, serialNumber)) {
                    return {
                        denomination: denom,
                        serialNumber,
                        isDemonetized: true,
                        rawText: text
                    };
                }
            }
            
            // Not demonetized in any denomination - assume Bs 10 (most common)
            return {
                denomination: 10,
                serialNumber,
                isDemonetized: false,
                rawText: text
            };
        }
        
        return null;
    } catch (error) {
        console.error('[App] OCR Error:', error);
        logDebug('OCR Error: ' + error.message);
        return null;
    }
}

/**
 * Parse serial number from OCR text
 * Format: 9 digits + optional space + letter (e.g., "265310149 A")
 */
function parseSerialNumber(text) {
    if (!text) return null;
    
    // Clean up text - remove newlines and extra spaces
    const cleaned = text.replace(/\n/g, ' ').replace(/\s+/g, ' ').trim();
    
    console.log('[App] Parsing serial from:', cleaned);
    
    // Multiple patterns to match serial numbers
    const patterns = [
        // Pattern 1: 3 groups of 3 digits with optional letter (e.g., "265 310 149 A" or "265310149A")
        /(\d{3})\s*(\d{3})\s*(\d{3})\s*([A-Za-z])?/,
        
        // Pattern 2: 9 consecutive digits with optional letter (e.g., "265310149 A" or "265310149A")
        /(\d{9})\s*([A-Za-z])?/,
        
        // Pattern 3: Digits with spaces in between (e.g., "2 6 5 3 1 0 1 4 9")
        /(\d)\s*(\d)\s*(\d)\s*(\d)\s*(\d)\s*(\d)\s*(\d)\s*(\d)\s*(\d)/,
        
        // Pattern 4: Mixed format with dashes or dots
        /(\d{3})[-.](\d{3})[-.](\d{3})/
    ];
    
    for (const pattern of patterns) {
        const match = cleaned.match(pattern);
        if (match) {
            let serial = '';
            
            // Pattern 1 or 4: Groups of 3 digits
            if (match[1] && match[2] && match[3] && match[1].length === 3) {
                serial = match[1] + match[2] + match[3];
            }
            // Pattern 2: 9 consecutive digits
            else if (match[1] && match[1].length === 9) {
                serial = match[1];
            }
            // Pattern 3: Individual digits
            else if (match.length >= 10) {
                serial = match.slice(1, 10).join('');
            }
            
            // Validate: must be 9 digits
            if (serial && serial.length === 9 && /^\d{9}$/.test(serial)) {
                // Add letter if present
                const letterMatch = cleaned.match(new RegExp(serial + '\s*([A-Za-z])'));
                if (letterMatch) {
                    serial += ' ' + letterMatch[1].toUpperCase();
                }
                
                console.log('[App] Serial found:', serial);
                return serial;
            }
        }
    }
    
    // Fallback: find any 8-9 consecutive digits
    const fallbackMatch = cleaned.match(/(\d{8,9})/);
    if (fallbackMatch) {
        let serial = fallbackMatch[1];
        // Pad to 9 digits if needed
        if (serial.length === 8) {
            serial = '0' + serial;
        }
        console.log('[App] Serial found (fallback):', serial);
        return serial;
    }
    
    console.log('[App] No serial found in text');
    return null;
}

/**
 * Parse denomination from OCR text
 */
function parseDenomination(text) {
    if (!text) return null;
    
    const cleaned = text.toUpperCase();
    
    console.log('[App] Parsing denomination from:', cleaned);
    
    // Look for denomination indicators with word boundaries
    if (/\b10\b/.test(cleaned) || cleaned.includes('DIEZ')) {
        return 10;
    }
    if (/\b20\b/.test(cleaned) || cleaned.includes('VEINTE')) {
        return 20;
    }
    if (/\b50\b/.test(cleaned) || cleaned.includes('CINCUENTA')) {
        return 50;
    }
    
    // Check for Bs prefix with number
    const bsMatch = cleaned.match(/BS\.?\s*(\d+)/);
    if (bsMatch) {
        const num = parseInt(bsMatch[1], 10);
        if ([10, 20, 50].includes(num)) {
            return num;
        }
    }
    
    // Check for number followed by BOLIVIANOS
    const bolMatch = cleaned.match(/(\d+)\s*BOLIVIANOS/);
    if (bolMatch) {
        const num = parseInt(bolMatch[1], 10);
        if ([10, 20, 50].includes(num)) {
            return num;
        }
    }
    
    console.log('[App] No denomination found');
    return null;
}

// ============================================
// DEMONETIZATION CHECK
// ============================================

/**
 * Check if a serial number is demonetized for a given denomination
 */
function isDemonetized(denomination, serialNumber) {
    // Extract numeric part only
    const numericSerial = parseInt(serialNumber.toString().replace(/\D/g, ''), 10);
    
    if (isNaN(numericSerial)) {
        return false;
    }
    
    // Get ranges for this denomination
    const ranges = demonetizedRanges[denomination];
    
    if (!ranges) {
        return false;
    }
    
    console.log('[App] Checking serial', numericSerial, 'against', ranges.length, 'ranges for Bs', denomination);
    
    // Check if serial falls in any range
    for (const [start, end] of ranges) {
        if (numericSerial >= start && numericSerial <= end) {
            console.log('[App] Serial', numericSerial, 'is in range', start, '-', end);
            return true;
        }
    }
    
    console.log('[App] Serial', numericSerial, 'is NOT demonetized');
    return false;
}

// ============================================
// UI FUNCTIONS
// ============================================

/**
 * Show scanning status
 */
function showScanningStatus() {
    appState.isScanning = true;
    elements.scanStatus.classList.remove('hidden');
    elements.resultSection.classList.add('hidden');
    elements.scanBtn.disabled = true;
}

/**
 * Update scan status message
 */
function updateScanStatus(message) {
    const statusText = elements.scanStatus.querySelector('span');
    if (statusText) {
        statusText.textContent = message;
    }
}

/**
 * Hide scanning status
 */
function hideScanningStatus() {
    appState.isScanning = false;
    elements.scanStatus.classList.add('hidden');
    elements.scanBtn.disabled = false;
}

/**
 * Show scan error
 */
function showScanError(message) {
    hideScanningStatus();
    alert(message);
}

/**
 * Show result
 */
function showResult(result) {
    hideScanningStatus();
    
    // Update result card
    elements.resultDenomination.textContent = `Bs ${result.denomination}`;
    elements.resultSerial.textContent = result.serialNumber;
    
    // Set styling based on result
    elements.resultCard.className = 'result-card';
    
    if (result.isDemonetized) {
        // Demonetized - Red
        elements.resultCard.classList.add('result-demonetized');
        elements.resultIcon.textContent = '⚠️';
        elements.resultTitle.textContent = '¡DEMONETIZADO!';
        elements.resultMessage.textContent = 'Este billete YA NO tiene valor legal. Acércate al BCB para su cambio.';
    } else {
        // Valid - Green
        elements.resultCard.classList.add('result-valid');
        elements.resultIcon.textContent = '✅';
        elements.resultTitle.textContent = 'BILLETE VÁLIDO';
        elements.resultMessage.textContent = 'Este billete es válido y circula normalmente.';
    }
    
    // Show result section
    elements.resultSection.classList.remove('hidden');
    
    // Scroll to result
    elements.resultSection.scrollIntoView({ behavior: 'smooth' });
}

/**
 * Reset scan for new detection
 */
function resetScan() {
    elements.resultSection.classList.add('hidden');
    elements.resultCard.className = 'result-card';
    elements.cameraError.classList.add('hidden');
    elements.video.classList.remove('hidden');
    elements.debugOutput.classList.add('hidden');
    elements.debugOutput.textContent = '';
    
    // Clear selected denomination
    appState.selectedDenomination = null;
    elements.denominationButtons.forEach(btn => btn.classList.remove('active'));
    
    console.log('[App] Scan reset, denomination cleared');
}

/**
 * Log debug message
 */
function logDebug(message) {
    if (elements.debugOutput) {
        elements.debugOutput.textContent += message + '\n';
    }
    console.log('[Debug]', message);
}

/**
 * Handle manual form submission
 */
function handleManualSubmit(e) {
    e.preventDefault();
    
    const denomination = parseInt(elements.manualDenomination.value, 10);
    const serialInput = elements.manualSerial.value.trim();
    
    if (!denomination || !serialInput) {
        alert('Por favor ingresa la denominación y el número de serie.');
        return;
    }
    
    // Parse serial number (digits only for checking)
    const numericSerial = parseInt(serialInput.replace(/\D/g, ''), 10);
    
    if (isNaN(numericSerial) || numericSerial.toString().length < 8) {
        alert('El número de serie no es válido. Debe contener al menos 8 dígitos.');
        return;
    }
    
    // Check demonetization
    const isDemo = isDemonetized(denomination, serialInput);
    
    // Show result
    showResult({
        denomination,
        serialNumber: serialInput.toUpperCase(),
        isDemonetized: isDemo
    });
}

// ============================================
// INSTALL PROMPT
// ============================================

/**
 * Check and show install prompt
 */
function checkInstallPrompt() {
    // Don't show if already installed
    if (window.matchMedia('(display-mode: standalone)').matches) {
        return;
    }
    
    // Show after a delay
    setTimeout(() => {
        if (window.deferredPrompt) {
            showInstallPrompt();
        }
    }, 5000);
}

/**
 * Show install prompt
 */
function showInstallPrompt() {
    elements.installPrompt.classList.remove('hidden');
}

/**
 * Hide install prompt
 */
function hideInstallPrompt() {
    elements.installPrompt.classList.add('hidden');
}

/**
 * Dismiss install prompt
 */
function dismissInstallPrompt() {
    hideInstallPrompt();
    // Remember dismissal
    localStorage.setItem('installPromptDismissed', Date.now().toString());
}

// Handle install button click
elements.installBtn.addEventListener('click', async () => {
    if (window.deferredPrompt) {
        window.deferredPrompt.prompt();
        const { outcome } = await window.deferredPrompt.userChoice;
        
        if (outcome === 'accepted') {
            console.log('[App] User accepted install');
        } else {
            console.log('[App] User dismissed install');
        }
        
        window.deferredPrompt = null;
    }
    hideInstallPrompt();
});

// ============================================
// OFFLINE INDICATOR
// ============================================

/**
 * Update offline indicator
 */
function updateOfflineIndicator() {
    const isOnline = navigator.onLine;
    elements.offlineIndicator.textContent = isOnline ? '✓' : '✗';
    elements.offlineIndicator.classList.toggle('online', isOnline);
    elements.offlineIndicator.classList.toggle('offline', !isOnline);
    elements.offlineIndicator.title = isOnline ? 'Conectado' : 'Modo Offline';
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Format serial number for display
 */
function formatSerialNumber(serial) {
    // Add spaces for readability: 265 310 149 A
    const digits = serial.replace(/\D/g, '');
    const letter = serial.match(/[A-Z]$/i);
    
    if (digits.length === 9) {
        const formatted = `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6, 9)}`;
        return letter ? `${formatted} ${letter[0].toUpperCase()}` : formatted;
    }
    
    return serial;
}

// ============================================
// START APP
// ============================================

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', initApp);

// Handle visibility change (pause/resume camera)
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        // Pause camera when tab is hidden
        if (appState.stream) {
            appState.stream.getTracks().forEach(track => track.enabled = false);
        }
    } else {
        // Resume camera when tab is visible
        if (appState.stream) {
            appState.stream.getTracks().forEach(track => track.enabled = true);
        }
    }
});

// Handle page unload
document.addEventListener('beforeunload', () => {
    // Stop camera stream
    if (appState.stream) {
        appState.stream.getTracks().forEach(track => track.stop());
    }
    
    // Terminate Tesseract worker
    if (appState.tesseractWorker) {
        appState.tesseractWorker.terminate();
    }
});

console.log('[App] Script loaded');
