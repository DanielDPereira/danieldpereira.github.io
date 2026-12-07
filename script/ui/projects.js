import { openProjectModal } from './modal.js';
import { safeText } from '../utils/text.js';

const slug = (value) => String(value || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

function buildProjectCard(project, index) {
  const techList = Array.isArray(project.technologies) ? project.technologies : [];
  const technologies = techList.slice(0, 3).map((tech) => `<span class="chip">${safeText(tech)}</span>`).join('');
  const techsAttr = techList.map((tech) => String(tech).toLowerCase()).join('|');
  const searchAttr = [project.title, project.description, ...techList].join(' ').toLowerCase();

  return `
    <article class="project-card" data-project-index="${index}" data-category="${safeText(slug(project.filterCategory))}" data-techs="${safeText(techsAttr)}" data-search="${safeText(searchAttr)}">
      <img src="${safeText(project.thumbnail)}" alt="Thumbnail do projeto ${safeText(project.title)}" loading="lazy">
      <div class="project-body">
        <p class="project-meta">${safeText(project.category)} • ${safeText(project.year)}</p>
        <h3>${safeText(project.title)}</h3>
        <p>${safeText(project.description)}</p>
        <div class="chip-list">${technologies}</div>
      </div>
      <button class="btn btn-ghost project-open" data-project-index="${index}">Ver detalhes</button>
    </article>
  `;
}

function hydrateGrid(container, projects, group) {
  if (!container) return;

  // Se o contêiner estiver vazio, renderiza o HTML dos projetos do grupo
  if (container.children.length === 0) {
    container.innerHTML = projects
      .map((project, index) => ({ project, index }))
      .filter(({ project }) => (project.group === 'fatec') === (group === 'fatec'))
      .map(({ project, index }) => buildProjectCard(project, index))
      .join('');
  }

  // Hidrata a escuta de cliques do modal sem duplicar listeners
  if (!container.dataset.hydrated) {
    container.addEventListener('click', (event) => {
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;

      const trigger = target.closest('[data-project-index]');
      if (!(trigger instanceof HTMLElement)) return;

      const selectedProject = projects[Number(trigger.dataset.projectIndex)];
      if (selectedProject) {
        openProjectModal(selectedProject);
      }
    });
    container.dataset.hydrated = 'true';
  }
}

export function renderProjects(projects) {
  if (!Array.isArray(projects)) return;
  hydrateGrid(document.getElementById('projects-grid'), projects, 'main');
  hydrateGrid(document.getElementById('fatec-grid'), projects, 'fatec');
}

/** Filtros por categoria, tecnologia e busca; operam sobre os cards já presentes no DOM. */
export function initProjectFilters() {
  const bar = document.getElementById('project-filters');
  if (!bar || bar.dataset.hydrated) return;
  bar.dataset.hydrated = 'true';

  const chips = Array.from(bar.querySelectorAll('[data-filter-category]'));
  const tech = document.getElementById('project-tech-filter');
  const search = document.getElementById('project-search');
  const empty = document.getElementById('project-filter-empty');
  const fatecBlock = document.getElementById('fatec-block');
  let category = 'all';

  function apply() {
    const cards = Array.from(document.querySelectorAll('#projects-grid .project-card, #fatec-grid .project-card'));
    const term = (search?.value || '').trim().toLowerCase();
    const techValue = tech?.value || 'all';
    let visible = 0;
    let fatecVisible = 0;

    cards.forEach((card) => {
      const matchCategory = category === 'all' || card.dataset.category === category;
      const matchTech = techValue === 'all' || (card.dataset.techs || '').split('|').includes(techValue);
      const matchSearch = !term || (card.dataset.search || '').includes(term);
      const show = matchCategory && matchTech && matchSearch;
      card.hidden = !show;
      if (show) {
        visible += 1;
        if (card.closest('#fatec-grid')) fatecVisible += 1;
      }
    });

    if (fatecBlock) fatecBlock.hidden = fatecVisible === 0;
    if (empty) empty.hidden = visible !== 0;
  }

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      category = chip.dataset.filterCategory || 'all';
      chips.forEach((item) => {
        const active = item === chip;
        item.classList.toggle('active', active);
        item.setAttribute('aria-pressed', String(active));
      });
      apply();
    });
  });
  tech?.addEventListener('change', apply);
  search?.addEventListener('input', apply);
}
