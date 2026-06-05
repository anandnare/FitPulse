// --- MET values mapping ---
const MET_VALUES = {
    running: 8.0,
    cycling: 7.5,
    walking: 3.5,
    swimming: 6.0
};

// --- App State ---
let totalCaloriesBurned = 0;
let dailyGoal = 500;

// --- DOM Elements ---
const themeToggleBtn = document.getElementById('theme-toggle');
const trackerForm = document.getElementById('tracker-form');
const heightUnitSelect = document.getElementById('height-unit');
const heightLabel = document.getElementById('height-label');
const heightInput = document.getElementById('height');
const weightInput = document.getElementById('weight');
const activityTypeSelect = document.getElementById('activity-type');
const durationInput = document.getElementById('duration');
const calorieGoalInput = document.getElementById('calorie-goal');

const totalBurnedDisplay = document.getElementById('total-burned');
const targetDisplay = document.getElementById('target-display');
const goalProgressBar = document.getElementById('goal-progress');
const progressPercent = document.getElementById('progress-percent');
const activityTableBody = document.getElementById('activity-log-table');
const locationDisplay = document.getElementById('location-display');

// --- 1. Light/Dark Mode Switcher ---
themeToggleBtn.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    
    // Switch Icon
    const icon = themeToggleBtn.querySelector('i');
    if(newTheme === 'dark') {
        icon.className = 'fa-solid fa-sun';
    } else {
        icon.className = 'fa-solid fa-moon';
    }
});

// --- 2. Dynamic Height Unit Parameter Label Changes ---
heightUnitSelect.addEventListener('change', () => {
    const unit = heightUnitSelect.value;
    if (unit === 'cm') {
        heightLabel.textContent = "Height (cm)";
        heightInput.value = "170";
        heightInput.min = "50";
        heightInput.max = "250";
    } else {
        heightLabel.textContent = "Height (inches)";
        heightInput.value = "67";
        heightInput.min = "20";
        heightInput.max = "100";
    }
});

// --- 3. Live Native Location Tracker ---
function initLocationTracker() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const lat = position.coords.latitude.toFixed(2);
                const lon = position.coords.longitude.toFixed(2);
                locationDisplay.querySelector('span').textContent = `Lat: ${lat}, Lon: ${lon}`;
            },
            (error) => {
                // Friendly fallback if user blocks location permissions
                locationDisplay.querySelector('span').textContent = "Mumbai, MH, India";
            }
        );
    } else {
        locationDisplay.querySelector('span').textContent = "Location unsupported";
    }
}
window.addEventListener('DOMContentLoaded', initLocationTracker);

// --- 4. Form Submission & MET Calculations ---
trackerForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const weightKg = parseFloat(weightInput.value);
    const selectedActivity = activityTypeSelect.value;
    const durationMin = parseFloat(durationInput.value);
    dailyGoal = parseFloat(calorieGoalInput.value);

    // Dynamic configuration adjustments
    targetDisplay.textContent = dailyGoal;

    // Standard MET Formula: Calories = MET * 3.5 * weight (kg) / 200 * duration (mins)
    const met = MET_VALUES[selectedActivity];
    const calculatedCalories = Math.round(met * 3.5 * weightKg / 200 * durationMin);

    // Update global state
    totalCaloriesBurned += calculatedCalories;
    
    // Add data entry row to the UI table
    appendActivityRow(selectedActivity, durationMin, calculatedCalories);
    
    // Refresh calculations & dynamic components
    updateDashboardMetrics();

    // Clean inputs
    durationInput.value = '';
});

// --- Helper UI render components ---
function appendActivityRow(activity, duration, calories) {
    const emptyRow = activityTableBody.querySelector('.empty-row');
    if (emptyRow) emptyRow.remove();

    const row = document.createElement('tr');
    row.innerHTML = `
        <td style="text-transform: capitalize;"><strong>${activity}</strong></td>
        <td>${duration} mins</td>
        <td class="text-orange"><strong>+${calories} kcal</strong></td>
    `;
    activityTableBody.prepend(row);
}

function updateDashboardMetrics() {
    totalBurnedDisplay.textContent = totalCaloriesBurned;

    // Calculate progress metric %
    let percentage = Math.round((totalCaloriesBurned / dailyGoal) * 100);
    if (percentage > 100) percentage = 100; // Cap visual scale at 100%

    goalProgressBar.style.width = `${percentage}%`;
    progressPercent.textContent = `${percentage}%`;
}
