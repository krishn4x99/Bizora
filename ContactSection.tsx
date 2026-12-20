import React, { useState } from 'react';
import { Send } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { enquiryService } from '@/services/enquiry.service';
import { useToast } from '@/context/ToastContext';
import { isValidEmail } from '@/lib/validation';
import { extractErrorMessage } from '@/lib/utils';

export function ContactSection() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const toast = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      toast.error('Please enter your name.');
      return;
    }
    if (!isValidEmail(email)) {
      toast.error('Please enter a valid email address.');
      return;
    }
    if (message.trim().length < 5) {
      toast.error('Please enter a brief message.');
      return;
    }

    setSubmitting(true);
    try {
      await enquiryService.submitPlatformContact({ name, email, subject, message });
      toast.success('Thanks for reaching out. Your message has been saved.');
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not submit contact form. Check Supabase configuration.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-20 sm:py-28 border-t border-bizora-steel/40">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-bizora-soft mb-3">
            Contact
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-bizora-cloud">
            Have a question before getting started?
          </h2>
          <p className="mt-3 text-sm text-bizora-ice">
            Messages are stored directly in the platform database via Supabase.
          </p>
        </div>

        <Card>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Your Name"
                placeholder="Aarav Sharma"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <Input
                label="Email Address"
                type="email"
                placeholder="aarav@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <Input
              label="Subject"
              placeholder="Question about custom domains or setup"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
            <Textarea
              label="Message"
              placeholder="Tell us about your business and what you need..."
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
            />
            <Button type="submit" loading={submitting} icon={<Send className="h-4 w-4" />}>
              Send Message
            </Button>
          </form>
        </Card>
      </div>
    </section>
  );
}
