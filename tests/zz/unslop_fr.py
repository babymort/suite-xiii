#!/usr/bin/env python3
# Audit des textes de la suite selon les catégories d'unslop (taboo-phrases.md), adaptées au français.
import json, glob, re, collections, os
EMO = re.compile('[\U0001F300-\U0001FAFF☀-➿⬀-⯿\U0001F000-\U0001F2FF]')
CAT = {
 'Tiret cadratin « — » (ponctuation IA n°1)': re.compile(r'\s—\s'),
 'Flèches « → » dans les phrases': re.compile(r'\S\s?→\s?\S'),
 'Langage promotionnel': re.compile(r"\b(en un (seul )?clic|tout-en-un|puissant|intelligent(e)?s?|parfait(e|ement)?|idéal(e)?|magique|instantanément|en quelques secondes|sans effort|ultime|incroyable|révolutionn\w+|clé en main|sans prise de tête|de A à Z|haut de gamme|professionnel(le)?s? de|nouvelle génération)\b", re.I),
 'Adverbes de remplissage': re.compile(r"\b(simplement|facilement|automatiquement|directement|rapidement|vraiment|totalement|entièrement|tout simplement)\b", re.I),
 'Méta-commentaire / mise en scène': re.compile(r"\b(astuce|bon à savoir|n'oubliez pas|notez que|il est important|à noter|pro tip|le saviez-vous)\b", re.I),
 'Anglicismes dans une interface française': re.compile(r"\b(dashboard|checklist|widgets?|setup|workflow|preview|template|tips?|live|feedback|best-of|drag|drop|upload|download|tracking|planning board|call ?sheet|pitch|rush(es)?)\b", re.I),
 "Points d'exclamation": re.compile(r'\w\s?!'),
 'Parenthèses de précaution': re.compile(r"\((conseillé|recommandé|facultatif|optionnel|indicatif|si besoin|au choix)[^)]*\)", re.I),
 'Séparateurs « · » en série (3 et plus)': re.compile(r'(?:[^·\n]{1,40}·){3,}'),
}
tot = collections.Counter(); ex = collections.defaultdict(list); per = {}; longtips = []; emoji_lines = 0; lines_n = 0
for f in sorted(glob.glob('/tmp/zz/txt/*.json')):
    a = os.path.basename(f)[:-5]; d = json.load(open(f))
    texts = d['body'].split('\n') + d['titles'] + d['ph'] + [l['txt'] for l in d['layers']]
    texts = [t.strip() for t in texts if t.strip()]
    c = collections.Counter()
    for t in texts:
        lines_n += 1
        if EMO.search(t[:3]): emoji_lines += 1
        for k, r in CAT.items():
            n = len(r.findall(t))
            if n: c[k] += n; tot[k] += n; (len(ex[k]) < 40) and ex[k].append((a, t[:150]))
    for t in d['titles']:
        if len(t) > 160: longtips.append((a, len(t), t[:170]))
    per[a] = c
print('Lignes de texte analysées :', lines_n, '· commençant par un émoji :', emoji_lines, f'({100*emoji_lines//max(lines_n,1)} %)')
for k, n in tot.most_common(): print(f'{n:6d}  {k}')
print('\nOutils les plus chargés (tirets + flèches + promo + remplissage) :')
score = {a: c['Tiret cadratin « — » (ponctuation IA n°1)'] + c['Flèches « → » dans les phrases'] + 3*c['Langage promotionnel'] + c['Adverbes de remplissage'] for a, c in per.items()}
for a, s in sorted(score.items(), key=lambda x: -x[1])[:10]: print(f'  {a:12s} {s}')
print('\nInfobulles de plus de 160 caractères :', len(longtips))
for a, n, t in sorted(longtips, key=lambda x: -x[1])[:8]: print(f'  {a} ({n}) {t}')
json.dump({'tot': tot, 'ex': ex, 'per': {a: dict(c) for a, c in per.items()}, 'longtips': longtips, 'emoji': [emoji_lines, lines_n]}, open('/tmp/zz/txt/_audit.json', 'w'), ensure_ascii=False, indent=0)
for k in ['Langage promotionnel', 'Anglicismes dans une interface française', 'Méta-commentaire / mise en scène', "Points d'exclamation"]:
    print('\n== ' + k); [print('  ', a, '|', t) for a, t in ex[k][:10]]
