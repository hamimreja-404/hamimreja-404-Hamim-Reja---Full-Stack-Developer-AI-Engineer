import { websiteConfig } from '@/data/ConfigData';
import ContactWave from './ContactWave';
import './Contact.css';

const { email } = websiteConfig.profile;

export default function Contact() {
  return (
    <section id="contact" className="contact-section" aria-labelledby="contact-heading" itemScope itemType="https://schema.org/ContactPoint">
      <meta itemProp="contactType" content="Software Engineering Recruiting and Inquiries" />
      <meta itemProp="email" content={email} />
      <meta itemProp="availableLanguage" content="English, Hindi, Bengali" />

      <div className="contact-section__intro">
        <p className="contact-section__label">Contact us</p>
        <h2 id="contact-heading" className="contact-section__headline">
          <span>Open to freelance projects</span>
          <span>and creative collaborations.</span>
          <span>Just say &lsquo;Hello, I need you for...&rsquo;</span>
        </h2>
      </div>

      <ContactWave href={'mailto:' + email} />
    </section>
  );
}
