// Mostra ao cliente a entrega dele. A chave esta depois do # do link: ela nao e enviada a nenhum servidor, e so este celular abre o conteudo.
(() => {
  const T = {
    pt: { nome: 'Sua entrega', chega: 'Chega perto das', caminho: 'A caminho', proxima: 'A próxima entrega é a sua.', uma: 'Falta 1 entrega antes da sua.', faltam: 'Faltam {0} entregas antes da sua.', muitas: 'Faltam mais de 10 entregas antes da sua.', feita: 'Entregue', obrigado: 'Sua entrega foi concluída.', nao: 'Não deu para entregar agora', fale: 'Fale com quem mandou este link ou com a loja.', fim: 'Acompanhamento encerrado', fimTexto: 'Este link vale só durante a rota de entrega.', torto: 'Link incompleto', tortoTexto: 'Abra de novo o link inteiro, direto da mensagem.', rede: 'Sem internet. Tentando de novo...', abre: 'Abrindo...', muda: 'Atualizado às {0}. A hora é uma previsão e pode mudar.', feito: 'Feito com o Truepin.', priv: 'Privacidade', velho: 'Este navegador é antigo demais. Tente em outro.' },
    en: { nome: 'Your delivery', chega: 'Arriving around', caminho: 'On the way', proxima: 'Yours is the next delivery.', uma: '1 delivery before yours.', faltam: '{0} deliveries before yours.', muitas: 'More than 10 deliveries before yours.', feita: 'Delivered', obrigado: 'Your delivery is complete.', nao: 'Could not deliver right now', fale: 'Contact the person who sent this link, or the store.', fim: 'Tracking has ended', fimTexto: 'This link only works during the delivery route.', torto: 'Incomplete link', tortoTexto: 'Open the whole link again, straight from the message.', rede: 'No internet. Trying again...', abre: 'Opening...', muda: 'Updated at {0}. The time is an estimate and may change.', feito: 'Made with Truepin.', priv: 'Privacy', velho: 'This browser is too old. Try another one.' },
    es: { nome: 'Tu entrega', chega: 'Llega cerca de las', caminho: 'En camino', proxima: 'La próxima entrega es la tuya.', uma: 'Falta 1 entrega antes de la tuya.', faltam: 'Faltan {0} entregas antes de la tuya.', muitas: 'Faltan más de 10 entregas antes de la tuya.', feita: 'Entregado', obrigado: 'Tu entrega se completó.', nao: 'No se pudo entregar ahora', fale: 'Habla con quien te envió este enlace o con la tienda.', fim: 'Seguimiento terminado', fimTexto: 'Este enlace solo funciona durante la ruta de entrega.', torto: 'Enlace incompleto', tortoTexto: 'Abre de nuevo el enlace completo, directo del mensaje.', rede: 'Sin internet. Intentando de nuevo...', abre: 'Abriendo...', muda: 'Actualizado a las {0}. La hora es una previsión y puede cambiar.', feito: 'Hecho con Truepin.', priv: 'Privacidad', velho: 'Este navegador es demasiado antiguo. Prueba con otro.' }
  };
  const lingua = T[(navigator.language || 'pt').slice(0, 2)] ? navigator.language.slice(0, 2) : 'en', t = T[lingua], $ = i => document.getElementById(i);
  const CASA = '<svg viewBox="0 0 36 36"><path d="M5 17 18 6l13 11v13a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z" fill="#c8f31d" stroke="#0a3b2a" stroke-width="2"/><path d="m12 20 4.5 4.5L25 16" fill="none" stroke="#0a3b2a" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  document.documentElement.lang = lingua === 'pt' ? 'pt-BR' : lingua; document.title = t.nome; $('nome').textContent = t.nome; $('feito').textContent = t.feito; $('priv').textContent = t.priv;
  const hora = ms => new Date(ms).toLocaleTimeString(lingua === 'en' ? 'en-US' : lingua, { hour: '2-digit', minute: '2-digit' });
  function mostra(nome, grande, frase, pe, numero, pontos) {
    $('nome').textContent = nome; $('grande').textContent = grande; $('grande').className = numero ? 'grande' : 'grande texto'; $('frase').textContent = frase; $('pe').textContent = pe || '';
    const c = $('caminho'); c.hidden = pontos == null; if (pontos != null) c.innerHTML = '<img src="icone.svg" alt="">' + '<i></i>'.repeat(Math.min(pontos, 8) + 1) + CASA;
  }
  const s = location.hash.slice(1); let acabou = false, visto = false, vez = 0;
  addEventListener('hashchange', () => location.reload());
  if (!/^[A-Za-z0-9]{22}$/.test(s)) { mostra(t.nome, t.torto, t.tortoTexto); return; }
  if (!window.crypto || !crypto.subtle) { mostra(t.nome, t.fim, t.velho); return; }
  const sha = async x => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(x)));
  async function pergunta() {
    const minha = ++vez;
    try {
      const id = [...await sha('truepin-id|' + s)].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 32);
      const r = await fetch('https://firestore.googleapis.com/v1/projects/truepin-c219a/databases/(default)/documents/vivo/' + id, { cache: 'no-store', credentials: 'omit' });
      if (minha !== vez) return;
      if (r.status === 403 || r.status === 404) { acabou = true; mostra(t.nome, t.fim, t.fimTexto); return; }
      if (!r.ok) throw 0;
      const f = (await r.json()).fields, z = Uint8Array.from(atob(f.z.bytesValue), c => c.charCodeAt(0)), k = await crypto.subtle.importKey('raw', await sha('truepin-chave|' + s), 'AES-GCM', false, ['decrypt']);
      const d = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: z.slice(0, 12) }, k, z.slice(12)))); visto = true;
      const pe = t.muda.replace('{0}', hora(d.m));
      if (d.e === 1) mostra(t.nome, t.feita, t.obrigado);
      else if (d.e === 2) mostra(t.nome, t.nao, t.fale);
      else { const n = d.n === 0 ? t.proxima : d.n === 1 ? t.uma : d.n > 10 ? t.muitas : t.faltam.replace('{0}', d.n); d.h > 0 ? mostra(t.chega, hora(Math.max(d.h, Date.now())), n, pe, true, d.n) : mostra(t.nome, t.caminho, n, pe, false, d.n); }
    } catch (x) { if (minha === vez) { if (visto) $('pe').textContent = t.rede; else mostra(t.nome, t.abre, t.rede); } }
  }
  mostra(t.nome, t.abre, ''); pergunta();
  setInterval(() => { if (!acabou && !document.hidden) pergunta(); }, 60000);
  document.addEventListener('visibilitychange', () => { if (!acabou && !document.hidden) pergunta(); });
})();
