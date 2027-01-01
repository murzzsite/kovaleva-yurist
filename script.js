const LEAD_ENDPOINT = 'https://lead-relay.leestygpt.workers.dev/lead/CP5PVB25CQ';

// Only attribute a lead to one of this site's published checklist links.
// Do not forward visitor-supplied query strings or store identifiers.
function tagChecklistLead(lead) {
  const params = new URLSearchParams(location.search);
  const one = key => params.getAll(key).length === 1 ? params.get(key) : '';
  if (one('utm_campaign') !== 'start27') return;
  const labels = new Map([
    ["max_1/channel", "MAX · Москвич Mag"],
    ["max_2/channel", "MAX · Москвичка · Московская Афиша"],
    ["max_3/channel", "MAX · Московский квадрат"],
    ["max_4/channel", "MAX · ПСИХОЛОГИЯ · СЕМЬЯ · ЛЮБОВЬ"],
    ["max_5/channel", "MAX · Психология без сладкой глазури"],
    ["qr/offline", "QR-код"],
    ["vk/post", "ВКонтакте"],
    ["partner/referral", "Партнёр"],
    ["maps/profile", "Карты"],
    ["message/reply", "Личное сообщение"],
    ["checklist/referral", "Памятка без метки площадки"]
  ]);
  const channel = labels.get(one('utm_source') + '/' + one('utm_medium'));
  if (channel) lead['Метка источника'] = channel;
}
(() => {
  const $ = s => document.querySelector(s);

  // ===== Папка к консультации =====
  const CASES = [
    { tab: 'Товар или услуга', title: 'Некачественный товар или услуга', topic: 'Товар или услуга',
      facts: ['По услуге с недостатками можно требовать устранить их, уменьшить цену или возместить расходы на исправление.',
        'На требование вернуть деньги закон даёт продавцу или исполнителю, как правило, 10 дней.',
        'Не выбрасывайте товар и не переделывайте работу до фиксации.'],
      docs: ['Договор, чеки, гарантийный талон', 'Переписка с продавцом или исполнителем', 'Фото и видео недостатков', 'Претензия и подтверждение отправки', 'Краткая хронология с датами'] },
    { tab: 'Автомобиль', title: 'Автомобиль с недостатками', topic: 'Автомобиль с недостатками',
      facts: ['В первые 15 дней со дня передачи при обнаружении недостатка можно отказаться от покупки или просить замену.',
        'Позже нужны особые условия, например существенный недостаток или нарушенные сроки ремонта.',
        'Каждый визит на сервис оформляйте заказ-нарядом с датами сдачи и выдачи.'],
      docs: ['Договор, чеки, гарантийный талон', 'Заказ-наряды сервиса', 'Фото, видео, заключения', 'Претензия и подтверждение отправки', 'Краткая хронология с датами'] },
    { tab: 'Медицина', title: 'Некачественная медицинская помощь', topic: 'Медицинская помощь',
      facts: ['Пациент вправе получить копии своих медицинских документов по запросу.',
        'Плохое самочувствие после лечения ещё не доказывает ошибку. Ключевое доказательство в суде обычно экспертиза.',
        'Запросите копии до того, как отношения с клиникой обострятся.'],
      docs: ['Выписки, снимки, анализы', 'Протоколы и согласия на вмешательство', 'Договор с клиникой и чеки', 'Переписка с клиникой', 'Жалобы, назначения и ухудшения по датам'] },
    { tab: 'Наследство', title: 'Наследство: срок и завещание', topic: 'Наследство',
      facts: ['На принятие наследства по общему правилу даётся шесть месяцев со дня его открытия.',
        'Пропущенный срок суд может восстановить по уважительной причине. Незнание закона такой причиной не считается.',
        'По оспоримому завещанию срок обычно один год с момента, когда узнали об основаниях.'],
      docs: ['Свидетельства о смерти и о родстве', 'Завещание или сведения о нотариусе', 'Документы на квартиру, машину, доли', 'Медицинские документы наследодателя, если есть сомнения в завещании', 'Даты: когда и о чём вы узнали'] },
    { tab: 'Раздел имущества', title: 'Раздел имущества супругов', topic: 'Раздел имущества',
      facts: ['Нажитое в браке по общему правилу делится поровну.',
        'Полученное в дар или по наследству и купленное до брака остаётся личным.',
        'Для разведённых действует срок три года с момента, когда человек узнал о нарушении своего права.'],
      docs: ['Свидетельство о браке или о разводе', 'Документы на имущество', 'Список имущества и долгов', 'Даты и источники денег на крупные покупки'] },
    { tab: 'Регистрация', title: 'Снятие с регистрационного учёта через суд', topic: 'Регистрация по месту жительства',
      facts: ['Чаще всего в суде просят признать человека утратившим или не приобретшим право пользования жильём.',
        'Решение суда становится основанием для снятия с учёта.',
        'Есть исключения: отказавшийся от участия в приватизации может сохранять право жить в квартире.'],
      docs: ['Паспорт', 'Документы на жильё', 'Сведения о зарегистрированных', 'Доказательства, где человек живёт и платит ли за квартиру'] },
    { tab: 'Дееспособность', title: 'Признание гражданина недееспособным', topic: 'Дееспособность',
      facts: ['Возможно, когда из-за психического расстройства человек не понимает значения своих действий или не может ими руководить.',
        'Суд назначает судебно-психиатрическую экспертизу. Возраст или диагноз сами по себе вопрос не решают.',
        'Заявление могут подать, в частности, члены семьи, близкие родственники и орган опеки.'],
      docs: ['Паспорт', 'Документы о родстве', 'Медицинские документы близкого', 'Описание того, что происходит в быту'] }
  ];

  const tabs = $('#tabs'), title = $('#dTitle'), facts = $('#dFacts'), checks = $('#dChecks'), pile = $('#pile'), count = $('#count');
  const marked = CASES.map(() => new Set());
  let cur = 0;
  const el = (tag, text) => { const n = document.createElement(tag); if (text) n.textContent = text; return n; };

  const meter = () => {
    const n = marked[cur].size, all = CASES[cur].docs.length;
    while (pile.children.length > n) pile.lastChild.remove();
    while (pile.children.length < n) pile.appendChild(el('i'));
    count.textContent = n === 0 ? 'Отметьте, что уже есть' : n === all ? 'Папка собрана: ' + n + ' из ' + all : 'В папке ' + n + ' из ' + all + '. Остальное можно собрать позже';
  };
  const show = i => {
    cur = i;
    const c = CASES[i];
    [...tabs.children].forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; });
    title.textContent = c.title;
    facts.replaceChildren(...c.facts.map(f => el('li', f)));
    checks.replaceChildren(...c.docs.map((d, k) => {
      const l = el('label'); l.className = 'chk';
      const box = el('input'); box.type = 'checkbox'; box.checked = marked[i].has(k);
      box.addEventListener('change', () => { box.checked ? marked[i].add(k) : marked[i].delete(k); meter(); });
      l.append(box, el('span', d));
      return l;
    }));
    pile.replaceChildren();
    meter();
  };
  CASES.forEach((c, i) => {
    const b = el('button', c.tab); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', 'dossier');
    b.addEventListener('click', () => show(i));
    tabs.appendChild(b);
  });
  tabs.addEventListener('keydown', e => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    show((cur + d + CASES.length) % CASES.length);
    tabs.children[cur].focus();
  });
  show(0);

  const comment = $('#comment'), topic = $('#topic');
  let auto = '';
  $('#attach').addEventListener('click', () => {
    const c = CASES[cur];
    const have = c.docs.filter((_, k) => marked[cur].has(k));
    const text = have.length ? 'Уже есть: ' + have.join('; ').toLowerCase() + '.' : 'Документы пока не собраны.';
    topic.value = c.topic;
    const own = comment.value.replace(auto, '').trim();
    auto = text;
    comment.value = own ? own + '\n' + text : text;
    $('#request').scrollIntoView();
  });

  // ===== Форма: заявка -> Worker -> Telegram =====
  const form = $('#leadForm'), btn = $('#submitBtn'), consent = $('#consent'), status = $('#formStatus');
  let busy = false;
  const sync = () => { btn.disabled = busy || !consent.checked; };
  consent.addEventListener('change', sync); sync();

  // Keep the draft in the page. Only the visitor can copy it into a chat.
  function clearContactDraft() {
    const draft = form.querySelector('[data-contact-draft]');
    if (draft) {
      draft.remove();
      form.querySelector('[role="status"]').textContent = '';
    }
  }

  function showContactDraft(feedback, text, destination) {
    clearContactDraft();
    feedback.textContent = 'Не удалось подтвердить отправку. Данные остались в форме. Можно написать в Telegram.';
    const add = (tag, content, parent) => {
      const node = document.createElement(tag);
      node.textContent = content;
      parent.append(node);
      return node;
    };
    const panel = document.createElement('div');
    panel.dataset.contactDraft = '';
    panel.style.cssText = 'display:grid;grid-template-columns:minmax(0,1fr);gap:10px;min-width:0;max-width:100%;font-size:16px;line-height:1.45;overflow-wrap:anywhere';
    const caption = add('label', 'Сообщение для Елены', panel);
    caption.htmlFor = 'contactDraftText';
    const editor = add('textarea', '', panel);
    editor.id = caption.htmlFor;
    editor.rows = 5;
    editor.autocomplete = 'off';
    editor.style.cssText = 'display:block;width:100%;min-width:0;max-width:100%;box-sizing:border-box;resize:vertical;font:inherit;line-height:1.45;min-height:8em;text-transform:none';
    editor.value = text;
    const actions = add('div', '', panel);
    actions.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px 16px;align-items:center';
    const copy = add('button', 'Скопировать текст', actions);
    copy.type = 'button';
    copy.style.cssText = 'font:inherit;font-weight:600;background:transparent;color:inherit;border:1px solid currentColor;border-radius:8px;min-height:44px;min-width:0;max-width:100%;padding:8px 14px;cursor:pointer;white-space:normal';
    const chat = (address, title) => {
      const link = add('a', title, actions);
      link.href = address;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.style.cssText = 'display:inline-flex;align-items:center;min-height:44px;max-width:100%;color:inherit;text-decoration:underline;text-underline-offset:3px;white-space:normal';
    };
    chat(destination, 'Открыть Telegram');
    const hint = add('span', '', panel);
    hint.setAttribute('role', 'status');
    const beforeCopy = 'Проверьте текст, скопируйте его и вставьте в чат. Сообщение отправляете вы.';
    hint.textContent = beforeCopy;
    editor.addEventListener('input', () => { hint.textContent = beforeCopy; });
    copy.addEventListener('click', async () => {
      const current = editor.value.trim();
      if (!current) {
        hint.textContent = 'Введите сообщение для копирования.';
        editor.focus();
        return;
      }
      try {
        await navigator.clipboard.writeText(current);
        if (editor.value.trim() === current) hint.textContent = 'Текст скопирован. Откройте Telegram и вставьте его в чат.';
      } catch {
        editor.focus();
        editor.select();
        hint.textContent = 'Текст выделен. Выберите «Копировать» и вставьте его в чат.';
      }
    });
    feedback.after(panel);
  }

  if (form) {
    form.addEventListener('reset', clearContactDraft);
    form.addEventListener('input', e => {
      if (!e.target.closest('[data-contact-draft]')) clearContactDraft();
    });
  }


  form.addEventListener('submit', async e => {
    e.preventDefault();
    clearContactDraft();
    {
      const fields = e.currentTarget.elements;
      if (fields._gotcha.value || e.currentTarget.querySelector('button[type="submit"]').disabled) return;
      const feedback = document.getElementById('formStatus');
      const contactField = fields.contact;
      const value = contactField.value.trim();
      const digits = value.replace(/\D/g, '');
      const phone = /^\+?[\d\s().–—-]+$/.test(value) && digits.length >= 8 && digits.length <= 15
        && (!/^\+7/.test(value) || digits.length === 11);
      const handle = /[\p{L}]/u.test(value) && value.length >= 3 && !/^(?:https?:\/\/)?t\.me\/?$/i.test(value);
      if (!fields.name.value.trim()) {
        feedback.textContent = 'Укажите, как к вам обращаться.';
        fields.name.focus();
        return;
      }
      if (!phone && !handle) {
        feedback.textContent = 'Укажите полный номер телефона или ник в Telegram.';
        contactField.focus();
        return;
      }
    }
    const payload = {}; new FormData(form).forEach((v, k) => { payload[k] = String(v).trim(); });
    if (payload._gotcha || busy) return;
    delete payload._gotcha;
    if (!consent.checked) { status.textContent = 'Поставьте галочку согласия на обработку данных.'; return; }
    if (!payload.name || !payload.contact) { status.textContent = 'Заполните имя и контакт, чтобы вам можно было ответить.'; return; }
    const chatDraft = ['Елена, здравствуйте! Хочу обсудить консультацию.', payload.topic === 'Пока не знаю, как назвать' ? '' : payload.topic, payload['Город']].concat(payload.comment).filter(Boolean).join('\n');
    payload.consent = 'да';

    busy = true; sync();
    btn.textContent = 'Отправляем...'; status.textContent = '';
    const ctrl = new AbortController(); const timer = setTimeout(() => ctrl.abort(), 8000);
    try {
      tagChecklistLead(payload);
      const resp = await fetch(LEAD_ENDPOINT, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload), signal: ctrl.signal
      });
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      const receipt = await resp.json();
      if (!receipt || receipt.ok !== true) throw new Error('No delivery confirmation');
      status.textContent = 'Заявка отправлена. Елена Ковалева ответит по указанному контакту.';
      try {
        if (typeof window.ym === 'function') window.ym(115247031, 'reachGoal', 'lead');
      } catch { /* Analytics must not change the confirmed delivery state. */ }
      form.reset(); auto = '';
    } catch (err) {
      showContactDraft(status, chatDraft, 'https://t.me/Olena_Kova');
    } finally {
      clearTimeout(timer);
      busy = false; btn.textContent = 'Отправить заявку'; sync();
    }
  });
})();
