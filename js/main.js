// 이 파일은 index.html에서 defer로 불러오므로, 실행 시점에는 HTML 요소가 모두 만들어져 있다.
// 기능마다 "상태(state) → 렌더(render)" 흐름으로 나눴다.
//   이벤트가 일어나면 상태 값만 바꾸고, 화면은 render 함수가 상태를 보고 다시 그린다.

// =========================================================
// 설정값 (README에 같은 값을 적어 두었다)
// =========================================================
const GITHUB_USER = 'PSHUN03';
const NAV_SCROLL_OFFSET = 60;   // 이만큼 내려가면 네비게이션 배경색을 바꾼다 (px)
const SCROLL_TOP_OFFSET = 300;  // 이만큼 내려가면 맨 위로 버튼을 보여 준다 (px)
const REVEAL_THRESHOLD = 0.2;   // 요소가 20% 보이면 나타나는 애니메이션을 실행한다
const THEME_KEY = 'theme';      // 로컬스토리지에 테마를 저장하는 키
const FORM_ENDPOINT = 'https://formspree.io/f/xjyrjzvk'; // Formspree 폼 주소. 비어 있으면 전송하지 않고 입력 검증까지만 한다

// =========================================================
// 1. 다크 모드
//    흐름: 토글 클릭 → theme 상태 변경 → <html data-theme> 갱신 → CSS 변수가 바뀌어 전체 색이 바뀜
// =========================================================
const root = document.documentElement;
const themeToggle = document.querySelector('.theme-toggle');
const systemDark = window.matchMedia('(prefers-color-scheme: dark)');

const renderTheme = (theme) => {
  root.dataset.theme = theme;
  const isDark = theme === 'dark';
  themeToggle.textContent = isDark ? '라이트' : '다크';
  themeToggle.setAttribute('aria-label', isDark ? '라이트 모드로 전환' : '다크 모드로 전환');
};

// 저장된 값이 있으면 그것을 쓰고, 없으면 운영체제 설정(prefers-color-scheme)을 따른다.
const getInitialTheme = () => {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === 'light' || saved === 'dark') {
    return saved;
  }
  return systemDark.matches ? 'dark' : 'light';
};

let theme = getInitialTheme();
renderTheme(theme);

themeToggle.addEventListener('click', () => {
  theme = theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem(THEME_KEY, theme);
  renderTheme(theme);
});

// 사용자가 직접 고른 적이 없을 때만 운영체제 설정 변경을 따라간다.
systemDark.addEventListener('change', (event) => {
  if (localStorage.getItem(THEME_KEY)) {
    return;
  }
  theme = event.matches ? 'dark' : 'light';
  renderTheme(theme);
});

// =========================================================
// 2. 햄버거 메뉴와 부드러운 스크롤
//    흐름: 버튼 클릭 → isMenuOpen 상태 변경 → 메뉴와 버튼의 active 클래스 갱신
// =========================================================
const navToggle = document.querySelector('.nav-toggle');
const navMenu = document.querySelector('.nav-menu');

let isMenuOpen = false;

const renderMenu = () => {
  navMenu.classList.toggle('active', isMenuOpen);
  navToggle.classList.toggle('active', isMenuOpen);
  navToggle.setAttribute('aria-expanded', String(isMenuOpen));
  navToggle.setAttribute('aria-label', isMenuOpen ? '메뉴 닫기' : '메뉴 열기');
};

const setMenuOpen = (nextOpen) => {
  isMenuOpen = nextOpen;
  renderMenu();
};

navToggle.addEventListener('click', () => setMenuOpen(!isMenuOpen));

// 페이지 안의 앵커 링크(#about 등)는 기본 이동을 막고 부드럽게 스크롤한다.
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    const target = document.querySelector(link.getAttribute('href'));
    if (!target) {
      return;
    }
    event.preventDefault();
    target.scrollIntoView({ behavior: 'smooth' });
    setMenuOpen(false);
  });
});

