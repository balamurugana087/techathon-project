// StudyAI JavaScript Application
class StudyAI {
    constructor() {
        this.isAuthenticated = false;
        this.currentUser = null;
        this.currentPage = 'home';
        this.studySession = {
            isActive: false,
            startTime: null,
            elapsedTime: 0,
            subject: '',
            topic: '',
            focusMode: false,
            uploadedFiles: []
        };
        this.timer = null;
        this.questions = this.generateMockQuestions();
        this.currentQuestion = null;
        this.selectedAnswer = '';
        
        this.init();
    }

    init() {
        this.bindEvents();
        this.loadUserState();
        this.updateUI();
        this.initChart();
    }

    bindEvents() {
        // Navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const page = e.target.getAttribute('href').substring(1);
                this.navigateTo(page);
            });
        });

        // Authentication
        document.getElementById('auth-btn').addEventListener('click', () => {
            if (this.isAuthenticated) {
                this.logout();
            } else {
                this.showAuthModal();
            }
        });

        document.getElementById('get-started-btn').addEventListener('click', () => {
            if (this.isAuthenticated) {
                this.navigateTo('study');
            } else {
                this.showAuthModal();
            }
        });

        document.getElementById('cta-btn').addEventListener('click', () => {
            if (this.isAuthenticated) {
                this.navigateTo('study');
            } else {
                this.showAuthModal();
            }
        });

        // Modal
        document.getElementById('modal-close').addEventListener('click', () => {
            this.hideAuthModal();
        });

        document.getElementById('auth-modal').addEventListener('click', (e) => {
            if (e.target.id === 'auth-modal') {
                this.hideAuthModal();
            }
        });

        document.getElementById('auth-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleAuth();
        });

        // Study Session
        document.getElementById('start-btn').addEventListener('click', () => {
            this.startStudySession();
        });

        document.getElementById('pause-btn').addEventListener('click', () => {
            this.pauseStudySession();
        });

        document.getElementById('stop-btn').addEventListener('click', () => {
            this.stopStudySession();
        });

        document.getElementById('focus-mode-btn').addEventListener('click', () => {
            this.toggleFocusMode();
        });

        document.getElementById('file-upload').addEventListener('change', (e) => {
            this.handleFileUpload(e);
        });

        // Question handling
        document.getElementById('check-answer-btn').addEventListener('click', () => {
            this.checkAnswer();
        });

        document.getElementById('next-question-btn').addEventListener('click', () => {
            this.loadNextQuestion();
        });
    }

    loadUserState() {
        const savedState = localStorage.getItem('studyai-user');
        if (savedState) {
            const state = JSON.parse(savedState);
            this.isAuthenticated = state.isAuthenticated;
            this.currentUser = state.currentUser;
        }
    }

    saveUserState() {
        const state = {
            isAuthenticated: this.isAuthenticated,
            currentUser: this.currentUser
        };
        localStorage.setItem('studyai-user', JSON.stringify(state));
    }

    updateUI() {
        // Update authentication button
        const authBtn = document.getElementById('auth-btn');
        authBtn.textContent = this.isAuthenticated ? 'Sign Out' : 'Sign In';

        // Update navigation visibility
        const studyLink = document.getElementById('study-link');
        const dashboardLink = document.getElementById('dashboard-link');
        
        if (this.isAuthenticated) {
            studyLink.style.display = 'block';
            dashboardLink.style.display = 'block';
        } else {
            studyLink.style.display = 'none';
            dashboardLink.style.display = 'none';
        }

        // Update page descriptions with user name
        if (this.isAuthenticated && this.currentUser) {
            const descriptions = document.querySelectorAll('.page-description');
            descriptions.forEach(desc => {
                if (desc.textContent.includes('Ready for')) {
                    desc.textContent = `Welcome back, ${this.currentUser.name}! Ready for a focused study session?`;
                } else if (desc.textContent.includes('Here\'s your')) {
                    desc.textContent = `Welcome back, ${this.currentUser.name}! Here's your study progress overview.`;
                }
            });
        }
    }

    navigateTo(page) {
        // Hide all pages
        document.querySelectorAll('.page').forEach(p => {
            p.style.display = 'none';
        });

        // Show target page or scroll to section
        if (page === 'study' || page === 'dashboard') {
            if (!this.isAuthenticated) {
                this.showAuthModal();
                return;
            }
            document.getElementById(page).style.display = 'block';
            document.getElementById(page).scrollIntoView({ behavior: 'smooth' });
        } else {
            // Scroll to section for home and features
            const section = document.getElementById(page);
            if (section) {
                section.scrollIntoView({ behavior: 'smooth' });
            }
        }

        this.currentPage = page;
    }

    showAuthModal() {
        document.getElementById('auth-modal').style.display = 'flex';
    }

    hideAuthModal() {
        document.getElementById('auth-modal').style.display = 'none';
    }

    handleAuth() {
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        // Mock authentication
        if (email && password) {
            this.isAuthenticated = true;
            this.currentUser = {
                name: email.split('@')[0],
                email: email
            };
            this.saveUserState();
            this.updateUI();
            this.hideAuthModal();
            
            // Clear form
            document.getElementById('auth-form').reset();
            
            // Navigate to study page if that was the intent
            if (this.currentPage === 'study' || this.currentPage === 'dashboard') {
                this.navigateTo(this.currentPage);
            }
        }
    }

    logout() {
        this.isAuthenticated = false;
        this.currentUser = null;
        this.saveUserState();
        this.updateUI();
        this.navigateTo('home');
        
        // Stop any active study session
        if (this.studySession.isActive) {
            this.stopStudySession();
        }
    }

    startStudySession() {
        const subject = document.getElementById('subject-select').value;
        if (!subject) {
            alert('Please select a subject first.');
            return;
        }

        this.studySession.isActive = true;
        this.studySession.startTime = new Date();
        this.studySession.subject = subject;
        this.studySession.topic = document.getElementById('topic-input').value;

        // Update UI
        document.getElementById('start-btn').style.display = 'none';
        document.getElementById('pause-btn').style.display = 'inline-flex';
        document.getElementById('stop-btn').style.display = 'inline-flex';
        document.getElementById('timer-status').textContent = 'Session Active';

        // Disable form inputs
        document.getElementById('subject-select').disabled = true;
        document.getElementById('topic-input').disabled = true;

        // Show focus indicator if focus mode is on
        if (this.studySession.focusMode) {
            document.getElementById('focus-indicator').style.display = 'flex';
        }

        // Start timer
        this.startTimer();

        // Load first question
        this.loadNextQuestion();

        // Hide placeholder and show question
        document.getElementById('study-content').style.display = 'none';
        document.getElementById('question-card').style.display = 'block';
    }

    pauseStudySession() {
        this.studySession.isActive = false;
        this.stopTimer();
        
        document.getElementById('pause-btn').style.display = 'none';
        document.getElementById('start-btn').style.display = 'inline-flex';
        document.getElementById('timer-status').textContent = 'Session Paused';
    }

    stopStudySession() {
        this.studySession.isActive = false;
        this.studySession.startTime = null;
        this.studySession.elapsedTime = 0;
        this.stopTimer();

        // Reset UI
        document.getElementById('start-btn').style.display = 'inline-flex';
        document.getElementById('pause-btn').style.display = 'none';
        document.getElementById('stop-btn').style.display = 'none';
        document.getElementById('timer').textContent = '00:00:00';
        document.getElementById('timer-status').textContent = 'Ready to Start';
        document.getElementById('focus-indicator').style.display = 'none';

        // Enable form inputs
        document.getElementById('subject-select').disabled = false;
        document.getElementById('topic-input').disabled = false;

        // Show placeholder and hide question
        document.getElementById('study-content').style.display = 'block';
        document.getElementById('question-card').style.display = 'none';

        // Reset question state
        this.currentQuestion = null;
        this.selectedAnswer = '';
    }

    toggleFocusMode() {
        this.studySession.focusMode = !this.studySession.focusMode;
        const btn = document.getElementById('focus-mode-btn');
        
        if (this.studySession.focusMode) {
            btn.classList.remove('btn-outline');
            btn.classList.add('btn-primary');
            btn.innerHTML = '👁️ Focus Mode';
        } else {
            btn.classList.remove('btn-primary');
            btn.classList.add('btn-outline');
            btn.innerHTML = '👁️ Focus Mode';
        }

        // Show/hide focus indicator if session is active
        if (this.studySession.isActive) {
            document.getElementById('focus-indicator').style.display = 
                this.studySession.focusMode ? 'flex' : 'none';
        }
    }

    handleFileUpload(event) {
        const files = Array.from(event.target.files);
        this.studySession.uploadedFiles.push(...files);
        
        const container = document.getElementById('uploaded-files');
        container.innerHTML = '';
        
        this.studySession.uploadedFiles.forEach((file, index) => {
            const fileItem = document.createElement('div');
            fileItem.className = 'file-item';
            fileItem.innerHTML = `
                <span>📄</span>
                <span>${file.name}</span>
                <span>(${(file.size / 1024 / 1024).toFixed(2)} MB)</span>
            `;
            container.appendChild(fileItem);
        });
    }

    startTimer() {
        this.timer = setInterval(() => {
            if (this.studySession.isActive && this.studySession.startTime) {
                this.studySession.elapsedTime = Math.floor((Date.now() - this.studySession.startTime.getTime()) / 1000);
                this.updateTimerDisplay();
            }
        }, 1000);
    }

    stopTimer() {
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
    }

    updateTimerDisplay() {
        const hours = Math.floor(this.studySession.elapsedTime / 3600);
        const minutes = Math.floor((this.studySession.elapsedTime % 3600) / 60);
        const seconds = this.studySession.elapsedTime % 60;
        
        const timeString = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        document.getElementById('timer').textContent = timeString;
    }

    generateMockQuestions() {
        return [
            {
                id: 1,
                subject: 'mathematics',
                topic: 'Algebra',
                difficulty: 2,
                question: 'What is the value of x in the equation 2x + 5 = 13?',
                options: {
                    A: '3',
                    B: '4',
                    C: '5',
                    D: '6'
                },
                correct: 'B',
                explanation: 'To solve 2x + 5 = 13, subtract 5 from both sides: 2x = 8, then divide by 2: x = 4.'
            },
            {
                id: 2,
                subject: 'physics',
                topic: 'Mechanics',
                difficulty: 3,
                question: 'What is the acceleration due to gravity on Earth?',
                options: {
                    A: '9.8 m/s²',
                    B: '10.2 m/s²',
                    C: '8.9 m/s²',
                    D: '11.1 m/s²'
                },
                correct: 'A',
                explanation: 'The standard acceleration due to gravity on Earth is approximately 9.8 m/s².'
            },
            {
                id: 3,
                subject: 'chemistry',
                topic: 'Periodic Table',
                difficulty: 1,
                question: 'What is the chemical symbol for gold?',
                options: {
                    A: 'Go',
                    B: 'Gd',
                    C: 'Au',
                    D: 'Ag'
                },
                correct: 'C',
                explanation: 'The chemical symbol for gold is Au, derived from the Latin word "aurum".'
            },
            {
                id: 4,
                subject: 'biology',
                topic: 'Cell Biology',
                difficulty: 2,
                question: 'Which organelle is responsible for photosynthesis in plant cells?',
                options: {
                    A: 'Mitochondria',
                    B: 'Chloroplast',
                    C: 'Nucleus',
                    D: 'Ribosome'
                },
                correct: 'B',
                explanation: 'Chloroplasts contain chlorophyll and are responsible for photosynthesis in plant cells.'
            },
            {
                id: 5,
                subject: 'english',
                topic: 'Grammar',
                difficulty: 1,
                question: 'Which of the following is a proper noun?',
                options: {
                    A: 'city',
                    B: 'London',
                    C: 'building',
                    D: 'river'
                },
                correct: 'B',
                explanation: 'London is a proper noun because it names a specific place and is capitalized.'
            }
        ];
    }

    loadNextQuestion() {
        const subjectQuestions = this.questions.filter(q => q.subject === this.studySession.subject);
        if (subjectQuestions.length === 0) {
            // If no questions for selected subject, use any question
            this.currentQuestion = this.questions[Math.floor(Math.random() * this.questions.length)];
        } else {
            this.currentQuestion = subjectQuestions[Math.floor(Math.random() * subjectQuestions.length)];
        }
        
        this.selectedAnswer = '';
        this.displayQuestion();
    }

    displayQuestion() {
        if (!this.currentQuestion) return;

        // Update question meta
        document.getElementById('question-meta').innerHTML = `
            <span>${this.currentQuestion.subject}</span>
            <span>Level ${this.currentQuestion.difficulty}</span>
        `;

        // Update question text
        document.getElementById('question-text').textContent = this.currentQuestion.question;

        // Update options
        const optionsContainer = document.getElementById('question-options');
        optionsContainer.innerHTML = '';

        Object.entries(this.currentQuestion.options).forEach(([key, value]) => {
            const option = document.createElement('div');
            option.className = 'option';
            option.innerHTML = `
                <span class="option-key">${key}.</span>
                <span>${value}</span>
            `;
            option.addEventListener('click', () => this.selectAnswer(key, option));
            optionsContainer.appendChild(option);
        });

        // Reset buttons and explanation
        document.getElementById('check-answer-btn').style.display = 'inline-flex';
        document.getElementById('next-question-btn').style.display = 'none';
        document.getElementById('question-explanation').style.display = 'none';
    }

    selectAnswer(answer, optionElement) {
        // Remove previous selection
        document.querySelectorAll('.option').forEach(opt => {
            opt.classList.remove('selected');
        });

        // Add selection to clicked option
        optionElement.classList.add('selected');
        this.selectedAnswer = answer;
    }

    checkAnswer() {
        if (!this.selectedAnswer) {
            alert('Please select an answer first.');
            return;
        }

        // Show explanation
        const explanationDiv = document.getElementById('question-explanation');
        explanationDiv.innerHTML = `
            <h4>Explanation:</h4>
            <p>${this.currentQuestion.explanation}</p>
            <p><strong>Correct Answer: ${this.currentQuestion.correct}</strong></p>
        `;
        explanationDiv.style.display = 'block';

        // Highlight correct answer
        document.querySelectorAll('.option').forEach((opt, index) => {
            const key = Object.keys(this.currentQuestion.options)[index];
            if (key === this.currentQuestion.correct) {
                opt.style.backgroundColor = '#4ade80';
                opt.style.color = 'white';
            } else if (key === this.selectedAnswer && this.selectedAnswer !== this.currentQuestion.correct) {
                opt.style.backgroundColor = '#ef4444';
                opt.style.color = 'white';
            }
        });

        // Update buttons
        document.getElementById('check-answer-btn').style.display = 'none';
        document.getElementById('next-question-btn').style.display = 'inline-flex';
    }

    initChart() {
        // Simple canvas-based chart for weekly activity
        const canvas = document.getElementById('activity-chart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const data = [2, 4, 3, 5, 2, 3, 4]; // Mock data for 7 days
        const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        
        // Clear canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Chart dimensions
        const chartWidth = canvas.width - 80;
        const chartHeight = canvas.height - 60;
        const barWidth = chartWidth / data.length;
        const maxValue = Math.max(...data);
        
        // Draw bars
        ctx.fillStyle = '#c3d1e8';
        data.forEach((value, index) => {
            const barHeight = (value / maxValue) * chartHeight;
            const x = 40 + index * barWidth + barWidth * 0.1;
            const y = canvas.height - 30 - barHeight;
            const width = barWidth * 0.8;
            
            ctx.fillRect(x, y, width, barHeight);
            
            // Draw labels
            ctx.fillStyle = '#3a3a3a';
            ctx.font = '12px Work Sans';
            ctx.textAlign = 'center';
            ctx.fillText(labels[index], x + width/2, canvas.height - 10);
            
            // Draw values
            ctx.fillText(value + 'h', x + width/2, y - 5);
            
            ctx.fillStyle = '#c3d1e8';
        });
        
        // Draw axes
        ctx.strokeStyle = '#a0a0a0';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(40, canvas.height - 30);
        ctx.lineTo(canvas.width - 20, canvas.height - 30);
        ctx.moveTo(40, canvas.height - 30);
        ctx.lineTo(40, 30);
        ctx.stroke();
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new StudyAI();
});