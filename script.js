const toast = document.getElementById("toast");

let journeyStartTime = null;
let journeyArrivalTime = null;
let journeyTimerInterval = null;

function showMessage(message) {
  toast.textContent = message;
  toast.classList.add("show");

  setTimeout(() => toast.classList.remove("show"), 3000);
}

// Hide all dashboard sections
function hideDashboard() {
  document.querySelector(".welcome").hidden = true;
  document.querySelector(".status-card").hidden = true;
  document.querySelector(".sos-section").hidden = true;
  document.querySelector(".features").hidden = true;
  document.querySelector(".bracelet-card").hidden = true;
  document.querySelector(".bottom-nav").style.display = "none";
}
function showDashboard() {
  document.querySelector(".welcome").hidden = false;
  document.querySelector(".status-card").hidden = false;
  document.querySelector(".sos-section").hidden = false;
  document.querySelector(".features").hidden = false;
  document.querySelector(".bracelet-card").hidden = false;

  document.getElementById("navigationScreen").hidden = true;
  document.getElementById("journeyScreen").hidden = true;
  document.getElementById("braceletScreen").hidden = true;
  document.getElementById("aiScreen").hidden = true;
  document.getElementById("trustedCircleScreen").hidden = true;

  document.querySelector(".bottom-nav").style.display = "flex";

  window.scrollTo(0, 0);
}

// =================================
// SAFEWAY TRUSTED CIRCLE
// =================================

function openTrustedCircle() {
  hideDashboard();

  document.getElementById("navigationScreen").hidden = true;
  document.getElementById("journeyScreen").hidden = true;
  document.getElementById("braceletScreen").hidden = true;
  document.getElementById("aiScreen").hidden = true;

  document.getElementById("trustedCircleScreen").hidden = false;

  renderTrustedContacts();
  window.scrollTo(0, 0);
}

function closeTrustedCircle() {
  document.getElementById("trustedCircleScreen").hidden = true;
  showDashboard();
}

const contactName = document.getElementById("contactName");
const contactPhone = document.getElementById("contactPhone");
const contactRelation = document.getElementById("contactRelation");
const addContactButton = document.getElementById("addContactButton");
const trustedContactsList = document.getElementById("trustedContactsList");

function getTrustedContacts() {
  try {
    return JSON.parse(localStorage.getItem("safewayTrustedContacts")) || [];
  } catch {
    return [];
  }
}

function saveTrustedContacts(contacts) {
  localStorage.setItem(
    "safewayTrustedContacts",
    JSON.stringify(contacts)
  );
}

function renderTrustedContacts() {
  const contacts = getTrustedContacts();
  trustedContactsList.replaceChildren();

  if (contacts.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-contacts";

    const icon = document.createElement("span");
    icon.textContent = "👥";

    const message = document.createElement("p");
    message.textContent = "No contacts added yet.";

    empty.append(icon, message);
    trustedContactsList.appendChild(empty);
    return;
  }

  contacts.forEach((contact, index) => {
    const card = document.createElement("div");
    card.className = "trusted-contact";

    const details = document.createElement("div");

    const name = document.createElement("strong");
    name.textContent = contact.name;

    const phone = document.createElement("p");
    phone.textContent = "📞 " + contact.phone;

    const relation = document.createElement("small");
    relation.textContent = contact.relation || "Trusted contact";

    details.append(name, phone, relation);

  // Call button
    const callButton = document.createElement("a");
    callButton.textContent = "📞 Call";
    callButton.href = "tel:" + contact.phone;
    callButton.className = "contact-action call-action";

    // WhatsApp emergency message
    const messageButton = document.createElement("a");
    messageButton.textContent = "💬 Message";

    const phoneForWhatsApp = contact.phone.replace(/\D/g, "");

    const emergencyMessage =
      "EMERGENCY! I need your help. Please contact me as soon as possible.";

    messageButton.href =
      "https://wa.me/" + phoneForWhatsApp +
      "?text=" + encodeURIComponent(emergencyMessage);

    messageButton.target = "_blank";
    messageButton.rel = "noopener noreferrer";
    messageButton.className = "contact-action message-action";

    // Delete button
    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Delete";
    deleteButton.type = "button";

    deleteButton.addEventListener("click", () => {
      const updatedContacts = getTrustedContacts();
      updatedContacts.splice(index, 1);
      saveTrustedContacts(updatedContacts);
      renderTrustedContacts();
      showMessage("Contact deleted.");
    });

    const actions = document.createElement("div");
    actions.className = "contact-actions";

    actions.append(callButton, messageButton, deleteButton);

    card.append(details, actions);
    trustedContactsList.appendChild(card);
  });
}

