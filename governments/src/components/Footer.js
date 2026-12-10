import React from 'react';
import './Footer.css';
import {
  GraduationCap,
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
} from 'lucide-react';

export const Footer = () => {
  const handleFeedbackSubmit = (e) => {
    e.preventDefault();
    alert("Thank you for your feedback! We'll get back to you soon.");
  };

  const quickLinks = [
    { name: 'For Students', href: '#students' },
    { name: 'For Counsellors', href: '#counsellors' },
    { name: 'For Institutes', href: '#institutes' },
    { name: 'About Us', href: '#about' },
    { name: 'Success Stories', href: '#stories' },
  ];

  const initiatives = [
    { icon: Users, text: 'Girls Education Support' },
    { icon: BookOpen, text: 'Parent Awareness Programs' },
    { icon: Target, text: 'Career Guidance' },
    { icon: Heart, text: 'Mental Health Support' },
  ];

  const socialLinks = [
    { icon: Facebook, href: '#', label: 'Facebook' },
    { icon: Twitter, href: '#', label: 'Twitter' },
    { icon: Linkedin, href: '#', label: 'LinkedIn' },
  ];

  return (
    <footer id="about" className="footer-light">
      <div className="footer-container">

        {/* Brand Section */}
        <div className="brand-section">
          <div className="brand-header">
            <div className="brand-icon">
              <GraduationCap className="h-5 w-5 text-white" />
            </div>
            <h3 className="brand-title">MargDarshak</h3>
          </div>
          <p className="brand-description">
            Empowering students through personalized career guidance and bridging the education awareness gap.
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

        {/* Quick Links */}
        <div className="links-section">
          <h3>Quick Links</h3>
          <ul className="links-list">
            {quickLinks.map((link, index) => (
              <li key={index} className="link-item">
                <a href={link.href}>
                  <span className="link-bullet"></span>
                  <span>{link.name}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Initiatives */}
        <div className="initiatives-section">
          <h3>Our Initiatives</h3>
          <ul className="initiatives-list">
            {initiatives.map((item, index) => (
              <li key={index} className="initiative-item">
                <div className="initiative-icon">
                  <item.icon className="h-4 w-4" />
                </div>
                <span className="initiative-text">{item.text}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Newsletter */}
        <div className="newsletter-section">
          <h3>Get In Touch</h3>
          <p className="newsletter-description">
            Have questions or feedback? We'd love to hear from you.
          </p>
          <form onSubmit={handleFeedbackSubmit} className="newsletter-form">
            <div className="form-row">
              <input type="text" placeholder="Your Name" className="form-input" required />
              <input type="email" placeholder="Your Email" className="form-input" required />
            </div>
            <textarea placeholder="Your message or feedback..." className="form-textarea" required />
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
          <p>&copy; 2025 MargDarshak. Transforming education through awareness and accessibility.</p>
          <p>Empowering the next generation of leaders.</p>
        </div>

        <div className="social-links">
          {socialLinks.map((social, index) => (
            <a key={index} href={social.href} aria-label={social.label} className="social-link">
              <social.icon className="h-4 w-4" />
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
};
export default Footer;