import React, { useState } from 'react';
import { Container } from '../components/Container';
import { SectionHeader } from '../components/SectionHeader';
import { MagneticButton } from '../components/MagneticButton';
import { site } from '../config/site';
import { ArrowUpRight, Check, Copy } from 'lucide-react';

const PROJECT_TYPES = [
  'Website',
  'Web app',
  'AI product',
  'Workshop',
  'Something else',
];

type FormStatus = 'idle' | 'sending' | 'sent' | 'failed';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const Contact: React.FC = () => {
  const [copiedEmail, setCopiedEmail] = useState<string | null>(null);
  const [selectedChips, setSelectedChips] = useState<string[]>(['Website']);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [status, setStatus] = useState<FormStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [errors, setErrors] = useState<{ name?: string; email?: string; message?: string }>({});

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedEmail(text);
    setTimeout(() => setCopiedEmail(null), 1800);
  };

  const toggleChip = (chip: string) => {
    if (selectedChips.includes(chip)) {
      if (selectedChips.length > 1) {
        setSelectedChips(selectedChips.filter((c) => c !== chip));
      }
    } else {
      setSelectedChips([...selectedChips, chip]);
    }
  };

  const buildMailtoHref = () => {
    const subject = encodeURIComponent(
      `Project Inquiry: ${selectedChips.join(', ')}${name.trim() ? ` — from ${name.trim()}` : ''}`
    );
    const body = encodeURIComponent(
      `Name: ${name.trim()}\nEmail: ${email.trim()}\nInterested in: ${selectedChips.join(', ')}\n\nMessage:\n${message.trim()}`
    );
    return `mailto:${site.email}?subject=${subject}&body=${body}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === 'sending') return;

    const newErrors: { name?: string; email?: string; message?: string } = {};
    if (!name.trim()) newErrors.name = 'Please provide your name';
    if (!email.trim() || !EMAIL_RE.test(email.trim())) {
      newErrors.email = 'Please enter a valid email address';
    }
    if (!message.trim() || message.trim().length < 5) {
      newErrors.message = 'Please write at least 5 characters about your project';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setErrorMessage(null);
    setStatus('sending');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          projectTypes: selectedChips,
          message: message.trim(),
          honeypot,
        }),
      });

      const payload = await res.json().catch(() => null);
      if (res.ok && payload?.ok) {
        setStatus('sent');
      } else {
        setErrorMessage(
          payload?.error ||
            'Could not send your message right now. Your text is safe below — you can retry, copy my email, or open your mail app.'
        );
        setStatus('failed');
      }
    } catch {
      setErrorMessage(
        'Network error while sending your message. Your text is safe below — you can retry, copy my email, or open your mail app.'
      );
      setStatus('failed');
    }
  };

  const handleResetAfterSent = () => {
    setName('');
    setEmail('');
    setMessage('');
    setHoneypot('');
    setErrors({});
    setErrorMessage(null);
    setStatus('idle');
  };

  return (
    <section
      id="contact"
      data-bg="grad-paper"
      className="theme-paper relative w-full py-[var(--section-y)] select-none bg-[#F4EFE4] text-[#0A0A0B] rounded-2xl md:rounded-3xl shadow-2xl transition-colors duration-1000"
      aria-label="Contact Prakhar Kaushik"
    >
      <Container>
        <SectionHeader
          index="09"
          metaName="CONTACT"
          ghostWord="HELLO"
          line1="Let's make"
          line2="something *iconic*"
          theme="paper"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start mt-8">
        {/* Left Column (Cols 1-5): Pitch, Details & Giant Say Hello Button */}
        <div className="lg:col-span-5 flex flex-col justify-between h-full">
          <div>
            <p className="font-display font-light text-[clamp(1.25rem,1.9vw,1.75rem)] text-[#0A0A0B] leading-[1.35] mb-6">
              Got a business without a proper website? A project that deserves better design? A workshop for your school?
              Tell me about it.
            </p>

            {/* Mono Details List with Copy-to-Clipboard */}
            <div className="flex flex-col gap-4 font-mono text-xs uppercase tracking-widest text-[#0A0A0B]/80 pt-6 border-t border-[#0A0A0B]/15">
              {/* Official Email */}
              <button
                type="button"
                onClick={() => copyToClipboard(site.email)}
                className="flex items-baseline justify-between w-full text-left group cursor-pointer hover:text-crimson transition-colors min-h-[44px]"
                title="Click to copy official email"
                aria-label={`Copy email address ${site.email}`}
              >
                <span className="font-semibold">OFFICIAL EMAIL</span>
                <span className="mx-2 grow border-b border-dotted border-[#0A0A0B]/25 group-hover:border-crimson" />
                <span className="flex items-center gap-1.5 lowercase font-mono">
                  {copiedEmail === site.email ? (
                    <span className="text-crimson font-bold uppercase tracking-wider flex items-center gap-1">
                      <Check className="w-3 h-3" /> COPIED ✓
                    </span>
                  ) : (
                    <>
                      <span>{site.email}</span>
                      <Copy className="w-3 h-3 opacity-60 group-hover:opacity-100 transition-opacity" />
                    </>
                  )}
                </span>
              </button>

              {/* Based in */}
              <div className="flex items-baseline justify-between">
                <span className="font-semibold">BASED IN</span>
                <span className="mx-2 grow border-b border-dotted border-[#0A0A0B]/25" />
                <span>{site.location}</span>
              </div>

              {/* Response Time */}
              <div className="flex items-baseline justify-between">
                <span className="font-semibold">RESPONSE</span>
                <span className="mx-2 grow border-b border-dotted border-[#0A0A0B]/25" />
                <span className="text-crimson font-medium">Within 24 hours</span>
              </div>
            </div>
          </div>

          {/* Giant "Say Hello" Circular Magnetic Button (~144-160px) */}
          <div className="mt-8 flex justify-start">
            <MagneticButton
              as="a"
              href={`mailto:${site.email}`}
              strength={0.4}
              data-cursor="open"
              className="relative w-36 h-36 md:w-40 md:h-40 rounded-full bg-crimson text-[#0A0A0B] flex flex-col items-center justify-center shadow-2xl hover:bg-[#0A0A0B] hover:text-[#F4EFE4] transition-colors duration-200 group overflow-hidden"
              aria-label="Send direct email to Prakhar Kaushik"
            >
              {/* Orbiting Sparkle */}
              <svg
                viewBox="0 0 100 100"
                fill="currentColor"
                className="absolute top-3.5 right-5 w-3.5 h-3.5 animate-[spin_8s_linear_infinite]"
              >
                <path d="M50 0 C50 32 68 50 100 50 C68 50 50 68 50 100 C50 68 32 50 0 50 C32 50 50 32 50 0 Z" />
              </svg>

              <span className="font-display font-extrabold text-xl md:text-2xl leading-tight text-center">
                Say<br />hello
              </span>
              <span className="font-mono text-[10px] uppercase tracking-widest mt-1 opacity-80">
                MAILTO ↗
              </span>
            </MagneticButton>
          </div>
        </div>

        {/* Right Column (Cols 7-12): Form with Clean Hairlines */}
        <div className="lg:col-span-7 p-6 md:p-8 rounded-xl bg-[#EDE6D6]/50 border border-[#0A0A0B]/10">
          {/* Screen reader live announcement for form state */}
          <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
            {status === 'sending' && 'Sending your message.'}
            {status === 'sent' && 'Message delivered. Prakhar will reply within 24 hours.'}
            {status === 'failed' && (errorMessage || 'Failed to send message.')}
          </div>

          {status === 'sent' ? (
            <div className="py-16 flex flex-col items-center text-center" role="status">
              <svg viewBox="0 0 100 100" fill="#E01B24" className="w-12 h-12 mb-4" aria-hidden="true">
                <path d="M50 0 C50 32 68 50 100 50 C68 50 50 68 50 100 C50 68 32 50 0 50 C32 50 50 32 50 0 Z" />
              </svg>
              <h3 className="font-display font-extrabold text-2xl md:text-3xl text-[#0A0A0B]">
                Message delivered — I’ll reply soon.
              </h3>
              <p className="font-mono text-xs uppercase tracking-widest text-[#0A0A0B]/75 mt-3">
                EXPECT A REPLY WITHIN 24 HOURS.
              </p>
              <button
                type="button"
                onClick={handleResetAfterSent}
                className="mt-6 px-6 py-2.5 min-h-[44px] rounded-pill border border-[#0A0A0B]/30 font-mono text-xs uppercase tracking-widest hover:border-crimson hover:text-crimson transition-colors"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-8">
              {/* Bot honeypot (hidden from users and assistive tech) */}
              <div
                aria-hidden="true"
                style={{ position: 'absolute', left: '-9999px', width: '1px', height: '1px', overflow: 'hidden' }}
              >
                <label htmlFor="contact-website">Leave this field empty</label>
                <input
                  id="contact-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              {/* Field 1: Name */}
              <div className="relative flex flex-col">
                <label htmlFor="contact-name" className="font-mono text-xs uppercase tracking-widest text-[#0A0A0B]/85 mb-2 font-medium">
                  YOUR NAME *
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Maya Sharma"
                  aria-invalid={Boolean(errors.name)}
                  className={`bg-transparent py-2.5 text-lg font-sans text-[#0A0A0B] border-b outline-none transition-colors duration-200 placeholder:text-[#0A0A0B]/55 ${
                    errors.name ? 'border-crimson animate-[shake_0.4s_ease-in-out]' : 'border-[#0A0A0B]/25 focus:border-crimson'
                  }`}
                />
                {errors.name && (
                  <span role="alert" className="font-mono text-[11px] text-crimson uppercase tracking-wider mt-1">
                    {errors.name}
                  </span>
                )}
              </div>

              {/* Field 2: Email */}
              <div className="relative flex flex-col">
                <label htmlFor="contact-email" className="font-mono text-xs uppercase tracking-widest text-[#0A0A0B]/85 mb-2 font-medium">
                  EMAIL ADDRESS *
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. maya@company.com"
                  aria-invalid={Boolean(errors.email)}
                  className={`bg-transparent py-2.5 text-lg font-sans text-[#0A0A0B] border-b outline-none transition-colors duration-200 placeholder:text-[#0A0A0B]/55 ${
                    errors.email ? 'border-crimson animate-[shake_0.4s_ease-in-out]' : 'border-[#0A0A0B]/25 focus:border-crimson'
                  }`}
                />
                {errors.email && (
                  <span role="alert" className="font-mono text-[11px] text-crimson uppercase tracking-wider mt-1">
                    {errors.email}
                  </span>
                )}
              </div>

              {/* Field 3: Project Type Select Chips */}
              <div className="flex flex-col">
                <span className="font-mono text-xs uppercase tracking-widest text-[#0A0A0B]/85 mb-3 font-medium">
                  WHAT ARE YOU BUILDING?
                </span>
                <div className="flex flex-wrap gap-2.5">
                  {PROJECT_TYPES.map((chip) => {
                    const isSelected = selectedChips.includes(chip);
                    return (
                      <button
                        key={chip}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => toggleChip(chip)}
                        className={`px-4 py-2 min-h-[44px] touch-expand rounded-pill font-mono text-xs uppercase tracking-wider transition-colors duration-200 border flex items-center justify-center ${
                          isSelected
                            ? 'bg-[#0A0A0B] text-[#F4EFE4] border-[#0A0A0B] font-semibold shadow-md'
                            : 'bg-transparent text-[#0A0A0B]/80 border-[#0A0A0B]/25 hover:border-[#0A0A0B]'
                        }`}
                      >
                        {chip}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Field 4: Message */}
              <div className="relative flex flex-col">
                <label htmlFor="contact-message" className="font-mono text-xs uppercase tracking-widest text-[#0A0A0B]/85 mb-2 font-medium">
                  TELL ME MORE *
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Give a brief summary of the project scope, timeline and goals..."
                  aria-invalid={Boolean(errors.message)}
                  className={`bg-transparent py-2.5 text-base font-sans text-[#0A0A0B] border-b outline-none transition-colors duration-200 resize-none placeholder:text-[#0A0A0B]/55 ${
                    errors.message ? 'border-crimson animate-[shake_0.4s_ease-in-out]' : 'border-[#0A0A0B]/25 focus:border-crimson'
                  }`}
                />
                {errors.message && (
                  <span role="alert" className="font-mono text-[11px] text-crimson uppercase tracking-wider mt-1">
                    {errors.message}
                  </span>
                )}
              </div>

              {/* Failure banner with Copy email & Open mail app actions */}
              {status === 'failed' && (
                <div
                  role="alert"
                  className="p-4 rounded-lg border border-crimson/50 bg-crimson/10 text-[#0A0A0B] flex flex-col gap-3"
                >
                  <p className="font-sans text-sm font-medium text-[#7A0F18]">
                    {errorMessage}
                  </p>
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => copyToClipboard(site.email)}
                      className="min-h-[44px] px-4 py-2 rounded-pill border border-[#0A0A0B]/30 bg-[#F4EFE4] font-mono text-xs uppercase tracking-wider text-[#0A0A0B] hover:border-crimson hover:text-crimson transition-colors inline-flex items-center gap-2"
                    >
                      {copiedEmail === site.email ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-crimson" />
                          <span>Email copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy email</span>
                        </>
                      )}
                    </button>
                    <a
                      href={buildMailtoHref()}
                      className="min-h-[44px] px-4 py-2 rounded-pill bg-[#0A0A0B] text-[#F4EFE4] font-mono text-xs uppercase tracking-wider hover:bg-crimson hover:text-[#0A0A0B] transition-colors inline-flex items-center gap-2"
                    >
                      <span>Open mail app</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={status === 'sending'}
                  aria-disabled={status === 'sending'}
                  className={`h-12 min-h-[44px] px-7 rounded-pill font-mono text-xs uppercase tracking-widest font-semibold flex items-center justify-center gap-2 transition-colors duration-200 shadow-xl group ${
                    status === 'sending'
                      ? 'bg-[#0A0A0B]/60 text-[#F4EFE4]/70 cursor-wait'
                      : 'bg-[#0A0A0B] text-[#F4EFE4] hover:bg-crimson hover:text-[#0A0A0B]'
                  }`}
                >
                  <span>{status === 'sending' ? 'Sending...' : 'Send it'}</span>
                  <ArrowUpRight className={`w-4 h-4 transition-transform duration-200 ${status === 'sending' ? 'animate-pulse' : 'group-hover:translate-x-1 group-hover:-translate-y-1'}`} />
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
      </Container>
    </section>
  );
};
