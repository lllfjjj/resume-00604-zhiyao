'use strict';
(() => {
  const {basics, education, skills, projects, tools} = resumeData;
  const {index, uniqueMonths} = resumeMonths;
  const $ = selector => document.querySelector(selector);
  const state = {lang:'zh', dark:false, filter:'all', expanded:new Set(), showMonths:false};
  const labels = {
    resume:['个人简历','Résumé'], language:['EN','中文'], print:['打印简历','Print CV'],
    toggleLang:['Switch to English','切换到中文'], dark:['切换到深色','Use dark theme'],
    light:['切换到浅色','Use light theme'], education:['教育背景','Education'], tools:['常用工具','Toolkit'],
    experience:['项目经历','Projects'], all:['全部','All'], bySkill:['按技能筛选项目','Filter projects by skill'],
    evidence:['查看证据','Evidence'], collapse:['收起证据','Close evidence'],
    calculation:['查看月份计算方式','How months are counted'], sample:['模拟数据','Simulated data'],
    fiction:['虚构履历 · 仅作设计示例，邮箱不可投递','Fictional profile · Design sample only. Email is inactive.'],
    count:['个项目','projects'], months:['个月','months'], selected:['技能范围','Skill filter']
  };
  const pick = value => value[state.lang];
  const t = key => labels[key][state.lang === 'zh' ? 0 : 1];
  const set = (sel, value) => { $(sel).textContent = value; };
  function node(tag, value) {
    const el = document.createElement(tag);
    el.textContent = value;
    return el;
  }
  function label(el, text) {
    el.title = text;
    el.setAttribute('aria-label', text);
  }
  function dates({start,end}) {
    const fmt = m => m.replace('-', '.');
    return fmt(start) + ' – ' + fmt(end);
  }
  const skillName = id => id === 'all' ? t('all') : pick(skills[id]);
  const byDate = [...projects].sort((a,b) => b.start.localeCompare(a.start));
  const filters = ['all',...Object.keys(skills)].map(id => {
    const el = node('button','');
    el.type = 'button';
    el.dataset.skill = id;
    el.addEventListener('click', () => {state.filter = id; render();});
    $('#filters').append(el);
    return el;
  });
  const cards = byDate.map(p => {
    const card = $('#project-template').content.firstElementChild.cloneNode(true);
    card.id = p.id;
    const find = selector => card.querySelector(selector);
    find('.art').src = 'art/' + p.id + '.svg';
    find('.code').textContent = p.id;
    find('.date').textContent = dates(p);
    const toggle = find('.toggle');
    const panel = find('.evidence');
    toggle.id = 'toggle-' + p.id;
    panel.id = 'evidence-' + p.id;
    toggle.setAttribute('aria-controls',panel.id);
    find('h3').id = 'name-' + p.id;
    card.setAttribute('aria-labelledby',find('h3').id);
    toggle.addEventListener('click', () => {
      const open = state.expanded;
      if (open.has(p.id)) open.delete(p.id); else open.add(p.id);
      renderEvidence();
    });
    function renderEvidence() {
      const open = state.expanded.has(p.id);
      toggle.setAttribute('aria-expanded', String(open));
      const action = t(open ? 'collapse' : 'evidence');
      find('.toggle span').textContent = action;
      toggle.setAttribute('aria-label', action + ' · ' + p.id);
      panel.hidden = !open;
    }
    function renderCard() {
      card.hidden = state.filter !== 'all' && !p.skills.includes(state.filter);
      find('h3').textContent = pick(p.name);
      find('.description').textContent = pick(p.summary);
      find('.tags').replaceChildren(...p.skills.map(id => node('li',skillName(id))));
      find('h4').textContent = pick(p.proof);
      find('.evidence p').textContent = pick(p.detail);
      const cols = node('tr','');
      for (const title of pick(p.fields)) {
        const th = node('th', title);
        th.scope = 'col';
        cols.append(th);
      }
      find('thead').replaceChildren(cols);
      find('tbody').replaceChildren(...p.samples.map(row => {
        const tr = node('tr','');
        tr.append(...row.map(value => node('td',value)));
        return tr;
      }));
      renderEvidence();
    }
    $('#timeline').append(card);
    return {card,renderCard,p};
  });
  function renderCount() {
    const items = cards.filter(entry => !entry.card.hidden).map(entry => entry.p);
    const count = uniqueMonths(items);
    const total = $('#total');
    total.replaceChildren(node('b',items.length),' '+t('count'),node('i','·'),node('b',count),' '+t('months'));
    const first = Math.min(...projects.map(p => index(p.start)));
    const last = Math.max(...projects.map(p => index(p.end)));
    let sum = 0;
    const cells = [];
    const shared = [];
    const month = i => Math.floor(i/12) + '.' + String(i%12+1).padStart(2,'0');
    for (let i=first; i<=last; i++) {
      const ids = items.filter(p => index(p.start)<=i && index(p.end)>=i).map(p => p.id);
      const cell = node('span','');
      cell.title = month(i) + '  ' + (ids.join(' + ') || '—');
      cell.className = ids.length > 1 ? 'overlap' : ids.length ? 'used' : '';
      cells.push(cell);
      if (ids.length > 1) shared.push(month(i));
      sum += ids.length;
    }
    $('.months').replaceChildren(...cells);
    $('.ends').replaceChildren(node('span',month(first)),node('span',month(last)));
    const repeated = sum-count;
    const formula = sum + ' − ' + repeated + ' = ' + count;
    set('#method',state.lang === 'zh'
      ? '含首尾月，跳过空档。' + (shared.length ? shared.join('、') + ' 各只计一次。' : '选中项目没有重叠。') + formula + ' 个月。'
      : 'Count both endpoints and skip gaps. ' + (shared.length ? 'Count ' + shared.join(' and ') + ' only once each. ' : 'No overlap. ') + formula + ' months.');
    $('#calculation').hidden = !state.showMonths;
    $('#explain').setAttribute('aria-expanded',String(state.showMonths));
    label($('#explain'),t('calculation'));
  }
  function render() {
    document.documentElement.lang = state.lang === 'zh' ? 'zh-CN' : 'en';
    document.documentElement.dataset.theme = state.dark ? 'dark' : 'light';
    document.title = pick(basics.name) + ' · ' + pick(basics.label);
    document.querySelectorAll('[data-t]').forEach(el => {el.textContent = t(el.dataset.t);});
    label($('#lang'), t('toggleLang'));
    label($('#theme'), t(state.dark ? 'light' : 'dark'));
    $('#theme use').setAttribute('href',state.dark ? '#sun' : '#moon');
    set('#name',pick(basics.name));
    set('#role',pick(basics.label));
    set('#intro',pick(basics.summary));
    set('#place',pick(basics.location));
    set('#email',basics.email);
    set('#college',pick(education.institution));
    set('#study',pick(education.study));
    set('#when',dates(education));
    $('#tools').replaceChildren(...tools.map(tool => node('li',tool)));
    $('#filters').setAttribute('aria-label', t('bySkill'));
    filters.forEach(button => {
      const id = button.dataset.skill;
      button.textContent = skillName(id);
      button.setAttribute('aria-pressed', String(id === state.filter));
    });
    set('#paper-filter', t('selected') + ' · ' + skillName(state.filter));
    cards.forEach(c => c.renderCard());
    renderCount();
  }
  $('#lang').addEventListener('click',() => {
    state.lang = state.lang === 'zh' ? 'en' : 'zh';
    render();
  });
  $('#theme').addEventListener('click',() => {state.dark = !state.dark; render();});
  $('#explain').addEventListener('click',() => {state.showMonths = !state.showMonths; renderCount();});
  $('#print').addEventListener('click',() => window.print());
  render();
})();
