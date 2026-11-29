// File: assets/js/content-lists.js

const field = (card, name) => card.querySelector(`[data-field="${name}"]`);

function setOptionalText(card, name, value) {
  const element = field(card, name);

  if (!value) return;

  element.textContent = value;
  element.hidden = false;
}

function renderPost(template, post) {
  const card = template.content.firstElementChild.cloneNode(true);
  const date = field(card, 'date');

  card.href = post.href;
  date.dateTime = post.date;
  date.textContent = post.date.replaceAll('-', '.');

  field(card, 'category').textContent = post.category;
  field(card, 'title').textContent = post.title;
  field(card, 'summary').textContent = post.summary;

  return card;
}

function renderMember(template, member) {
  const card = template.content.firstElementChild.cloneNode(true);
  const image = field(card, 'photo');
  const frame = image.parentElement;
  const initial = field(card, 'initial');
  const photo = member.photo ?? {};

  field(card, 'name').textContent = member.name;
  field(card, 'role').textContent = member.role;
  field(card, 'bio').textContent = member.bio;

  setOptionalText(card, 'badge', member.badge);
  setOptionalText(card, 'romanName', member.romanName);
  setOptionalText(card, 'quote', member.quote);

  if (member.tags?.length) {
    const tags = field(card, 'tags');

    for (const label of member.tags) {
      const tag = document.createElement('li');
      tag.className = 'text-mono';
      tag.textContent = label;
      tags.append(tag);
    }

    tags.hidden = false;
  }

  frame.classList.toggle(
    'member__photo--landscape',
    photo.orientation === 'landscape',
  );
  image.style.objectPosition = photo.position || '50% 50%';

  const showPlaceholder = () => {
    image.hidden = true;
    frame.classList.add('member__photo--placeholder');
    initial.textContent = photo.initial || member.name.trim().charAt(0);
    initial.hidden = false;
  };

  if (photo.src) {
    image.addEventListener('error', showPlaceholder, { once: true });
    image.src = photo.src;
  } else {
    showPlaceholder();
  }

  return card;
}

function insertCards(list, template, records, renderCard) {
  const fragment = document.createDocumentFragment();

  for (const record of records) {
    fragment.append(renderCard(template, record));
  }

  list.replaceChildren(fragment);
  list.dispatchEvent(new Event('content:rendered', { bubbles: true }));
}

async function initBlog(list) {
  const template = document.getElementById('blog-card-template');
  const status = document.getElementById('blog-status');

  try {
    const { posts } = await import('./blog-data.js');
    const sortedPosts = [...posts].sort((a, b) => b.date.localeCompare(a.date));

    insertCards(list, template, sortedPosts, renderPost);

    if (sortedPosts.length) {
      status.hidden = true;
    } else {
      status.textContent = '掲載中の記事はありません。';
    }
  } catch (error) {
    status.textContent = '記事一覧を読み込めませんでした。ページを再読み込みしてください。';
    console.error('Blog list:', error);
  }
}

async function initMembers(list) {
  const template = document.getElementById('member-card-template');
  const status = document.getElementById('members-status');
  const count = document.getElementById('member-count');

  try {
    const { members } = await import('./members-data.js');

    insertCards(list, template, members, renderMember);
    count.textContent = String(members.length);

    if (members.length) {
      status.hidden = true;
    } else {
      status.textContent = '掲載中のプロフィールはありません。';
    }
  } catch (error) {
    status.textContent = 'プロフィールを読み込めませんでした。ページを再読み込みしてください。';
    console.error('Member list:', error);
  }
}

const blogList = document.getElementById('blog-list');
const membersList = document.getElementById('members-list');

if (blogList) void initBlog(blogList);
if (membersList) void initMembers(membersList);