import React, { useEffect, useState } from "react";

const StudentNotifications = () => {
  const [notes, setNotes] = useState([]);
  const token = localStorage.getItem("token"); // student's token

  useEffect(() => {
    fetch("https://carrier-1-9qft.onrender.com/api/notifications/my", { headers: { Authorization: "Bearer " + token }})
      .then(r=>r.json()).then(d=> { if(d.success) setNotes(d.notifications) });
  }, []);

  const markRead = async (id) => {
    await fetch("https://carrier-1-9qft.onrender.com/api/notifications/read/" + id, { method: "POST", headers: { Authorization: "Bearer " + token }});
    setNotes(prev => prev.map(n => n._id===id ? {...n, read:true} : n));
  };

  return (
    <div>
      <h3>Notifications</h3>
      {notes.map(n => (
        <div key={n._id} style={{ background: n.read ? "#f7f7f7" : "#fff7e6", padding:10, margin:8 }}>
          <div>{n.message}</div>
          <small>{new Date(n.createdAt).toLocaleString()}</small>
          {!n.read && <button onClick={()=>markRead(n._id)}>Mark read</button>}
        </div>
      ))}
    </div>
  );
}

export default StudentNotifications;
