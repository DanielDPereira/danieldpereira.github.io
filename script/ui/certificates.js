import { createExternalLink } from '../utils/links.js';
import { safeText } from '../utils/text.js';

function formatDateBr(isoDate) {
  const parts = String(isoDate || '').split('-');
  return parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : String(isoDate || '');
}

export function renderFeaturedCertificate(cert) {
  const container = document.getElementById('featured-certificate');
  if (!container || !cert || !cert.title) return;
  if (container.children.length > 0) return;

  const meta = [
    cert.issuer,
    cert.date ? `Emitida em ${formatDateBr(cert.date)}` : '',
    cert.credentialId ? `ID ${cert.credentialId}` : '',
  ]
    .filter(Boolean)
    .map(safeText)
    .join(' · ');
  const link = String(cert.url || '').startsWith('http')
    ? `<a href="${safeText(cert.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">Validar certificado <i class="ri-external-link-line"></i></a>`
    : '';

  container.innerHTML = `
    <article class="featured-cert">
      <div class="featured-cert-badge" aria-hidden="true"><i class="ri-award-fill"></i></div>
      <div class="featured-cert-body">
        <span class="featured-cert-tag">Certificação em destaque</span>
        <h3>${safeText(cert.title)}</h3>
        <p class="featured-cert-meta">${meta}</p>
        <p class="featured-cert-desc">${safeText(cert.description || '')}</p>
        ${link}
      </div>
    </article>
  `;
}

export function renderCertificates(certificates) {
  const container = document.getElementById('certificates-list');
  if (!container || !Array.isArray(certificates)) return;
  if (container.children.length > 0) return;

  container.innerHTML = certificates
    .map(
      (item) => `
        <li>
          ${createExternalLink(item.url, item.title, 'certificate-link')}
        </li>
      `
    )
    .join('');
}