addContactButton.addEventListener("click", () => {
  const name = contactName.value.trim();
  const phone = contactPhone.value.trim();
  const relation = contactRelation.value.trim();

  if (!name || !phone) {
    showMessage("Please enter a name and phone number.");
    return;
  }

  const cleanPhone = phone.replace(/[\s()-]/g, "");

  if (!/^\+?\d{7,15}$/.test(cleanPhone)) {
    showMessage("Please enter a valid phone number.");
    return;
  }

  const contacts = getTrustedContacts();

  contacts.push({
    name: name,
    phone: cleanPhone,
    relation: relation
  });

  saveTrustedContacts(contacts);

  contactName.value = "";
  contactPhone.value = "";
  contactRelation.value = "";

  renderTrustedContacts();
  showMessage("Contact saved successfully! 💚");
});

renderTrustedContacts();

// SAFE NAVIGATION
function openNavigation() {
  hideDashboard();
  document.getElementById("journeyScreen").hidden = true;
  document.getElementById("navigationScreen").hidden = false;
  window.scrollTo(0, 0);
}

function closeNavigation() {
  showDashboard();
}

// JOURNEY TIMER
function openJourney() {
  hideDashboard();
  document.getElementById("navigationScreen").hidden = true;
  document.getElementById("journeyScreen").hidden = false;
  window.scrollTo(0, 0);
}

function closeJourney() {
  showDashboard();
}

function updateJourneyTimer() {
  if (!journeyStartTime) return;

  const now = Date.now();
  const elapsed = Math.floor((now - journeyStartTime) / 1000);

  const hours = String(Math.floor(elapsed / 3600)).padStart(2, "0");
  const minutes = String(Math.floor((elapsed % 3600) / 60)).padStart(2, "0");
  const seconds = String(elapsed % 60).padStart(2, "0");

  document.getElementById("timerDisplay").textContent =
    `${hours}:${minutes}:${seconds}`;

  if (now > journeyArrivalTime) {
    document.getElementById("journeyStatus").textContent =
      "Overdue! Please check your journey.";
  } else {
    document.getElementById("journeyStatus").textContent =
      "Your journey is being timed.";
  }
}

// Start journey
document.getElementById("startJourneyButton").addEventListener("click", () => {
  const destination =
    document.getElementById("journeyDestination").value.trim();

  const arrival =
    document.getElementById("arrivalTime").value;

  if (!destination || !arrival) {
    showMessage("Enter destination and arrival time.");
    return;
  }

  const [hours, minutes] = arrival.split(":").map(Number);
  const arrivalDate = new Date();
  arrivalDate.setHours(hours, minutes, 0, 0);

  if (arrivalDate.getTime() <= Date.now()) {
    showMessage("Please choose a future arrival time.");
    return;
  }

  if (journeyTimerInterval) clearInterval(journeyTimerInterval);

  journeyStartTime = Date.now();
  journeyArrivalTime = arrivalDate.getTime();

  document.getElementById("journeyStatus").textContent =
    "Journey to " + destination + " started!";

  document.getElementById("startJourneyButton").disabled = true;
  document.getElementById("completeJourneyButton").disabled = false;

  updateJourneyTimer();
  journeyTimerInterval = setInterval(updateJourneyTimer, 1000);

  showMessage("Your journey timer has started!");
});

