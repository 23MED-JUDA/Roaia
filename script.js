/**
 * Romantic Greeting Web Application Script
 * Features: Canvas Heart Rain, Web Audio API Melodic Synth, Typewriter Effect, Runaway Button
 */

document.addEventListener('DOMContentLoaded', () => {
    // Stage Elements
    const stageLock = document.getElementById('stage-lock');
    const stageEnvelope = document.getElementById('stage-envelope');
    const stageLetter = document.getElementById('stage-letter');
    const stageMemories = document.getElementById('stage-memories');
    const stageGallery = document.getElementById('stage-gallery');
    const stageQuestion = document.getElementById('stage-question');
    const stageSuccess = document.getElementById('stage-success');
    
    // Interactive Elements
    const btnUnlock = document.getElementById('btn-unlock');
    const passInput = document.getElementById('pass-input');
    const lockError = document.getElementById('lock-error');
    const envelope = document.getElementById('envelope');
    const btnToMemories = document.getElementById('btn-to-memories');
    const btnToGallery = document.getElementById('btn-to-gallery');
    const btnToQuestion = document.getElementById('btn-to-question');
    const btnYes = document.getElementById('btn-yes');
    const btnNo = document.getElementById('btn-no');
    const btnRestart = document.getElementById('btn-restart');
    const musicToggle = document.getElementById('musicToggle');
    const funnyFeedback = document.getElementById('funnyFeedback');
    
    // State Variables
    let audioContext = null;
    let isPlaying = false;
    let musicInterval = null;
    let funnyAttemptCount = 0;
    let isMusicPausedForVideo = false;
    
    // Global Mouse and Touch Position tracking
    let mouseX = -1000;
    let mouseY = -1000;
    
    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });
    
    window.addEventListener('touchmove', (e) => {
        if (e.touches && e.touches[0]) {
            mouseX = e.touches[0].clientX;
            mouseY = e.touches[0].clientY;
        }
    }, { passive: true });
    
    window.addEventListener('touchstart', (e) => {
        if (e.touches && e.touches[0]) {
            mouseX = e.touches[0].clientX;
            mouseY = e.touches[0].clientY;
        }
    }, { passive: true });

    // Physics variables for the runaway "No" button
    let btnNoX = 0;
    let btnNoY = 0;
    let btnNoVx = 0;
    let btnNoVy = 0;
    let btnNoAngle = 0;
    let isRunawayActive = false;
    let isRunawayInitialized = false;
    let runawayAnimationId = null;
    let hasTriggeredFeedback = false;
    
    // Funny runaway button comments
    const funnyPhrases = [
        "مش هتعرفي تدوسي عليها! 😂",
        "لأ برضه؟ حاولي تاني! 😜",
        "الزرار ده عمال يلف ويهرب! 🏃‍♀️🔄",
        "الخيار ده غير متاح حالياً! 😏",
        "حتى الكود رافض إنك تقولي لأ! 🤖❤️",
        "بتحبيني غصب عنك بقا! 🤫",
        "يا بنتي استسلمي وخلاص! 🥰",
        "الزرار بيلف وانتي دايخة وراه؟ 😂"
    ];

    // ==========================================
    // 1. CANVAS FLOATING HEARTS BACKGROUND
    // ==========================================
    const canvas = document.getElementById('heartsCanvas');
    const ctx = canvas.getContext('2d');
    
    let hearts = [];
    let explosions = [];
    
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();
    
    class Heart {
        constructor(isExplosion = false, posX = null, posY = null) {
            this.isExplosion = isExplosion;
            this.x = posX !== null ? posX : Math.random() * canvas.width;
            this.y = posY !== null ? posY : (isExplosion ? posY : canvas.height + 20);
            this.size = Math.random() * 15 + (isExplosion ? 8 : 10);
            
            if (isExplosion) {
                const angle = Math.random() * Math.PI * 2;
                const speed = Math.random() * 6 + 2;
                this.speedX = Math.cos(angle) * speed;
                this.speedY = Math.sin(angle) * speed;
                this.gravity = 0.05;
            } else {
                this.speedX = (Math.random() - 0.5) * 1.5;
                this.speedY = -(Math.random() * 1.5 + 0.8);
                this.gravity = 0;
            }
            
            this.opacity = Math.random() * 0.5 + 0.5;
            this.fadeSpeed = isExplosion ? Math.random() * 0.015 + 0.008 : 0;
            this.rotation = Math.random() * Math.PI;
            this.rotationSpeed = (Math.random() - 0.5) * 0.02;
            
            // Warm romantic colors
            const hues = [340, 350, 0, 10, 330];
            this.hue = hues[Math.floor(Math.random() * hues.length)];
            this.color = `hsla(${this.hue}, 100%, 70%, ${this.opacity})`;
        }
        
        draw() {
            ctx.save();
            ctx.translate(this.x, this.y);
            ctx.rotate(this.rotation);
            ctx.beginPath();
            
            // Draw standard heart path
            const size = this.size;
            ctx.moveTo(0, 0);
            ctx.bezierCurveTo(-size / 2, -size / 2, -size, size / 3, 0, size);
            ctx.bezierCurveTo(size, size / 3, size / 2, -size / 2, 0, 0);
            
            ctx.fillStyle = `hsla(${this.hue}, 100%, 70%, ${this.opacity})`;
            ctx.shadowBlur = 10;
            ctx.shadowColor = `hsla(${this.hue}, 100%, 65%, 0.4)`;
            ctx.fill();
            ctx.restore();
        }
        
        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            this.rotation += this.rotationSpeed;
            
            if (this.isExplosion) {
                this.speedY += this.gravity;
                this.opacity -= this.fadeSpeed;
            } else {
                // Gentle sway
                this.speedX += Math.sin(this.y * 0.01) * 0.01;
            }
        }
    }
    
    // Spawn ambient hearts
    function spawnAmbientHeart() {
        if (hearts.length < 45 && Math.random() < 0.08) {
            hearts.push(new Heart(false));
        }
    }
    
    // Trigger heart explosion on Yes click
    function triggerYesExplosion() {
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        for (let i = 0; i < 90; i++) {
            explosions.push(new Heart(true, centerX, centerY));
        }
    }
    
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        spawnAmbientHeart();
        
        // Draw and update ambient hearts
        hearts = hearts.filter(heart => {
            heart.update();
            heart.draw();
            return heart.y > -50 && heart.x > -50 && heart.x < canvas.width + 50;
        });
        
        // Draw and update explosion particles
        explosions = explosions.filter(particle => {
            particle.update();
            particle.draw();
            return particle.opacity > 0;
        });
        
        requestAnimationFrame(animate);
    }
    
    animate();

    // ==========================================
    // 2. ROMANTIC WEB AUDIO API SYNTH (MUSIC BOX)
    // ==========================================
    // Composes a soft, lullaby music-box synth to play in background
    
    function initSynth() {
        if (audioContext) return;
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
    
    // Musical scale: Pentatonic major scale for pure harmony (C D E G A C)
    // Frequencies of C4, D4, E4, G4, A4, C5, D5, E5, G5, A5
    const melodyNotes = [
        261.63, 293.66, 329.63, 392.00, 440.00, 
        523.25, 587.33, 659.25, 783.99, 880.00
    ];
    
    // Progression of bass roots: C, Am, F, G (C3, A2, F2, G2)
    const chordRoots = [130.81, 110.00, 87.31, 98.00];
    
    let noteIndex = 0;
    
    function playNote(freq, time, duration, volume = 0.05, type = 'sine') {
        if (!audioContext) return;
        
        const osc = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        osc.type = type;
        osc.frequency.setValueAtTime(freq, time);
        
        // Soft envelope: attack, sustain, decay
        gainNode.gain.setValueAtTime(0, time);
        gainNode.gain.linearRampToValueAtTime(volume, time + 0.05);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, time + duration);
        
        osc.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        osc.start(time);
        osc.stop(time + duration);
    }
    
    function playMelodyStep() {
        if (!isPlaying || !audioContext) return;
        
        const now = audioContext.currentTime;
        
        // Play simple ambient bass chord root every 4 beats
        if (noteIndex % 8 === 0) {
            const rootFreq = chordRoots[Math.floor(noteIndex / 8) % chordRoots.length];
            playNote(rootFreq, now, 2.5, 0.03, 'triangle');
            playNote(rootFreq * 1.5, now, 2.5, 0.015, 'sine'); // Fifth interval harmonic
        }
        
        // Pick a harmonic note to play on top
        if (Math.random() > 0.15) {
            // Select melody notes that sound magical
            const scaleNotes = [5, 6, 7, 8, 9]; // Higher octave notes
            const randNote = melodyNotes[scaleNotes[Math.floor(Math.random() * scaleNotes.length)]];
            playNote(randNote, now, 1.2, 0.04, 'sine');
        }
        
        noteIndex++;
    }
    
    function startMusic() {
        initSynth();
        if (audioContext.state === 'suspended') {
            audioContext.resume();
        }
        isPlaying = true;
        musicToggle.classList.add('playing');
        
        // Play music loop every 450ms
        musicInterval = setInterval(playMelodyStep, 450);
    }
    
    function stopMusic() {
        isPlaying = false;
        musicToggle.classList.remove('playing');
        if (musicInterval) {
            clearInterval(musicInterval);
            musicInterval = null;
        }
    }
    
    musicToggle.addEventListener('click', () => {
        if (isPlaying) {
            stopMusic();
        } else {
            startMusic();
        }
    });
    
    // Audio chime effect for buttons
    function playChime(success = false) {
        initSynth();
        if (!audioContext || audioContext.state === 'suspended') return;
        
        const now = audioContext.currentTime;
        if (success) {
            // Arpeggio Cmaj
            playNote(523.25, now, 0.3, 0.08, 'sine');
            playNote(659.25, now + 0.1, 0.3, 0.08, 'sine');
            playNote(783.99, now + 0.2, 0.4, 0.08, 'sine');
            playNote(1046.50, now + 0.3, 0.8, 0.1, 'sine');
        } else {
            // Soft click
            playNote(392.00, now, 0.15, 0.04, 'sine');
        }
    }

    // ==========================================
    // 3. STAGE TRANSITIONS
    // ==========================================
    function showStage(stageToShow) {
        const stages = [stageLock, stageEnvelope, stageLetter, stageMemories, stageGallery, stageQuestion, stageSuccess];
        stages.forEach(stage => {
            stage.classList.remove('active');
        });
        
        stageToShow.classList.add('active');
        
        if (stageToShow === stageQuestion) {
            if (runawayAnimationId) {
                cancelAnimationFrame(runawayAnimationId);
                runawayAnimationId = null;
            }
            isRunawayActive = false;
            isRunawayInitialized = false;
            hasTriggeredFeedback = false;
            
            // Reset No button position to layout default (next to Yes button)
            btnNo.style.position = 'static';
            btnNo.style.left = 'auto';
            btnNo.style.top = 'auto';
            btnNo.style.margin = '';
            btnNo.style.transform = 'none';
            btnNo.style.transition = '';
        } else {
            if (runawayAnimationId) {
                cancelAnimationFrame(runawayAnimationId);
                runawayAnimationId = null;
            }
        }
    }

    // ==========================================
    // 3.5. PASSWORD LOCK SCREEN LOGIC
    // ==========================================
    function checkPassword() {
        const code = passInput.value;
        if (code === '1127') {
            playChime(true);
            lockError.textContent = '';
            showStage(stageEnvelope);
        } else if (code.length === 4) {
            // Play sad/wrong buzzer sound synthetically
            initSynth();
            const now = audioContext.currentTime;
            playNote(150, now, 0.4, 0.1, 'sawtooth');
            lockError.textContent = 'بتهزري🥺';
            passInput.value = '';
        }
    }

    passInput.addEventListener('input', () => {
        if (passInput.value.length === 4) {
            checkPassword();
        }
    });

    btnUnlock.addEventListener('click', () => {
        if (passInput.value.length < 4) {
            lockError.textContent = 'يرجى إدخال 4 أرقام كاملة 🔒';
        } else {
            checkPassword();
        }
    });

    // ==========================================
    // 4. STAGE 0 -> STAGE 1 (Envelope to Letter)
    // ==========================================
    envelope.addEventListener('click', () => {
        envelope.classList.add('open');
        playChime(true);
        
        // Try starting background music automatically after interaction
        setTimeout(() => {
            if (!isPlaying) startMusic();
            showStage(stageLetter);
            startTypewriter();
        }, 1200);
    });

    // ==========================================
    // 5. TYPEWRITER EFFECT (STAGE 1)
    // ==========================================
    const txtHTML = `حبيبتي الغالية خطيبتي رؤية، ❤️<br><br>
    كل سنة وأنتِ طيبة وبخير بمناسبة العيد الكبير يا رب! ✨<br>
    اليوم ده يوم مميز ومختلف جداً، وحبيت أهنيكي بطريقتي الخاصة.<br><br>
    من أول يوم خطوبتنا في 2 أغسطس ودنيتي كلها اتغيرت وبقت أجمل بكتير بوجودك فيها.<br>
    وخدي بالك.. كتب كتابنا خلاص قرب وربنا يجمعنا على خير دايماً وتفضلي منورة دنيتي يا رؤية. 😍<br><br>
    حضّرت لكِ كلمات بسيطة من قلبي... اضغطي تحت وشوفيها 🌸`;
    function startTypewriter() {
        const container = document.getElementById('typewriter-text');
        container.innerHTML = '';
        
        const cursor = document.createElement('span');
        cursor.className = 'typewriter-cursor';
        container.appendChild(cursor);
        
        let i = 0;
        const speed = 40; // typing speed in ms
        
        // Parse string to deal with HTML tags correctly during typing
        function type() {
            if (i < txtHTML.length) {
                // If we encounter a tag, write the whole tag instantly
                if (txtHTML.charAt(i) === '<') {
                    const tagEnd = txtHTML.indexOf('>', i);
                    if (tagEnd !== -1) {
                        const tag = txtHTML.substring(i, tagEnd + 1);
                        cursor.insertAdjacentHTML('beforebegin', tag);
                        i = tagEnd + 1;
                        setTimeout(type, speed);
                        return;
                    }
                }
                
                cursor.insertAdjacentText('beforebegin', txtHTML.charAt(i));
                i++;
                setTimeout(type, speed);
            } else {
                // Typing complete, show action button
                document.getElementById('letter-footer').classList.remove('hidden');
            }
        }
        
        setTimeout(type, 500);
    }

    // ==========================================
    // 6. STAGE 1 -> STAGE 2 (Letter to Memories)
    // ==========================================
    btnToMemories.addEventListener('click', () => {
        playChime(false);
        showStage(stageMemories);
    });

    // Flip Cards interaction
    const flipCards = document.querySelectorAll('.flip-card');
    flipCards.forEach(card => {
        card.addEventListener('click', () => {
            card.classList.toggle('flipped');
            playChime(false);
        });
    });

    // ==========================================
    // 6.5. STAGE 2.5: Memory Gallery Carousel
    // ==========================================
    btnToGallery.addEventListener('click', () => {
        playChime(false);
        showStage(stageGallery);
        initGallery();
    });

    const gallerySlider = document.getElementById('gallerySlider');
    const galleryPrevBtn = document.getElementById('galleryPrevBtn');
    const galleryNextBtn = document.getElementById('galleryNextBtn');
    const galleryDotsContainer = document.getElementById('galleryDots');
    const slides = document.querySelectorAll('.gallery-slide');
    const galleryVideos = document.querySelectorAll('.gallery-slide video');
    
    let activeSlideIndex = 0;
    
    function initGallery() {
        galleryDotsContainer.innerHTML = '';
        slides.forEach((slide, idx) => {
            const dot = document.createElement('div');
            dot.className = `gallery-dot ${idx === 0 ? 'active' : ''}`;
            dot.addEventListener('click', () => {
                showSlide(idx);
            });
            galleryDotsContainer.appendChild(dot);
        });
        showSlide(0);
    }
    
    function showSlide(index) {
        galleryVideos.forEach(video => {
            video.pause();
        });
        
        slides[activeSlideIndex].classList.remove('active');
        const oldDot = galleryDotsContainer.children[activeSlideIndex];
        if (oldDot) oldDot.classList.remove('active');
        
        activeSlideIndex = (index + slides.length) % slides.length;
        
        slides[activeSlideIndex].classList.add('active');
        const newDot = galleryDotsContainer.children[activeSlideIndex];
        if (newDot) newDot.classList.add('active');
    }
    
    galleryPrevBtn.addEventListener('click', () => {
        playChime(false);
        showSlide(activeSlideIndex - 1);
    });
    
    galleryNextBtn.addEventListener('click', () => {
        playChime(false);
        showSlide(activeSlideIndex + 1);
    });
    
    let touchStartX = 0;
    let touchEndX = 0;
    
    gallerySlider.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    
    gallerySlider.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    }, { passive: true });
    
    function handleSwipe() {
        const threshold = 50;
        if (touchEndX < touchStartX - threshold) {
            playChime(false);
            showSlide(activeSlideIndex + 1);
        } else if (touchEndX > touchStartX + threshold) {
            playChime(false);
            showSlide(activeSlideIndex - 1);
        }
    }
    
    galleryVideos.forEach(video => {
        video.addEventListener('play', () => {
            if (isPlaying) {
                stopMusic();
                isMusicPausedForVideo = true;
            }
        });
        
        video.addEventListener('pause', () => {
            if (isMusicPausedForVideo) {
                let anyPlaying = false;
                galleryVideos.forEach(v => {
                    if (!v.paused && !v.ended) anyPlaying = true;
                });
                if (!anyPlaying) {
                    startMusic();
                    isMusicPausedForVideo = false;
                }
            }
        });
        
        video.addEventListener('ended', () => {
            if (isMusicPausedForVideo) {
                let anyPlaying = false;
                galleryVideos.forEach(v => {
                    if (!v.paused && !v.ended) anyPlaying = true;
                });
                if (!anyPlaying) {
                    startMusic();
                    isMusicPausedForVideo = false;
                }
            }
        });
    });

    // ==========================================
    // 7. STAGE 2.5 -> STAGE 3 (Gallery to Question)
    // ==========================================
    btnToQuestion.addEventListener('click', () => {
        playChime(false);
        showStage(stageQuestion);
    });

    // ==========================================
    // 8. RUNAWAY "NO" BUTTON SYSTEM (STAGE 3)
    // ==========================================
    
    function activateRunaway(e) {
        if (isRunawayActive) return;
        isRunawayActive = true;
        
        // Disable transitions on the No button so it moves instantaneously via JS
        btnNo.style.transition = 'none';
        btnNo.style.margin = '0';
        
        // Get layout coordinates where it sits next to the Yes button
        const rect = btnNo.getBoundingClientRect();
        btnNoX = rect.left;
        btnNoY = rect.top;
        btnNoVx = 0;
        btnNoVy = 0;
        btnNoAngle = 0;
        
        // Set to fixed positioning so we can manipulate it smoothly across the whole screen
        btnNo.style.position = 'fixed';
        btnNo.style.left = btnNoX + 'px';
        btnNo.style.top = btnNoY + 'px';
        
        // Apply an initial velocity push away from the cursor
        let mouseX_val = e.clientX || (e.touches && e.touches[0] ? e.touches[0].clientX : window.innerWidth / 2);
        let mouseY_val = e.clientY || (e.touches && e.touches[0] ? e.touches[0].clientY : window.innerHeight / 2);
        
        const dx = (btnNoX + rect.width / 2) - mouseX_val;
        const dy = (btnNoY + rect.height / 2) - mouseY_val;
        const dist = Math.hypot(dx, dy) || 1;
        
        // Apply an initial velocity push
        btnNoVx = (dx / dist) * 22 + (Math.random() - 0.5) * 8;
        btnNoVy = (dy / dist) * 22 + (Math.random() - 0.5) * 8;
        
        isRunawayInitialized = true;
        hasTriggeredFeedback = true;
        triggerFeedbackMessage();
        
        // Start runaway loop
        runawayAnimationId = requestAnimationFrame(updateRunawayPhysics);
        
        setTimeout(() => { hasTriggeredFeedback = false; }, 850);
    }

    function triggerFeedbackMessage() {
        funnyAttemptCount++;
        const feedbackIndex = Math.min(funnyAttemptCount - 1, funnyPhrases.length - 1);
        funnyFeedback.textContent = funnyPhrases[feedbackIndex];
        funnyFeedback.classList.add('show');
        playChime(false);
    }

    function updateRunawayPhysics() {
        if (!isRunawayActive || !isRunawayInitialized) return;
        
        const rect = btnNo.getBoundingClientRect();
        const width = rect.width || 80;
        const height = rect.height || 45;
        
        const btnCenterX = btnNoX + width / 2;
        const btnCenterY = btnNoY + height / 2;
        
        const dx = btnCenterX - mouseX;
        const dy = btnCenterY - mouseY;
        const dist = Math.hypot(dx, dy);
        
        const repulsionRadius = 60;
        
        if (dist < repulsionRadius) {
            if (!hasTriggeredFeedback) {
                triggerFeedbackMessage();
                hasTriggeredFeedback = true;
                setTimeout(() => { hasTriggeredFeedback = false; }, 850);
            }
            
            const force = (repulsionRadius - dist) / repulsionRadius;
            // Angle away from mouse
            const angle = Math.atan2(dy, dx) + (Math.random() - 0.5) * 0.3;
            
            const accel = force * 15;
            btnNoVx += Math.cos(angle) * accel;
            btnNoVy += Math.sin(angle) * accel;
        }
        
        // Apply friction
        btnNoVx *= 0.88;
        btnNoVy *= 0.88;
        
        btnNoX += btnNoVx;
        btnNoY += btnNoVy;
        
        // Borders and collisions
        const padding = 20;
        const winWidth = window.innerWidth;
        const winHeight = window.innerHeight;
        
        if (btnNoX < padding) {
            btnNoX = padding;
            btnNoVx = -btnNoVx * 0.7; // bounce
        } else if (btnNoX > winWidth - width - padding) {
            btnNoX = winWidth - width - padding;
            btnNoVx = -btnNoVx * 0.7;
        }
        
        if (btnNoY < padding) {
            btnNoY = padding;
            btnNoVy = -btnNoVy * 0.7;
        } else if (btnNoY > winHeight - height - padding) {
            btnNoY = winHeight - height - padding;
            btnNoVy = -btnNoVy * 0.7;
        }
        
        // Roll & rotate effect based on movement velocity
        const speed = Math.hypot(btnNoVx, btnNoVy);
        if (speed > 0.4) {
            btnNoAngle += (btnNoVx > 0 ? 1 : -1) * speed * 3;
        } else {
            // Return to upright rotation slowly
            btnNoAngle *= 0.95;
        }
        
        btnNo.style.left = btnNoX + 'px';
        btnNo.style.top = btnNoY + 'px';
        btnNo.style.transform = 'rotate(' + btnNoAngle + 'deg)';
        
        runawayAnimationId = requestAnimationFrame(updateRunawayPhysics);
    }
    
    // Attach triggers for first interaction to run away
    btnNo.addEventListener('mouseenter', activateRunaway);
    btnNo.addEventListener('mouseover', activateRunaway);
    btnNo.addEventListener('touchstart', activateRunaway, { passive: false });
    btnNo.addEventListener('click', (e) => {
        e.preventDefault();
        activateRunaway(e);
        if (isRunawayActive) {
            btnNoVx += (Math.random() - 0.5) * 35;
            btnNoVy += (Math.random() - 0.5) * 35;
        }
    });

    // ==========================================
    // 9. YES BUTTON SUCCESS SCREEN (STAGE 4)
    // ==========================================
    btnYes.addEventListener('click', () => {
        // Trigger massive heart confetti
        triggerYesExplosion();
        
        // Play final sweet theme arpeggio
        playChime(true);
        
        // Switch to success layout
        showStage(stageSuccess);
    });

    // ==========================================
    // 10. RESTART THE EXPERIENCE
    // ==========================================
    btnRestart.addEventListener('click', () => {
        playChime(false);
        
        // Reset states
        funnyAttemptCount = 0;
        funnyFeedback.textContent = '';
        funnyFeedback.classList.remove('show');
        
        // Pause all video elements and reset them
        galleryVideos.forEach(video => {
            video.pause();
            video.currentTime = 0;
        });
        isMusicPausedForVideo = false;
        
        // Reset No button position in CSS
        btnNo.style.position = 'static';
        btnNo.style.left = 'auto';
        btnNo.style.top = 'auto';
        btnNo.style.margin = '';
        btnNo.style.transform = 'none';
        btnNo.style.transition = '';
        
        // Close envelope
        envelope.classList.remove('open');
        
        // Reset cards flip
        flipCards.forEach(card => card.classList.remove('flipped'));
        
        // Reset password input
        passInput.value = '';
        lockError.textContent = '';
        
        // Return to Lock Screen
        showStage(stageLock);
    });
});
