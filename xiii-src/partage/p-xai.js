// =====================================================================
//  SUITE XIII — connexion IA multi-services (XAI)
//  Claude (Anthropic), Gemini (Google), ChatGPT (OpenAI), Mistral, OpenRouter, Groq, DeepSeek, Ollama (local), API compatible OpenAI.
//  La clé reste dans ce navigateur (localStorage « xiii.ai ») et n'est envoyée qu'au service choisi.
// =====================================================================
const XAI = (() => {
    const KEY = 'xiii.ai';
    const P = {
        gustave: { n: 'GUSTAVE (sur ce PC)', kind: 'openai', url: 'http://127.0.0.1:8014/v1/chat/completions', vision: false, pair: true, models: [['gustave', 'modèle choisi par GUSTAVE selon ce PC']],
            tuto: ['Ouvrez la Suite sur l’ordinateur où tourne GUSTAVE.', 'Cliquez sur <b>Chercher GUSTAVE</b>, dans l’encadré plus haut. Chrome demande l’accès aux applications de cet appareil : acceptez.', 'Recopiez ici le code à six chiffres qui s’affiche sur l’ordinateur.'], note: 'Rien ne part sur Internet et rien n’est payant. Un petit modèle répond moins bien que Claude, Gemini ou ChatGPT aux longues demandes (projet à partir d’un brief, grand synoptique).' },
        anthropic: { n: 'Claude (Anthropic)', kind: 'anthropic', url: 'https://api.anthropic.com/v1/messages', vision: true, models: [['claude-sonnet-5-6', 'Claude Sonnet 5.6 : recommandé'], ['claude-opus-5-6', 'Claude Opus 5.6 : le plus précis'], ['claude-haiku-5-5', 'Claude Haiku 5.5 : rapide et économique']], ph: 'sk-ant-…',
            tuto: ['Ouvrez <a href="https://console.anthropic.com/settings/keys" target="_blank" rel="noopener">console.anthropic.com → API Keys</a> et créez un compte.', 'Ajoutez un moyen de paiement dans <b>Billing</b> (quelques euros de crédit suffisent pour des centaines de requêtes).', '<b>Create Key</b>, nommez-la « SUITE XIII », copiez la clé <code>sk-ant-…</code> et collez-la ci-dessous.'], note: 'Excellent pour lire des croquis et rédiger en français. Clé API payante à l\'usage : l\'abonnement Claude Pro / Max ne s\'utilise pas ici (règle d\'Anthropic) : avec un abonnement, utilisez plutôt 🔌 le connecteur SUITE XIII dans Claude.ai.' },
        gemini: { n: 'Gemini (Google)', kind: 'gemini', url: 'https://generativelanguage.googleapis.com/v1beta/models/', vision: true, models: [['gemini-flash-latest', 'Gemini Flash (toujours la dernière version) : recommandé'], ['gemini-pro-latest', 'Gemini Pro (dernière version) : le plus précis'], ['gemini-flash-lite-latest', 'Gemini Flash-Lite : très économique']], ph: 'AIza…',
            tuto: ['Ouvrez <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">aistudio.google.com → Get API key</a> avec votre compte Google.', '<b>Create API key</b> (choisissez ou créez un projet Google Cloud), puis copiez la clé <code>AIza…</code>.', 'Collez-la ci-dessous. Une offre gratuite (avec limites de débit) permet de tester ; activez la facturation du projet pour un usage intensif.'], note: 'Offre gratuite généreuse pour démarrer. En gratuit, Google peut utiliser les requêtes pour améliorer ses modèles : évitez d\'y envoyer des informations confidentielles.' },
        openai: { n: 'ChatGPT (OpenAI)', kind: 'openai', url: 'https://api.openai.com/v1/chat/completions', vision: true, models: [['gpt-6.2-sol', 'GPT-6.2 Sol : recommandé'], ['gpt-6.3-astra', 'GPT-6.3 Astra : le plus précis'], ['gpt-6-luna', 'GPT-6 Luna : économique']], ph: 'sk-…',
            tuto: ['Ouvrez <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener">platform.openai.com → API keys</a> (différent de l\'abonnement ChatGPT Plus).', 'Ajoutez du crédit dans <b>Settings → Billing</b>.', '<b>Create new secret key</b>, copiez la clé <code>sk-…</code> et collez-la ci-dessous.'], note: 'L\'abonnement ChatGPT ne donne pas accès à l\'API : le crédit API est séparé.' },
        mistral: { n: 'Mistral AI (France)', kind: 'openai', url: 'https://api.mistral.ai/v1/chat/completions', vision: true, models: [['mistral-large-latest', 'Mistral Large (dernière version) : recommandé'], ['mistral-small-latest', 'Mistral Small (dernière version) : économique']], ph: 'clé Mistral',
            tuto: ['Ouvrez <a href="https://console.mistral.ai/api-keys" target="_blank" rel="noopener">console.mistral.ai → API Keys</a>.', 'Choisissez une offre (une offre d\'essai gratuite existe), puis <b>Create new key</b>.', 'Copiez la clé et collez-la ci-dessous.'], note: 'Service européen, hébergé en Europe.' },
        openrouter: { n: 'Connexion en un clic (Claude, Gemini, ChatGPT… via OpenRouter)', kind: 'openai', url: 'https://openrouter.ai/api/v1/chat/completions', vision: true, models: [['openrouter/auto', 'Automatique : le meilleur modèle pour chaque demande']], ph: 'sk-or-…',
            tuto: ['Créez un compte sur <a href="https://openrouter.ai/keys" target="_blank" rel="noopener">openrouter.ai → Keys</a>.', 'Ajoutez du crédit (<b>Credits</b>), puis <b>Create Key</b>.', 'Collez la clé ci-dessous et choisissez n\'importe quel modèle de leur catalogue (nom exact visible sur openrouter.ai/models).'], note: 'Une seule clé pour des centaines de modèles (Claude, GPT, Gemini, Llama, Mistral…).' },
        groq: { n: 'Groq (très rapide)', kind: 'openai', url: 'https://api.groq.com/openai/v1/chat/completions', vision: true, blind: /gpt-oss|llama-3/, models: [['openai/gpt-oss-120b', 'GPT-OSS 120B : recommandé, texte seul'], ['openai/gpt-oss-20b', 'GPT-OSS 20B : très rapide, texte seul']], ph: 'gsk_…',
            tuto: ['Ouvrez <a href="https://console.groq.com/keys" target="_blank" rel="noopener">console.groq.com → API Keys</a>.', '<b>Create API Key</b> (offre gratuite avec limites).', 'Collez la clé ci-dessous.'], note: 'Gratuit pour tester, réponses quasi instantanées ; modèles open source. Les modèles conseillés ne lisent pas les images : pour un croquis, choisissez un autre service.' },
        deepseek: { n: 'DeepSeek', kind: 'openai', url: 'https://api.deepseek.com/chat/completions', vision: true, blind: /v4-pro/, models: [['deepseek-flash', 'DeepSeek Flash : recommandé, lit les images'], ['deepseek-v4-pro', 'DeepSeek V4 Pro : texte seul']], ph: 'sk-…',
            tuto: ['Ouvrez <a href="https://platform.deepseek.com/api_keys" target="_blank" rel="noopener">platform.deepseek.com → API keys</a>.', 'Ajoutez du crédit, créez une clé.', 'Collez-la ci-dessous.'], note: 'Très économique. Seul DeepSeek Flash lit les images.' },
        ollama: { n: 'Ollama (IA locale, hors ligne)', kind: 'openai', url: 'http://localhost:11434/v1/chat/completions', vision: true, nokey: true, editUrl: true, models: [['qwen2.5vl', 'Qwen 2.5 VL : lit les images'], ['llama3.2-vision', 'Llama 3.2 Vision'], ['gemma3', 'Gemma 3'], ['mistral-small3.1', 'Mistral Small 3.1']], ph: '',
            tuto: ['Installez <a href="https://ollama.com/download" target="_blank" rel="noopener">Ollama</a> sur votre ordinateur, puis téléchargez un modèle : <code>ollama pull qwen2.5vl</code>.', 'Autorisez la page à l\'appeler : définissez la variable d\'environnement <code>OLLAMA_ORIGINS=*</code> puis relancez Ollama (Windows : Paramètres système → Variables d\'environnement ; Mac : <code>launchctl setenv OLLAMA_ORIGINS "*"</code>).', 'Laissez l\'adresse <code>http://localhost:11434/v1/chat/completions</code> et choisissez le modèle téléchargé.'], note: 'Gratuit, privé, fonctionne sans internet ; il faut un ordinateur puissant (idéalement une carte graphique récente). Le navigateur peut demander l\'autorisation d\'accéder au réseau local.' },
        custom: { n: 'Autre service compatible OpenAI', kind: 'openai', url: '', vision: true, editUrl: true, models: [], ph: 'clé (si nécessaire)',
            tuto: ['Renseignez l\'adresse « chat/completions » de votre service (ex. LM Studio <code>http://localhost:1234/v1/chat/completions</code>, Azure, xAI, Together, Perplexity…).', 'Collez la clé si le service en demande une, et le nom exact du modèle.', 'Le service doit autoriser les appels depuis un navigateur (CORS).'], note: '' }
    };
    // noms arrêtés par leur service ou remplacés par la version suivante : le réglage enregistré suit tout seul (vérifié en décembre 2026)
    const NEXT = { anthropic: { 'claude-sonnet-5-5': 'claude-sonnet-5-6', 'claude-opus-5-5': 'claude-opus-5-6' }, openai: { 'gpt-4.1': 'gpt-6.2-sol', 'gpt-4o': 'gpt-6.2-sol', 'gpt-4.1-mini': 'gpt-6-luna', 'gpt-4o-mini': 'gpt-6-luna' },
        mistral: { 'pixtral-large-latest': 'mistral-large-latest', 'mistral-medium-latest': 'mistral-large-latest' }, groq: { 'meta-llama/llama-4-scout-17b-16e-instruct': 'openai/gpt-oss-120b', 'llama-3.3-70b-versatile': 'openai/gpt-oss-120b' }, deepseek: { 'deepseek-chat': 'deepseek-flash', 'deepseek-reasoner': 'deepseek-v4-pro' } };
    const ORDER = ['gustave', 'anthropic', 'gemini', 'openai', 'mistral', 'openrouter', 'groq', 'deepseek', 'ollama', 'custom'];
    function load() {
        let c = null; try { c = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { }
        if (!c) { c = { p: '', keys: {}, models: {}, urls: {} }; try { const k = (localStorage.getItem('synoptique_anthropic_key') || '').trim(); if (k) { c.p = 'anthropic'; c.keys.anthropic = k; c.models.anthropic = localStorage.getItem('synoptique_ai_model') || 'claude-sonnet-5-6'; } } catch (e) { } }
        c.keys = c.keys || {}; c.models = c.models || {}; c.urls = c.urls || {};
        Object.keys(NEXT).forEach(k => { const m = NEXT[k][String(c.models[k] || '').trim()]; if (m) c.models[k] = m; }); return c;
    }
    const save = c => { try { localStorage.setItem(KEY, JSON.stringify(c)); return true; } catch (e) { return false; } };
    const cur = () => { const c = load(), id = c.p; if (!id || !P[id]) return null; const d = P[id]; return { id, d, key: (c.keys[id] || '').trim(), model: (c.models[id] || (d.models[0] && d.models[0][0]) || '').trim(), url: (d.editUrl && c.urls[id]) || d.url }; };
    function configured() { const x = cur(); return !!(x && x.url && x.model && (x.key || x.d.nokey || x.id === 'custom')); }
    function label() { const x = cur(); return x ? x.d.n.replace(/ \(.*\)$/, '') + (x.d.pair ? '' : ' · ' + x.model) : 'non configurée'; }
    const sees = x => !!(x && x.d.vision && !(x.d.blind && x.d.blind.test(x.model)));
    function canSee() { return sees(cur()); }
    // les modèles récents réfléchissent avant de répondre et ce temps compte dans la limite : trop basse, la réponse revient vide
    const room = (x, n) => /^(anthropic|openai|mistral|deepseek)$/.test(x.id) ? Math.max(n, 8000) : n;

    // ✍️ réponse en continu (o.onDelta(texte_complet)) : Claude, Gemini et services compatibles OpenAI ; null = on repasse par l'appel normal
    async function streamCall(x, prompt, o, imgs, max) {
        if (typeof ReadableStream === 'undefined' || typeof TextDecoder === 'undefined') return null;
        let res, kind = x.d.kind;
        if (kind === 'anthropic') {
            const content = []; imgs.forEach(im => content.push({ type: 'image', source: { type: 'base64', media_type: im.mediaType, data: im.base64 } })); content.push({ type: 'text', text: prompt });
            res = await fetch(x.url, { method: 'POST', signal: o.signal, headers: { 'content-type': 'application/json', 'x-api-key': x.key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' }, body: JSON.stringify({ model: x.model, max_tokens: max, stream: true, messages: [{ role: 'user', content }] }) });
        } else if (kind === 'gemini') {
            const parts = []; imgs.forEach(im => parts.push({ inline_data: { mime_type: im.mediaType, data: im.base64 } })); parts.push({ text: prompt });
            res = await fetch(x.url + encodeURIComponent(x.model) + ':streamGenerateContent?alt=sse&key=' + encodeURIComponent(x.key), { method: 'POST', signal: o.signal, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ contents: [{ role: 'user', parts }], generationConfig: { maxOutputTokens: Math.max(max, 8192) } }) });
        } else {
            const content = imgs.length ? [{ type: 'text', text: prompt }].concat(imgs.map(im => ({ type: 'image_url', image_url: { url: 'data:' + im.mediaType + ';base64,' + im.base64 } }))) : prompt;
            const body = { model: x.model, stream: true, messages: [{ role: 'user', content }] }; if (x.id === 'openai') body.max_completion_tokens = max; else body.max_tokens = max; if (x.d.pair && o.json) body.json = true;
            const h = { 'content-type': 'application/json' }; if (x.key) h.authorization = 'Bearer ' + x.key; if (x.id === 'openrouter') { h['HTTP-Referer'] = location.origin; h['X-Title'] = 'SUITE XIII'; }
            res = await fetch(x.url, Object.assign({ method: 'POST', signal: o.signal, headers: h, body: JSON.stringify(body) }, x.d.pair ? LOCAL : null));
        }
        if (!res.ok || !res.body || !/event-stream|ndjson|text\/plain/i.test(res.headers.get('content-type') || 'text/event-stream')) return null;
        const rd = res.body.getReader(), dec = new TextDecoder(); let buf = '', text = '';
        const take = line => { line = line.trim(); if (!line.startsWith('data:')) return; const d = line.slice(5).trim(); if (!d || d === '[DONE]') return; let j; try { j = JSON.parse(d); } catch (e) { return; }
            let t = '';
            if (kind === 'anthropic') { if (j.type === 'content_block_delta' && j.delta && j.delta.text) t = j.delta.text; if (j.type === 'error') throw new Error(x.d.n + ' : ' + (j.error && j.error.message || 'erreur')); }
            else if (kind === 'gemini') { const c = j.candidates && j.candidates[0]; t = c && c.content && c.content.parts ? c.content.parts.map(p => p.text || '').join('') : ''; }
            else { const c = j.choices && j.choices[0]; t = c && c.delta && typeof c.delta.content === 'string' ? c.delta.content : ''; }
            if (t) { text += t; try { o.onDelta(text); } catch (e) { } } };
        for (;;) { const { done, value } = await rd.read(); if (done) break; buf += dec.decode(value, { stream: true }); let k; while ((k = buf.indexOf('\n')) >= 0) { take(buf.slice(0, k)); buf = buf.slice(k + 1); } }
        if (buf) take(buf);
        if (!text) throw new Error('Réponse vide de ' + x.d.n + '.');
        return text;
    }
    async function call(x, prompt, o) {
        o = o || {}; const imgs = (o.images && o.images.length ? o.images : (o.image ? [o.image] : [])).slice(0, 8), img = imgs[0], max = room(x, o.maxTokens || 8000); let res, data;
        if (o.onDelta && !o._retry) { let t = null; try { t = await streamCall(x, prompt, o, imgs, max); } catch (e) { if (e && e.name === 'AbortError') throw e; if (/^Réponse vide|: /.test(e && e.message || '')) throw e; t = null; } if (t != null) return t; }
        try {
            if (x.d.kind === 'anthropic') {
                const content = []; imgs.forEach(im => content.push({ type: 'image', source: { type: 'base64', media_type: im.mediaType, data: im.base64 } })); content.push({ type: 'text', text: prompt });
                res = await fetch(x.url, { method: 'POST', signal: o.signal, headers: { 'content-type': 'application/json', 'x-api-key': x.key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' }, body: JSON.stringify({ model: x.model, max_tokens: max, messages: [{ role: 'user', content }] }) });
            } else if (x.d.kind === 'gemini') {
                const parts = []; imgs.forEach(im => parts.push({ inline_data: { mime_type: im.mediaType, data: im.base64 } })); parts.push({ text: prompt });
                res = await fetch(x.url + encodeURIComponent(x.model) + ':generateContent?key=' + encodeURIComponent(x.key), { method: 'POST', signal: o.signal, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ contents: [{ role: 'user', parts }], generationConfig: { maxOutputTokens: Math.max(max, 8192) } }) });
            } else {
                const content = img ? [{ type: 'text', text: prompt }].concat(imgs.map(im => ({ type: 'image_url', image_url: { url: 'data:' + im.mediaType + ';base64,' + im.base64 } }))) : prompt;
                const body = { model: x.model, messages: [{ role: 'user', content }] }; if (x.id === 'openai') body.max_completion_tokens = max; else body.max_tokens = max; if (x.d.pair && o.json) body.json = true;
                const h = { 'content-type': 'application/json' }; if (x.key) h.authorization = 'Bearer ' + x.key; if (x.id === 'openrouter') { h['HTTP-Referer'] = location.origin; h['X-Title'] = 'SUITE XIII'; }
                res = await fetch(x.url, Object.assign({ method: 'POST', signal: o.signal, headers: h, body: JSON.stringify(body) }, x.d.pair ? LOCAL : null));
            }
        } catch (e) {
            if (e && e.name === 'AbortError') throw e;
            if (x.d.pair) throw new Error('GUSTAVE ne répond pas : il doit tourner sur cet ordinateur. Vérifiez dans Connexion IA.');
            throw new Error(x.id === 'ollama' ? 'Ollama injoignable : vérifiez qu\'il tourne et que OLLAMA_ORIGINS=* est défini (voir le tutoriel).' : 'Service IA injoignable (réseau, adresse erronée, ou le service refuse les appels depuis un navigateur).');
        }
        try { data = await res.json(); } catch (e) { data = null; }
        if (!res.ok) {
            const msg = (data && (data.error && (data.error.message || data.error) || data.message)) || ('erreur ' + res.status);
            if (x.d.pair) throw new Error(msg + (/[.!?]$/.test(msg) ? '' : '.') + (res.status === 401 ? ' Associez-le de nouveau dans Connexion IA.' : ''));
            if (res.status === 401 || res.status === 403 || /api key|invalid.*key|unauthori/i.test(msg)) throw new Error('Clé API refusée par ' + x.d.n + ' (vérifiez-la dans ⚙️ Connexion IA).');
            if (res.status === 429) throw new Error('Limite atteinte chez ' + x.d.n + ' (quota ou débit) : patientez ou vérifiez votre crédit.');
            if (res.status === 402 || /credit|billing|quota|insufficient/i.test(msg)) throw new Error('Crédit insuffisant sur votre compte ' + x.d.n + '.');
            if ((res.status === 404 || /model.*(not found|not supported|does not exist|deprecat|retired)|no longer/i.test(msg)) && !o._retry) { const nm = await bestModel(x).catch(() => ''); if (nm && nm !== x.model) { const c = load(); c.models[x.id] = nm; save(c); return call(Object.assign({}, x, { model: nm }), prompt, Object.assign({}, o, { _retry: 1 })); } } // modèle retiré : on bascule seul sur le plus récent
            if (res.status === 404 || /model/i.test(msg)) throw new Error('Modèle « ' + x.model + ' » introuvable chez ' + x.d.n + ' : choisissez-en un autre.');
            throw new Error(x.d.n + ' : ' + (typeof msg === 'string' ? msg : JSON.stringify(msg)));
        }
        let text = '';
        if (x.d.kind === 'anthropic') text = (data.content || []).filter(b => b.type === 'text').map(b => b.text).join('');
        else if (x.d.kind === 'gemini') { const c = data.candidates && data.candidates[0]; text = c && c.content && c.content.parts ? c.content.parts.map(p => p.text || '').join('') : ''; if (!text && c && c.finishReason) throw new Error('Gemini n\'a pas répondu (' + c.finishReason + ').'); }
        else { const m = data.choices && data.choices[0] && data.choices[0].message; text = m ? (typeof m.content === 'string' ? m.content : (m.content || []).map(p => p.text || '').join('')) : ''; }
        if (!text) throw new Error('Réponse vide de ' + x.d.n + '.');
        return text;
    }
    // 🔎 modèles réellement disponibles chez le service (les noms changent souvent : on ne dépend plus d'une liste figée)
    async function listModels(x) {
        if (x.d.kind === 'gemini') { const j = await (await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200&key=' + encodeURIComponent(x.key))).json(); return (j.models || []).filter(m => (m.supportedGenerationMethods || []).includes('generateContent')).map(m => m.name.replace(/^models\//, '')); }
        if (x.d.kind === 'anthropic') { const j = await (await fetch('https://api.anthropic.com/v1/models?limit=100', { headers: { 'x-api-key': x.key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' } })).json(); return (j.data || []).map(m => m.id); }
        if (x.id === 'openrouter') { const j = await (await fetch('https://openrouter.ai/api/v1/models')).json(); return (j.data || []).sort((a, b) => (b.created || 0) - (a.created || 0)).map(m => m.id); }
        const base = x.url.replace(/\/chat\/completions.*$/, ''); const h = x.key ? { authorization: 'Bearer ' + x.key } : {}; const j = await (await fetch(base + '/models', { headers: h })).json(); return (j.data || []).map(m => m.id);
    }
    async function bestModel(x, fam) {
        const L = await listModels(x); if (!L.length) return '';
        const pick = (re, no) => L.find(m => re.test(m) && !(no || /image|audio|tts|embed|vision-preview|live|search|realtime|transcribe|moderation|instruct|codex|dall|whisper|robotics|lyria|veo|imagen/i).test(m));
        if (x.id !== 'openrouter') { const sug = x.d.models.map(m => m[0]).find(m => L.includes(m)); if (sug) return sug; }
        if (x.d.kind === 'gemini') return pick(/flash-latest$/) || pick(/^gemini-[\d.]+-flash(-\d+)?$/) || pick(/flash/) || L[0];
        if (x.d.kind === 'anthropic') return pick(/sonnet/) || L[0];
        if (x.id === 'openrouter') { const F = { claude: /^anthropic\/claude-.*sonnet/, gemini: /^google\/gemini-[\d.]+-flash(?!-lite)/, chatgpt: /^openai\/gpt-[\d.]+(-sol|-mini)?$/, free: /:free$/ }; return F[fam] ? (pick(F[fam]) || 'openrouter/auto') : 'openrouter/auto'; }
        if (x.id === 'openai') return pick(/^gpt-[\d.]+-sol$/) || pick(/^gpt-[\d.]+-(mini|luna)$/) || pick(/^gpt-[\d.]+$/) || L[0];
        return L[0];
    }
    // 🔐 connexion en un clic (OpenRouter, OAuth PKCE) : l'utilisateur se connecte avec son compte, aucune clé à copier
    const b64u = a => btoa(String.fromCharCode.apply(null, new Uint8Array(a))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    async function login(fam) {
        const v = b64u(crypto.getRandomValues(new Uint8Array(48))), ch = b64u(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v))), state = b64u(crypto.getRandomValues(new Uint8Array(12)));
        try { localStorage.setItem('xiii.ai.pkce', JSON.stringify({ v, state, fam: fam || 'auto', at: Date.now() })); } catch (e) { }
        const cb = location.origin + location.pathname;
        location.href = 'https://openrouter.ai/auth?callback_url=' + encodeURIComponent(cb) + '&code_challenge=' + ch + '&code_challenge_method=S256&state=' + state + '&key_label=' + encodeURIComponent('SUITE XIII');
    }
    async function finishLogin() {
        const q = new URLSearchParams(location.search), code = q.get('code'); if (!code) return;
        let pk = null; try { pk = JSON.parse(localStorage.getItem('xiii.ai.pkce') || 'null'); } catch (e) { } if (!pk || Date.now() - pk.at > 20 * 60000) return;
        if (q.get('state') && q.get('state') !== pk.state) return;
        localStorage.removeItem('xiii.ai.pkce'); history.replaceState(null, '', location.pathname + location.hash);
        try {
            const r = await fetch('https://openrouter.ai/api/v1/auth/keys', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code, code_verifier: pk.v, code_challenge_method: 'S256' }) }), j = await r.json();
            if (!j.key) throw new Error(j.error && j.error.message || 'refus');
            const c = load(); c.p = 'openrouter'; c.keys.openrouter = j.key; c.models.openrouter = 'openrouter/auto'; save(c);
            try { const m = await bestModel(cur(), pk.fam); if (m) { const c2 = load(); c2.models.openrouter = m; save(c2); } } catch (e) { }
            note('✅ IA connectée (' + label() + ') : prête dans toute la SUITE XIII.');
        } catch (e) { note('❌ Connexion IA interrompue : ' + e.message); }
    }
    function note(t) { const n = document.createElement('div'); n.textContent = t; n.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:2147483000;background:#1d1a17;color:#f3ede6;border:1px solid #f0b429;border-radius:10px;padding:12px 16px;font:14px "Segoe UI",system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.4)'; (document.body || document.documentElement).appendChild(n); setTimeout(() => n.remove(), 6000); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', finishLogin); else finishLogin();
    async function ask(prompt, o) {
        const x = cur(); if (!configured()) { const e = new Error('NO_AI'); throw e; }
        if (o && (o.image || (o.images && o.images.length)) && !sees(x)) throw new Error((x.d.pair ? 'GUSTAVE' : x.model) + ' ne lit pas les images : choisissez un autre modèle ou service dans ⚙️ Connexion IA.');
        return call(x, prompt, o);
    }
    function json(text) { let t = String(text || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '').trim(); const a = t.indexOf('{'), b = t.lastIndexOf('}'); if (a >= 0 && b > a) t = t.slice(a, b + 1); return JSON.parse(t); }

    // ---------- GUSTAVE : l'assistant installé sur ce PC. Il n'accepte que cette adresse, après un code affiché sur l'ordinateur ----------
    const LOCAL = { targetAddressSpace: 'loopback' }, GUS = 'http://127.0.0.1:8014/xiii/';
    const phone = () => /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    // Chrome demande la permission à la première demande : jamais sans un clic. Les autres navigateurs ne connaissent pas cette question.
    async function gusPerm() {
        if (/^(127\.0\.0\.1|localhost)$/.test(location.hostname)) return 'granted';
        for (const name of ['loopback-network', 'local-network-access']) { try { return (await navigator.permissions.query({ name })).state; } catch (e) { } }
        return 'granted';
    }
    async function gus(path, body) {
        const k = (load().keys.gustave || '').trim(), h = { 'content-type': 'application/json' }; if (k) h.authorization = 'Bearer ' + k;
        const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), body ? 8000 : 60000);          // recherche : le temps de répondre à la question de Chrome
        try {
            const r = await fetch(GUS + path, Object.assign({ method: body ? 'POST' : 'GET', headers: h, body: body ? JSON.stringify(body) : undefined, signal: ctl.signal }, LOCAL)), j = await r.json();
            if (!r.ok) throw new Error(j.error && j.error.message || 'GUSTAVE a refusé.'); return j;
        } finally { clearTimeout(t); }
    }

    // ---------- fenêtre de réglage + tutoriel ----------
    const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    function openSettings(onDone) {
        const old = document.getElementById('xai-ov'); if (old) old.remove();
        if (!document.getElementById('xai-css')) { const st = document.createElement('style'); st.id = 'xai-css'; st.textContent = '.xai-hero{border:1px solid rgba(240,180,41,.55);background:linear-gradient(135deg,rgba(240,180,41,.16),rgba(240,180,41,.04));border-radius:14px;padding:14px;margin:6px 0 12px}.xai-hero b{font-size:15px}.xai-hero p{margin:6px 0 10px;font-size:13px;opacity:.9}.xai-hero small{display:block;margin-top:8px;opacity:.65;font-size:11.5px}.xai-fam{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.xai-fam button{padding:10px 6px;border-radius:10px;border:1px solid rgba(240,180,41,.5);background:rgba(0,0,0,.25);color:inherit;font-weight:700;cursor:pointer}.xai-fam button:hover{background:#f0b429;color:#1b1406}@media(max-width:520px){.xai-fam{grid-template-columns:1fr 1fr}}#xai-adv{margin:4px 0 8px}#xai-adv>summary{cursor:pointer;opacity:.85;margin:6px 0}#xai-ov{position:fixed;inset:0;z-index:2147482000;background:rgba(0,0,0,.65);display:flex;align-items:center;justify-content:center;font:13px "Segoe UI",Tahoma,sans-serif;color:#eee}#xai-box{background:#26262b;border:1px solid #444;border-radius:12px;width:min(760px,94vw);max-height:90vh;overflow:auto;padding:18px 20px;box-shadow:0 10px 40px rgba(0,0,0,.6)}#xai-box h3{margin:0 0 4px;display:flex;justify-content:space-between;font-size:17px}#xai-box h3 span{cursor:pointer;color:#999}#xai-box .sub{color:#aaa;margin:0 0 12px;line-height:1.5}#xai-box label{display:flex;flex-direction:column;gap:4px;margin:8px 0;font-size:11px;color:#999}#xai-box input,#xai-box select{font:13px "Segoe UI",sans-serif;background:#3a3a40;color:#fff;border:1px solid #555;border-radius:6px;padding:8px 10px;text-transform:none;letter-spacing:0}#xai-box .row{display:flex;gap:8px;align-items:flex-end}#xai-box .row>*{flex:1}#xai-box .tuto{background:#1e1e22;border:1px solid #3a3a40;border-left:4px solid rgb(240,179,120);border-radius:8px;padding:10px 14px;margin:10px 0}#xai-box .tuto ol{margin:6px 0;padding-left:20px;line-height:1.6}#xai-box .tuto a{color:rgb(240,179,120)}#xai-box code{background:#333;padding:1px 5px;border-radius:4px;font-size:12px}#xai-box .note{color:#bbb;font-size:12px;margin:6px 0 0}#xai-box .acts{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;margin-top:12px}#xai-box button{font:600 13px "Segoe UI",sans-serif;color:#fff;background:#3a3a40;border:1px solid #555;border-radius:8px;padding:8px 14px;cursor:pointer}#xai-box button.ok{background:rgba(240,179,120,.35);border-color:rgb(240,179,120)}#xai-box button:hover{border-color:rgb(240,179,120)}#xai-st{margin-top:8px;min-height:18px;font-size:12.5px}#xai-st.ok{color:#81c784}#xai-st.ko{color:#ef9a9a}#xai-box details{margin-top:10px;color:#bbb}#xai-box details li{margin:3px 0;line-height:1.5}#xai-gus{border:1px solid #444;border-radius:14px;padding:14px;margin:0 0 12px}#xai-gus b{font-size:15px}#xai-gus p{margin:6px 0 10px;line-height:1.5;color:#ccc}#xai-gus p:last-child{margin-bottom:0}#xai-gus form{display:flex;gap:8px;flex-wrap:wrap;align-items:flex-end}#xai-gus form label{margin:0;font-size:12px;color:#bbb}#xai-gus input{width:9.5em;font-size:18px;letter-spacing:.18em;font-variant-numeric:tabular-nums}#xai-gus .ko{color:#ef9a9a}#xai-gus button{min-height:40px;margin-right:8px}#xai-gus form button{margin:0}#xai-gus input{box-sizing:border-box;height:40px}@media(prefers-reduced-motion:no-preference){#xai-gus button{transition:border-color .15s}}'; document.head.appendChild(st); }
        const c = load(); let p = c.p || 'gemini';
        const ov = document.createElement('div'); ov.id = 'xai-ov'; document.body.appendChild(ov);
        const render = () => {
            const d = P[p];
            ov.innerHTML = '<div id="xai-box" role="dialog"><h3>🤖 Connexion IA<span data-x title="Fermer">✕</span></h3><p class="sub">Les fonctions IA de la SUITE XIII (synoptique, plan ou conducteur à partir d\'une phrase, projet à partir d\'un brief, relecture avant tournage, assistant…) peuvent utiliser <b>le service IA de votre choix</b>. Sur claude.ai elles marchent sans réglage ; ailleurs (Netlify, fichier local), branchez ici votre propre clé. Réglage commun à tous les outils de la suite.</p>' +
                (() => { const on = c.p === 'openrouter' && c.keys.openrouter; return '<div class="xai-hero"><b>' + (on ? '✅ IA connectée' : '🔐 Connectez votre IA en un clic') + '</b><p>' + (on ? 'Modèle actuel : <code>' + esc(c.models.openrouter || 'openrouter/auto') + '</code>. Changez de famille à tout moment :' : 'Choisissez votre IA, connectez-vous avec un compte (Google, e-mail…) : aucune clé à copier. Un seul compte donne accès à Claude, Gemini et ChatGPT (quelques euros de crédit). 🆓 Gratuit : modèles gratuits, sans carte bancaire, avec un nombre de demandes limité par jour.') + '</p><div class="xai-fam">' + [['claude', 'Claude', '🟠'], ['gemini', 'Gemini', '🔷'], ['chatgpt', 'ChatGPT', '🟢'], ['free', 'Gratuit', '🆓']].map(f => '<button data-fam="' + f[0] + '">' + f[2] + ' ' + f[1] + '</button>').join('') + '</div><small>Connexion sécurisée via OpenRouter : votre compte, votre crédit ; la clé reste dans ce navigateur.</small></div>'; })() +
                '<div id="xai-gus" aria-live="polite"></div>' +
                '<details id="xai-adv"' + (p && c.p && p !== 'openrouter' && !(p === 'gustave' && c.p === 'gustave') ? ' open' : '') + '><summary>⚙️ Avancé : utiliser ma propre clé API (Anthropic, Google AI Studio, OpenAI, Mistral, IA locale…)</summary>' +
                '<label>Service<select id="xai-p">' + ORDER.map(k => '<option value="' + k + '"' + (k === p ? ' selected' : '') + '>' + esc(P[k].n) + '</option>').join('') + '</select></label>' +
                '<div class="tuto"><b>Comment obtenir l\'accès · ' + esc(d.n) + '</b><ol>' + d.tuto.map(t => '<li>' + t + '</li>').join('') + '</ol>' + (d.note ? '<p class="note">💡 ' + d.note + '</p>' : '') + (d.vision ? '' : '<p class="note">⚠️ Ce service ne lit pas les images.</p>') + '</div>' +
                (d.editUrl ? '<label>Adresse de l\'API<input id="xai-u" value="' + esc(c.urls[p] || d.url) + '" placeholder="https://…/v1/chat/completions"></label>' : '') +
                (d.pair ? '</details>' : '<div class="row">' + (d.nokey ? '' : '<label>Clé API<input id="xai-k" type="password" autocomplete="off" placeholder="' + esc(d.ph) + '" value="' + esc(c.keys[p] || '') + '"></label>') +
                '<label>Modèle<input id="xai-m" list="xai-ml" value="' + esc(c.models[p] || (d.models[0] && d.models[0][0]) || '') + '" placeholder="nom exact du modèle"><datalist id="xai-ml">' + d.models.map(m => '<option value="' + esc(m[0]) + '">' + esc(m[1]) + '</option>').join('') + '</datalist></label></div>' +
                '<p class="note">Modèles suggérés : ' + (d.models.map(m => '<code>' + esc(m[0]) + '</code> ' + esc(m[1].split(/ (?:—|·|:) /)[1] || '')).join(' · ') || '—') + '. Vous pouvez taper le nom de tout modèle plus récent proposé par le service.</p>' +
                '<p><button data-detect>🔄 Détecter les modèles disponibles</button></p></details>') +
                '<div id="xai-st"></div>' +
                '<details><summary>🔒 Conseils pour une connexion dans les meilleures conditions</summary><ul><li><b>Votre clé reste dans ce navigateur</b> (aucun serveur SUITE XIII) et n\'est envoyée qu\'au service choisi. Sur un ordinateur partagé, effacez-la après usage.</li><li>Fixez un <b>plafond de dépenses</b> dans la console du service (Billing / Limits) et créez une clé dédiée « SUITE XIII » que vous pourrez révoquer.</li><li>Pour lire des <b>croquis et photos</b>, choisissez un modèle qui lit les images (Claude, Gemini, GPT-6, Mistral Large, DeepSeek Flash, Qwen-VL en local).</li><li>Pour des <b>données confidentielles</b> (contrats, contacts), préférez une offre payante (non utilisée pour l\'entraînement) ou Ollama en local.</li><li>Si un service refuse la connexion depuis le navigateur, passez par OpenRouter (compatible avec tous les grands modèles).</li><li>Cliquez sur <b>Tester</b> après chaque changement : la réponse confirme clé, modèle et accès réseau.</li></ul></details>' +
                '<div class="acts"><button data-clear>Effacer la clé</button><button data-off>Désactiver</button><button data-test>🔌 Tester</button><button class="ok" data-save>Enregistrer</button></div></div>';
            ov.querySelectorAll('[data-fam]').forEach(b => b.onclick = async () => { const f = b.dataset.fam; if (c.p === 'openrouter' && c.keys.openrouter) { st('Recherche du meilleur modèle ' + b.textContent.trim() + '…', ''); try { c.models.openrouter = await bestModel(Object.assign({}, cur() || {}, { id: 'openrouter', d: P.openrouter, key: c.keys.openrouter, url: P.openrouter.url }), f); save(c); render(); st('✅ ' + label(), 'ok'); } catch (e) { st('❌ Liste des modèles injoignable.', 'ko'); } } else { grab(); save(c); login(f); } });
            const dt = ov.querySelector('[data-detect]'); if (dt) dt.onclick = async () => { grab(); const x = { id: p, d: P[p], key: (c.keys[p] || '').trim(), url: (P[p].editUrl && c.urls[p]) || P[p].url, model: c.models[p] || '' }; st('Recherche des modèles…', ''); try { const L = await listModels(x), best = await bestModel(x); const dl = ov.querySelector('#xai-ml'); if (dl) dl.innerHTML = L.slice(0, 80).map(m => '<option value="' + esc(m) + '">').join(''); const m = ov.querySelector('#xai-m'); if (m && best) m.value = best; st('✅ ' + L.length + XN(L.length, ' modèle(s) trouvé(s) : sélectionné : <code>') + esc(best) + '</code>', 'ok'); } catch (e) { st('❌ Impossible de lister les modèles : vérifiez la clé.', 'ko'); } };
            ov.querySelector('[data-x]').onclick = close; ov.onclick = e => { if (e.target === ov) close(); };
            ov.querySelector('#xai-p').onchange = e => { grab(); p = e.target.value; render(); };
            ov.querySelector('[data-save]').onclick = () => { grab(); if (P[p].pair && !c.keys[p]) return st('Associez d’abord GUSTAVE, dans l’encadré plus haut.', 'ko'); c.p = p; if (save(c)) { st('✅ Enregistré : ' + label(), 'ok'); setTimeout(close, 700); } else st('Mémoire du navigateur saturée.', 'ko'); };
            ov.querySelector('[data-clear]').onclick = () => { if (P[p].pair) { off(); return; } delete c.keys[p]; const k = ov.querySelector('#xai-k'); if (k) k.value = ''; save(c); st('Clé effacée.', 'ok'); };
            ov.querySelector('[data-off]').onclick = () => { c.p = ''; save(c); st('IA personnelle désactivée.', 'ok'); };
            ov.querySelector('[data-test]').onclick = async () => {
                grab(); if (P[p].pair && !c.keys[p]) return st('Associez d’abord GUSTAVE, dans l’encadré plus haut.', 'ko'); const saved = load(); c.p = p; save(c); st('Test en cours…', '');
                try { const t = await ask('Réponds uniquement par le mot : OK'); st('✅ Connexion réussie avec ' + label() + ' · réponse : « ' + esc(t.trim().slice(0, 40)) + ' »', 'ok'); }
                catch (e) { save(saved); st('❌ ' + esc(e.message === 'NO_AI' ? 'Renseignez la clé et le modèle.' : e.message), 'ko'); }
            };
            draw();
        };
        // encadré GUSTAVE : cherche, trouvé, code à recopier, associé
        let g = { k: 'attente' };
        const draw = () => {
            const e = ov.querySelector('#xai-gus'); if (!e) return; if (phone()) { e.hidden = true; return; }
            const on = c.p === 'gustave' && c.keys.gustave, why = g.err ? '<p class="ko" role="alert">' + esc(g.err) + '</p>' : '';
            const T = {
                attente: ['GUSTAVE, sur cet ordinateur', 'Recherche…', ''],
                demande: ['GUSTAVE, sur cet ordinateur', 'L’assistant installé sur votre PC. Gratuit, sans clé, et rien ne part sur Internet. Chrome vous demandera l’accès aux applications de cet appareil : acceptez.', '<button data-g="cherche">Chercher GUSTAVE</button>'],
                refuse: ['GUSTAVE, sur cet ordinateur', 'Le navigateur bloque l’accès. Cliquez sur l’icône à gauche de l’adresse du site, autorisez l’accès aux applications de cet appareil, puis cherchez de nouveau.', '<button data-g="cherche">Chercher GUSTAVE</button>'],
                absent: ['GUSTAVE, sur cet ordinateur', 'Il ne répond pas ici. Il est livré avec OS XIII ; la version Windows arrive. S’il est installé, attendez une minute après l’ouverture de session.', '<button data-g="cherche">Chercher de nouveau</button>'],
                trouve: ['GUSTAVE est sur cet ordinateur', 'Associez-le à la Suite : un code va s’afficher sur votre écran, hors de cette page.', '<button class="ok" data-g="code">Afficher le code</button>'],
                code: ['Recopiez le code', 'Il vient d’apparaître dans un message de GUSTAVE, sur cet ordinateur. Il est valable trois minutes.', '<form><label for="xai-code">Code à six chiffres<input id="xai-code" inputmode="numeric" autocomplete="off" maxlength="7" required></label><button class="ok">Associer</button><button type="button" data-g="code">Nouveau code</button></form>'],
                lie: [on ? 'GUSTAVE répond dans la Suite' : 'GUSTAVE est associé', (g.d && g.d.pret ? 'Modèle : ' + esc(g.d.modele || 'local') + '. Il répond à vos questions, sans accès à vos fichiers ni à votre PC.' : esc(g.d && g.d.message || 'Il se prépare.')), (on ? '' : '<button class="ok" data-g="utiliser">Utiliser GUSTAVE</button>') + '<button data-g="off">Dissocier</button>']
            }[g.k];
            e.innerHTML = '<b>' + T[0] + '</b><p>' + T[1] + '</p>' + why + T[2];
            e.querySelectorAll('[data-g]').forEach(b => b.onclick = () => GO[b.dataset.g]());
            const f = e.querySelector('form'); if (f) { f.querySelector('input').focus(); f.onsubmit = async ev => { ev.preventDefault(); const v = f.querySelector('input').value; try { const j = await gus('associer', { demande: g.id, code: v }); c.keys.gustave = j.jeton; GO.utiliser(); await find(); } catch (x) { set('code', { id: g.id, err: say(x) }); } }; }
        };
        const set = (k, o) => { g = Object.assign({ k }, o); draw(); }, say = x => x instanceof TypeError || x.name === 'AbortError' ? 'GUSTAVE ne répond plus. Cherchez-le de nouveau.' : x.message;
        const find = async () => {
            set('attente'); let d; try { d = await gus('etat'); } catch (x) { return set((await gusPerm()) === 'denied' ? 'refuse' : 'absent'); }
            if (!d || d.nom !== 'GUSTAVE') return set('absent'); set(d.associe ? 'lie' : 'trouve', { d });
        };
        const off = async () => { try { await gus('dissocier', {}); } catch (x) { } delete c.keys.gustave; if (c.p === 'gustave') c.p = ''; save(c); if (p === 'gustave') p = 'gemini'; render(); st('GUSTAVE n’est plus associé à ce navigateur.', 'ok'); find(); };
        const GO = {
            cherche: find, off,
            code: async () => { try { const j = await gus('code', {}); set('code', { id: j.demande }); } catch (x) { set(g.k, Object.assign({}, g, { err: say(x) })); } },
            utiliser: () => { c.p = p = 'gustave'; save(c); render(); st('GUSTAVE est prêt dans toute la Suite.', 'ok'); }
        };
        const grab = () => { const k = ov.querySelector('#xai-k'), m = ov.querySelector('#xai-m'), u = ov.querySelector('#xai-u'); if (k) { if (k.value.trim()) c.keys[p] = k.value.trim(); } if (m) c.models[p] = m.value.trim(); if (u) c.urls[p] = u.value.trim(); };
        const st = (t, k) => { const e = ov.querySelector('#xai-st'); if (e) { e.innerHTML = t; e.className = k || ''; } };
        function close() { ov.remove(); if (typeof onDone === 'function') onDone(configured()); }
        render(); if (!phone()) gusPerm().then(s => s === 'granted' ? find() : set(s === 'denied' ? 'refuse' : 'demande'));
    }
    return { PROVIDERS: P, configured, label, canSee, ask, json, openSettings, config: load, login, listModels, bestModel };
})();
