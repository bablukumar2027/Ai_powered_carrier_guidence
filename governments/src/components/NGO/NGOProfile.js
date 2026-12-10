import React, { useEffect, useState } from "react";
import "./NGOProfile.css";

const NGOProfile = () => {
  const [user, setUser] = useState(null);
  const [docs, setDocs] = useState(null);

  useEffect(() => {
    const userData = localStorage.getItem("ngoUser");
    const docData = localStorage.getItem("ngoFiles");

    if (userData) setUser(JSON.parse(userData));
    if (docData) setDocs(JSON.parse(docData));
  }, []);

  if (!user) {
    return <h2>No Profile Found. Please complete NGO Signup.</h2>;
  }

  return (
    <div className="ngo-profile-container">
      <h2>NGO Profile</h2>

      {/* PERSONAL SECTION */}
      <div className="profile-section">
        <h3>Personal Details</h3>
        <p><strong>Full Name:</strong> {user.fullName}</p>
        <p><strong>Gender:</strong> {user.gender}</p>
        <p><strong>Date of Birth:</strong> {user.dob}</p>
        <p><strong>Mobile:</strong> {user.mobile}</p>
        <p><strong>Email:</strong> {user.email}</p>
        <p><strong>Aadhar:</strong> {user.aadhar || "Not Provided"}</p>
        <p><strong>Worker Role:</strong> {user.workerRole}</p>
        <p><strong>Experience:</strong> {user.experience} years</p>
      </div>

      {/* NGO DETAILS */}
      <div className="profile-section">
        <h3>NGO Details</h3>
        <p><strong>NGO Name:</strong> {user.ngoName}</p>
        <p><strong>Registration Number:</strong> {user.ngoRegNumber}</p>
        <p><strong>NGO Type:</strong> {user.ngoType}</p>
        <p><strong>NGO Email:</strong> {user.ngoEmail}</p>
        <p><strong>Address:</strong> {user.ngoAddress}</p>
        <p><strong>District:</strong> {user.ngoDistrict}</p>
        <p><strong>State:</strong> {user.ngoState}</p>
        <p><strong>Website:</strong> {user.ngoWebsite || "Not Provided"}</p>
      </div>

      {/* SKILLS & WORK AREA */}
      <div className="profile-section">
        <h3>Skills & Work Area</h3>
        <p><strong>Area of Work:</strong> {user.areaOfWork?.join(", ")}</p>
        <p><strong>Languages Known:</strong> {user.languages?.join(", ")}</p>
        <p><strong>Career Skills:</strong> {user.skills?.join(", ")}</p>
        <p><strong>Max Students:</strong> {user.maxStudents}</p>
        <p><strong>Preferred Districts:</strong> {user.preferredDistricts?.join(", ")}</p>
      </div>

      {/* DOCUMENTS */}
      <div className="profile-section">
        <h3>Verification Documents</h3>
        <p><strong>Registration Certificate:</strong> {docs?.regCertificate}</p>
        <p><strong>Authorization Letter:</strong> {docs?.authorizationLetter}</p>
        <p><strong>Profile Photo:</strong> {docs?.profilePhoto}</p>
      </div>
    </div>
  );
};

export default NGOProfile;
