document.addEventListener('DOMContentLoaded', () => {
    const registrationForm = document.getElementById('registrationForm');
    const searchForm = document.getElementById('searchForm');
    const donorListItems = document.getElementById('donorListItems');

    // ✅ Handle donor registration
    registrationForm.addEventListener('submit', function (event) {
        event.preventDefault();

        const name = document.getElementById('name').value;
        const email = document.getElementById('email').value;
        const contact = document.getElementById('contact').value;
        const bloodType = document.getElementById('bloodType').value;
        const location = document.getElementById('location').value;

        const donor = { name, email, contact, bloodType, location };

        let donors = JSON.parse(localStorage.getItem('donors')) || [];
        donors.push(donor);
        localStorage.setItem('donors', JSON.stringify(donors));

        alert("Donor registered successfully!");
        registrationForm.reset();
    });

    // ✅ Handle donor search
    searchForm.addEventListener('submit', function (event) {
        event.preventDefault();

        const searchBloodType = document.getElementById('searchBloodType').value;
        const searchLocation = document.getElementById('searchLocation').value;
        donorListItems.innerHTML = '';

        const donors = JSON.parse(localStorage.getItem('donors')) || [];
        const filteredDonors = donors.filter(donor => {
            const matchesBloodType = searchBloodType ? donor.bloodType === searchBloodType : true;
            const matchesLocation = searchLocation ? donor.location === searchLocation : true;
            return matchesBloodType && matchesLocation;
        });

        if (filteredDonors.length > 0) {
            filteredDonors.forEach(donor => {
                const donorItem = document.createElement('p');
                donorItem.innerHTML = `
                    <span>Name:</span> ${donor.name} <br>
                    <span>Blood Type:</span> ${donor.bloodType} <br>
                    <span>Location:</span> ${donor.location} <br>
                    <span>Contact:</span> ${donor.contact}
                `;
                donorListItems.appendChild(donorItem);
            });
        } else {
            donorListItems.innerHTML = '<p>No donors found matching your criteria.</p>';
        }
    });

    // 🩸 Handle Nova Chat
    const chatForm = document.getElementById("chat-form");
    const chatbox = document.getElementById("chatbox");

    chatForm.addEventListener("submit", async function (e) {
        e.preventDefault();

        const msgInput = document.getElementById("msg");
        const userMsg = msgInput.value.trim();
        if (!userMsg) return;

        msgInput.value = "";
        chatbox.innerHTML += `<p><strong>You:</strong> ${userMsg}</p>`;

        try {
            const res = await fetch("/get", {
                method: "POST",
                headers: { "Content-Type": "application/x-www-form-urlencoded" },
                body: `msg=${encodeURIComponent(userMsg)}`
            });

            const reply = await res.text();

            chatbox.innerHTML += `<p><strong>Nova:</strong> ${reply}</p>`;
            chatbox.scrollTop = chatbox.scrollHeight;

            const speech = new SpeechSynthesisUtterance(reply);
            speech.voice = speechSynthesis.getVoices().find(v =>
                v.name.includes("Google") || v.name.includes("Microsoft")
            );
            speech.rate = 1;
            speech.pitch = 1.1;
            window.speechSynthesis.speak(speech);

        } catch (error) {
            chatbox.innerHTML += `<p><strong>Nova:</strong> (Something went wrong)</p>`;
            console.error("❌ Nova chat error:", error);
        }
    });
});

