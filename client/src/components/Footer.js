import React from "react";
import "./Footer.css";
import {
  Mail,
  Phone,
  MapPin,
  Heart,
  Users,
  BookOpen,
  Target,
  Facebook,
  Twitter,
  Linkedin,
  Send,
} from "lucide-react";

// Import your QR image
import qrImage from "./file/qr.png";

export const Footer = () => {
  const handleFeedbackSubmit = (e) => {
    e.preventDefault();
    alert("Thank you for your feedback! We'll get back to you soon.");
  };

  return (
    <footer id="about" className="footer-light">
      <div className="footer-container">
        {/* Brand Section */}
        <div className="brand-section">
          <div className="brand-header">
            <div className="logo">
              <div className="logo-icon-wrapper">
                <img src="./logooo.svg" className="logo-img" alt="logo" />
              </div>
              <h1 className="logo-title">MARGDARSHAK</h1>
            </div>
          </div>

          <p className="brand-description">
            Empowering students through personalized career guidance and
            bridging the education awareness gap.
          </p>

          <div className="contact-info">
            <div className="contact-item">
              <Mail className="contact-icon h-4 w-4" />
              <span>contact@margdarshak.org</span>
            </div>
            <div className="contact-item">
              <Phone className="contact-icon h-4 w-4" />
              <span>+91 1800-123-4567</span>
            </div>
            <div className="contact-item">
              <MapPin className="contact-icon h-4 w-4" />
              <span>New Delhi, India</span>
            </div>
          </div>
        </div>

        {/* Quick Links + QR */}
        <div className="links-section">
          <h3>Quick Links</h3>

          <ul className="links-list">
            <li className="link-item">
              <a href="https://carrier-student.vercel.app/" target="_blank">
                <span className="link-bullet"></span>
                <span>For Students</span>
              </a>
            </li>

            <li className="link-item">
              <a
                href="https://carrier-8oqu.vercel.app/institution/login"
                target="_blank"
              >
                <span className="link-bullet"></span>
                <span>For Institutions</span>
              </a>
            </li>

            <li className="link-item">
              <a
                href="https://carrier-governments.vercel.app/select-role"
                target="_blank"
              >
                <span className="link-bullet"></span>
                <span>For Government</span>
              </a>
            </li>
          </ul>

          {/* QR Code */}
          <div className="qr-box">
            <img src={qrImage} alt="MargDarshak QR" className="qr-small" />
            <p className="qr-text">Scan to Visit Website</p>
          </div>
        </div>

       

        {/* Newsletter / Feedback */}
        <div className="newsletter-section">
          <h3>Get In Touch</h3>
          <p className="newsletter-description">
            Have questions or feedback? We'd love to hear from you.
          </p>

          <form onSubmit={handleFeedbackSubmit} className="newsletter-form">
            <div className="form-row">
              <input
                type="text"
                placeholder="Your Name"
                className="form-input"
                required
              />
              <input
                type="email"
                placeholder="Your Email"
                className="form-input"
                required
              />
            </div>

            <textarea
              placeholder="Your message..."
              className="form-textarea"
              required
            />

            <button type="submit" className="submit-button">
              <Send className="h-4 w-4" />
              <span>Send Message</span>
            </button>
          </form>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="footer-bottom">
        <div className="copyright">
          <p>
            &copy; 2025 MargDarshak. Transforming education through awareness
            and accessibility.
          </p>
          <p>Empowering the next generation of leaders.</p>
        </div>

        <div className="social-links">
          {[Facebook, Twitter, Linkedin].map((Icon, index) => (
            <a key={index} href="#" className="social-link">
              <Icon className="h-4 w-4" />
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
};

export default Footer;
