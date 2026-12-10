import React, { useState } from "react";

const NGOCreateSlot = () => {
  const [form, setForm] = useState({
    date: "",
    time: "",
    mode: "Online",
    maxStudents: 10,
  });

  const token = localStorage.getItem("ngoToken");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const res = await fetch("https://carrier-1-9qft.onrender.com/api/counselling/create-slot", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + token,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(form),
    });

    const data = await res.json();

    if (data.success) {
      alert("Slot Created Successfully!");
      setForm({ date: "", time: "", mode: "Online", maxStudents: 10 });
    } else {
      alert(data.message);
    }
  };

  return (
    <div>
      <h2>Create Counselling Slot</h2>
      <form onSubmit={handleSubmit}>
        <input type="date" name="date" value={form.date} onChange={handleChange} required />
        <input type="time" name="time" value={form.time} onChange={handleChange} required />

        <select name="mode" value={form.mode} onChange={handleChange}>
          <option>Online</option>
          <option>Offline</option>
        </select>

        <input
          type="number"
          name="maxStudents"
          placeholder="Max Students"
          value={form.maxStudents}
          onChange={handleChange}
        />

        <button>Create</button>
      </form>
    </div>
  );
};

export default NGOCreateSlot;
