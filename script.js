class ProfessionalStopwatch {
    constructor() {
        this.startTime = 0;
        this.elapsedTime = 0;
        this.timerInterval = null;
        this.isRunning = false;
        this.lapCount = 0;
        this.lapTimes = [];
        
        // DOM elements
        this.timeDisplay = document.getElementById('timeDisplay');
        this.millisecondsDisplay = document.getElementById('milliseconds');
        this.startButton = document.getElementById('startBtn');
        this.pauseButton = document.getElementById('pauseBtn');
        this.resetButton = document.getElementById('resetBtn');
        this.lapButton = document.getElementById('lapBtn');
        this.lapTimesList = document.getElementById('lapTimes');
        
        // Watch animation elements
        this.secondHand = document.getElementById('secondHand');
        this.minuteHand = document.getElementById('minuteHand');
        
        this.initializeEventListeners();
        this.updateDisplay();
        this.updateButtonStates();
        this.initializeWatchAnimation();
    }
    
    initializeEventListeners() {
        this.startButton.addEventListener('click', () => this.start());
        this.pauseButton.addEventListener('click', () => this.pause());
        this.resetButton.addEventListener('click', () => this.reset());
        this.lapButton.addEventListener('click', () => this.lap());
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space') {
                e.preventDefault();
                this.isRunning ? this.pause() : this.start();
            } else if (e.code === 'KeyR' && e.ctrlKey) {
                e.preventDefault();
                this.reset();
            } else if (e.code === 'KeyL' && this.isRunning) {
                e.preventDefault();
                this.lap();
            }
        });
    }
    
    initializeWatchAnimation() {
        // Stop default CSS animations
        this.secondHand.style.animation = 'none';
        this.minuteHand.style.animation = 'none';
        
        // Set initial positions
        this.updateWatchHands();
    }
    
    start() {
        if (!this.isRunning) {
            this.startTime = Date.now() - this.elapsedTime;
            this.timerInterval = setInterval(() => this.updateTime(), 10);
            this.isRunning = true;
            this.updateButtonStates();
            this.addVisualFeedback('start');
        }
    }
    
    pause() {
        if (this.isRunning) {
            clearInterval(this.timerInterval);
            this.isRunning = false;
            this.updateButtonStates();
            this.addVisualFeedback('pause');
        }
    }
    
    reset() {
        clearInterval(this.timerInterval);
        this.isRunning = false;
        this.elapsedTime = 0;
        this.lapCount = 0;
        this.lapTimes = [];
        this.updateDisplay();
        this.updateButtonStates();
        this.clearLaps();
        this.updateWatchHands();
        this.addVisualFeedback('reset');
    }
    
    lap() {
        if (this.isRunning) {
            this.lapCount++;
            const lapTime = this.elapsedTime;
            const previousLapTime = this.lapTimes.length > 0 ? this.lapTimes[this.lapTimes.length - 1] : 0;
            const splitTime = lapTime - previousLapTime;
            
            this.lapTimes.push(lapTime);
            this.addLapToList(this.lapCount, lapTime, splitTime);
            this.addVisualFeedback('lap');
        }
    }
    
    updateTime() {
        this.elapsedTime = Date.now() - this.startTime;
        this.updateDisplay();
        this.updateWatchHands();
    }
    
    updateDisplay() {
        const { minutes, seconds, milliseconds } = this.parseTime(this.elapsedTime);
        
        const timeString = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        const millisecondsString = milliseconds.toString().padStart(3, '0');
        
        this.timeDisplay.textContent = timeString;
        this.millisecondsDisplay.textContent = millisecondsString;
    }
    
    updateWatchHands() {
        const { seconds, milliseconds } = this.parseTime(this.elapsedTime);
        const totalSeconds = seconds + (milliseconds / 1000);
        const totalMinutes = Math.floor(this.elapsedTime / 60000);
        
        // Update second hand (360 degrees per minute)
        const secondAngle = (totalSeconds / 60) * 360;
        this.secondHand.style.transform = `rotate(${secondAngle}deg)`;
        
        // Update minute hand (360 degrees per hour)
        const minuteAngle = (totalMinutes / 60) * 360;
        this.minuteHand.style.transform = `rotate(${minuteAngle}deg)`;
    }
    
    parseTime(milliseconds) {
        const totalSeconds = Math.floor(milliseconds / 1000);
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        const ms = milliseconds % 1000;
        
        return { minutes, seconds, milliseconds: ms };
    }
    
    updateButtonStates() {
        this.startButton.disabled = this.isRunning;
        this.pauseButton.disabled = !this.isRunning;
        this.lapButton.disabled = !this.isRunning;
        
        // Update button text based on state
        if (this.isRunning) {
            this.startButton.classList.add('running');
        } else {
            this.startButton.classList.remove('running');
        }
    }
    
    addLapToList(lapNumber, totalTime, splitTime) {
        const lapItem = document.createElement('li');
        const totalTimeFormatted = this.formatDisplayTime(totalTime);
        const splitTimeFormatted = this.formatDisplayTime(splitTime);
        
        lapItem.innerHTML = `
            <div class="lap-info">
                <span class="lap-number">Lap ${lapNumber}</span>
                <span class="lap-split">+${splitTimeFormatted}</span>
            </div>
            <span class="lap-total">${totalTimeFormatted}</span>
        `;
        
        // Add animation class
        lapItem.classList.add('new-lap');
        
        this.lapTimesList.appendChild(lapItem);
        
        // Remove animation class after animation completes
        setTimeout(() => {
            lapItem.classList.remove('new-lap');
        }, 500);
        
        // Auto-scroll to the latest lap
        this.lapTimesList.scrollTop = this.lapTimesList.scrollHeight;
    }
    
    formatDisplayTime(milliseconds) {
        const { minutes, seconds, milliseconds: ms } = this.parseTime(milliseconds);
        return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${Math.floor(ms / 10).toString().padStart(2, '0')}`;
    }
    
    clearLaps() {
        this.lapTimesList.innerHTML = '';
    }
    
    addVisualFeedback(action) {
        const watchFace = document.querySelector('.watch-face');
        const timeDisplay = this.timeDisplay;
        
        // Remove existing feedback classes
        watchFace.classList.remove('feedback-start', 'feedback-pause', 'feedback-reset', 'feedback-lap');
        timeDisplay.classList.remove('feedback-start', 'feedback-pause', 'feedback-reset', 'feedback-lap');
        
        // Add new feedback class
        setTimeout(() => {
            watchFace.classList.add(`feedback-${action}`);
            timeDisplay.classList.add(`feedback-${action}`);
        }, 10);
        
        // Remove feedback class after animation
        setTimeout(() => {
            watchFace.classList.remove(`feedback-${action}`);
            timeDisplay.classList.remove(`feedback-${action}`);
        }, 600);
    }
    
    // Export lap times as CSV
    exportLapTimes() {
        if (this.lapTimes.length === 0) return;
        
        let csvContent = "Lap,Total Time,Split Time\n";
        
        this.lapTimes.forEach((totalTime, index) => {
            const splitTime = index === 0 ? totalTime : totalTime - this.lapTimes[index - 1];
            csvContent += `${index + 1},${this.formatDisplayTime(totalTime)},${this.formatDisplayTime(splitTime)}\n`;
        });
        
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `stopwatch-lap-times-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
    }
}