// Complete journey
document.getElementById("completeJourneyButton").addEventListener("click", () => {
  if (!journeyStartTime) return;

  clearInterval(journeyTimerInterval);
  journeyTimerInterval = null;

  journeyStartTime = null;
  journeyArrivalTime = null;

  document.getElementById("journeyStatus").textContent =
    "Journey completed successfully! 💜";

  document.getElementById("startJourneyButton").disabled = false;
  document.getElementById("completeJourneyButton").disabled = true;

  showMessage("Journey completed!");
});

// Navigation card
document.querySelectorAll(".feature-card")[0]
  .addEventListener("click", openNavigation);
document.querySelectorAll(".feature-card")[1]
  .addEventListener("click", openJourney);  

// =================================
// SAFEWAY EMERGENCY SOS SYSTEM
// =================================

// =================================
// SAFEWAY EMERGENCY WHATSAPP SOS
// =================================



function sendEmergencyWhatsApp() {
    const contacts = getTrustedContacts();

    if (contacts.length === 0) {
        showMessage("Please add Trusted Contacts first!");
        return;
    }

    if (!navigator.geolocation) {
        showMessage("GPS is not supported by this browser.");
        return;
    }

    showMessage("Getting your current location...");

    navigator.geolocation.getCurrentPosition(
        function (position) {
            const latitude = position.coords.latitude;
            const longitude = position.coords.longitude;

            const mapLink =
                "https://www.google.com/maps?q=" +
                latitude + "," + longitude;

            const emergencyMessage =
                "🚨 EMERGENCY ALERT FROM SAFEWAY 🚨\n\n" +
                "I need immediate help!\n" +
                "My current location:\n" +
                mapLink +
                "\n\nPlease contact me immediately.";

            // Remove previous WhatsApp buttons
            const oldContainer =
                document.getElementById("openWhatsAppContainer");

            if (oldContainer) {
                oldContainer.remove();
            }

            // Create a container for all contacts
            const container = document.createElement("div");
            container.id = "openWhatsAppContainer";

            container.style.cssText =
                "position:fixed;" +
                "bottom:20px;" +
                "left:50%;" +
                "transform:translateX(-50%);" +
                "z-index:99999;" +
                "display:flex;" +
                "flex-direction:column;" +
                "gap:10px;" +
                "width:85%;" +
                "max-width:320px;";

            contacts.forEach((contact) => {
                let phone = contact.phone.replace(/\D/g, "");

                if (phone.length === 10) {
                    phone = "91" + phone;
                }

                const whatsappURL =
                    "whatsapp://send?phone=" + phone +
                    "&text=" + encodeURIComponent(emergencyMessage);

                const button = document.createElement("button");

                button.textContent =
                    "OPEN WHATSAPP — " + contact.name;

                button.style.cssText =
                    "padding:14px;" +
                    "background:#25D366;" +
                    "color:white;" +
                    "border:none;" +
                    "border-radius:12px;" +
                    "font-size:14px;" +
                    "font-weight:bold;" +
                    "cursor:pointer;";

                button.addEventListener("click", function () {
                    window.location.href = whatsappURL;
                });

                container.appendChild(button);
            });

            document.body.appendChild(container);

            showMessage(
                "GPS ready! WhatsApp alerts prepared for all contacts."
            );
        },

        function (error) {
            showMessage(
                "GPS unavailable. Please allow location permission."
            );
        },

        {
            enableHighAccuracy: true,
            timeout: 15000,
            maximumAge: 0
        }
    );
}



// Dashboard SOS button
document.getElementById("sosButton").addEventListener("click", () => {
    sendEmergencyWhatsApp();
});

// Bracelet prototype
function openBracelet() {
    hideDashboard();

    document.getElementById("navigationScreen").hidden = true;
    document.getElementById("journeyScreen").hidden = true;
    document.getElementById("braceletScreen").hidden = false;

    window.scrollTo(0, 0);
}

function closeBracelet() {
    document.getElementById("braceletScreen").hidden = true;
    showDashboard();
}

connectButton.addEventListener("click", openBracelet);

// SAFEWAY BLE BRACELET CONNECTION

const SERVICE_UUID = "12345678-1234-1234-1234-1234567890ab";
const CHARACTERISTIC_UUID = "abcdefab-1234-1234-1234-abcdefabcdef";

let safewayDevice = null;
let safewayCharacteristic = null;

