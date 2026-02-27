// app.js - Main Application Orchestrator

document.addEventListener('DOMContentLoaded', () => {

    // Elements
    const btnReset = document.getElementById('btn-reset');
    const previewScanning = document.getElementById('preview-image-scanning');
    const previewResult = document.getElementById('preview-image-result');

    // State Variables
    let currentImageSrc = null;

    // Initialization
    function init() {
        // Show initial stage
        UI.showStage('upload');

        // Initialize drop zone handlers
        UI.initDropZone(handleFileSumbission);

        // Bind reset button
        if (btnReset) {
            btnReset.addEventListener('click', resetApp);
        }
    }

    // Handles user image upload
    function handleFileSumbission(file) {
        if (!file || !file.type.startsWith('image/')) {
            alert('Please upload a valid image file (JPG, PNG, WEBP).');
            return;
        }

        // Create object URL for rendering the image locally
        currentImageSrc = URL.createObjectURL(file);

        // Set preview images
        previewScanning.src = currentImageSrc;
        previewResult.src = currentImageSrc;

        // Transition to Scanning Phase
        startAnalysisPhase();
    }

    // Controls the scanning sequence
    function startAnalysisPhase() {
        UI.showStage('scanning');

        // Trigger the fake analysis loading bar and checklists
        UI.animateScanningPhase(() => {
            // Once complete, jump to results
            showResults();
        });
    }

    // Show the final dashboard layout
    function showResults() {
        UI.showStage('results');

        // For the Hackathon MVP, we randomly generate a passing score most of the time
        // but occasionally generate a failing score to demonstrate UI variations.
        // We will force a high score here to show off the MVP "Authentic" green state primarily.

        const isAuthentic = Math.random() > 0.3;
        const targetScore = isAuthentic ? Math.floor(Math.random() * 8) + 91 : Math.floor(Math.random() * 30) + 40; // 91-98 or 40-70

        UI.animateTrustScore(targetScore);
    }

    // Reset app state
    function resetApp() {
        if (currentImageSrc) {
            URL.revokeObjectURL(currentImageSrc);
            currentImageSrc = null;
        }

        previewScanning.src = '';
        previewResult.src = '';

        // Clear badges
        document.getElementById('trust-badge-container').innerHTML = '';

        UI.showStage('upload');
    }

    // Boot App
    init();
});