// Add CSS for additional animations
const additionalStyles = `
    .new-lap {
        animation: slideInLap 0.5s ease-out;
    }
    
    @keyframes slideInLap {
        from {
            transform: translateX(-100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    .feedback-start {
        animation: feedbackPulse 0.6s ease-out;
        --feedback-color: var(--success-color);
    }
    
    .feedback-pause {
        animation: feedbackPulse 0.6s ease-out;
        --feedback-color: var(--warning-color);
    }
    
    .feedback-reset {
        animation: feedbackPulse 0.6s ease-out;
        --feedback-color: var(--danger-color);
    }
    
    .feedback-lap {
        animation: feedbackPulse 0.6s ease-out;
        --feedback-color: var(--accent-color);
    }
    
    @keyframes feedbackPulse {
        0% {
            box-shadow: 0 0 0 0 var(--feedback-color);
        }
        50% {
            box-shadow: 0 0 0 20px rgba(var(--feedback-color), 0.3);
        }
        100% {
            box-shadow: 0 0 0 0 rgba(var(--feedback-color), 0);
        }
    }
    
    .lap-info {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
    }
    
    .lap-number {
        font-weight: 600;
        color: var(--text-primary);
    }
    
    .lap-split {
        font-size: 0.8rem;
        color: var(--text-secondary);
        opacity: 0.8;
    }
    
    .lap-total {
        font-weight: 600;
        color: var(--accent-color);
    }
`;

// Add styles to document
const styleSheet = document.createElement('style');
styleSheet.textContent = additionalStyles;
document.head.appendChild(styleSheet);

// Initialize the stopwatch when the page loads
document.addEventListener('DOMContentLoaded', () => {
    window.stopwatch = new ProfessionalStopwatch();
    
    // Add export functionality (optional)
    document.addEventListener('keydown', (e) => {
        if (e.code === 'KeyE' && e.ctrlKey) {
            e.preventDefault();
            window.stopwatch.exportLapTimes();
        }
    });
    
    // Add keyboard shortcuts info
    console.log('Keyboard shortcuts:');
    console.log('Space: Start/Pause');
    console.log('Ctrl+R: Reset');
    console.log('L: Lap (when running)');
    console.log('Ctrl+E: Export lap times');
});
