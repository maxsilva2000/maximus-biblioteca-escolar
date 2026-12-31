/* Avisa quando sai atualização dos aplicativos Máximus.
   O APK abre a página com ?apk=NÚMERO. O arquivo versao.json diz qual é a versão mais nova:
   se o APK for mais antigo, oferece o novo para instalar por cima; se só a página mudou, oferece atualizar. */
(() => {
  'use strict';
  const tag = document.currentScript, V = tag.dataset.v, COR = tag.dataset.cor, SO_APK = tag.dataset.modo === 'apk', P = 'mx-atualiza:' + location.pathname.split('/')[1] + ':';
  const ler = (s, k) => { try { return s.getItem(P + k); } catch (e) { return null; } }, por = (s, k, v) => { try { s.setItem(P + k, v); } catch (e) {} };
  const u = new URL(location.href), q = u.searchParams.get('apk');
  if (q && /^\d{1,5}$/.test(q)) { por(sessionStorage, 'apk', q); u.searchParams.delete('apk'); history.replaceState(history.state, '', u.pathname + u.search + u.hash); }
  const APK = +(q || ler(sessionStorage, 'apk')) || 0, nome = n => n % 10 ? Math.floor(n / 10) + '.' + n % 10 : n / 10 + '.0';
  window.MX = { versao: V, apk: APK, texto: () => 'Versão ' + V + (APK ? ', APK ' + nome(APK) : ''), apkTexto: () => APK ? ' (APK ' + nome(APK) + ')' : '' };
  const el = (t, css, tx) => { const e = document.createElement(t); e.style.cssText = css; if (tx) e.textContent = tx; return e; };
  const fecha = () => document.getElementById('mx-aviso')?.remove();
  function cartao(titulo, texto, botao, acao, link) {
    fecha();
    const c = el('div', 'position:fixed;left:12px;right:12px;top:calc(12px + env(safe-area-inset-top));max-width:480px;margin:auto;z-index:2147483000;background:' + COR + ';color:#fff;border-radius:22px;padding:16px;box-shadow:0 10px 34px #0007;font:500 15px/1.4 system-ui,sans-serif;text-align:left');
    c.id = 'mx-aviso'; c.setAttribute('role', 'status');
    c.append(el('b', 'display:block;font-size:18px;margin-bottom:3px;color:#fff', titulo), el('span', 'display:block;color:#fff;white-space:pre-line', texto));
    if (botao) {
      const l = el('div', 'display:flex;gap:8px;margin-top:12px'), css = 'flex:1;min-height:48px;border:0;border-radius:15px;font:700 16px system-ui,sans-serif;display:flex;align-items:center;justify-content:center;text-decoration:none;cursor:pointer;';
      const b = el(link ? 'a' : 'button', css + 'flex:1.7;background:#ffc94a;color:#15120a', botao), d = el('button', css + 'background:#ffffff26;color:#fff', 'Depois');
      if (link) { b.href = link; b.setAttribute('download', ''); }
      b.onclick = acao; d.onclick = () => { por(localStorage, 'depois', Date.now()); fecha(); };
      l.append(b, d); c.append(l);
    }
    document.body.append(c); return c;
  }
  const limpo = t => String(t || '').slice(0, 220);
  let vista = 0;
  async function procura() {
    if (!location.protocol.startsWith('http') || Date.now() - vista < 60000) return;
    vista = Date.now();
    let j; try { const r = await fetch('versao.json', { cache: 'no-store' }); if (!r.ok) return; j = await r.json(); } catch (e) { return; }
    const antes = ler(localStorage, 'v');
    if (antes !== V) { por(localStorage, 'v', V); if (antes && j.app === V) { const c = cartao('Aplicativo atualizado', 'Você está na versão ' + V + '.' + (j.novidades ? '\n' + limpo(j.novidades) : '')); setTimeout(() => c.remove(), 7000); return; } }
    const novoApk = APK && Number.isInteger(j.apk) && j.apk > APK && /^apk\/[\w.-]+\.apk$/.test(j.arquivo || '');
    const novaPagina = !SO_APK && /^\d{4}\.\d{2}\.\d{2}-\d+$/.test(j.app || '') && j.app !== V;
    if (!novoApk && !novaPagina || Date.now() - (+ler(localStorage, 'depois') || 0) < 6 * 36e5) return;
    if (novoApk) cartao('Nova atualização disponível', 'Versão ' + nome(j.apk) + ' do aplicativo. A sua é a ' + nome(APK) + '.' + (j.novidadesApk ? '\n' + limpo(j.novidadesApk) : ''), 'Baixar e instalar', () => setTimeout(() => cartao('Baixando a atualização', '1. Se o Chrome perguntar, toque em Baixar mesmo assim.\n2. Quando terminar, toque em Abrir e depois em Atualizar.\nNão precisa desinstalar o aplicativo.', 'Entendi', fecha), 400), new URL(j.arquivo, location.href).href);
    else cartao('Nova atualização disponível', 'Versão ' + j.app + '. A sua é a ' + V + '.' + (j.novidades ? '\n' + limpo(j.novidades) : ''), 'Atualizar agora', async () => { try { await Promise.all([location.pathname, 'index.html'].map(x => fetch(x, { cache: 'reload' }))); } catch (e) {} location.reload(); });
  }
  const liga = () => { procura(); document.addEventListener('visibilitychange', () => { if (!document.hidden) procura(); }); setInterval(() => { if (!document.hidden) procura(); }, 9e5); };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', liga) : liga();
})();
