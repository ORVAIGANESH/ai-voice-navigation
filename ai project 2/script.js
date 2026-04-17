let map;
window.onload = function(){

speak("Welcome. AI voice navigation system is ready. Press the microphone button and speak your command.");

}
function speak(text){

const speech = new SpeechSynthesisUtterance();

speech.text = text;

speech.volume = 1;

speech.rate = 1;

speech.pitch = 1;

window.speechSynthesis.speak(speech);

}

function getLocation(){

if(navigator.geolocation){

navigator.geolocation.getCurrentPosition(function(position){

let lat = position.coords.latitude;
let lon = position.coords.longitude;

map = L.map('map').setView([lat, lon], 15);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {

maxZoom: 19,

}).addTo(map);

L.marker([lat, lon]).addTo(map)

.bindPopup("You are here")

.openPopup();

document.getElementById("status").innerText =
"Location detected";

speak("Your location has been detected");

});

}

}

function startListening(){

if (!('webkitSpeechRecognition' in window)) {
alert("Speech recognition not supported. Use Google Chrome.");
return;
}

const recognition = new webkitSpeechRecognition();

recognition.lang = "en-US";
recognition.continuous = false;
recognition.interimResults = false;

recognition.onstart = function(){
document.getElementById("status").innerText =
"Listening... Speak now";
};

recognition.onresult = function(event){

let text = event.results[0][0].transcript;

document.getElementById("status").innerText =
"You said: " + text;

speak("You said " + text);
handleCommand(text);

};

recognition.onerror = function(event){

console.log("Speech error:", event.error);

if(event.error === "not-allowed"){
document.getElementById("status").innerText =
"Microphone permission denied";
}

else if(event.error === "no-speech"){
document.getElementById("status").innerText =
"No speech detected. Try again.";
}

else{
document.getElementById("status").innerText =
"Speech error: " + event.error;
}

};

recognition.onend = function(){
console.log("Speech recognition stopped");
};

recognition.start();

}

async function startCamera(){

const video = document.getElementById("camera");

const stream = await navigator.mediaDevices.getUserMedia({video:true});

video.srcObject = stream;

const model = await cocoSsd.load();

detectObjects(video, model);
detectGender(video);
}
let lastObject = "";

let lastSpoken = "";
let lastTime = 0;

async function detectObjects(video, model){

while(true){

const predictions = await model.detect(video);

if(predictions.length > 0){

let object = predictions[0].class;

let width = predictions[0].bbox[2];

/* distance estimation */

let distance = Math.round(1000 / width);

/* update screen */

document.getElementById("status").innerText =
object + " detected at " + distance + " centimeters";

/* build message */

let message = "";

if(object === "person"){
message = "Person detected ahead at " + distance + " centimeters";
}

else if(object === "cell phone"){
message = "Cell phone detected at " + distance + " centimeters";
}

else if(object === "chair"){
message = "Chair detected ahead at " + distance + " centimeters";
}

else if(object === "bottle"){
message = "Bottle detected at " + distance + " centimeters";
}

else if(object === "laptop"){
message = "Laptop detected at " + distance + " centimeters";
}

else if(object === "backpack"){
message = "Bag detected at " + distance + " centimeters";
}

else{
message = "Obstacle detected " + object + " at " + distance + " centimeters";
}

/* prevent repeating speech too fast */

let now = Date.now();

if(message !== lastSpoken || now - lastTime > 3000){

speak(message);

lastSpoken = message;
lastTime = now;

}

}

/* small delay */

await new Promise(r => setTimeout(r,1000));

}

}
async function detectGender(video){

setInterval(async () => {

const detections = await faceapi
.detectAllFaces(video,new faceapi.TinyFaceDetectorOptions())
.withAgeAndGender();

detections.forEach(result => {

let gender = result.gender;

speak(gender + " person detected");

});

},5000);

}

function emergencyAlert(){

const overlay = document.getElementById("emergencyOverlay");

const siren = document.getElementById("sirenSound");

overlay.style.display = "flex";

siren.play();

speak("Emergency alert activated");

/* auto stop after 10 seconds */

setTimeout(stopEmergency,10000);

}
function stopEmergency(){

const overlay = document.getElementById("emergencyOverlay");

const siren = document.getElementById("sirenSound");

overlay.style.display = "none";

siren.pause();

siren.currentTime = 0;

speak("Emergency stopped");

}
function handleCommand(text){

text = text.toLowerCase();

if(text.includes("location")){

getLocation();
speak("Getting your location");

}

else if(text.includes("camera")){

startCamera();
speak("Starting obstacle detection");

}

else if(text.includes("help")){

emergencyAlert();
speak("Emergency alert activated");

}

else if(text.includes("youtube")){

speak("Opening YouTube");
window.open("https://www.youtube.com","_blank");

}

else if(text.includes("google")){

speak("Opening Google");
window.open("https://www.google.com","_blank");

}

else if(text.includes("gmail")){

speak("Opening Gmail");
window.open("https://mail.google.com","_blank");

}

else if(text.includes("maps")){

speak("Opening Google Maps");
window.open("https://maps.google.com","_blank");

}

else if(text.includes("calculator")){

speak("Opening calculator");
window.open("https://www.google.com/search?q=calculator","_blank");

}

else if(text.includes("facebook")){

speak("Opening Facebook");
window.open("https://www.facebook.com","_blank");

}

else if(text.includes("instagram")){

speak("Opening Instagram");
window.open("https://www.instagram.com","_blank");

}

else if(text.includes("whatsapp")){

speak("Opening WhatsApp");
window.open("https://web.whatsapp.com","_blank");

}

else if(text.includes("weather")){

speak("Opening weather information");
window.open("https://www.google.com/search?q=weather","_blank");

}

else if(text.includes("time")){

let time = new Date().toLocaleTimeString();
speak("The current time is " + time);

}

else if(text.includes("date")){

let date = new Date().toDateString();
speak("Today's date is " + date);

}

else if(text.includes("search")){

let query = text.replace("search","").trim();

speak("Searching for " + query);

window.open("https://www.google.com/search?q=" + query,"_blank");

}

else{

speak("Sorry I did not understand the command");

}

}