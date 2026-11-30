// File: assets/js/roadmap.js

const list = document.getElementById('roadmap-list');
const template = document.getElementById('roadmap-item-template');
const message = document.getElementById('roadmap-message');

function renderItem(item) {
  const row = template.content.firstElementChild.cloneNode(true);
  const field = (name) => row.querySelector(`[data-field="${name}"]`);
  const done = item.status === 'done';

  row.classList.toggle('release-timeline__item--done', done);
  field('status').textContent = `${item.symbol} ${done ? 'Done' : 'Planned'}`;
  field('version').textContent = `Version ${item.version}`;

  const period = field('period');
  period.dateTime = item.period;
  period.textContent = item.period.replace('-', ' / ');

  field('title').textContent = item.title;
  field('description').textContent = item.description;

  const tags = field('tags');

  for (const value of item.tags) {
    const tag = document.createElement('li');
    tag.textContent = value;
    tags.append(tag);
  }

  return row;
}

async function initRoadmap() {
  try {
    const { roadmap } = await import('./roadmap-data.js');

    if (roadmap.length === 0) {
      message.textContent = '掲載中のロードマップはありません。';
      return;
    }

    const fragment = document.createDocumentFragment();

    for (const item of roadmap) {
      fragment.append(renderItem(item));
    }

    list.replaceChildren(fragment);
    message.hidden = true;
  } catch (error) {
    message.textContent = 'ロードマップを読み込めませんでした。ページを再読み込みしてください。';
    console.error('Roadmap:', error);
  }
}

if (list && template && message) {
  void initRoadmap();
}