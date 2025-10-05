const plannerForm = document.getElementById("planner-form");
const generateBtn = document.getElementById("generate-btn");
const loadingDiv = document.getElementById("loading");
const itineraryOutput = document.getElementById("itinerary-output");
const errorMessageDiv = document.getElementById("error-message");

const apiKey = "AIzaSyCwMNq7lj25MtSYf6qVzhmrUwUecjlthTA"; 
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey}`;

function displayError(message) {
    errorMessageDiv.textContent = message;
    errorMessageDiv.classList.remove("hidden");
}

function hideError() {
    errorMessageDiv.classList.add("hidden");
}

async function generateItinerary(event) {
    event.preventDefault(); 
    hideError();

    const destination = document.getElementById("destination").value;
    const duration = document.getElementById("duration").value;
    const budget = document.getElementById("budget").value;
    const interests = document.getElementById("interests").value;

    if (!destination || !duration || !interests) {
        displayError("Please fill out all required fields.");
        return;
    }

    loadingDiv.classList.remove("hidden");
    itineraryOutput.classList.add("hidden");
    itineraryOutput.innerHTML = "";
    generateBtn.disabled = true;
    generateBtn.innerHTML = '<span class="material-symbols-outlined">hourglass_top</span> Generating...';

    try {
        const prompt = `
            Create a detailed travel itinerary for a trip to ${destination} for ${duration} days.
            The traveler's budget is ${budget} and their main interests are: ${interests}.
            
            The root should be a JSON object with a single key "itinerary", which is an array of day objects.
            Each day object must have:
            - "day": The day number (e.g., 1).
            - "title": A creative title for the day's theme.
            - "activities": An array of activity objects.
            
            Each activity object must have:
            - "time": A suggested time (e.g., "9:00 AM").
            - "description": A concise description of the activity.
            - "estimated_cost": A string indicating the estimated cost (e.g., "$20", "Free").
        `;

        const payload = {
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
                responseMimeType: "application/json",
            },
        };

        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            throw new Error(`API request failed with status ${response.status}. Please try again shortly.`);
        }

        const data = await response.json();
        
        if (!data.candidates || !data.candidates[0].content.parts[0].text) {
             throw new Error("Received an invalid response from the API.");
        }

        const responseText = data.candidates[0].content.parts[0].text;
        const itineraryData = JSON.parse(responseText).itinerary;
        
        displayItinerary(itineraryData, destination);

    } catch (error) {
        console.error("Error generating itinerary:", error);
        displayError(`Failed to generate the itinerary. ${error.message}`);
    } finally {
        loadingDiv.classList.add("hidden");
        generateBtn.disabled = false;
        generateBtn.innerHTML = '<span class="material-symbols-outlined">auto_awesome</span> Generate Itinerary';
    }
}

function displayItinerary(itineraryData, destination) {
    if (!itineraryData || itineraryData.length === 0) {
        displayError("Sorry, we couldn't generate a valid itinerary from the response. Please try again.");
        itineraryOutput.classList.remove("hidden");
        return;
    }
    
    let htmlContent = `
        <header class="results-header">
            <h2 class="results-title">Your Itinerary for ${destination}</h2>
        </header>
        <div class="timeline">
    `;

    itineraryData.forEach((day, index) => {
        htmlContent += `
            <div class="day-plan" data-day="Day ${day.day}">
                <h3 class="day-title">${day.title}</h3>
        `;
        day.activities.forEach((activity, activityIndex) => {
            htmlContent += `
                <div class="activity" style="animation-delay: ${activityIndex * 100}ms;">
                    <p class="activity-time">${activity.time}</p>
                    <p>${activity.description}</p>
                    <p class="activity-cost"><em>Cost: ${activity.estimated_cost}</em></p>
                </div>
            `;
        });
        htmlContent += `</div>`;
    });

    htmlContent += `</div>`;
    itineraryOutput.innerHTML = htmlContent;
    itineraryOutput.classList.remove("hidden");
}

plannerForm.addEventListener("submit", generateItinerary);