const pairBraceletButton = document.getElementById("pairBraceletButton");

pairBraceletButton.addEventListener("click", async function () {
    try {
        if (!navigator.bluetooth) {
            showMessage("Bluetooth is not supported in this browser.");
            return;
        }

        document.getElementById("pairingMessage").textContent =
            "Searching for SAFEWAY Bracelet...";

        safewayDevice = await navigator.bluetooth.requestDevice({
            filters: [{ name: "SAFEWAY-Bracelet" }],
            optionalServices: [SERVICE_UUID]
        });

        safewayDevice.addEventListener("gattserverdisconnected", () => {
            document.getElementById("braceletStatus").textContent = "Disconnected";
            document.getElementById("bluetoothStatus").textContent = "Disconnected";
            document.getElementById("pairingMessage").textContent =
                "Bracelet disconnected. Please reconnect.";
            safewayCharacteristic = null;
        });

        const server = await safewayDevice.gatt.connect();
        const service = await server.getPrimaryService(SERVICE_UUID);

        safewayCharacteristic =
            await service.getCharacteristic(CHARACTERISTIC_UUID);

        await safewayCharacteristic.startNotifications();

        safewayCharacteristic.addEventListener(
            "characteristicvaluechanged",
            function (event) {
                const value = new TextDecoder().decode(
                    event.target.value
                );

                
if (value.trim() === "SOS") {

    document.getElementById("pairingMessage").textContent =
        "SOS received from SAFEWAY Bracelet!";

    showMessage("Bracelet SOS activated!");

    document.getElementById("sosButton").click();
    showMessage("Dashboard SOS button activated!");
}

            }
        );

        document.getElementById("braceletStatus").textContent = "Connected";
        document.getElementById("bluetoothStatus").textContent = "Connected";
        document.getElementById("pairingMessage").textContent =
            "SAFEWAY Bracelet connected successfully! 💚";

        showMessage("Bracelet connected!");

    } catch (error) {
        document.getElementById("pairingMessage").textContent =
            "Connection failed: " + error.message;

        showMessage("Bluetooth connection failed.");
    }
});
// OPEN AI RAKSHAK SCREEN

function openAI() {
    hideDashboard();

    document.getElementById("navigationScreen").hidden = true;
    document.getElementById("journeyScreen").hidden = true;
    document.getElementById("braceletScreen").hidden = true;
    document.getElementById("aiScreen").hidden = false;

    window.scrollTo(0, 0);
}

function closeAI() {
    document.getElementById("aiScreen").hidden = true;
    showDashboard();
}
const aiInput = document.getElementById("aiInput");
const sendAIButton = document.getElementById("sendAIButton");
const chatBox = document.getElementById("chatBox");

function sendAIMessage() {
    const message = aiInput.value.trim();

    if (message === "") return;

    // Display user's message
    const userMessage = document.createElement("div");
    userMessage.className = "chat-message user-message";
    userMessage.textContent = message;

    chatBox.appendChild(userMessage);

    aiInput.value = "";

    // Prototype AI response
    const aiMessage = document.createElement("div");
    aiMessage.className = "chat-message ai-message";

    const lowerMessage = message.toLowerCase();

    if (
        lowerMessage.includes("danger") ||
        lowerMessage.includes("following") ||
        lowerMessage.includes("unsafe") ||
        lowerMessage.includes("scared") ||
        lowerMessage.includes("following me") ||
        lowerMessage.includes("someone is behind me") ||
        lowerMessage.includes("being chased") ||
        lowerMessage.includes("unsafe") ||
        lowerMessage.includes("help")
    ) {
        aiMessage.textContent =
            "Your safety comes first. Move towards a crowded, well-lit place if possible. Contact someone you trust. If you are in immediate danger in India, call 112.";
    } else {
        aiMessage.textContent =
            "I'm here to help. Can you tell me a little more about your situation?";
    }

    chatBox.appendChild(aiMessage);

    chatBox.scrollTop = chatBox.scrollHeight;
}

sendAIButton.addEventListener("click", sendAIMessage);

aiInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        sendAIMessage();
    }
});