window.bancoLocal = (() => {
  const docs = new Map(),
    urls = new Map(),
    ouvintes = new Set();
  let idb;
  const pede = (r) =>
    new Promise((ok, ruim) => {
      r.onsuccess = () => ok(r.result);
      r.onerror = () => ruim(r.error);
    });
  const loja = (nome, modo) => idb.transaction(nome, modo).objectStore(nome);

  const foto = (caminho) => ({
    id: caminho.split('/').pop(),
    exists: docs.has(caminho),
    data: () => docs.get(caminho),
    metadata: { fromCache: false, hasPendingWrites: false },
  });
  const pasta = (caminho) => {
    const fundo = caminho.split('/').length + 1;
    const lista = [...docs.keys()]
      .filter((k) => k.startsWith(caminho + '/') && k.split('/').length === fundo)
      .sort()
      .map(foto);
    return { docs: lista, empty: !lista.length, size: lista.length, metadata: { fromCache: false } };
  };

  // só avisa quem está olhando para o que mudou
  const avisa = (caminho) => {
    for (const o of ouvintes)
      if (o.caminho === caminho || o.caminho === caminho.slice(0, caminho.lastIndexOf('/'))) o.manda();
  };
  const escuta = (caminho, le, fn) => {
    const o = { caminho, manda: () => fn(le(caminho)) };
    ouvintes.add(o);
    queueMicrotask(o.manda);
    return () => ouvintes.delete(o);
  };
  const guarda = async (caminho, corpo) => {
    const limpo = JSON.parse(JSON.stringify(corpo));
    await pede(loja('docs', 'readwrite').put(limpo, caminho));
    docs.set(caminho, limpo);
    avisa(caminho);
  };

  const db = {
    doc: (caminho) => ({
      set: (corpo) => guarda(caminho, corpo),
      update: async (muda) => {
        if (!docs.has(caminho)) throw { code: 'invalid_argument' };
        await guarda(caminho, { ...docs.get(caminho), ...muda });
      },
      delete: async () => {
        await pede(loja('docs', 'readwrite').delete(caminho));
        docs.delete(caminho);
        avisa(caminho);
      },
      onSnapshot: (fn) => escuta(caminho, foto, fn),
    }),
    collection: (caminho) => ({ onSnapshot: (fn) => escuta(caminho, pasta, fn) }),
  };
  const user = {
    id: async () => 'local',
    isOwner: async () => true,
    can: async () => true,
    profiles: async () => ({ local: { name: 'você' } }),
  };
  const assets = {
    upload: async (arquivo) => {
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
      await pede(loja('arquivos', 'readwrite').put(arquivo, id));
      urls.set(id, URL.createObjectURL(arquivo));
      return { id, contentType: arquivo.type };
    },
  };

  const abre = async () => {
    const pedido = indexedDB.open('quadro-lupin', 1);
    pedido.onupgradeneeded = () => {
      pedido.result.createObjectStore('docs');
      pedido.result.createObjectStore('arquivos');
    };
    idb = await pede(pedido);
    const le = async (nome, cada) => {
      const chaves = await pede(loja(nome, 'readonly').getAllKeys());
      const valores = await pede(loja(nome, 'readonly').getAll());
      chaves.forEach((k, i) => cada(k, valores[i]));
    };
    await le('docs', (k, v) => docs.set(k, v));
    await le('arquivos', (k, v) => urls.set(k, URL.createObjectURL(v)));
    return [db, user, assets];
  };

  return { abre, url: (id) => urls.get(id) || '' };
})();
