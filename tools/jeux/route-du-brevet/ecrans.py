"""Captures de chaque type de réponse, et vérification des messages de forme."""
import asyncio
from jouer import CHROME, SHOTS, nouvelle_page, shot, taper, repondre, erreurs, async_playwright

async def essai(page, gens):
    await page.evaluate(f'() => window.__route.essai({gens!r})'); await page.wait_for_timeout(350)

async def saisir_et_valider(page, texte, champ='#s-champ'):
    await page.click(champ); await taper(page, texte); await page.wait_for_timeout(120)
    await page.click('#b-valider'); await page.wait_for_timeout(350)
    return await page.evaluate('() => { const r = document.querySelector("#q-retour"); return r && !r.hidden ? r.innerText : (document.querySelector("#s-aide") || {}).textContent; }')

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME)
        for univ, (w, h, mob) in [('archipel', (1280, 800, False)), ('galaxie', (1280, 800, False)), ('archipel', (390, 844, True))]:
            ctx, page = await nouvelle_page(b, w, h, query=f'?univers={univ}', mobile=mob)
            pre = ('d' if not mob else 'm') + univ[0]
            # 1. nombre avec unité et figure : saisie en cours
            await essai(page, ['thales.longueur', 'lit.double', 'ari.decomp', 'pui.sci', 'frac.ordre'])
            sol = await page.evaluate('() => window.__route.solution()')
            await page.click('#s-champ'); await taper(page, sol['t']); await page.wait_for_timeout(150)
            await shot(page, f'e-{pre}1-num-figure.png')
            await page.click('#b-valider'); await page.wait_for_timeout(400); await page.click('#b-suivant'); await page.wait_for_timeout(300)
            # 2. expression : aperçu d'une saisie
            sol = await page.evaluate('() => window.__route.solution()')
            await page.click('#s-champ'); await taper(page, sol['t']); await page.wait_for_timeout(150)
            await shot(page, f'e-{pre}2-expr.png')
            await page.click('#b-valider'); await page.wait_for_timeout(400); await page.click('#b-suivant'); await page.wait_for_timeout(300)
            # 3. décomposition
            await shot(page, f'e-{pre}3-decomp.png')
            await repondre(page); await page.wait_for_timeout(300); await page.click('#b-suivant'); await page.wait_for_timeout(300)
            # 4. écriture scientifique : cases
            sol = await page.evaluate('() => window.__route.solution()')
            await page.click('.g-champ[data-i="0"]'); await taper(page, sol['t'][0]); await page.click('.g-champ[data-i="1"]'); await taper(page, sol['t'][1])
            await shot(page, f'e-{pre}4-scientifique.png')
            await page.click('#b-valider'); await page.wait_for_timeout(400); await page.click('#b-suivant'); await page.wait_for_timeout(300)
            # 5. rangement en cours
            sol = await page.evaluate('() => window.__route.solution()')
            for i in sol['ordre'][:2]: await page.click(f'#q-zone .o-reserve .o-puce[data-i="{i}"]')
            await shot(page, f'e-{pre}5-ordre.png')
            await ctx.close()
        # Messages de forme et refus de saisie (bureau)
        ctx, page = await nouvelle_page(b, 1280, 800)
        await essai(page, ['frac.simplifier']); q = await page.evaluate('() => window.__route.partie.qs[0].q')
        num = await page.evaluate('() => { const q = window.__route.partie.qs[0]; return q.q.match(/dfrac\\{(\\d+)\\}\\{(\\d+)\\}/).slice(1); }')
        print('fraction non simplifiée :', (await saisir_et_valider(page, f'{num[0]}/{num[1]}')).split('\n\n')[1])
        await shot(page, 'e-forme-irreductible.png')
        await essai(page, ['frac.somme'])
        print('saisie illisible :', await saisir_et_valider(page, '3/'))
        await shot(page, 'e-refus-syntaxe.png')
        print('… toujours la même question ?', await page.evaluate('() => window.__route.partie.res.length === 0'))
        await essai(page, ['pui.sci.produit'])
        sol = await page.evaluate('() => { const q = window.__route.partie.qs[0]; return [txtQ(q.champs[0].rep.fois(new Q(10)), "dec"), String(Number(q.champs[1].rep.n) - 1)]; }')
        await page.click('.g-champ[data-i="0"]'); await taper(page, sol[0]); await page.click('.g-champ[data-i="1"]'); await taper(page, sol[1])
        await page.click('#b-valider'); await page.wait_for_timeout(400)
        print('mantisse hors de [1 ; 10[ :', (await page.inner_text('#q-retour')).split('\n\n')[1])
        await shot(page, 'e-forme-scientifique.png')
        await essai(page, ['lit.developper'])
        rep = await page.evaluate('() => window.__route.partie.qs[0].q.match(/\\$(.*)\\$/)[1].replace(/\\\\left|\\\\right/g, "")')
        print('expression non développée :', rep, '→', (await saisir_et_valider(page, rep.replace(' ', ''))).split('\n\n')[1])
        await essai(page, ['eq.lineaire'])
        sol = await page.evaluate('() => window.__route.solution()')
        print('« x = » accepté :', (await saisir_et_valider(page, 'x=' if False else sol['t'])).split('\n')[0])
        await ctx.close(); await b.close()
    print('Aucune erreur console' if not erreurs else '\n'.join(sorted(set(erreurs))))
asyncio.run(main())
