
import { auth, db } from "./firebase.js";

import {
    signOut,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.3.0/firebase-auth.js";

import {
    collection,
    onSnapshot,
    doc,
    getDoc,
    setDoc,
    serverTimestamp,
    query,
    where
} from "https://www.gstatic.com/firebasejs/13.3.0/firebase-firestore.js";

// Display events
const eventsList = document.getElementById("eventsList");
// Display College Announcements
const studentAnnouncements = document.getElementById("studentAnnouncements");

if (studentAnnouncements) {
    onSnapshot(collection(db, "announcements"), (snapshot) => {
        studentAnnouncements.innerHTML = "";

        if (snapshot.empty) {
            studentAnnouncements.textContent = "No announcements available.";
            return;
        }

        snapshot.forEach((item) => {
            const announcement = item.data();

            const card = document.createElement("div");
            card.className = "event-card";

            const title = document.createElement("h3");
            title.textContent = announcement.title;

            const message = document.createElement("p");
            message.textContent = announcement.message;

            card.append(title, message);
            studentAnnouncements.appendChild(card);
        });

    }, (error) => {
        studentAnnouncements.textContent =
            "Unable to load announcements: " + error.message;
    });
}

onSnapshot(collection(db, "events"), (snapshot) => {
    eventsList.innerHTML = "";

    if (snapshot.empty) {
        eventsList.textContent = "No events available currently.";
        return;
    }

    const events = snapshot.docs.map(item => ({
        id: item.id,
        ...item.data()
    }));

    events.sort((a, b) =>
        (a.date || "").localeCompare(b.date || "")
    );

    events.forEach((event) => {
        const card = document.createElement("div");
        card.className = "event-card";

        const title = document.createElement("h3");
        title.textContent = event.title;

        const description = document.createElement("p");
        description.textContent = event.description;

        const date = document.createElement("p");
        date.textContent = "Date: " + event.date;

        const venue = document.createElement("p");
        venue.textContent = "Venue: " + event.venue;

        const registerBtn = document.createElement("button");
        registerBtn.textContent = "Register Now";

        registerBtn.addEventListener("click", async () => {
            const user = auth.currentUser;

            if (!user) {
                alert("Please login first.");
                return;
            }

            try {
                // Get student profile
                const userRef = doc(db, "users", user.uid);
                const userSnap = await getDoc(userRef);

                if (!userSnap.exists()) {
                    alert("Student profile not found.");
                    return;
                }

                const student = userSnap.data();

                if (!student.name || !student.usn || !student.department) {
                    alert("Please complete your name, USN and department first.");
                    return;
                }

                // Save registration
                const registrationId = event.id + "_" + user.uid;

                await setDoc(
                    doc(db, "registrations", registrationId),
                    {
                        eventId: event.id,
                        studentId: user.uid,
                        studentName: student.name,
                        usn: student.usn,
                        department: student.department,
                        studentEmail: user.email,
                        eventTitle: event.title,
                        registeredAt: serverTimestamp()
                    }
                );

                alert("Registration successful!");

            } catch (error) {
                alert("Registration failed: " + error.message);
            }
        });

        card.append(title, description, date, venue, registerBtn);
        eventsList.appendChild(card);
    });

}, (error) => {
    eventsList.textContent = "Unable to load events: " + error.message;
});

// Display My Registrations
const myRegistrations = document.getElementById("myRegistrations");

onAuthStateChanged(auth, (user) => {
    if (!user) {
        myRegistrations.textContent = "Please login to view registrations.";
        return;
    }

    onSnapshot(
        query(
            collection(db, "registrations"),
            where("studentId", "==", user.uid)
        ),
        (snapshot) => {
            myRegistrations.innerHTML = "";
            console.log("Logged-in UID:", user.uid);
            console.log("Registrations found:", snapshot.size);

            if (snapshot.empty) {
                myRegistrations.textContent =
                    "You have not registered for any events yet.";
                return;
            }

            snapshot.forEach((item) => {
                const registration = item.data();

                const card = document.createElement("div");
                card.className = "event-card";

                const title = document.createElement("h3");
                title.textContent = registration.eventTitle;

                const status = document.createElement("p");
                status.textContent = "Status: Registered";

                card.append(title, status);
                myRegistrations.appendChild(card);
            });
        },
        (error) => {
            myRegistrations.textContent =
                "Unable to load registrations: " + error.message;
        }
    );
});

// Logout
document.getElementById("logoutBtn").addEventListener("click", async () => {
    try {
        await signOut(auth);
        alert("Logged out successfully!");
        window.location.href = "index.html";
    } catch (error) {
        alert(error.message);
    }
});
