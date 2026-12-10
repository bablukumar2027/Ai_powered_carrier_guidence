import React, { useEffect, useState, useContext, useCallback } from "react";
import { AuthContext } from "./AuthContext";
import "./StudentCounsellingSlots.css";

const CounsellingHub = () => {
  const { token, user } = useContext(AuthContext);
  const [activeSection, setActiveSection] = useState("available");
  const [slots, setSlots] = useState([]);
  const [mySlots, setMySlots] = useState([]);
  const [history, setHistory] = useState([]);
  const [createSlotData, setCreateSlotData] = useState({
    date: "",
    time: "",
    mode: "Online",
    maxStudents: 10,
  });

  // ===========================
  // FETCH — AVAILABLE SLOTS
  // ===========================
  const fetchAvailableSlots = useCallback(() => {
    fetch("https://carrier-1-9qft.onrender.com/api/counselling/available")
      .then((res) => res.json())
      .then((data) => data.success && setSlots(data.slots));
  }, []);

  // ===========================
  // FETCH — MY BOOKINGS
  // ===========================
  const fetchMySlots = useCallback(() => {
    fetch("https://carrier-1-9qft.onrender.com/api/counselling/my", {
      headers: { Authorization: "Bearer " + token },
    })
      .then((res) => res.json())
      .then((data) => data.success && setMySlots(data.slots));
  }, [token]);

  // ===========================
  // FETCH — COUNSELLING HISTORY
  // ===========================
  const fetchHistory = useCallback(() => {
    fetch("https://carrier-1-9qft.onrender.com/api/counselling/history", {
      headers: { Authorization: "Bearer " + token },
    })
      .then((res) => res.json())
      .then((data) => data.success && setHistory(data.history));
  }, [token]);

  // ===========================
  // BOOK A SLOT
  // ===========================
  const handleBook = async (slotId) => {
    const res = await fetch(`https://carrier-1-9qft.onrender.com/api/counselling/book/${slotId}`, {
      method: "POST",
      headers: { Authorization: "Bearer " + token },
    });

    const data = await res.json();
    alert(data.message);

    if (data.success) fetchAvailableSlots();
  };

  // ===========================
  // CREATE SLOT (NGO ONLY)
  // ===========================
  const handleCreateSlot = async () => {
    const res = await fetch("https://carrier-1-9qft.onrender.com/api/counselling/create", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
      body: JSON.stringify(createSlotData),
    });

    const data = await res.json();
    alert(data.message);
  };

  // LOAD DEFAULT DATA
  useEffect(() => {
    fetchAvailableSlots();
    fetchMySlots();
    fetchHistory();
  }, [fetchAvailableSlots, fetchMySlots, fetchHistory]);

  // ===========================
  // RENDER SECTIONS
  // ===========================
  const renderSection = () => {
    switch (activeSection) {
      case "available":
        return (
          <div className="section">
            <h2>Available Counselling Slots</h2>
            {slots.length === 0 && <p>No slots available.</p>}
            {slots.map((slot) => (
              <div className="slot-card" key={slot._id}>
                <h3>{slot.ngoId?.ngoName}</h3>
                <p><b>Date:</b> {slot.date}</p>
                <p><b>Time:</b> {slot.time}</p>
                <p><b>Mode:</b> {slot.mode}</p>
                <p><b>Max Students:</b> {slot.maxStudents}</p>

                <button onClick={() => handleBook(slot._id)}>Book Slot</button>
              </div>
            ))}
          </div>
        );

      case "my":
        return (
          <div className="section">
            <h2>My Counselling Bookings</h2>
            {mySlots.length === 0 && <p>No bookings yet.</p>}
            {mySlots.map((slot) => (
              <div className="slot-card" key={slot._id}>
                <h3>{slot.ngoId?.ngoName}</h3>
                <p><b>Date:</b> {slot.date}</p>
                <p><b>Time:</b> {slot.time}</p>
                <p><b>Status:</b> Booked</p>
              </div>
            ))}
          </div>
        );

      case "history":
        return (
          <div className="section">
            <h2>Counselling History</h2>
            {history.length === 0 && <p>No history available.</p>}
            {history.map((session) => (
              <div className="slot-card" key={session._id}>
                <h3>{session.ngoName}</h3>
                <p><b>Date:</b> {session.date}</p>
                <p><b>Feedback:</b> {session.feedback}</p>
              </div>
            ))}
          </div>
        );

      case "create":
        return (
          <div className="section">
            <h2>Create Counselling Slot (NGO Only)</h2>
            <input
              type="date"
              value={createSlotData.date}
              onChange={(e) => setCreateSlotData({ ...createSlotData, date: e.target.value })}
            />
            <input
              type="time"
              value={createSlotData.time}
              onChange={(e) => setCreateSlotData({ ...createSlotData, time: e.target.value })}
            />
            <select
              value={createSlotData.mode}
              onChange={(e) => setCreateSlotData({ ...createSlotData, mode: e.target.value })}
            >
              <option>Online</option>
              <option>Offline</option>
            </select>
            <input
              type="number"
              value={createSlotData.maxStudents}
              onChange={(e) => setCreateSlotData({ ...createSlotData, maxStudents: e.target.value })}
            />

            <button onClick={handleCreateSlot}>Create Slot</button>
          </div>
        );

      default:
        return <p>Select a section</p>;
    }
  };

  return (
    <div className="counselling-hub">
      <aside className="sidebar">
        <h3>Counselling Hub</h3>

        <button onClick={() => setActiveSection("available")}>Available Slots</button>
        <button onClick={() => setActiveSection("my")}>My Bookings</button>
        <button onClick={() => setActiveSection("history")}>History</button>

        {/* NGO ONLY */}
        {user?.role === "ngo" && (
          <>
            <hr />
            <button onClick={() => setActiveSection("create")}>Create Slot</button>
          </>
        )}
      </aside>

      <main className="main-panel">{renderSection()}</main>
    </div>
  );
};

export default CounsellingHub;
