import './contact-context.css';

export default function ContactContext() {
  return (
    <section className="dm-context" aria-labelledby="dm-context-heading">
      <div className="dm-context__intro" data-motion-group>
        <p className="dm-context__eyebrow">Useful context</p>
        <h2 id="dm-context-heading">A good first<br className="dm-context__break" /> note can be<br className="dm-context__break" /> <span>simple.</span></h2>
        <p className="dm-context__description">Share the problem, who encounters it, and what feels unclear today. A polished brief is not required.</p>
      </div>
      <ul className="dm-context__list" role="list" data-motion-group>
        <li className="dm-context__item">
          <div className="dm-context__icon" aria-hidden="true">
            <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><rect x="8" y="3" width="16" height="26" rx="3"/><path d="M13 7h6M14 25h4"/><rect x="11.5" y="10.5" width="3.5" height="3.5" rx=".5"/><rect x="17" y="10.5" width="3.5" height="3.5" rx=".5"/><rect x="11.5" y="16" width="3.5" height="3.5" rx=".5"/><rect x="17" y="16" width="3.5" height="3.5" rx=".5"/></svg>
          </div>
          <div className="dm-context__copy">
            <h3>App Design</h3>
            <p>What would make your app easier, faster, or more intuitive to use?</p>
          </div>
          <div className="dm-context__art" aria-hidden="true">
            <img src="/images/contact-context-app-design.webp" alt="" width="400" height="210" loading="lazy" decoding="async" />
          </div>
        </li>
        <li className="dm-context__item">
          <div className="dm-context__icon" aria-hidden="true">
            <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="26" height="22" rx="3"/><path d="M3 12h26M7 8.5h.1m4 0h.1m4 0h.1M8 16h8v7H8zM20 17h5m-5 4h5"/></svg>
          </div>
          <div className="dm-context__copy">
            <h3>Website Design And Development</h3>
            <p>What should visitors understand or do more easily?</p>
          </div>
          <div className="dm-context__art" aria-hidden="true">
            <img src="/images/contact-context-website.webp" alt="" width="400" height="210" loading="lazy" decoding="async" />
          </div>
        </li>
        <li className="dm-context__item">
          <div className="dm-context__icon" aria-hidden="true">
            <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><rect x="11" y="3" width="10" height="7" rx="1.5"/><rect x="2" y="22" width="10" height="7" rx="1.5"/><rect x="20" y="22" width="10" height="7" rx="1.5"/><path d="M16 10v6M7 22v-6h18v6M25 3v8m-4-4h8"/></svg>
          </div>
          <div className="dm-context__copy">
            <h3>AI Workflows</h3>
            <p>Where can AI and custom-built tools reduce repetitive work, improve decisions, or simplify a process?</p>
          </div>
          <div className="dm-context__art" aria-hidden="true">
            <img src="/images/contact-context-ai-workflow.webp" alt="" width="400" height="210" loading="lazy" decoding="async" />
          </div>
        </li>
      </ul>
    </section>
  );
}

