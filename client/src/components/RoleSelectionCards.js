// RoleSelectionCards.js - Professional Light Design
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card.js";
import { Button } from "./ui/button.js";
import { GraduationCap, Users, Building2 } from "lucide-react";
import "./RoleSelectionCards.css";
import Icon1 from "./file/icon5.png";
import Icon2 from "./file/icon6.png";
import Icon3 from "./file/icon4.png";



export const RoleSelectionCards = () => {
  const roles = [
    {
      id: "student",
      icon: Icon1,
      title: "Student",
      description:
        "Discover your ideal career path with personalized guidance.",
      features: [
        "Personalized career guidance",
        "College discovery & enrollment",
        "Mental health support",
        "Career-to-college mapping",
        "Education support programs",
      ],
      buttonText: "Get Started as Student",
      color: "blue",
    },
    {
      id: "schoolCollege",
      icon: Icon2,
      title: "School/College",
      description:
        "Manage your institution and connect with government programs.",
      features: [
        "Institution registration",
        "Student records management",
        "Progress tracking",
        "Government dashboard access",
        "Program management",
      ],
      buttonText: "Register Institution",
      color: "green",
    },
    {
      id: "government",
      icon: Icon3,
      title: "Government Employee",
      description: "Manage educational programs and track enrollments.",
      features: [
        "Government portal access",
        "Program management",
        "Enrollment statistics",
        "Application approval",
        "Report generation",
      ],
      buttonText: "Employee Portal",
      color: "purple",
    },
  ];

const handleRoleClick = (roleId) => {
    const redirectUrls = {
      student: "https://carrier-student.vercel.app",
      schoolCollege: "https://carrier-8oqu.vercel.app/institution/signup",
      government: "https://carrier-governments.vercel.app/select-role",
    };

    if (redirectUrls[roleId]) {
      window.location.href = redirectUrls[roleId];
    } else {
      alert(`${roleId} registration coming soon!`);
    }
  };

  return (
    <div id="auth-section" className="role-cards-container">
      {/* Header */}
      <div className="section-header">
        <h1 className="section-titlee">
          MargDarshak: <span className="accent-text">At a Glance</span>
        </h1>
      </div>

      {/* Cards Grid */}
      <div className="cards-grid">
        {roles.map((role) => (
          <Card key={role.id} className={`role-card role-card--${role.color}`}>
            <CardHeader className="role-card-header">
              <div className={`role-icon role-icon--${role.color}`}>
                {typeof role.icon === "string" ? (
                  <img
                    src={role.icon}
                    alt={role.title}
                    className="role-icon-img"
                  />
                ) : (
                  <role.icon size={24} />
                )}
              </div>

              <CardTitle className="role-title">{role.title}</CardTitle>
            </CardHeader>

            <CardContent className="role-card-content">
              <p className="role-description">{role.description}</p>

              <ul className="role-features">
                {role.features.map((feature, index) => (
                  <li key={index} className="feature-item">
                    {feature}
                  </li>
                ))}
              </ul>

              <Button
                className={`role-button role-button--${role.color}`}
                onClick={() => handleRoleClick(role.id)}
              >
                {role.buttonText}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
