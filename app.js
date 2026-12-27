{
  const $ = (i) => document.getElementById(i);
  const esc = (v) =>
    String(v ?? '').replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  const sem = (v) =>
    String(v ?? '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
  const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

  // FICHAS
  // tudo sai daqui: formulário, listas e cartão do quadro. campo novo entra só nesta lista
  // ordem: chave, rótulo, tipo do campo, opções (ou o exemplo que fica no fundo)
  const TIPOS = {
    pista: {
      n: 'Pista',
      f: 1,
      aba: 'pistas',
      sub: 'natureza',
      tx: 'descricao',
      campos: [
        ['natureza', 'Natureza', 'sel', ['Objeto', 'Vestígio', 'Testemunho', 'Fotografia', 'Outra']],
        ['estado', 'Estado', 'sel', ['Nova', 'Em perícia', 'Analisada', 'Sem saída']],
        ['onde', 'Onde foi encontrada', 'txt'],
        ['quem', 'Quem encontrou', 'txt'],
        ['data', 'Quando', 'txt', '14/03/2001, 03h20'],
        ['descricao', 'Descrição', 'area'],
        ['laudo', 'O que a análise revelou', 'area'],
      ],
    },
    suspeito: {
      n: 'Suspeito',
      aba: 'suspeitos',
      sub: 'situacao',
      tx: 'descricao',
      campos: [
        ['vulgo', 'Vulgo ou codinome', 'txt'],
        ['situacao', 'Situação', 'sel', ['Investigado', 'Procurado', 'Detido', 'Descartado', 'Morto']],
        ['suspeita', 'Nível de suspeita', 'sel', ['0', '1', '2', '3', '4', '5']],
        ['ocupacao', 'Ocupação', 'txt'],
        ['paradeiro', 'Último paradeiro', 'txt'],
        ['ligacao', 'Relação com a vítima ou com Lupin', 'txt'],
        ['descricao', 'Descrição e sinais', 'area'],
        ['motivo', 'Motivo, meio e oportunidade', 'area'],
        ['alibi', 'Álibi', 'area'],
      ],
    },
    local: {
      n: 'Local',
      aba: 'pistas',
      sub: 'natureza',
      tx: 'descricao',
      campos: [
        ['natureza', 'Tipo de local', 'sel', ['Cena', 'Esconderijo', 'Rota', 'Lugar-âncora', 'Outro']],
        ['endereco', 'Endereço ou região', 'txt'],
        ['descricao', 'O que há lá', 'area'],
        ['acesso', 'Acessos, vigilância e riscos', 'area'],
      ],
    },
    registro: {
      n: 'Documento',
      aba: 'documentos',
      sub: 'natureza',
      tx: 'texto',
      campos: [
        [
          'natureza',
          'Tipo de documento',
          'sel',
          ['Arquivo', 'Ligação', 'Transação', 'Carta', 'Laudo', 'Depoimento', 'Recorte de jornal'],
        ],
        ['data', 'Data', 'txt'],
        ['origem', 'Origem ou remetente', 'txt'],
        ['sigilo', 'Sigilo', 'sel', ['Aberto', 'Reservado', 'Confidencial']],
        ['texto', 'Transcrição ou conteúdo', 'area'],
        ['obs', 'Observações da equipe', 'area'],
      ],
    },
    contato: {
      n: 'Contato',
      aba: 'contatos',
      sub: 'papel',
      tx: 'oferece',
      campos: [
        ['papel', 'Função', 'txt', 'Perito, informante, repórter'],
        ['confianca', 'Confiança', 'sel', ['Aliado', 'Neutro', 'Duvidoso', 'Queimado']],
        ['fone', 'Telefone ou pager', 'txt'],
        ['onde', 'Onde encontrar', 'txt'],
        ['oferece', 'O que pode oferecer', 'area'],
        ['preco', 'O que cobra ou o que devemos', 'area'],
      ],
    },
    caso: {
      n: 'Caso',
      aba: 'casos',
      sub: 'numero',
      tx: 'resumo',
      campos: [
        ['numero', 'Número do caso', 'txt', 'Caso nº 001'],
        ['status', 'Andamento', 'sel', ['Aberto', 'Em andamento', 'Parado', 'Encerrado']],
        ['onde', 'Jurisdição', 'txt'],
        ['data', 'Aberto em', 'txt'],
        ['resumo', 'Resumo dos fatos', 'area'],
        ['perguntas', 'Perguntas em aberto', 'area'],
        ['conclusao', 'Conclusão', 'area'],
      ],
    },
    nota: { n: 'Bilhete', aba: 'pistas', tx: 'texto', campos: [['texto', 'Texto', 'area']] },
  };
  const NOVO = {
    pista: 'Nova pista',
    suspeito: 'Novo suspeito',
    local: 'Novo local',
    registro: 'Novo documento',
    contato: 'Novo contato',
    caso: 'Novo caso',
    nota: 'Novo bilhete',
  };
  const ABAS = [
    ['quadro', 'Quadro', ['pista', 'suspeito', 'local', 'registro', 'nota']],
    ['casos', 'Casos', ['caso']],
    ['suspeitos', 'Suspeitos', ['suspeito']],
    ['pistas', 'Pistas', ['pista', 'local', 'nota']],
    ['documentos', 'Documentos', ['registro']],
    ['contatos', 'Contatos', ['contato']],
    // ['relogio', 'Relógio', []],
    ['caderneta', 'Caderneta', []],
  ];
  const VAZIO = {
    casos: ['Nenhum caso aberto', 'Um caso reúne pistas, suspeitos e documentos numa pasta só.'],
    suspeitos: ['Ninguém na mira', 'Foto, álibi, motivo e nível de suspeita ficam na ficha.'],
    pistas: ['Nada recolhido ainda', 'Pistas, locais e bilhetes do grupo aparecem aqui.'],
    documentos: ['Gaveta vazia', 'Guarde cartas, laudos, ligações e recortes, com a transcrição ou a foto.'],
    contatos: ['Agenda em branco', 'Peritos, informantes e aliados, com o que oferecem e o que cobram.'],
  };
  const FIO = {
    hipotese: ['Hipótese', 'Alguém acha que se liga. Ainda falta confirmar.'],
    valida: ['Conexão válida', 'O mestre confirmou. Rende uma Pista de Profundidade.'],
    contradicao: ['Contradição', 'O fio não fecha: um álibi ou registro que não bate.'],
    resolvida: ['Contradição resolvida', 'Vale +1 PX para a equipe e tira 1 marca do Relógio.'],
  };
  const VULTO =
    '<svg class="vulto" viewBox="0 0 82 104" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M0 0h82v104H0z" fill="#6b5f4e"/><path d="M8 104c2-24 14-31 25-34h16c11 3 23 10 25 34z" fill="#211a13"/><ellipse cx="41" cy="50" rx="15" ry="20" fill="#2f261c"/><path d="M14 40c8 5 46 5 54 0-3-4-9-5-13-6-1-10-3-18-6-19-4-2-5 1-8 1s-4-3-8-1c-3 1-5 9-6 19-4 1-10 2-13 6z" fill="#15100b"/><path d="M27 31h28v4H27z" fill="#8e1f17"/></svg>';

  // ESTADO
  let db,
    user,
    assets,
    uid = null,
    pronto = false,
    leitura = false,
    mestre = false;
  const itens = new Map(),
    fios = new Map(),
    notas = new Map(),
    nomes = {},
    vered = new Map();
  let aba = 'quadro',
    filtro = '',
    busca = '',
    vis = { x: 0, y: 0, s: 1 },
    enquadrado = false;
  let liga = null,
    arr = null,
    form = null,
    verId = null,
    verFio = null,
    notaAt = null;
  try {
    filtro = localStorage.getItem('filtroCaso') || '';
  } catch {}

  // SALVAR
  // uma fila por documento. sem isso, duas gravações seguidas na mesma peça se atropelam
  const fila = {};
  function grava(cam, op, dados) {
    const f = () => {
      const d = db.doc(cam);
      return op === 'delete' ? d.delete() : d[op](dados);
    };
    const p = (fila[cam] || Promise.resolve()).catch(() => {}).then(f);
    fila[cam] = p;
    return p;
  }
  function falha(e) {
    const c = e && e.code;
    toast(
      c === 'quota_exceeded'
        ? 'O arquivo está cheio. Apague fichas antigas para salvar.'
        : c === 'invalid_argument'
          ? 'Não deu para salvar. A ficha pode ter sido apagada, ou você só tem acesso de leitura.'
          : 'Não deu para salvar agora. Tente de novo.',
    );
  }
  let tt;
  function toast(m, desf) {
    const t = $('toast');
    t.textContent = m;
    if (desf) {
      const b = document.createElement('button');
      b.textContent = 'Desfazer';
      b.onclick = () => {
        t.hidePopover();
        desf();
      };
      t.append(b);
    }
    try {
      t.hidePopover();
    } catch {}
    try {
      t.showPopover();
    } catch {}
    clearTimeout(tt);
    tt = setTimeout(
      () => {
        try {
          t.hidePopover();
        } catch {}
      },
      desf ? 9000 : 5000,
    );
  }
  function aviso(m) {
    $('aviso').hidden = !m;
    $('aviso').textContent = m || '';
  }

  // FILTROS E CONTAS
  // ficha sem caso é geral, então aparece em qualquer filtro (Lupin entra aqui)
  const casoDe = (it) => (it.caso && itens.has(it.caso) ? it.caso : '');
  const noCaso = (id, it) =>
    !filtro ||
    (it.tipo === 'caso' && id === filtro) ||
    (it.tipo !== 'caso' && (!casoDe(it) || it.caso === filtro));
  const bate = (it) =>
    !busca ||
    sem(
      Object.entries(it)
        .filter(([k]) => !['por', 'caso', 'x', 'y', 'anexos'].includes(k))
        .map((x) => (Array.isArray(x[1]) ? x[1].join(' ') : x[1]))
        .join(' '),
    ).includes(sem(busca));
  const fiosDe = (id) =>
    [...fios].filter(([, f]) => (f.a === id || f.b === id) && itens.has(f.a) && itens.has(f.b));
  const cadeia = (id) => fiosDe(id).filter(([, f]) => estadoFio(f) === 'valida').length >= 3;
  const ordena = (a, b) => String(a[1].nome).localeCompare(String(b[1].nome), 'pt-BR', { numeric: true });
  const blob = (a) =>
    window.bancoLocal ? window.bancoLocal.url(a.id) : /^[\w.:-]+$/.test(a.id) ? '/_blob/' + a.id : '';
  const ehImg = (a) => /^image\//.test(a.tipo || '');
  const capa = (it) => (Array.isArray(it.anexos) ? it.anexos : []).find(ehImg);
  const retrato = (it) => {
    const c = capa(it);
    return c ? `<img src="${esc(blob(c))}" alt="" draggable="false">` : it.tipo === 'suspeito' ? VULTO : '';
  };
  const pips = (n) => [1, 2, 3, 4, 5].map((i) => `<span class="pip${i <= n ? ' f' : ''}"></span>`).join('');
  // jogador só propõe. o que vale mesmo é o veredito, que mora numa pasta onde só eu escrevo
  // o "n" é a marca de nascença do fio: se cortarem e ligarem de novo, o veredito velho não cola no novo
  const veredito = (f) => {
    const v = vered.get(chave(f.a, f.b));
    return v && (v.n || '') === (f.n || '') && (v.estado === 'valida' || v.estado === 'resolvida')
      ? v.estado
      : '';
  };
  const estadoFio = (f) => veredito(f) || (f.estado === 'contradicao' ? 'contradicao' : 'hipotese');

  // ABAS E BARRA
  $('abas').innerHTML = ABAS.map((a) => `<button role="tab" data-aba="${a[0]}">${a[1]}</button>`).join('');
  $('abas').onclick = (e) => {
    const b = e.target.closest('[data-aba]');
    if (b) vaiPara(b.dataset.aba);
  };
  $('abas').onkeydown = (e) => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!d) return;
    const i = ABAS.findIndex((a) => a[0] === aba),
      n = ABAS[(i + d + ABAS.length) % ABAS.length][0];
    vaiPara(n);
    $('abas').querySelector(`[data-aba=${n}]`).focus();
  };
  function vaiPara(a, semHash) {
    if (!ABAS.some((x) => x[0] === a)) a = 'quadro';
    salvaNota();
    aba = a;
    if (!semHash)
      try {
        history.replaceState(null, '', '#' + a);
      } catch {}
    busca = '';
    $('busca').value = '';
    liga = null;
    tudo();
    $('abas').querySelector('[aria-selected=true]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  addEventListener('hashchange', () => {
    const h = location.hash.slice(1);
    if (h !== aba) vaiPara(h || 'quadro', true);
  });
  $('busca').oninput = (e) => {
    busca = e.target.value.trim();
    aba === 'quadro' ? quadro() : lista();
  };
  $('filtro').onchange = (e) => {
    filtro = e.target.value;
    try {
      localStorage.setItem('filtroCaso', filtro);
    } catch {}
    tudo();
    if (aba === 'quadro') enquadra();
  };
  $('novo').onclick = (e) => {
    const b = e.target.closest('[data-novo]');
    if (b) abreForm(b.dataset.novo);
  };
  const opcoesCaso = (sel, geral) =>
    `<option value="">${geral}</option>` +
    [...itens]
      .filter((x) => x[1].tipo === 'caso')
      .sort(ordena)
      .map(
        ([id, c]) =>
          `<option value="${esc(id)}"${id === sel ? ' selected' : ''}>${esc([c.numero, c.nome].filter(Boolean).join(' · '))}</option>`,
      )
      .join('');

  function tudo() {
    for (const b of $('abas').children) {
      const s = b.dataset.aba === aba;
      b.setAttribute('aria-selected', s);
      b.tabIndex = s ? 0 : -1;
    }
    $('quadro').hidden = aba !== 'quadro';
    $('cad').hidden = aba !== 'caderneta';
    $('rel').hidden = aba !== 'relogio';
    $('lista').hidden = ['quadro', 'relogio', 'caderneta'].includes(aba);
    $('barra').hidden = aba === 'caderneta' || aba === 'relogio';
    const nl = lacrados().length;
    $('abas').querySelector('[data-aba=caderneta]').textContent = 'Caderneta' + (nl ? ` (${nl})` : '');
    mini();
    $('filtro').hidden = aba === 'casos';
    if (pronto && filtro && !itens.has(filtro)) filtro = '';
    if (document.activeElement !== $('filtro')) $('filtro').innerHTML = opcoesCaso(filtro, 'Todos os casos');
    const nv = ABAS.find((a) => a[0] === aba)[2],
      k = nv.join();
    if ($('novo').dataset.k !== k) {
      $('novo').dataset.k = k;
      $('novo').innerHTML = nv
        .map(
          (t, i) =>
            `<button class="bt${i ? '' : ' p'}" data-novo="${t}">${nv.length > 1 ? '+ ' + TIPOS[t].n : NOVO[t]}</button>`,
        )
        .join('');
    }
    document.body.classList.toggle('leitura', leitura || !db);
    if (aba === 'quadro') quadro();
    else if (aba === 'caderneta') caderneta();
    else if (aba === 'relogio') relogio();
    else lista();
  }

  // GAVETAS DE FICHAS
  function lista() {
    const L = $('lista'),
      foco = document.activeElement?.dataset?.id;
    if (!pronto) {
      L.innerHTML = '<p>Abrindo o arquivo…</p>';
      return;
    }
    const ts = ABAS.find((a) => a[0] === aba)[2];
    const todos = [...itens].filter(
      ([id, it]) => ts.includes(it.tipo) && (aba === 'casos' || noCaso(id, it)),
    );
    const v = todos.filter((x) => bate(x[1])).sort(ordena);
    if (!v.length) {
      L.innerHTML = todos.length
        ? `<div class="vazio"><h2>Nada com esse nome</h2><p>Tente outra palavra na busca.</p></div>`
        : `<div class="vazio"><h2>${VAZIO[aba][0]}</h2><p>${VAZIO[aba][1]}</p><div class="escreve"><button class="bt p" data-novo="${ts[0]}">${NOVO[ts[0]]}</button></div></div>`;
      return;
    }
    L.innerHTML =
      '<div class="grade">' +
      v
        .map(([id, it]) => {
          const T = TIPOS[it.tipo],
            nf = fiosDe(id).length,
            na = (it.anexos || []).length;
          const den = it.tipo === 'caso' ? [...itens.values()].filter((x) => x.caso === id).length : 0;
          const inf = [
            it.tipo === 'caso' && it.status,
            it.tipo === 'caso' && (den === 1 ? '1 ficha na pasta' : den + ' fichas na pasta'),
            it.tipo === 'pista' && it.estado,
            it.tipo === 'contato' && it.confianca,
            it.tipo === 'contato' && it.fone,
            nf && (nf === 1 ? '1 fio' : nf + ' fios'),
            na && (na === 1 ? '1 anexo' : na + ' anexos'),
          ]
            .filter(Boolean)
            .join(' · ');
          return `<button class="fic ${it.tipo}" data-id="${esc(id)}">${retrato(it)}<span><small>${esc(it[T.sub] || T.n)}</small><b>${esc(it.nome)}</b>${it.vulgo ? `<em>“${esc(it.vulgo)}”</em>` : ''}${it.tipo === 'suspeito' ? pips(+it.suspeita || 0) : ''}<em>${esc(it[T.tx])}</em>${inf ? `<i>${esc(inf)}</i>` : ''}</span></button>`;
        })
        .join('') +
      '</div>';
    if (foco) L.querySelector(`[data-id="${CSS.escape(foco)}"]`)?.focus({ preventScroll: true });
  }
  $('lista').onclick = (e) => {
    const n = e.target.closest('[data-novo]'),
      i = e.target.closest('[data-id]');
    if (n) abreForm(n.dataset.novo);
    else if (i) abreFicha(i.dataset.id);
  };

  // QUADRO
  // a peça só é redesenhada se mudou, senão ela pisca toda vez que alguém mexe em outra
  const Q = $('quadro'),
    M = $('mundo'),
    els = new Map(),
    ets = new Map();
  // torto de propósito, mas sempre torto igual: o ângulo sai do id
  const giro = (id) => {
    let h = 0;
    for (const c of id) h = (h * 31 + c.charCodeAt(0)) | 0;
    return (((h % 50) / 50) * 2.6).toFixed(2);
  };
  const pend = () => [...itens].filter(([id, it]) => it.quadro && noCaso(id, it));
  function aplica() {
    M.style.transform = `translate(${vis.x}px,${vis.y}px) scale(${vis.s})`;
    Q.style.backgroundPosition = `${vis.x}px ${vis.y}px`;
  }
  function quadro() {
    const ps = pend(),
      ids = new Set(ps.map((x) => x[0]));
    for (const [id, el] of els)
      if (!ids.has(id)) {
        el.remove();
        els.delete(id);
      }
    for (const [id, it] of ps) {
      let el = els.get(id);
      if (!el) {
        el = document.createElement('div');
        el.tabIndex = 0;
        el.setAttribute('role', 'button');
        el.dataset.id = id;
        el.style.setProperty('--g', giro(id) + 'deg');
        M.append(el);
        els.set(id, el);
      }
      const T = TIPOS[it.tipo],
        h = `<span class="pino escreve" title="Puxe daqui para ligar um fio"></span>${retrato(it)}<small>${esc(it[T.sub] || T.n)}</small><b>${esc(it.nome)}</b>${it[T.tx] && !(it.tipo === 'suspeito') ? `<p>${esc(it[T.tx])}</p>` : ''}${cadeia(id) ? '<span class="car">Cadeia de prova</span>' : ''}`;
      if (el._h !== h) {
        el._h = h;
        el.innerHTML = h;
      }
      el.className = `no ${it.tipo}${bate(it) ? '' : ' apaga'}${liga && liga.a === id ? ' alvo' : ''}`;
      if (!(arr && arr.id === id) && !el._t) {
        el.style.left = (+it.x || 0) + 'px';
        el.style.top = (+it.y || 0) + 'px';
      }
    }
    desenhaFios();
    const vz = $('qvazio');
    vz.hidden = !pronto || ps.length > 0;
    if (!vz.hidden)
      vz.innerHTML = `<div class="vazio"><h2>${filtro ? 'Nada pendurado neste caso' : 'O quadro está vazio'}</h2><p>Pendure a primeira peça. Depois puxe o fio do alfinete até outra peça para ligar as duas.</p><div class="escreve">${[...itens.values()].some((x) => x.tipo === 'caso') ? '' : '<button class="bt p" data-novo="caso">Abrir o Caso nº 001</button>'}<button class="bt" data-novo="pista">Pendurar uma pista</button><button class="bt" data-novo="suspeito">Fichar um suspeito</button></div></div>`;
    Q.classList.toggle('liga', !!liga);
    $('bliga').setAttribute('aria-pressed', !!liga);
    $('bliga').textContent = liga ? 'Cancelar fio' : 'Ligar fio';
    const vf = [...fios.values()].filter((f) => ids.has(f.a) && ids.has(f.b)),
      nc = ps.filter((x) => cadeia(x[0])).length,
      ct = vf.filter((f) => estadoFio(f) === 'contradicao').length,
      hp = vf.filter((f) => estadoFio(f) === 'hipotese').length;
    $('placar').textContent = !pronto
      ? 'Abrindo o arquivo…'
      : liga
        ? liga.a
          ? 'Agora toque na segunda peça.'
          : 'Toque na primeira peça.'
        : `${ps.length} ${ps.length === 1 ? 'peça' : 'peças'}, ${vf.length} ${vf.length === 1 ? 'fio' : 'fios'}, ${nc} ${nc === 1 ? 'cadeia' : 'cadeias'} de prova, ${ct} ${ct === 1 ? 'contradição aberta' : 'contradições abertas'}${mestre && hp ? `, ${hp} ${hp === 1 ? 'hipótese' : 'hipóteses'} para julgar` : ''}`;
    if (pronto && !enquadrado && ps.length && Q.clientWidth) {
      enquadrado = true;
      enquadra();
    }
  }
  const pos = (id) => {
    const e = els.get(id);
    return e && { x: parseFloat(e.style.left), y: parseFloat(e.style.top) };
  };
  function curva(a, b) {
    const q = Math.min(60, Math.hypot(b.x - a.x, b.y - a.y) * 0.13);
    return {
      d: `M${a.x} ${a.y}Q${(a.x + b.x) / 2} ${(a.y + b.y) / 2 + q} ${b.x} ${b.y}`,
      mx: (a.x + b.x) / 2,
      my: (a.y + b.y) / 2 + q / 2,
    };
  }
  function desenhaFios() {
    let s = '';
    const vivos = new Set();
    for (const [id, f] of fios) {
      const a = pos(f.a),
        b = pos(f.b);
      if (!a || !b) continue;
      const c = curva(a, b),
        st = estadoFio(f);
      vivos.add(id);
      s += `<path class="som" d="${c.d}"/><path class="${st}" d="${c.d}"/>`;
      let e = ets.get(id);
      if (!e) {
        e = document.createElement('button');
        e.onclick = () => abreFio(f.a, f.b);
        M.append(e);
        ets.set(id, e);
      }
      const t = (st === 'contradicao' ? '✕ ' : st === 'hipotese' ? '? ' : '') + (f.texto || FIO[st][0]);
      if (e.textContent !== t) e.textContent = t;
      e.setAttribute(
        'aria-label',
        `${FIO[st][0]} entre ${itens.get(f.a).nome} e ${itens.get(f.b).nome}${f.texto ? ': ' + f.texto : ''}`,
      );
      e.className = 'et ' + st + (busca && !bate(itens.get(f.a)) && !bate(itens.get(f.b)) ? ' apaga' : '');
      e.style.left = c.mx + 'px';
      e.style.top = c.my + 'px';
    }
    if (arr && arr.fio) {
      const a = pos(arr.id);
      if (a) s += `<path class="valida" d="${curva(a, arr.p).d}"/>`;
    }
    for (const [id, e] of ets)
      if (!vivos.has(id)) {
        e.remove();
        ets.delete(id);
      }
    $('fios').innerHTML = s;
  }
  const mundo = (cx, cy) => {
    const r = Q.getBoundingClientRect();
    return { x: (cx - r.left - vis.x) / vis.s, y: (cy - r.top - vis.y) / vis.s };
  };
  function zoom(f, cx, cy) {
    const r = Q.getBoundingClientRect();
    cx = cx ?? r.left + r.width / 2;
    cy = cy ?? r.top + r.height / 2;
    const p = mundo(cx, cy);
    vis.s = Math.min(2, Math.max(0.2, vis.s * f));
    vis.x = cx - r.left - p.x * vis.s;
    vis.y = cy - r.top - p.y * vis.s;
    aplica();
  }
  function enquadra() {
    let x0 = 1e9,
      y0 = 1e9,
      x1 = -1e9,
      y1 = -1e9;
    for (const e of els.values()) {
      const x = parseFloat(e.style.left),
        y = parseFloat(e.style.top);
      x0 = Math.min(x0, x - 95);
      x1 = Math.max(x1, x + 95);
      y0 = Math.min(y0, y - 20);
      y1 = Math.max(y1, y + e.offsetHeight);
    }
    const w = Q.clientWidth,
      h = Q.clientHeight;
    if (x1 < x0 || !w) return;
    vis.s = Math.min(1.1, Math.max(0.2, Math.min((w - 60) / (x1 - x0), (h - 150) / (y1 - y0))));
    vis.x = w / 2 - ((x0 + x1) / 2) * vis.s;
    vis.y = (h - 70) / 2 - ((y0 + y1) / 2) * vis.s + 8;
    aplica();
  }
  function centra(id) {
    const p = pos(id);
    if (!p) return;
    enquadrado = true;
    vis.s = Math.max(vis.s, 0.8);
    vis.x = Q.clientWidth / 2 - p.x * vis.s;
    vis.y = Q.clientHeight / 3 - p.y * vis.s;
    aplica();
    els.get(id).focus({ preventScroll: true });
  }
  // procura em espiral um buraco livre perto do centro da tela, pra peça nova não cair em cima de outra
  function vaga() {
    const r = Q.getBoundingClientRect(),
      c = r.width ? mundo(r.left + r.width / 2, r.top + r.height / 3) : { x: 0, y: 0 },
      oc = [...itens.values()].filter((i) => i.quadro);
    for (let k = 0; k < 400; k++) {
      const an = k * 2.4,
        ra = 48 * Math.sqrt(k),
        x = Math.round(c.x + Math.cos(an) * ra * 1.3),
        y = Math.round(c.y + Math.sin(an) * ra);
      if (!oc.some((i) => Math.abs((+i.x || 0) - x) < 300 && Math.abs((+i.y || 0) - y) < 310))
        return { x, y };
    }
    return { x: Math.round(c.x), y: Math.round(c.y) };
  }
  async function moveu(id, de, x, y) {
    const it = itens.get(id);
    if (!it) return;
    itens.set(id, { ...it, x, y });
    try {
      await grava('itens/' + id, 'update', { x, y });
      if (de) ultimo = () => moveu(id, null, de.x, de.y);
    } catch (e) {
      falha(e);
    }
  }
  let ultimo = null;
  addEventListener('keydown', (e) => {
    if (
      (e.ctrlKey || e.metaKey) &&
      e.key === 'z' &&
      !/INPUT|TEXTAREA/.test(document.activeElement.tagName) &&
      ultimo
    ) {
      e.preventDefault();
      const u = ultimo;
      ultimo = null;
      u();
    }
    if (e.key === 'Escape' && liga) {
      liga = null;
      quadro();
    }
  });
  function escolhe(id) {
    if (!liga.a) {
      liga.a = id;
      quadro();
      return;
    }
    if (liga.a === id) {
      liga.a = null;
      quadro();
      return;
    }
    const a = liga.a;
    liga = null;
    quadro();
    abreFio(a, id);
  }
  // um dedo arrasta, dois dão zoom. menos de 6px de movimento conta como toque
  const dedos = new Map();
  let pinca = null;
  Q.addEventListener('pointerdown', (e) => {
    if (e.button || e.target.closest('button,.vazio,#placar')) return;
    dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
    Q.setPointerCapture(e.pointerId);
    if (dedos.size === 2) {
      if (arr && arr.id) {
        const it = itens.get(arr.id),
          el = els.get(arr.id);
        if (it && el && !arr.fio) {
          el.style.left = (+it.x || 0) + 'px';
          el.style.top = (+it.y || 0) + 'px';
        }
      }
      arr = null;
      const [a, b] = [...dedos.values()];
      pinca = { d: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      desenhaFios();
      return;
    }
    if (dedos.size > 2) return;
    const no = e.target.closest('.no'),
      pin = e.target.closest('.pino');
    arr = {
      id: no && no.dataset.id,
      fio: !!pin && !liga,
      cx: e.clientX,
      cy: e.clientY,
      vx: vis.x,
      vy: vis.y,
      p: mundo(e.clientX, e.clientY),
      de: no && pos(no.dataset.id),
      mexeu: false,
    };
  });
  Q.addEventListener('pointermove', (e) => {
    if (!dedos.has(e.pointerId)) return;
    dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinca && dedos.size === 2) {
      const [a, b] = [...dedos.values()],
        d = Math.hypot(a.x - b.x, a.y - b.y),
        x = (a.x + b.x) / 2,
        y = (a.y + b.y) / 2;
      vis.x += x - pinca.x;
      vis.y += y - pinca.y;
      zoom(d / (pinca.d || 1), x, y);
      pinca = { d, x, y };
      return;
    }
    if (!arr) return;
    const dx = e.clientX - arr.cx,
      dy = e.clientY - arr.cy;
    if (!arr.mexeu && Math.hypot(dx, dy) < 6) return;
    arr.mexeu = true;
    if (arr.id && arr.fio) {
      arr.p = mundo(e.clientX, e.clientY);
      desenhaFios();
      return;
    }
    if (arr.id && !leitura && db) {
      const el = els.get(arr.id);
      if (!el) return;
      el.style.left = Math.round(arr.de.x + dx / vis.s) + 'px';
      el.style.top = Math.round(arr.de.y + dy / vis.s) + 'px';
      el.style.zIndex = 2;
      desenhaFios();
      return;
    }
    Q.classList.add('pega');
    vis.x = arr.vx + dx;
    vis.y = arr.vy + dy;
    aplica();
  });
  function solta(e) {
    if (!dedos.delete(e.pointerId)) return;
    Q.classList.remove('pega');
    if (pinca) {
      if (dedos.size < 2) pinca = null;
      return;
    }
    const a = arr;
    arr = null;
    if (!a) return;
    const canc = e.type === 'pointercancel';
    if (a.id && a.fio && a.mexeu) {
      desenhaFios();
      if (canc) return;
      const al = document
        .elementsFromPoint(e.clientX, e.clientY)
        .map((x) => x.closest('.no'))
        .find((x) => x && x.dataset.id !== a.id);
      if (al) abreFio(a.id, al.dataset.id);
      return;
    }
    if (a.id && a.mexeu) {
      const p = pos(a.id),
        el = els.get(a.id);
      if (el) el.style.zIndex = '';
      if (p && !leitura && db) moveu(a.id, a.de, p.x, p.y);
      return;
    }
    if (a.id && !canc) liga ? escolhe(a.id) : abreFicha(a.id);
  }
  Q.addEventListener('pointerup', solta);
  Q.addEventListener('pointercancel', solta);
  Q.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      if (e.ctrlKey || (!e.shiftKey && Math.abs(e.deltaX) < 2))
        zoom(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0016)), e.clientX, e.clientY);
      else {
        vis.x -= e.deltaX || e.deltaY;
        aplica();
      }
    },
    { passive: false },
  );
  Q.addEventListener('click', (e) => {
    const n = e.target.closest('[data-novo]');
    if (n) {
      abreForm(n.dataset.novo, n.dataset.novo === 'caso' ? { numero: 'Caso nº 001' } : {});
      return;
    }
    const no = e.target.closest('.no');
    if (no && e.detail === 0) liga ? escolhe(no.dataset.id) : abreFicha(no.dataset.id);
  });
  Q.addEventListener('keydown', (e) => {
    const no = e.target.closest?.('.no');
    if (!no || e.target !== no) return;
    const id = no.dataset.id;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      liga ? escolhe(id) : abreFicha(id);
      return;
    }
    const d = { ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -20], ArrowDown: [0, 20] }[e.key];
    if (!d || leitura || !db) return;
    e.preventDefault();
    const p = pos(id);
    no.style.left = p.x + d[0] + 'px';
    no.style.top = p.y + d[1] + 'px';
    desenhaFios();
    clearTimeout(no._t);
    no._de ??= p;
    no._t = setTimeout(() => {
      const q = pos(id),
        de = no._de;
      no._t = no._de = null;
      if (q) moveu(id, de, q.x, q.y);
    }, 600);
  });
  $('mais').onclick = () => zoom(1.25);
  $('menos').onclick = () => zoom(0.8);
  $('enq').onclick = enquadra;
  $('bliga').onclick = () => {
    liga = liga ? null : { a: null };
    quadro();
  };

  // FICHA ABERTA
  const D = $('dlg');
  const abreD = (h) => {
    D.innerHTML = h;
    if (!D.open) D.showModal();
    D.scrollTop = 0;
  };
  D.addEventListener('close', () => {
    form = null;
    verId = null;
    verFio = null;
    verEnv = null;
  });
  D.addEventListener('cancel', (e) => {
    if (form && mudou() && !form.certeza) {
      e.preventDefault();
      perguntaDescarte();
    }
  });
  const anexosHTML = (l, ed) =>
    l
      .map((a, i) => {
        const u = esc(blob(a)),
          n = esc(a.nome || 'Arquivo');
        const m = ehImg(a)
          ? `<button type="button" class="ab" data-foto="${u}" aria-label="Ampliar ${n}"><img src="${u}" alt="${n}"></button>`
          : /^video\//.test(a.tipo || '')
            ? `<video src="${u}" controls preload="metadata"></video>`
            : `<a class="arq" href="${u}" target="_blank" rel="noopener">Abrir</a>`;
        return `<figure>${m}<figcaption>${n}</figcaption>${ed ? `<button type="button" class="tira" data-tira="${i}">Retirar</button>` : ''}</figure>`;
      })
      .join('');
  function abreFicha(id) {
    const it = itens.get(id);
    if (!it) return;
    form = null;
    verFio = null;
    verId = id;
    const T = TIPOS[it.tipo];
    const cs = itens.get(casoDe(it)),
      lig = fiosDe(id),
      links = (it.links || []).filter((l) => /^https:\/\//.test(l));
    const den =
      it.tipo === 'caso'
        ? [...itens]
            .filter((x) => x[1].caso === id)
            .sort((a, b) => a[1].tipo.localeCompare(b[1].tipo) || ordena(a, b))
        : [];
    const livres = [...itens]
      .filter(([i, x]) => i !== id && x.tipo !== 'caso' && !lig.some(([, f]) => f.a === i || f.b === i))
      .sort(ordena);
    abreD(`<div class="dc">${cadeia(id) ? '<span class="carimbo">Cadeia de prova</span>' : ''}<span class="k">${T.n}${cs ? ' · ' + esc(cs.numero || cs.nome) : ''}</span><h2 id="dtit">${esc(it.nome)}</h2>
  ${(it.anexos || []).length ? `<div class="anx">${anexosHTML(it.anexos)}</div>` : ''}
  <dl class="dl">${T.campos
    .filter((c) => it[c[0]])
    .map(
      (c) =>
        `<div class="${c[2] === 'area' ? 'w' : ''}"><dt>${c[1]}</dt><dd>${c[0] === 'suspeita' ? pips(+it.suspeita || 0) : esc(it[c[0]])}</dd></div>`,
    )
    .join('')}</dl>
  ${links.length ? `<h3>Links</h3><ul class="lis">${links.map((l) => `<li><a href="${esc(l)}" target="_blank" rel="noopener" style="color:var(--red);overflow-wrap:anywhere">${esc(l)}</a></li>`).join('')}</ul>` : ''}
  ${
    it.tipo === 'caso'
      ? `<h3>Na pasta deste caso</h3>${den.length ? `<ul class="lis">${den.map(([i, x]) => `<li><span class="k">${TIPOS[x.tipo].n}</span><button class="a" data-vai="${esc(i)}">${esc(x.nome)}</button></li>`).join('')}</ul>` : '<p class="aj">Ainda sem fichas. Escolha este caso ao criar uma pista ou um suspeito.</p>'}`
      : `<h3>Fios ligados</h3>${
          lig.length
            ? `<ul class="lis">${lig
                .map(([, f]) => {
                  const o = f.a === id ? f.b : f.a;
                  return `<li><button class="a" data-vai="${esc(o)}">${esc(itens.get(o).nome)}</button><button class="bt" data-fio="${esc(o)}">${FIO[estadoFio(f)][0]}${f.texto ? ': ' + esc(f.texto) : ''}</button></li>`;
                })
                .join('')}</ul>`
            : '<p class="aj">Nenhum fio ainda.</p>'
        }
  ${livres.length ? `<div class="lin escreve"><select id="ligasel" aria-label="Ligar esta ficha a outra">${livres.map(([i, x]) => `<option value="${esc(i)}">${esc(x.nome)} (${TIPOS[x.tipo].n.toLowerCase()})</option>`).join('')}</select><button class="bt" data-ac="ligar">Ligar fio</button></div>` : ''}`
  }
  ${it.por ? `<p class="aj" data-por="${esc(it.por)}">${nomes[it.por] ? 'Fichado por ' + esc(nomes[it.por]) : ''}</p>` : ''}
  <div class="acoes"><button class="bt p escreve" data-ac="editar">Editar</button>${it.tipo === 'caso' ? '<button class="bt" data-ac="filtrar">Ver no quadro</button>' : it.quadro ? '<button class="bt" data-ac="mostrar">Mostrar no quadro</button>' : '<button class="bt escreve" data-ac="pendurar">Pendurar no quadro</button>'}<span class="es"></span><button class="bt l escreve" data-ac="apagar">Apagar</button><button class="bt" data-ac="fechar">Fechar</button></div></div>`);
  }
  async function apaga(id) {
    const it = itens.get(id),
      ff = [...fios].filter(([, f]) => f.a === id || f.b === id);
    D.close();
    try {
      await Promise.all([grava('itens/' + id, 'delete'), ...ff.map(([k]) => grava('fios/' + k, 'delete'))]);
      toast(`“${it.nome}” saiu do arquivo.`, () =>
        Promise.all([
          grava('itens/' + id, 'set', it),
          ...ff.map(([k, f]) => grava('fios/' + k, 'set', f)),
        ]).catch(falha),
      );
    } catch (e) {
      falha(e);
    }
  }

  // FORMULÁRIO
  function abreForm(tipo, ini = {}, id = null, sujo = false) {
    if (!TIPOS[tipo]) return;
    const T = TIPOS[tipo],
      novo = !id,
      b = id ? itens.get(id) || {} : {};
    verId = verFio = null;
    const v = { caso: novo ? filtro : '', quadro: novo && !['caso', 'contato'].includes(tipo), ...b, ...ini };
    form = { tipo, id, anexos: [...(v.anexos || [])], links: [...(v.links || [])], sub: 0, sujo };
    const c = ([k, r, t, o]) =>
      `<label class="${t === 'area' ? 'w' : ''}"><span>${r}</span>${t === 'sel' ? `<select id="f-${k}"><option value=""></option>${o.map((x) => `<option${String(v[k] ?? '') === x ? ' selected' : ''}>${x}</option>`).join('')}</select>` : t === 'area' ? `<textarea id="f-${k}" maxlength="30000">${esc(v[k])}</textarea>` : `<input id="f-${k}" maxlength="300" autocomplete="off" value="${esc(v[k])}"${o ? ` placeholder="${esc(o)}"` : ''}>`}</label>`;
    abreD(`<form class="dc" id="fform" novalidate><h2 id="dtit">${novo ? NOVO[tipo] : 'Editar ' + T.n.toLowerCase()}</h2><div class="cols">
  <label class="w"><span>${tipo === 'nota' ? 'Título' : 'Nome'}</span><input id="f-nome" maxlength="200" autocomplete="off" value="${esc(v.nome)}"></label>
  ${tipo === 'caso' ? '' : `<label class="w"><span>Caso</span><select id="f-caso">${opcoesCaso(v.caso, 'Geral (aparece em todos os casos)')}</select></label>`}
  ${T.campos.map(c).join('')}<label class="ck w"><input type="checkbox" id="f-quadro"${v.quadro ? ' checked' : ''}> Pendurar no quadro</label></div>
  <h3>Fotos e arquivos</h3><div class="anx" id="fanx"></div>
  ${assets ? `<div class="lin"><label class="bt" style="display:inline-flex;align-items:center">Anexar arquivo<input type="file" id="farq" multiple style="position:absolute;opacity:0;width:1px;height:1px"></label><span class="aj" id="fsub" role="status">Também dá para colar uma imagem aqui.</span></div>` : '<p class="aj">Só quem entra como Editor anexa arquivos. Você ainda pode guardar um link.</p>'}
  <div class="lin"><input id="flink" type="url" placeholder="https:// link de um arquivo ou site" aria-label="Link"><button type="button" class="bt" data-ac="addlink">Guardar link</button></div><ul class="lis" id="flinks"></ul>
  <p class="erro" id="ferro" role="alert"></p>
  <div class="acoes" id="fac"><button class="bt p" id="fsalva">Salvar ficha</button><span class="es"></span><button type="button" class="bt" data-ac="cancelar">Cancelar</button></div></form>`);
    form.ini = JSON.stringify(le());
    pintaAnx();
    if (novo) $('f-nome').focus();
  }
  function le() {
    const o = {
      nome: $('f-nome').value.trim(),
      quadro: $('f-quadro').checked,
      anexos: form.anexos,
      links: form.links,
    };
    if ($('f-caso')) o.caso = $('f-caso').value;
    for (const [k] of TIPOS[form.tipo].campos) o[k] = $('f-' + k).value.trim();
    return o;
  }
  const mudou = () => form && (form.sujo || form.sub > 0 || JSON.stringify(le()) !== form.ini);
  function pintaAnx() {
    $('fanx').innerHTML = anexosHTML(form.anexos, true);
    $('flinks').innerHTML = form.links
      .map(
        (l, i) =>
          `<li><span style="flex:1;overflow-wrap:anywhere">${esc(l)}</span><button type="button" class="bt l" data-tlink="${i}">Retirar</button></li>`,
      )
      .join('');
  }
  function perguntaDescarte() {
    form.certeza = true;
    $('fac').innerHTML =
      '<b class="es">Descartar o que você escreveu?</b><button type="button" class="bt p" data-ac="descarta">Descartar</button><button type="button" class="bt" data-ac="volta">Continuar editando</button>';
  }
  // foto de celular vem gigante, então corto pra 1800px antes de mandar
  async function reduz(f) {
    if (!/^image\/(jpeg|png|webp)$/.test(f.type) || f.size < 9e5) return f;
    try {
      const b = await createImageBitmap(f),
        k = Math.min(1, 1800 / Math.max(b.width, b.height)),
        c = document.createElement('canvas');
      c.width = b.width * k;
      c.height = b.height * k;
      const x = c.getContext('2d');
      x.fillStyle = '#fff';
      x.fillRect(0, 0, c.width, c.height);
      x.drawImage(b, 0, 0, c.width, c.height);
      return await new Promise((r) => c.toBlob((o) => r(o && o.size < f.size ? o : f), 'image/jpeg', 0.86));
    } catch {
      return f;
    }
  }
  async function sobe(arqs) {
    if (!assets || !form) return;
    const F = form;
    $('ferro').textContent = '';
    for (const f of arqs) {
      F.sub++;
      const st = () => {
        if (form === F && $('fsub')) {
          $('fsub').textContent = F.sub ? `Enviando ${F.sub}…` : 'Arquivos prontos. Falta salvar a ficha.';
          if ($('fsalva')) $('fsalva').disabled = F.sub > 0;
        }
      };
      st();
      try {
        const r = await assets.upload(await reduz(f));
        if (form === F) {
          F.anexos.push({
            id: r.id,
            nome: String(f.name || 'Imagem colada').slice(0, 120),
            tipo: r.contentType || f.type,
          });
          pintaAnx();
        }
      } catch (e) {
        if (form === F) $('ferro').textContent = `${f.name}: ${(e && e.message) || 'não deu para enviar.'}`;
      }
      F.sub--;
      st();
    }
  }
  D.addEventListener('change', (e) => {
    if (e.target.id === 'farq') {
      sobe([...e.target.files]);
      e.target.value = '';
    }
  });
  D.addEventListener('paste', (e) => {
    if (!form) return;
    const f = [...(e.clipboardData?.files || [])];
    if (f.length) {
      e.preventDefault();
      sobe(f);
    }
  });
  D.addEventListener('dragover', (e) => {
    if (form) e.preventDefault();
  });
  D.addEventListener('drop', (e) => {
    if (form && e.dataTransfer.files.length) {
      e.preventDefault();
      sobe([...e.dataTransfer.files]);
    }
  });
  D.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (e.target.id === 'ffio') return salvaFio();
    if (e.target.id === 'fenv') return mandaEnvelope();
    if (e.target.id === 'fmov') return confirmaMovimento();
    if (!form || form.sub || !$('fsalva')) return;
    const v = le(),
      F = form;
    if (!v.nome) {
      $('ferro').textContent = 'Dê um nome para a ficha antes de salvar.';
      $('f-nome').focus();
      return;
    }
    $('fsalva').disabled = true;
    let id = F.id;
    try {
      if (id) {
        const b = itens.get(id) || {},
          a = JSON.parse(F.ini),
          m = {};
        for (const k in v) if (JSON.stringify(v[k]) !== JSON.stringify(a[k])) m[k] = v[k];
        if (F.sujo) Object.assign(m, v);
        if (v.quadro && !b.quadro && b.x == null) Object.assign(m, vaga());
        if (Object.keys(m).length) await grava('itens/' + id, 'update', m);
      } else {
        id = F.nid || (F.nid = novoId());
        await grava('itens/' + id, 'set', {
          ...v,
          ...vaga(),
          tipo: F.tipo,
          por: uid || '',
          criado: Date.now(),
        });
      }
      if (form === F) D.close();
      toast('Ficha salva.');
    } catch (x) {
      if (form === F) {
        $('fsalva').disabled = false;
        $('ferro').textContent = 'Não deu para salvar. O texto continua aqui; tente de novo.';
      }
      falha(x);
    }
  });
  D.addEventListener('click', (e) => {
    const t = e.target.closest('button');
    if (!t) return;
    const s = t.dataset;
    if (s.foto) {
      const f = $('foto');
      f.querySelector('img').src = s.foto;
      f.showModal();
      return;
    }
    if (s.vai) return abreFicha(s.vai);
    if (s.fio) return abreFio(verId, s.fio);
    if (s.tira != null) {
      form.anexos.splice(+s.tira, 1);
      return pintaAnx();
    }
    if (s.tlink != null) {
      form.links.splice(+s.tlink, 1);
      return pintaAnx();
    }
    const id = verId;
    switch (s.ac) {
      case 'fechar':
      case 'descarta':
        return D.close();
      case 'cancelar':
        return mudou() ? perguntaDescarte() : D.close();
      case 'volta':
        form.certeza = false;
        $('fac').innerHTML =
          '<button class="bt p" id="fsalva">Salvar ficha</button><span class="es"></span><button type="button" class="bt" data-ac="cancelar">Cancelar</button>';
        $('fsalva').disabled = form.sub > 0;
        return;
      case 'editar':
        return abreForm(itens.get(id).tipo, {}, id);
      case 'apagar':
        return apaga(id);
      case 'ligar':
        return abreFio(id, $('ligasel').value);
      case 'filtrar':
        filtro = id;
        D.close();
        vaiPara('quadro');
        return enquadra();
      case 'mostrar':
        if (!noCaso(id, itens.get(id))) filtro = '';
        D.close();
        vaiPara('quadro');
        return centra(id);
      case 'pendurar': {
        const it = itens.get(id);
        grava('itens/' + id, 'update', { quadro: true, ...(it.x == null ? vaga() : {}) }).then(
          () => toast('Pendurada no quadro.'),
          falha,
        );
        return;
      }
      case 'addlink': {
        const v = $('flink').value.trim();
        if (!/^https:\/\/\S+\.\S+/.test(v)) {
          $('ferro').textContent = 'O link precisa começar com https://';
          return;
        }
        $('ferro').textContent = '';
        form.links.push(v.slice(0, 1000));
        $('flink').value = '';
        return pintaAnx();
      }
      case 'lacre':
        return quebraLacre();
      case 'aogrupo': {
        const c = verEnv.c;
        return abreForm(
          'registro',
          { nome: c.titulo, origem: c.de, texto: c.texto, natureza: 'Carta' },
          null,
          true,
        );
      }
      case 'recolher':
        return recolhe();
      case 'cortar': {
        const [a, b] = verFio,
          k = chave(a, b),
          f = fios.get(k);
        D.close();
        grava('fios/' + k, 'delete').then(
          () => toast('Fio cortado.', () => grava('fios/' + k, 'set', f).catch(falha)),
          falha,
        );
      }
    }
  });

  // FIOS
  // id em ordem alfabética: A com B e B com A são o mesmo fio
  const chave = (a, b) => [a, b].sort().join('--');
  function abreFio(a, b) {
    const A = itens.get(a),
      B = itens.get(b);
    if (!A || !B || a === b || !db) return;
    const f = fios.get(chave(a, b));
    form = null;
    verId = null;
    verFio = [a, b];
    const st = f ? estadoFio(f) : 'hipotese',
      julgado = f && veredito(f),
      ops = mestre ? Object.keys(FIO) : ['hipotese', 'contradicao'];
    abreD(`<form class="dc" id="ffio"><span class="k">${f ? 'Fio' : 'Novo fio'}</span><h2 id="dtit">${esc(A.nome)} e ${esc(B.nome)}</h2>
  <label><span class="rot">O que liga as duas?</span><input id="fiotxt" maxlength="120" autocomplete="off" value="${esc(f?.texto)}" placeholder="Mesmo papel do cartão"></label>
  <h3>Estado do fio</h3>${julgado && !mestre ? `<p><b>${FIO[st][0]}</b>, confirmada pelo mestre.</p>` : `<div class="est">${ops.map((k) => `<label><input type="radio" name="est" value="${k}"${k === st ? ' checked' : ''}><span><b>${FIO[k][0]}</b><span>${FIO[k][1]}</span></span></label>`).join('')}</div>`}
  <p class="aj">Três conexões válidas na mesma peça formam uma Cadeia de Prova.${mestre ? '' : ' Só o mestre confirma.'}</p>
  <div class="acoes"><button class="bt p escreve">${f ? 'Salvar fio' : 'Ligar fio'}</button><span class="es"></span>${f ? '<button type="button" class="bt l escreve" data-ac="cortar">Cortar fio</button>' : ''}<button type="button" class="bt" data-ac="fechar">Fechar</button></div></form>`);
    $('fiotxt').focus();
  }
  async function salvaFio() {
    const [a, b] = verFio,
      k = chave(a, b),
      f = fios.get(k),
      antes = cadeia(a) || cadeia(b);
    const escolha = D.querySelector('[name=est]:checked')?.value;
    const d = {
      a,
      b,
      texto: $('fiotxt').value.trim(),
      n: f ? f.n || '' : novoId(),
      por: f?.por || uid || '',
      estado: escolha
        ? /^(contradicao|resolvida)$/.test(escolha)
          ? 'contradicao'
          : 'hipotese'
        : f?.estado || 'hipotese',
    };
    try {
      await grava('fios/' + k, 'set', d);
      fios.set(k, d);
      if (mestre && escolha) {
        if (escolha === 'valida' || escolha === 'resolvida') {
          const v = { estado: escolha, n: d.n };
          await grava('vereditos/' + k, 'set', v);
          vered.set(k, v);
        } else if (vered.has(k)) {
          await grava('vereditos/' + k, 'delete');
          vered.delete(k);
        }
      }
      D.close();
      tudo();
      toast(
        !antes && (cadeia(a) || cadeia(b))
          ? 'Cadeia de Prova formada: +2 ao confrontar o suspeito.'
          : mestre || f
            ? 'Fio salvo.'
            : 'Fio no quadro. Agora é convencer o mestre.',
      );
    } catch (e) {
      falha(e);
    }
  }

  // RELÓGIO DO LUPIN (cap. 12)
  // 6 fases, 4 marcas cada. todo mundo lê, só eu escrevo
  // o texto de cada fase é o que a equipe percebe, nunca o que ele fez de verdade
  const FASES = [
    [
      'I',
      'Estudo',
      'Alguém da equipe percebe que está sendo seguido ou fotografado. Uma figura se repete nos arredores.',
    ],
    ['II', 'Isca', 'Uma informação chega à força-tarefa, vinda de uma fonte inesperada.'],
    ['III', 'Golpe menor', 'Uma peça valiosa desapareceu. No lugar dela, um cartão de visita.'],
    [
      'IV',
      'Mensagem pública',
      'Um segredo veio a público. A fonte é verificável, e a Cúpula quer explicações.',
    ],
    ['V', 'Golpe maior', 'Lupin atacou um alvo grande, e desta vez há uma vítima importante envolvida.'],
    ['VI', 'Trilha de Ouro', 'Lupin chegou ao cofre dos segredos.'],
  ];
  const GATILHOS = [
    ['Fim de sessão', 1],
    ['Tempo perdido', 1],
    ['Falha grave', 1],
    ['Pista central ignorada', 1],
    ['Vazamento', 1],
    ['Contradição resolvida', -1],
    ['Isca funcionou', -1],
    ['Operação concluída', -2],
  ];
  let rel = { fase: 1, marcas: 0 },
    okRel = false,
    movNovo = null;
  const faseDe = () => Math.min(6, Math.max(1, Math.round(+rel.fase) || 1)),
    marcasDe = () => Math.min(4, Math.max(0, Math.round(+rel.marcas) || 0));
  const bolas = (n) => [1, 2, 3, 4].map((i) => `<span class="pip${i <= n ? ' f' : ''}"></span>`).join('');
  function mini() {
    const b = $('mini');
    b.hidden = !okRel;
    if (!okRel) return;
    b.innerHTML = `Lupin: fase ${FASES[faseDe() - 1][0]} ${bolas(marcasDe())}${rel.congelado ? ' parado' : ''}`;
    b.setAttribute('aria-label', `Relógio do Lupin: fase ${faseDe()}, ${marcasDe()} de 4 marcas`);
  }
  $('mini').onclick = () => vaiPara('relogio');
  function mostrador() {
    const total = (faseDe() - 1) * 4 + marcasDe(),
      p = (r, g) => {
        const a = ((g - 90) * Math.PI) / 180;
        return `${(200 + r * Math.cos(a)).toFixed(1)} ${(200 + r * Math.sin(a)).toFixed(1)}`;
      };
    let s =
      '<circle cx="200" cy="200" r="194" fill="#3a2616"/><circle cx="200" cy="200" r="184" fill="#e8dfc7"/>';
    for (let i = 0; i < 24; i++) {
      const a = i * 15 + (i % 4 ? 1 : 2.4),
        b = i * 15 + 15 - (i % 4 === 3 ? 2.4 : 1);
      s += `<path d="M${p(174, a)}A174 174 0 0 1 ${p(174, b)}L${p(136, b)}A136 136 0 0 0 ${p(136, a)}Z" fill="${i < total ? '#8e1f17' : '#cdbd96'}"/>`;
    }
    FASES.forEach((f, i) => {
      const [x, y] = p(108, i * 60 + 30).split(' ');
      s += `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-family="Special Elite,monospace" font-size="29" fill="${i === faseDe() - 1 ? '#8e1f17' : '#2a2118'}">${f[0]}</text>`;
    });
    const g = total * 15;
    s += `<path d="M${p(128, g)}L${p(9, g + 90)}L${p(26, g + 180)}L${p(9, g - 90)}Z" fill="#1d1813"/><circle cx="200" cy="200" r="13" fill="#d98c4f"/><circle cx="200" cy="200" r="5" fill="#1d1813"/>`;
    return `<svg viewBox="0 0 400 400" role="img" aria-label="Fase ${faseDe()} de 6, ${marcasDe()} de 4 marcas">${s}</svg>`;
  }
  function relogio() {
    const R = $('rel');
    if (!okRel) {
      R.innerHTML = '<p>Dando corda no relógio…</p>';
      return;
    }
    const f = faseDe(),
      m = marcasDe(),
      y = R.scrollTop,
      foco = document.activeElement?.dataset?.g;
    R.innerHTML = `<div class="rg">${mostrador()}<div><h2>Fase ${FASES[f - 1][0]}: ${FASES[f - 1][1]}</h2>
  <p>${rel.congelado ? 'O relógio está parado. Uma Cadeia de Prova segurou Lupin por enquanto.' : f === 6 && m === 4 ? 'Acabou o tempo. Ele chegou.' : `${m === 3 ? 'Falta' : 'Faltam'} ${4 - m} ${4 - m === 1 ? 'marca' : 'marcas'} para Lupin se mover.`}</p>
  <ol class="fases">${FASES.map((x, i) => `<li class="${i + 1 < f ? 'foi' : i + 1 === f ? 'at' : ''}">${x[0]}. ${x[1]}<span>${i + 1 < f ? 'Já aconteceu' : i + 1 === f ? `${m} de 4` : ''}</span></li>`).join('')}</ol>
  ${
    mestre
      ? `<div class="mesa"><h3>Mexer no relógio</h3><div>${GATILHOS.map(([t, n], i) => `<button class="bt" data-g="${i}"${n > 0 ? (rel.congelado || (f === 6 && m === 4) ? ' disabled' : '') : m ? '' : ' disabled'}>${t} ${n > 0 ? '+' : '−'}${Math.abs(n)}</button>`).join('')}</div>
  <h3>Situações especiais</h3><div><button class="bt" data-g="gelo">${rel.congelado ? 'Soltar o relógio' : 'Parar o relógio'}</button><button class="bt" data-g="frustra"${f === 3 || f === 5 ? '' : ' disabled'}>Golpe frustrado</button></div></div>`
      : ''
  }</div></div>`;
    R.scrollTop = y;
    if (foco != null) R.querySelector(`[data-g="${foco}"]`)?.focus({ preventScroll: true });
  }
  $('rel').onclick = (e) => {
    const g = e.target.closest('[data-g]')?.dataset.g;
    if (g == null || !mestre) return;
    if (g === 'gelo')
      return salvaRel(
        { congelado: !rel.congelado },
        rel.congelado ? 'O relógio voltou a andar.' : 'Relógio parado.',
      );
    if (g === 'frustra') return salvaRel({ marcas: 0 }, 'Golpe frustrado. As marcas da fase zeraram.');
    const [t, n] = GATILHOS[g],
      m = marcasDe() + n;
    if (m >= 4) return abreMovimento();
    salvaRel({ marcas: Math.max(0, m) }, `${t}: ${n > 0 ? '+' : '−'}${Math.abs(n)}.`);
  };
  async function salvaRel(muda, msg) {
    const antes = { ...rel },
      d = { ...rel, fase: faseDe(), marcas: marcasDe(), ...muda };
    try {
      await grava('relogio/lupin', 'set', d);
      toast(msg, () => grava('relogio/lupin', 'set', antes).catch(falha));
      return true;
    } catch (e) {
      falha(e);
    }
  }
  // a quarta marca não passa direto: reviso o texto antes de assustar a mesa inteira
  function abreMovimento() {
    const f = FASES[faseDe() - 1];
    form = null;
    verId = verFio = null;
    abreD(`<form class="dc" id="fmov"><span class="k">Quarta marca</span><h2 id="dtit">Lupin vai se mover</h2>
  <label><span class="rot">O que os jogadores vão ler</span><textarea id="movtxt" rows="5" maxlength="2000">${esc(f[2])}</textarea></label>
  <p class="aj">O aviso abre na tela de todos. ${faseDe() < 6 ? `Depois o relógio passa para a fase ${FASES[faseDe()][0]}, com 0 marcas.` : 'Esta é a última fase.'}</p>
  <div class="acoes"><button class="bt p">Avisar a mesa</button><span class="es"></span><button type="button" class="bt" data-ac="fechar">Ainda não</button></div></form>`);
  }
  async function confirmaMovimento() {
    const f = faseDe(),
      mov = { id: novoId(), fase: f, texto: $('movtxt').value.trim() };
    if (
      await salvaRel(
        f < 6 ? { fase: f + 1, marcas: 0, mov } : { marcas: 4, mov },
        'Aviso enviado para a mesa.',
      )
    )
      D.close();
  }
  function alarme() {
    const m = rel.mov;
    if (!m || !m.id || mestre) return;
    let visto = movNovo;
    try {
      visto = localStorage.getItem('movVisto') || visto;
    } catch {}
    if (visto === m.id) return;
    movNovo = m.id;
    try {
      localStorage.setItem('movVisto', m.id);
    } catch {}
    const A = $('alarme');
    A.innerHTML =
      '<form method="dialog"><h2 id="altit">Lupin se moveu</h2><p></p><button class="bt p">Voltar ao caso</button></form>';
    A.querySelector('p').textContent = m.texto || '';
    if (!A.open) A.showModal();
  }
  function ouveRelogio() {
    db.doc('relogio/lupin').onSnapshot(
      (s) => {
        if (!s.exists && s.metadata.fromCache) return;
        rel = s.exists ? { ...s.data() } : { fase: 1, marcas: 0 };
        okRel = true;
        mini();
        if (aba === 'relogio') relogio();
        alarme();
      },
      () => {},
    );
  }

  // ENVELOPES
  // cada jogador só enxerga a própria caixa. quem abriu fica anotado em "lacres", que é só dele e meu
  // o nome só entra na lista de destinatários depois que a pessoa abre o quadro uma vez
  const agentes = new Set(),
    caixas = new Map(),
    lacres = new Map();
  let verEnv = null,
    rasc = {},
    ouvindo = new Set(),
    chegou = null;
  const abertoEm = (u, id) => (lacres.get(u) || {})[id];
  const lacrados = () =>
    mestre ? [] : [...(caixas.get(uid) || new Map())].filter(([id]) => !abertoEm(uid, id));
  const nomeDe = (u) => nomes[u] || 'Agente sem nome';
  function envelopesHTML() {
    const l = [...caixas]
      .flatMap(([u, m]) => [...m].map(([id, c]) => [u, id, c]))
      .sort((a, b) => (b[2].em || 0) - (a[2].em || 0));
    return (
      (mestre ? '<button class="bt" id="nenv">Mandar envelope</button>' : '') +
      l
        .map(([u, id, c]) => {
          const ab = abertoEm(u, id);
          return `<button class="env${ab ? ' ab' : ''}" data-env="${esc(u + '/' + id)}">${esc(mestre || ab ? c.titulo : 'Envelope lacrado')}<small>${mestre ? `${esc(nomeDe(u))}, ${ab ? 'aberto' : 'lacrado'}` : ab ? esc(c.de || 'Sem remetente') : 'Só para você'}</small></button>`;
        })
        .join('')
    );
  }
  function abreEscreve() {
    form = null;
    verId = verFio = null;
    const l = [...agentes].filter((u) => u !== uid);
    if (!l.length)
      return abreD(
        '<div class="dc"><h2 id="dtit">Ninguém para receber ainda</h2><p>Convide os jogadores pelo botão Share. Cada um entra nesta lista depois de abrir o quadro pela primeira vez.</p><div class="acoes"><span class="es"></span><button class="bt" data-ac="fechar">Fechar</button></div></div>',
      );
    abreD(`<form class="dc" id="fenv" novalidate><h2 id="dtit">Mandar envelope</h2><div class="cols">
  <label><span>Para</span><select id="e-para"><option value="">Escolha o jogador</option>${l.map((u) => `<option value="${esc(u)}"${rasc.para === u ? ' selected' : ''}>${esc(nomeDe(u))}</option>`).join('')}</select></label>
  <label><span>Remetente</span><input id="e-de" maxlength="120" autocomplete="off" value="${esc(rasc.de)}" placeholder="Pode ficar em branco"></label>
  <label class="w"><span>Título</span><input id="e-titulo" maxlength="160" autocomplete="off" value="${esc(rasc.titulo)}"></label>
  <label class="w"><span>Carta</span><textarea id="e-texto" rows="9" maxlength="30000">${esc(rasc.texto)}</textarea></label></div>
  <p class="erro" id="eerro" role="alert"></p>
  <div class="acoes"><button class="bt p" id="emanda">Lacrar e mandar</button><span class="es"></span><button type="button" class="bt" data-ac="fechar">Fechar</button></div></form>`);
  }
  // o rascunho fica guardado se eu fechar sem querer
  $('dlg').addEventListener('input', (e) => {
    if (e.target.id.startsWith('e-')) rasc[e.target.id.slice(2)] = e.target.value;
  });
  async function mandaEnvelope() {
    const v = {};
    for (const k of ['para', 'de', 'titulo', 'texto']) v[k] = $('e-' + k).value.trim();
    if (!v.para || !v.titulo || !v.texto) {
      $('eerro').textContent = 'Falta escolher o jogador, dar um título ou escrever a carta.';
      return;
    }
    $('emanda').disabled = true;
    try {
      await grava(`cartas/${v.para}/envelopes/${novoId()}`, 'set', {
        de: v.de,
        titulo: v.titulo,
        texto: v.texto,
        em: Date.now(),
      });
      rasc = {};
      D.close();
      toast(`Envelope entregue a ${nomeDe(v.para)}.`);
    } catch (e) {
      if ($('emanda')) $('emanda').disabled = false;
      falha(e);
    }
  }
  function abreEnvelope(k) {
    const [u, id] = k.split('/'),
      c = caixas.get(u)?.get(id);
    if (!c) return;
    form = null;
    verId = verFio = null;
    verEnv = { u, id, c };
    const ab = abertoEm(u, id);
    if (!mestre && !ab)
      return abreD(
        '<div class="dc"><h2 id="dtit">Só para os seus olhos</h2><div class="lacrado"><button data-ac="lacre" aria-label="Quebrar o lacre">L</button></div><p class="aj">Toque no lacre para abrir. O mestre fica sabendo.</p><div class="acoes"><span class="es"></span><button class="bt" data-ac="fechar">Deixar fechado</button></div></div>',
      );
    abreD(`<div class="dc"><span class="k">${mestre ? `Para ${esc(nomeDe(u))}` : 'Confidencial'}</span><h2 id="dtit">${esc(c.titulo)}</h2><div class="carta">${esc(c.texto)}${c.de ? `\n\n${esc(c.de)}` : ''}</div>
  ${mestre ? `<p class="aj">${ab ? 'Aberto em ' + esc(new Date(ab).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })) : 'Ainda lacrado'}</p>` : ''}
  <div class="acoes">${mestre ? '<button class="bt l" data-ac="recolher">Recolher envelope</button>' : '<button class="bt escreve" data-ac="aogrupo">Mostrar ao grupo</button>'}<span class="es"></span><button class="bt" data-ac="fechar">Fechar</button></div></div>`);
  }
  async function quebraLacre() {
    const { u, id } = verEnv,
      d = { ...(lacres.get(uid) || {}), [id]: Date.now() };
    try {
      await grava('lacres/' + uid, 'set', { abertas: d });
      lacres.set(uid, d);
      tudo();
      abreEnvelope(u + '/' + id);
    } catch (e) {
      falha(e);
    }
  }
  function recolhe() {
    const { u, id, c } = verEnv,
      k = `cartas/${u}/envelopes/${id}`;
    D.close();
    grava(k, 'delete').then(() => toast('Envelope recolhido.', () => grava(k, 'set', c).catch(falha)), falha);
  }
  function ouveCaixa(u) {
    if (ouvindo.has(u)) return;
    ouvindo.add(u);
    db.collection(`cartas/${u}/envelopes`).onSnapshot(
      (s) => {
        if (s.empty && s.metadata.fromCache) return;
        const m = new Map(s.docs.map((d) => [d.id, d.data()]));
        caixas.set(u, m);
        if (!mestre) {
          const novo = chegou && [...m.keys()].some((k) => !chegou.has(k));
          chegou = new Set(m.keys());
          if (novo) toast('Chegou um envelope lacrado na sua caderneta.');
        }
        tudo();
      },
      () => {},
    );
  }
  function ouveEnvelopes() {
    const guarda = (d) => lacres.set(d.id, { ...(d.data()?.abertas || {}) });
    if (mestre)
      db.collection('lacres').onSnapshot(
        (s) => {
          lacres.clear();
          s.docs.forEach(guarda);
          if (aba === 'caderneta') caderneta();
        },
        () => {},
      );
    else {
      db.doc('lacres/' + uid).onSnapshot(
        (s) => {
          if (s.exists) guarda(s);
          tudo();
        },
        () => {},
      );
      ouveCaixa(uid);
    }
    let apresentado = false;
    db.collection('agentes').onSnapshot(
      (s) => {
        agentes.clear();
        s.docs.forEach((d) => agentes.add(d.id));
        if (mestre) for (const u of agentes) if (u !== uid) ouveCaixa(u);
        if (!s.metadata.fromCache && !apresentado && !leitura && !agentes.has(uid)) {
          apresentado = true;
          grava('agentes/' + uid, 'set', { desde: Date.now() }).catch(() => {});
        }
        pegaNomes();
      },
      () => {},
    );
  }

  // CADERNETA
  // fica no espaço privado de cada um, nem eu leio a dos jogadores
  let nt = null;
  const camNota = (id) => `data/users/${uid}/${id}`;
  function caderneta() {
    const L = $('cadl');
    if (!uid || !db) {
      L.innerHTML = '<p>A caderneta precisa da sua conta conectada e de acesso de Editor.</p>';
      $('folha').hidden = true;
      return;
    }
    const v = [...notas].sort((a, b) => (b[1].mexido || 0) - (a[1].mexido || 0));
    if (!notas.has(notaAt)) notaAt = v[0]?.[0] || null;
    L.innerHTML =
      '<button class="bt p" id="nnova">Nova página</button>' +
      envelopesHTML() +
      (v.length ? '' : '<p>Suspeitas, segredos e aquela carta que você jurou não ter recebido.</p>') +
      v
        .map(
          ([id, n]) =>
            `<button class="n" data-n="${esc(id)}" aria-current="${id === notaAt}">${esc(n.titulo || 'Sem título')}</button>`,
        )
        .join('');
    $('folha').hidden = !notaAt;
    const n = notas.get(notaAt);
    if (!n) return;
    for (const [el, k] of [
      [$('ntit'), 'titulo'],
      [$('ntxt'), 'texto'],
    ])
      if (el.dataset.n !== notaAt || (document.activeElement !== el && !nt))
        if (el.value !== (n[k] || '') || el.dataset.n !== notaAt) {
          el.value = n[k] || '';
          el.dataset.n = notaAt;
        }
  }
  $('cadl').onclick = async (e) => {
    if (e.target.id === 'nnova') {
      salvaNota();
      const id = novoId(),
        n = { titulo: '', texto: '', mexido: Date.now() };
      notas.set(id, n);
      notaAt = id;
      caderneta();
      $('ntit').focus();
      grava(camNota(id), 'set', n).catch(falha);
      return;
    }
    const ev = e.target.closest('[data-env]');
    if (ev) return abreEnvelope(ev.dataset.env);
    if (e.target.id === 'nenv') return abreEscreve();
    const b = e.target.closest('[data-n]');
    if (b) {
      salvaNota();
      notaAt = b.dataset.n;
      caderneta();
    }
  };
  function salvaNota() {
    if (!nt) return;
    clearTimeout(nt);
    nt = null;
    const id = notaAt,
      d = { titulo: $('ntit').value, texto: $('ntxt').value, mexido: Date.now() };
    notas.set(id, d);
    $('nest').textContent = 'Salvando…';
    grava(camNota(id), 'set', d).then(
      () => {
        $('nest').textContent = 'Salvo só para você';
      },
      (e) => {
        $('nest').textContent = 'Não salvou. Copie o texto e tente de novo.';
        falha(e);
      },
    );
  }
  for (const i of ['ntit', 'ntxt'])
    $(i).oninput = () => {
      $('nest').textContent = 'Escrevendo…';
      clearTimeout(nt);
      nt = setTimeout(salvaNota, 900);
    };
  $('ntxt').maxLength = 60000;
  $('ntit').onblur = $('ntxt').onblur = () => salvaNota();
  addEventListener('pagehide', salvaNota);
  $('napg').onclick = () => {
    salvaNota();
    const id = notaAt,
      n = notas.get(id);
    notas.delete(id);
    notaAt = null;
    caderneta();
    grava(camNota(id), 'delete').then(
      () => toast('Página arrancada.', () => grava(camNota(id), 'set', n).catch(falha)),
      falha,
    );
  };
  $('nlev').onclick = () => {
    salvaNota();
    const n = notas.get(notaAt);
    abreForm('pista', { nome: n.titulo, descricao: n.texto.slice(0, 30000) }, null, true);
  };

  // AO VIVO
  async function pegaNomes() {
    if (!user) return;
    const f = [...new Set([...itens.values()].map((i) => i.por).concat([...agentes]))].filter(
      (i) => i && !(i in nomes),
    );
    if (!f.length) return;
    f.forEach((i) => (nomes[i] = ''));
    try {
      const p = await user.profiles(f);
      f.forEach((i) => (nomes[i] = p[i]?.name || ''));
      const el = D.querySelector('[data-por]');
      if (el && nomes[el.dataset.por]) el.textContent = 'Fichado por ' + nomes[el.dataset.por];
      if (aba === 'caderneta') caderneta();
    } catch {}
  }
  function mudouDados() {
    tudo();
    if (verId && D.open && !D.contains(document.activeElement?.closest?.('select'))) {
      if (!itens.has(verId)) D.close();
      else {
        const y = D.scrollTop;
        abreFicha(verId);
        D.scrollTop = y;
      }
    }
  }
  function ouve() {
    let okI = false,
      okF = false;
    const t = setTimeout(
      () => aviso('O arquivo está demorando a responder. O que aparece aqui pode estar desatualizado.'),
      10000,
    );
    const fim = (s) => {
      if (!s.metadata.fromCache) {
        clearTimeout(t);
        aviso('');
      }
    };
    const erro = () => {
      clearTimeout(t);
      aviso('A conexão com o arquivo caiu. Recarregue a página para continuar.');
      pronto = true;
      leitura = true;
      tudo();
    };
    const chega = () => {
      if (okI && okF) pronto = true;
      mudouDados();
    };
    db.collection('itens').onSnapshot((s) => {
      if (s.empty && s.metadata.fromCache) return;
      itens.clear();
      for (const d of s.docs) {
        const v = d.data();
        if (v && Object.hasOwn(TIPOS, v.tipo)) itens.set(d.id, v);
      }
      okI = true;
      fim(s);
      chega();
      pegaNomes();
    }, erro);
    db.collection('fios').onSnapshot((s) => {
      if (s.empty && s.metadata.fromCache) return;
      fios.clear();
      for (const d of s.docs) {
        const v = d.data();
        if (v && v.a && v.b) fios.set(d.id, v);
      }
      okF = true;
      fim(s);
      chega();
    }, erro);
    db.collection('vereditos').onSnapshot(
      (s) => {
        vered.clear();
        for (const d of s.docs) vered.set(d.id, d.data());
        mudouDados();
      },
      () => {},
    );
    ouveRelogio();
    if (uid) ouveEnvelopes();
    if (uid)
      db.collection('data/users/' + uid).onSnapshot(
        (s) => {
          if (s.empty && s.metadata.fromCache) return;
          const at = nt && notas.get(notaAt);
          notas.clear();
          for (const d of s.docs) notas.set(d.id, d.data());
          if (at && !notas.has(notaAt)) notas.set(notaAt, at);
          if (aba === 'caderneta') caderneta();
        },
        () => {},
      );
  }
  async function start(g) {
    g = g || {};
    aba = location.hash.slice(1) || g.aba || 'quadro';
    if (!ABAS.some((a) => a[0] === aba)) aba = 'quadro';
    if (g.vis) {
      vis = g.vis;
      enquadrado = true;
    } else {
      vis.x = Q.clientWidth / 2;
      vis.y = Q.clientHeight / 3;
    }
    aplica();
    tudo();
    // fora do Claude uso o banco do próprio navegador: salva tudo, mas só neste aparelho
    if (!window.claude?.use) {
      try {
        [db, user, assets] = await window.bancoLocal.abre();
      } catch {
        aviso('Este navegador não deixou abrir o arquivo local.');
        return;
      }
    } else {
      delete window.bancoLocal;
      [db, user, assets] = await Promise.all(
        ['db', 'user', 'assets'].map((n) => claude.use(n).catch(() => null)),
      );
    }
    if (!db) {
      aviso('Entre com a sua conta do Claude para ver e salvar o arquivo da força-tarefa.');
      $('placar').textContent = 'Arquivo fechado';
      return;
    }
    if (user) {
      uid = await user.id();
      mestre = await user.isOwner();
      leitura = (await user.can('data.write')) === false;
    }
    if (leitura) aviso('Você está só observando. Peça ao mestre acesso de Editor para mexer no quadro.');
    tudo();
    ouve();
    if (g.rasc) rasc = g.rasc;
    if (g.form) {
      abreForm(g.form.tipo, g.form.v, g.form.id, true);
    }
  }
  const hot = window.claude?.hot;
  // se eu publicar versão nova no meio da sessão, ninguém perde o que estava escrevendo
  hot?.snapshot?.(() => ({
    aba,
    rasc,
    vis: enquadrado ? vis : null,
    form: form && $('f-nome') ? { tipo: form.tipo, id: form.id, v: le() } : null,
  }));
  hot?.ready ? hot.ready(start) : start(hot?.data);
}
