import './Footer.css';

// sv-SE gives an ISO-like "2026-12-20 22:19", which reads as a timestamp in mono
function formatDate(dateString) {
  return new Date(dateString).toLocaleString('sv-SE', { dateStyle: 'short', timeStyle: 'short' });
}

// Status bar (design.md §3, §7): uppercase keys, muted mono values, no container
function Footer({ dataLastUpdated }) {
  return (
    <footer className="footer-bar">
      <span><span className="footer-key">BUILT</span>next.js · react</span>
      <span><span className="footer-key">HOST</span>github pages</span>
      {dataLastUpdated && (
        <span>
          <span className="footer-key">SYNC</span>
          <time dateTime={dataLastUpdated}>{formatDate(dataLastUpdated)}</time>
        </span>
      )}
    </footer>
  );
}

export default Footer;
