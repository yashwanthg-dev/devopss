
import { auth, db } from "./firebase.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.3.0/firebase-auth.js";

import {
    doc,
    getDoc,
    collection,
    addDoc,
    updateDoc,
    deleteDoc,
    serverTimestamp,
    onSnapshot
} from "https://www.gstatic.com/firebasejs/13.3.0/firebase-firestore.js";

const createEventBtn = document.getElementById("createEventBtn");
const registrationsList = document.getElementById("registrationsList");
const announcementTitle = document.getElementById("announcementTitle");
const announcementMessage = document.getElementById("announcementMessage");
const publishAnnouncementBtn = document.getElementById("publishAnnouncementBtn");
const adminAnnouncements = document.getElementById("adminAnnouncements");
const adminEventsList = document.getElementById("adminEventsList");

createEventBtn.disabled = true;

let isAdmin = false;

// Verify Admin account
onAuthStateChanged(auth, async (user) => {
    if (!user) {
        window.location.href = "index.html";
        return;
    }

    try {
        const userDoc = await getDoc(doc(db, "users", user.uid));

        if (!userDoc.exists() || userDoc.data().role !== "admin") {
            alert("Access denied. Admins only.");
            window.location.href = "dashboard.html";
            return;
        }

        isAdmin = true;
        // Load published announcements
onSnapshot(collection(db, "announcements"), (snapshot) => {
    adminAnnouncements.innerHTML = "";

    if (snapshot.empty) {
        adminAnnouncements.textContent = "No announcements published yet.";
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
        adminAnnouncements.appendChild(card);
    });

}, (error) => {
    adminAnnouncements.textContent = "Error: " + error.message;
});
        createEventBtn.disabled = false;

        alert("Welcome, Admin!");

        // Load and manage events
        onSnapshot(collection(db, "events"), (snapshot) => {
            adminEventsList.innerHTML = "";

            if (snapshot.empty) {
                adminEventsList.textContent = "No events created yet.";
                return;
            }

            snapshot.forEach((item) => {
                const event = item.data();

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

                const editBtn = document.createElement("button");
                editBtn.textContent = "Edit Event";

                editBtn.addEventListener("click", async () => {
                    const newTitle = prompt("Enter event name:", event.title);
                    if (newTitle === null) return;

                    const newDescription = prompt(
                        "Enter event description:", event.description
                    );
                    if (newDescription === null) return;

                    const newDate = prompt("Enter event date (YYYY-MM-DD):", event.date);
                    if (newDate === null) return;

                    const newVenue = prompt("Enter event venue:", event.venue);
                    if (newVenue === null) return;

                    if (!newTitle.trim() || !newDescription.trim() ||
                        !newDate.trim() || !newVenue.trim()) {
                        alert("All event details are required.");
                        return;
                    }

                    try {
                        await updateDoc(doc(db, "events", item.id), {
                            title: newTitle.trim(),
                            description: newDescription.trim(),
                            date: newDate.trim(),
                            venue: newVenue.trim()
                        });

                        alert("Event updated successfully!");
                    } catch (error) {
                        alert("Update failed: " + error.message);
                    }
                });

                const deleteBtn = document.createElement("button");
                deleteBtn.textContent = "Delete Event";

                deleteBtn.addEventListener("click", async () => {
                    const confirmDelete = confirm(
                        "Are you sure you want to delete " + event.title + "?"
                    );

                    if (!confirmDelete) return;

                    try {
                        await deleteDoc(doc(db, "events", item.id));
                        alert("Event deleted successfully!");
                    } catch (error) {
                        alert("Delete failed: " + error.message);
                    }
                });

                card.append(
                    title, description, date, venue, editBtn, deleteBtn
                );

                adminEventsList.appendChild(card);
            });

        }, (error) => {
            adminEventsList.textContent =
                "Unable to load events: " + error.message;
        });

        // Load registered students
        onSnapshot(collection(db, "registrations"), (snapshot) => {
            registrationsList.innerHTML = "";

            if (snapshot.empty) {
                registrationsList.textContent =
                    "No students have registered yet.";
                return;
            }

            snapshot.forEach((item) => {
                const student = item.data();

                const card = document.createElement("div");
                card.className = "event-card";

                const name = document.createElement("h3");
                name.textContent = student.studentName;

                const usn = document.createElement("p");
                usn.textContent = "USN: " + student.usn;

                const department = document.createElement("p");
                department.textContent = "Department: " + student.department;

                const email = document.createElement("p");
                email.textContent = "Email: " + student.studentEmail;

                const event = document.createElement("p");
                event.textContent = "Event: " + student.eventTitle;

                card.append(name, usn, department, email, event);
                registrationsList.appendChild(card);
            });

        }, (error) => {
            registrationsList.textContent =
                "Unable to load registrations: " + error.message;
        });

    } catch (error) {
        alert("Could not verify admin access: " + error.message);
    }
});

// Create a new event
createEventBtn.addEventListener("click", async () => {
    if (!isAdmin) return;

    const title = document.getElementById("eventTitle").value.trim();
    const description = document.getElementById("eventDescription").value.trim();
    const date = document.getElementById("eventDate").value;
    const venue = document.getElementById("eventVenue").value.trim();

    if (!title || !description || !date || !venue) {
        alert("Please fill in all event details.");
        return;
    }

    try {
        await addDoc(collection(db, "events"), {
            title,
            description,
            date,
            venue,
            createdBy: auth.currentUser.uid,
            createdAt: serverTimestamp()
        });

        alert("Event created successfully!");

        document.getElementById("eventTitle").value = "";
        document.getElementById("eventDescription").value = "";
        document.getElementById("eventDate").value = "";
        document.getElementById("eventVenue").value = "";

    } catch (error) {
        alert("Error creating event: " + error.message);
    }
});

// Publish Announcement
publishAnnouncementBtn.addEventListener("click", async () => {
    if (!isAdmin) return;

    const title = announcementTitle.value.trim();
    const message = announcementMessage.value.trim();

    if (!title || !message) {
        alert("Please enter announcement title and details.");
        return;
    }

    try {
        await addDoc(collection(db, "announcements"), {
            title: title,
            message: message,
            createdBy: auth.currentUser.uid,
            createdAt: serverTimestamp()
        });

        alert("Announcement published successfully!");

        announcementTitle.value = "";
        announcementMessage.value = "";

    } catch (error) {
        alert("Publishing failed: " + error.message);
    }
});