// =========================================================
// 3. 스크롤에 따른 네비게이션 배경, 맨 위로 버튼
// =========================================================
const header = document.querySelector('.site-header');
const scrollTopBtn = document.querySelector('.scroll-top');

const handleScroll = () => {
  const { scrollY } = window;
  header.classList.toggle('scrolled', scrollY >= NAV_SCROLL_OFFSET);
  scrollTopBtn.classList.toggle('visible', scrollY >= SCROLL_TOP_OFFSET);
};

window.addEventListener('scroll', handleScroll, { passive: true });
handleScroll(); // 새로고침했을 때 이미 내려가 있는 경우도 처리한다

scrollTopBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// =========================================================
// 4. 스크롤 애니메이션 (IntersectionObserver)
//    화면에 20% 이상 보이면 is-visible 클래스를 붙이고, 한 번 보인 요소는 더 관찰하지 않는다.
// =========================================================
const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach(({ isIntersecting, target }) => {
    if (isIntersecting) {
      target.classList.add('is-visible');
      observer.unobserve(target);
    }
  });
}, { threshold: REVEAL_THRESHOLD });

const observeReveal = (elements) => {
  elements.forEach((element) => revealObserver.observe(element));
};

observeReveal(document.querySelectorAll('.reveal'));

// =========================================================
// 5. Hero 타이핑 효과
//    HTML에는 문장 전체가 들어 있어서, JS가 동작하지 않아도 내용은 보인다.
// =========================================================
const typingEl = document.querySelector('.typing');

const startTyping = (element, speed = 90) => {
  const { text } = element.dataset;
  let index = 0;
  element.textContent = '';
  element.classList.add('is-typing');

  const typeNext = () => {
    index += 1;
    element.textContent = text.slice(0, index);
    if (index < text.length) {
      setTimeout(typeNext, speed);
    } else {
      setTimeout(() => element.classList.remove('is-typing'), 1500);
    }
  };

  typeNext();
};

if (typingEl && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  startTyping(typingEl);
}

// =========================================================
// 6. 문의 폼 검증과 전송
//    흐름: 칸 벗어남/입력/제출 → formState.errors 변경 → 입력칸 아래 에러 메시지 표시/숨김
//          제출 → formState.sendStatus 변경(sending → success/error) → 버튼과 안내 문구 변경
// =========================================================
const form = document.querySelector('.contact-form');
const formStatus = document.querySelector('.form-status');
const submitButton = form.querySelector('button[type="submit"]');
const fields = [form.elements.name, form.elements.email, form.elements.message];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const formState = {
  errors: { name: '', email: '', message: '' }, // 빈 문자열이면 문제가 없다는 뜻
  sendStatus: 'idle', // 'idle' | 'sending' | 'success' | 'error'
  notice: '',         // 버튼 아래에 보여 줄 안내 문구
};

const renderForm = () => {
  const { errors, sendStatus, notice } = formState;

  fields.forEach((field) => {
    const message = errors[field.name];
    document.querySelector(`#${field.id}-error`).textContent = message;
    field.closest('.form-field').classList.toggle('invalid', message !== '');
    field.setAttribute('aria-invalid', String(message !== ''));
  });

  submitButton.disabled = sendStatus === 'sending';
  submitButton.textContent = sendStatus === 'sending' ? '보내는 중...' : '보내기';
  formStatus.textContent = notice;
  formStatus.classList.toggle('is-error', sendStatus === 'error');
};

const setFormState = (changes) => {
  Object.assign(formState, changes);
  renderForm();
};

// 필드 이름별 검사 규칙. 문제가 있으면 에러 문장을, 없으면 빈 문자열을 돌려준다.
const validators = {
  name: (value) => (value ? '' : '이름을 입력해 주세요.'),
  email: (value) => {
    if (!value) {
      return '이메일을 입력해 주세요.';
    }
    return EMAIL_PATTERN.test(value) ? '' : '이메일 형식이 올바르지 않습니다. 예: name@example.com';
  },
  message: (value) => (value ? '' : '메시지를 입력해 주세요.'),
};

