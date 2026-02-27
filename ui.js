// ui.js - Handles purely visual updates, animations, and transitions

const UI = {
    // DOM Elements
    stages: {
        upload: document.getElementById('stage-upload'),
        scanning: document.getElementById('stage-scanning'),
        results: document.getElementById('stage-results')
    },

    // Switch between the 3 main application stages
    showStage: (stageName) => {
        // Hide all stages
        Object.values(UI.stages).forEach(stage => {
            if (stage) {
                stage.classList.add('hidden-state');
                stage.classList.remove('fade-enter-active');
            }
        });

        // Show requested stage
        const targetStage = UI.stages[stageName];
        if (targetStage) {
            targetStage.classList.remove('hidden-state');
            // Small timeout to allow display:block to apply before animating opacity
            setTimeout(() => {
                targetStage.classList.add('fade-enter-active');
            }, 50);
        }
    },

    // Handle the Drag and Drop Visuals
    initDropZone: (onFileDrop) => {
        const dropZone = document.getElementById('drop-zone');
        const fileInput = document.getElementById('file-input');

        if (!dropZone || !fileInput) return;

        // Click to upload
        dropZone.addEventListener('click', () => fileInput.click());

        fileInput.addEventListener('change', (e) => {
            if (e.target.files.length) onFileDrop(e.target.files[0]);
        });

        // Drag events
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(evt => {
            dropZone.addEventListener(evt, (e) => {
                e.preventDefault();
                e.stopPropagation();
            });
        });

        ['dragenter', 'dragover'].forEach(evt => {
            dropZone.addEventListener(evt, () => dropZone.classList.add('drag-active'));
        });

        ['dragleave', 'drop'].forEach(evt => {
            dropZone.addEventListener(evt, () => dropZone.classList.remove('drag-active'));
        });

        dropZone.addEventListener('drop', (e) => {
            const files = e.dataTransfer.files;
            if (files.length) onFileDrop(files[0]);
        });
    },

    // Animate the scanning progress bar and checklists
    animateScanningPhase: async (onComplete) => {
        const progressBar = document.getElementById('scan-progress-bar');
        const percentageText = document.getElementById('scan-percentage');

        // Checklist steps
        const steps = [
            document.getElementById('step-1'),
            document.getElementById('step-2'),
            document.getElementById('step-3')
        ];

        // Reset
        progressBar.style.width = '0%';
        percentageText.innerText = '0%';
        steps.forEach(step => {
            const icon = step.querySelector('.step-icon');
            icon.innerHTML = '<i class="ph ph-dots-three"></i>';
            icon.className = 'w-6 h-6 rounded-full bg-slate-800 flex items-center justify-center border border-slate-700 step-icon';
            step.classList.remove('text-emerald-400', 'text-indigo-400');
            step.classList.add('text-slate-500');
        });

        // Helper for delay
        const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));

        // Fake progress simulation
        let currentProgress = 0;

        const updateProgress = (target, duration) => {
            return new Promise(resolve => {
                const start = currentProgress;
                const increment = (target - start) / (duration / 50);

                const timer = setInterval(() => {
                    currentProgress += increment;
                    if (currentProgress >= target) {
                        currentProgress = target;
                        clearInterval(timer);
                        resolve();
                    }
                    progressBar.style.width = `${Math.min(100, currentProgress)}%`;
                    percentageText.innerText = `${Math.floor(currentProgress)}%`;
                }, 50);
            });
        };

        const markStepActive = (stepIndex) => {
            const step = steps[stepIndex];
            step.classList.remove('text-slate-500');
            step.classList.add('text-indigo-400');
            const icon = step.querySelector('.step-icon');
            icon.innerHTML = '<i class="ph ph-spinner-gap animate-spin"></i>';
            icon.classList.add('border-indigo-500', 'text-indigo-400');
        };

        const markStepComplete = (stepIndex) => {
            const step = steps[stepIndex];
            step.classList.remove('text-indigo-400');
            step.classList.add('text-emerald-400');
            const icon = step.querySelector('.step-icon');
            icon.innerHTML = '<i class="ph ph-check"></i>';
            icon.className = 'w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center border border-emerald-500 text-emerald-400 step-icon';
        };

        // Phase 1: Metadata
        markStepActive(0);
        await updateProgress(30, 800);
        markStepComplete(0);
        await wait(200);

        // Phase 2: ELA Analysis
        markStepActive(1);
        await updateProgress(70, 1200);
        markStepComplete(1);
        await wait(300);

        // Phase 3: AI Footprints
        markStepActive(2);
        await updateProgress(100, 1500);
        markStepComplete(2);

        await wait(500); // Brief pause at 100%
        onComplete();
    },

    // Animate the final Trust Score circular meter
    animateTrustScore: (targetScore) => {
        const meter = document.getElementById('score-meter');
        const valueText = document.getElementById('score-value');
        const badgeContainer = document.getElementById('trust-badge-container');

        // Configuration for the 283 SVG dash offset
        const totalOffset = 283;

        // Reset
        meter.style.strokeDashoffset = totalOffset;
        valueText.innerText = '0';

        // Determine colors based on score
        let colorClass = 'text-emerald-500';
        let badgeHTML = '';

        if (targetScore >= 90) {
            colorClass = 'text-emerald-500';
            badgeHTML = `<div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-medium fade-enter fade-enter-active">
                            <i class="ph ph-check-circle-fill"></i> Highly Authentic
                        </div>`;
        } else if (targetScore >= 70) {
            colorClass = 'text-amber-500';
            badgeHTML = `<div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 font-medium fade-enter fade-enter-active">
                            <i class="ph ph-warning-circle-fill"></i> Suspicious Elements
                        </div>`;
        } else {
            colorClass = 'text-rose-500';
            badgeHTML = `<div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-400 font-medium fade-enter fade-enter-active">
                            <i class="ph ph-warning-octagon-fill"></i> Highly Manipulated (AI)
                        </div>`;
        }

        meter.className = `stroke-current score-circle score-circle-path ${colorClass}`;

        // Timeout to allow CSS transitions to trigger
        setTimeout(() => {
            // Calculate target offset (0 offset is 100% full)
            const targetOffset = totalOffset - (totalOffset * (targetScore / 100));
            meter.style.strokeDashoffset = targetOffset;

            // Animate number
            let startCount = 0;
            const duration = 1500; // ms
            const interval = 20;
            const steps = duration / interval;
            const increment = targetScore / steps;

            const counter = setInterval(() => {
                startCount += increment;
                if (startCount >= targetScore) {
                    startCount = targetScore;
                    clearInterval(counter);
                    badgeContainer.innerHTML = badgeHTML;
                }
                valueText.innerText = Math.floor(startCount);
            }, interval);

        }, 100);
    }
};