const getFieldError = ({ name, value }) => validators[name](value.trim());

// 입력칸을 벗어나면 바로 검사한다. blur는 부모로 전달되지 않아서 전달되는 focusout을 쓴다.
form.addEventListener('focusout', ({ target }) => {
  if (fields.includes(target)) {
    setFormState({ errors: { ...formState.errors, [target.name]: getFieldError(target) } });
  }
});

// 에러가 있던 칸은 입력할 때마다 다시 검사해서, 고치는 즉시 메시지가 사라지게 한다.
form.addEventListener('input', ({ target }) => {
  const { errors } = formState;
  const nextError = errors[target.name] ? getFieldError(target) : '';
  setFormState({ errors: { ...errors, [target.name]: nextError }, sendStatus: 'idle', notice: '' });
});

// Accept 헤더를 JSON으로 주면 Formspree가 페이지를 이동시키지 않고 결과만 돌려준다.
const sendForm = async () => {
  const response = await fetch(FORM_ENDPOINT, {
    method: 'POST',
    body: new FormData(form),
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    throw new Error(`전송에 실패했습니다. (HTTP ${response.status})`);
  }
};

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const errors = {
    name: getFieldError(form.elements.name),
    email: getFieldError(form.elements.email),
    message: getFieldError(form.elements.message),
  };
  setFormState({ errors, sendStatus: 'idle', notice: '' });

  const firstInvalid = fields.find((field) => errors[field.name]);
  if (firstInvalid) {
    firstInvalid.focus();
    return;
  }

  const name = form.elements.name.value.trim();
  if (!FORM_ENDPOINT) {
    setFormState({ sendStatus: 'success', notice: `${name}님, 입력 내용을 확인했습니다. (메일 전송은 아직 연결하지 않았습니다)` });
    form.reset();
    return;
  }

  setFormState({ sendStatus: 'sending' });
  try {
    await sendForm();
    form.reset();
    setFormState({ sendStatus: 'success', notice: `${name}님, 메시지를 보냈습니다. 확인 후 답장드리겠습니다.` });
  } catch (error) {
    const notice = error instanceof TypeError ? '네트워크 연결을 확인한 뒤 다시 시도해 주세요.' : error.message;
    setFormState({ sendStatus: 'error', notice });
  }
});

// =========================================================
// 7. GitHub 프로젝트 목록
//    흐름: API 호출 → status 상태 변경(loading/success/error/empty) → Projects 영역 다시 그림
//          필터 클릭 → filter 상태 변경 → 같은 render 함수로 목록만 다시 그림
// =========================================================
const statusEl = document.querySelector('.project-status');
const gridEl = document.querySelector('.project-grid');
const filtersEl = document.querySelector('.project-filters');

const ALL = '전체';
const NO_LANGUAGE = '기타';

const projectState = {
  status: 'loading', // 'loading' | 'success' | 'error' | 'empty'
  repos: [],
  filter: ALL,
  errorMessage: '',
};

const setProjectState = (changes) => {
  Object.assign(projectState, changes);
  renderProjects();
};

// 저장소 설명처럼 외부에서 온 글자를 innerHTML에 넣기 전에 HTML 특수문자를 바꿔 둔다.
const escapeHTML = (text) => text
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&#39;');

const formatDate = (isoString) => new Date(isoString).toLocaleDateString('ko-KR', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
});

const createCard = ({ name, html_url: url, description, language, stargazers_count: stars, pushed_at: pushedAt }) => `
  <article class="project-card reveal">
    <h3 class="project-name">
      <a href="${url}" target="_blank" rel="noopener noreferrer">${escapeHTML(name)}</a>
    </h3>
    <p class="project-desc">${description ? escapeHTML(description) : '설명이 없는 저장소입니다.'}</p>
    <p class="project-meta">
      <span class="project-lang">${escapeHTML(language ?? NO_LANGUAGE)}</span>
      <span>Stars ${stars}</span>
      <span>${formatDate(pushedAt)} 수정</span>
    </p>
  </article>
`;

const getLanguages = (repos) => {
  const languages = repos.map(({ language }) => language ?? NO_LANGUAGE);
  return [ALL, ...new Set(languages)];
};

const renderFilters = () => {
  if (projectState.status !== 'success') {
    filtersEl.innerHTML = '';
    return;
  }
  filtersEl.innerHTML = getLanguages(projectState.repos)
    .map((language) => {
      const isActive = language === projectState.filter;
      return `<button class="filter-btn${isActive ? ' active' : ''}" type="button" data-language="${escapeHTML(language)}" aria-pressed="${isActive}">${escapeHTML(language)}</button>`;
    })
    .join('');
};

const renderProjects = () => {
  const { status, repos, filter, errorMessage } = projectState;
  renderFilters();

  if (status === 'loading') {
    statusEl.innerHTML = '<div class="spinner" aria-hidden="true"></div><p>로딩 중...</p>';
    gridEl.innerHTML = '';
    return;
  }

  if (status === 'error') {
    statusEl.innerHTML = `
      <p class="status-error">프로젝트를 불러올 수 없습니다.</p>
      <p class="status-detail">${escapeHTML(errorMessage)}</p>
      <button class="btn btn-outline retry-btn" type="button">다시 시도</button>
    `;
    gridEl.innerHTML = '';
    return;
  }

  if (status === 'empty') {
    statusEl.innerHTML = '<p>표시할 프로젝트가 없습니다.</p>';
    gridEl.innerHTML = '';
    return;
  }

  // success: 현재 필터에 맞는 저장소만 카드로 만든다.
  const visibleRepos = filter === ALL
    ? repos
    : repos.filter(({ language }) => (language ?? NO_LANGUAGE) === filter);

  statusEl.innerHTML = '';
  gridEl.innerHTML = visibleRepos.map(createCard).join('');
  observeReveal(gridEl.querySelectorAll('.reveal'));
};

const fetchRepos = async () => {
  setProjectState({ status: 'loading', errorMessage: '' });

  try {
    const response = await fetch(`https://api.github.com/users/${GITHUB_USER}/repos?sort=pushed&per_page=100`);

    if (response.status === 403) {
      throw new Error('GitHub API 요청 한도(시간당 60회)를 넘었습니다. 잠시 후 다시 시도해 주세요.');
    }
    if (!response.ok) {
      throw new Error(`GitHub API가 오류를 돌려주었습니다. (상태 코드 ${response.status})`);
    }

    const data = await response.json();
    const repos = data
      .filter(({ fork }) => !fork)
      .sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at));

    setProjectState({
      status: repos.length > 0 ? 'success' : 'empty',
      repos,
      filter: ALL,
    });
  } catch (error) {
    // 네트워크가 끊긴 경우 fetch 자체가 TypeError를 던진다.
    const message = error instanceof TypeError
      ? '네트워크 연결을 확인해 주세요.'
      : error.message;
    setProjectState({ status: 'error', errorMessage: message });
  }
};

// 필터 버튼과 다시 시도 버튼은 render 때마다 새로 만들어지므로, 부모 요소에 이벤트를 한 번만 건다.
filtersEl.addEventListener('click', ({ target }) => {
  const button = target.closest('.filter-btn');
  if (button) {
    setProjectState({ filter: button.dataset.language });
    // 버튼을 새로 그리면 키보드 포커스가 사라지므로, 선택된 버튼으로 되돌린다.
    filtersEl.querySelector('.filter-btn.active').focus();
  }
});

statusEl.addEventListener('click', ({ target }) => {
  if (target.closest('.retry-btn')) {
    fetchRepos();
  }
});

fetchRepos();
