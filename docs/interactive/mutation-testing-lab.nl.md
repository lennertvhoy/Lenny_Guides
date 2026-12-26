---
title: "Merken je tests dat er een bestelling ontbreekt?"
description: "Spoor met mutatietesten een ontbrekende bestelling op en aanvaard beide geldige manieren om aanhalingstekens te plaatsen."
lang: nl
---

# Merken je tests dat er een bestelling ontbreekt? { #interactief-labo-halen-je-tests-deze-fouten-eruit }

Bij de export moeten **alle bestellingen in dezelfde volgorde** blijven staan. Met één bestelling merk je niet dat het programma per klant alleen de laatste bewaart. Met welke invoer lukt dat wel?

Bij mutatietesten bouw je in elke kopie van het programma één fout in. De score telt hoeveel fouten je vindt. Een test telt alleen mee als hij beide geldige schrijfwijzen met aanhalingstekens aanvaardt.

[Probeer de tests](#mt-app). Je start met **Drie controles (3/8)**. Kies **Alleen de basistest (0/8)** en vink **#7** aan.

Een browser met JavaScript volstaat, zonder account of installatie. De matrix, de uitleg per fout en de exports zijn deels in het Engels.

??? info "Hoe de basistest werkt en hoe een geldig CSV-bestand eruitziet"
    De gegenereerde code schrijft de gegevens naar een bestand met komma’s als scheidingsteken (CSV). De basistest telt de rijen, maar krijgt alleen `1,ok` als invoer. Met `(7,a), (7,b)` zou hij de ontbrekende rij in versie M7 wél opmerken. Controle #7 kijkt ook na of beide waarden in de juiste volgorde staan.

    De score geeft aan hoeveel van de acht ingebouwde fouten je vindt in een programma dat gegevens uitvoert met komma’s als scheidingsteken (CSV). Elke versie met één fout heet een *mutant*. Als een geldige test de fout vindt, is de mutant uitgeschakeld. Anders overleeft hij.

    **Exporter-contract:** UTF-8, komma als scheidingsteken, `id,value`-kopregel, CRLF (`\r\n`) regeleinden, strikt tekstbehoud (inclusief gedecomponeerde Unicode **NFD**-vormen zoals `e` + combinerend accent `\u0301` voor `é`) en dubbele ID's toegestaan in invoervolgorde.

    - **Referentie A** zet aanhalingstekens minimaal (alleen rond velden met `,`, `"`, `\r` of `\n`, en verdubbelt `"` binnenin).
    - **Referentie B** zet aanhalingstekens rond elk veld onvoorwaardelijk (en verdubbelt ook `"` binnenin).

    Elke assertion draait eerst tegen **beide geldige referenties**. Elke check die Referentie A of Referentie B afkeurt, krijgt het label **bros fout-positief** en telt niet mee voor je mutatiescore.

<div class="mt-wrap" id="mt-app" role="region" aria-label="Mutation Testing Lab: Halen je tests deze fouten eruit?">

  <p class="mt-lesson" id="mt-restore" hidden></p>
  <div class="mt-presets-bar" role="group" aria-label="Testsuite-voorbeelden">
    <span class="mt-eyebrow">Kies je tests</span>
    <button type="button" class="mt-preset-btn" data-preset="naive" aria-pressed="false">Alleen de basistest (0/8)</button>
    <button type="button" class="mt-preset-btn" data-preset="partial" aria-pressed="true">Drie controles (3/8)</button>
    <button type="button" class="mt-preset-btn" data-preset="brittle" aria-pressed="false">Vergelijk elke byte</button>
    <button type="button" class="mt-preset-btn" data-preset="full" aria-pressed="false">Alle acht controles (8/8)</button>
    <button type="button" class="mt-pred-switch" id="mt-pred-toggle" role="switch" aria-checked="false">
      <span class="mt-pred-dot" aria-hidden="true"></span>
      <span>Voorspelmodus</span>
    </button>
    <p class="mt-preset-caption" id="mt-preset-caption" aria-live="polite"></p>
    <button type="button" class="mt-jump" id="mt-to-duplicate" hidden>Ga naar controle #7</button>
  </div>

  <div class="mt-pred-panel" id="mt-pred-panel" hidden>
    <div class="mt-practice" role="group" aria-labelledby="mt-practice-title">
      <strong id="mt-practice-title" class="li-heading">Oefen met M2</strong>
      <p class="mt-lesson">Probeer M2 te vinden voor je alle controles kiest. M2 verdubbelt alleen het eerste rechte dubbele aanhalingsteken. Typ één veld zoals je het wil lezen, zonder CSV-opmaak.</p>
      <p class="mt-lesson" id="mt-practice-rule">Met dit veld test je M2 apart. Je voorspellingen en je score blijven gelijk. Vink controle #2 aan om aanhalingstekens mee te testen.</p>
      <label class="mt-lesson" for="mt-quote-field">Je verzonnen veld voor M2</label>
      <input id="mt-quote-field" type="text" autocomplete="off" spellcheck="false" aria-describedby="mt-practice-rule mt-quote-result">
      <p class="mt-lesson" id="mt-quote-result" aria-live="polite"></p>
    </div>

    <span class="mt-pred-title">Kies de fouten die je controles volgens jou zullen missen. Voer de tests uit en vergelijk.</span>
    <p class="mt-lesson">Begin met de drie controles. Kan een regeleinde een van zijn twee tekens verliezen? Bekijk na de test een foute voorspelling in de tabel.</p>
    <div class="mt-pred-grid" id="mt-pred-grid"></div>
    <div class="mt-pred-head">
      <button type="button" class="mt-pred-run-btn" id="mt-pred-run">Controleer mijn voorspellingen</button>
      <div class="mt-pred-score" id="mt-pred-score" aria-live="polite"></div>
    </div>
  </div>

  <strong class="li-heading">Resultaat van je tests</strong>
  <p class="mt-lesson">Elke fout telt één keer als een aangevinkte controle ze vindt en beide geldige versies aanvaardt. Je voorspellingen en het oefenveld tellen niet mee.</p>

  <div class="mt-kpis" aria-live="polite">
    <div class="mt-kpi" id="mt-kpi-kills" data-tone="warn">
      <span class="mt-kpi-label">Gevonden fouten</span>
      <span class="mt-kpi-val" id="mt-kpi-kills-val">&mdash;</span>
      <span class="mt-kpi-sub" id="mt-kpi-kills-sub">Alleen geldige semantische assertions</span>
    </div>
    <div class="mt-kpi" id="mt-kpi-surv" data-tone="danger">
      <span class="mt-kpi-label">Gemiste fouten</span>
      <span class="mt-kpi-val" id="mt-kpi-surv-val">&mdash;</span>
      <span class="mt-kpi-sub" id="mt-kpi-surv-sub">Bugs die ongemerkt door CI glippen</span>
    </div>
    <div class="mt-kpi" id="mt-kpi-fp" data-tone="good">
      <span class="mt-kpi-label">Fout-positieven</span>
      <span class="mt-kpi-val" id="mt-kpi-fp-val">0</span>
      <span class="mt-kpi-sub" id="mt-kpi-fp-sub">Uitgesloten checks die Ref A/B afkeuren</span>
    </div>
    <div class="mt-kpi" id="mt-kpi-ref" data-tone="good">
      <span class="mt-kpi-label">Geldige referenties</span>
      <span class="mt-kpi-val" id="mt-kpi-ref-val">2 / 2 PASS</span>
      <span class="mt-kpi-sub" id="mt-kpi-ref-sub">Ref A (minimaal) &amp; Ref B (alles quoten)</span>
    </div>
  </div>

  <div class="mt-banner" id="mt-banner" data-tone="warn" aria-live="polite">
    <span class="mt-banner-tag">LADEN</span>
    Schakel JavaScript in om de live mutatietestsuite in je browser te draaien, of bekijk de statische mutantenmatrix hieronder.
  </div>

  <div class="mt-workbench">
    <div class="mt-panel">
      <div class="mt-panel-head">
        <span class="mt-panel-title">Kies je controles (#1–#10)</span>
        <span class="mt-panel-sub">De basistest loopt altijd mee</span>
      </div>
      <p class="mt-lesson">Klant 7 plaatst twee bestellingen. In het bestand moet eerst <code>7,a</code> staan en dan <code>7,b</code>. Controle #7 kijkt beide rijen en hun volgorde na. M7 bewaart alleen de tweede bestelling.</p>
      <div class="mt-assert-list" id="mt-assert-list"></div>
      <output class="li-result" id="mt-check-total"></output>
      <button type="button" class="mt-jump" id="mt-back-to-run" hidden>Terug naar je voorspellingen</button>

      <div class="mt-custom-wrap" id="mt-custom-wrap" hidden>
        <div class="mt-custom-head">
          <label for="mt-custom-csv">#9 Eigen CSV-bestand · evenveel kolommen per rij</label>
          <label class="mt-file-label">
            Laad lokaal .csv-bestand
            <input type="file" accept=".csv,text/csv" class="mt-file-input" id="mt-custom-file">
          </label>
        </div>
        <p class="mt-lesson">Gebruik verzonnen gegevens. De link deelt je controles en de gekozen rij. Rapporten bevatten de resultaten. Je tekst en bestandsnaam blijven hier. Als je gegevens invoert of laadt, slaat de link #9 over en kan de score veranderen. Gebruik het verzonnen voorbeeld om dezelfde test te delen.</p>
        <button type="button" class="mt-preset-btn" id="mt-example">Vul het verzonnen voorbeeld in</button>
        <textarea class="mt-custom-area" autocomplete="off" id="mt-custom-csv" spellcheck="false" aria-label="Eigen rechthoekige CSV-invoer"></textarea>
        <p class="mt-lesson" id="mt-custom-result" aria-live="polite"></p>
        <p class="mt-custom-err" id="mt-custom-err" hidden aria-live="polite"></p>
      </div>
    </div>

    <div class="mt-matrix-card">
      <div class="mt-panel-head">
        <span class="mt-panel-title">Live vangstmatrix (klik op een rij of cel om te inspecteren)</span>
        <span class="mt-panel-sub">Onafhankelijke strikte RFC-4180-parser</span>
      </div>
      <div class="mt-matrix-nav">
        <button type="button" class="mt-preset-btn" data-matrix-start aria-controls="mt-matrix-svg">← Resultaten</button>
        <button type="button" class="mt-preset-btn" data-matrix-shift="-1" aria-controls="mt-matrix-svg">← Vorige</button>
        <button type="button" class="mt-preset-btn" data-matrix-shift="1" aria-controls="mt-matrix-svg">Volgende →</button>
      </div>
      <div class="mt-svg-scroll" tabindex="0" role="region" aria-label="Schuif naar de controles 1 tot 10">
        <svg id="mt-matrix-svg" class="mt-matrix-svg" role="group" aria-label="Vangstmatrix voor mutatietesten"></svg>
      </div>
      <div class="mt-matrix-legend" aria-hidden="true">
        <span><span class="mt-pill mt-pill--good">OK</span> Geldige referentie geslaagd</span>
        <span><span class="mt-pill mt-pill--good">KILL</span> Mutant gevangen door geldige check</span>
        <span><span class="mt-pill mt-pill--danger">PASS</span> Mutant overleefde check</span>
        <span><span class="mt-pill mt-pill--warn">EXCL</span> Uitgesloten broze assertion</span>
        <span><span class="mt-pill mt-pill--danger">FP!</span> Geldige Ref A/B afgekeurd</span>
        <span><strong>SMK</strong> = basisrooktest</span>
      </div>
    </div>
  </div>

  <div class="mt-inspector-card" id="mt-inspector" aria-live="polite"></div>

  <p class="mt-lesson" id="mt-privacy" aria-live="polite"></p>
  <div class="li-toolbar" role="toolbar" aria-label="Experiment delen en bewijs exporteren" style="margin-top: 1rem;">
    <div class="li-toolbar-group">
      <span class="li-toolbar-label">Delen &amp; Export</span>
      <button type="button" class="li-btn li-btn--primary" id="mt-share-btn">Kopieer deelbare link</button>
      <button type="button" class="li-btn" id="mt-reset-btn">Standaardwaarden</button>
    </div>
    <div class="li-toolbar-group">
      <button type="button" class="li-btn" id="mt-export-md">Kopieer Markdown</button>
      <button type="button" class="li-btn" id="mt-export-json">Exporteer JSON</button>
      <button type="button" class="li-btn" id="mt-export-csv">Exporteer CSV</button>
      <span class="li-status" id="mt-toolbar-status" aria-live="polite"></span>
    </div>
  </div>

</div>

Voeg je alleen controle #7 toe, dan betekent **1/8** dat je de ontbrekende bestelling hebt gevonden. De zeven andere fouten blijven onopgemerkt.

<noscript markdown="1">
<div class="admonition info">
<p class="admonition-title">Statische referentiematrix (JavaScript uitgeschakeld)</p>
<p>Elke mutant hieronder slaagt voor een naïeve controle op de kopregel <code>id,value</code> en het aantal rijen, terwijl hij faalt op de gerichte semantische assertion. Assertion #10 (Exacte bytes) keurt de geldige Referentie B af en wordt uitgesloten als bros fout-positief.</p>
</div>

| Code | Mutant | Ingebouwde fout | Gerichte semantische assertion | Naïeve rooktest |
| :--- | :--- | :--- | :--- | :--- |
| **M1** | Komma-lek | Slaat aanhalingstekens over bij komma's | #1 `a,b` blijft in één cel | Overleefd |
| **M2** | Eerste escape | Verdubbelt alleen de eerste `"` in plaats van alle | #2 `a"b"c` overleeft heen en weer parsen | Overleefd |
| **M3** | Regeleinde-vouw | Normaliseert ingebedde `\r\n` naar `\n` | #3 `a\r\nb` behoudt beide bytes | Overleefd |
| **M4** | Staartverlies | Laat leeg laatste veld vallen | #4 `7,` houdt 2 cellen (`"7"`, `""`) | Overleefd |
| **M5** | Numerieke ID | Zet cijferteksten om naar gehele getallen (`"007"` → `"7"`) | #5 `007` blijft string `"007"` | Overleefd |
| **M6** | Stille trim | Stript omliggende spaties (`" x "` → `"x"`) | #6 ` x ` behoudt beide spaties | Overleefd |
| **M7** | Sleutelbotsing | Groepeert rijen op `id` en overschrijft eerdere duplicaten | #7 `(7,a),(7,b)` blijven in volgorde bestaan | Overleefd |
| **M8** | Unicode-verschuiving | Past NFC-normalisatie toe op gedecomponeerde tekst | #8 `e\u0301` blijft gedecomponeerd | Overleefd |
</noscript>


---

## Wanneer zijn twee verschillende bestanden allebei juist? { #brittleness }

Moeten de waarden en de volgorde van de rijen bewaard blijven? Dan kan een vergelijking byte per byte een geldig bestand afkeuren. Kies **Vergelijk elke byte** of vink **#10 Exacte bytes** aan. Waar verwacht de test aanhalingstekens?

- **Referentie A** schrijft `id,value\r\n1,alpha\r\n2,"a,b"\r\n`.
- **Referentie B** schrijft `"id","value"\r\n"1","alpha"\r\n"2","a,b"\r\n`.

Beide uitvoerbestanden parsen onder strikt RFC-4180 naar exact dezelfde matrix `[["id","value"], ["1","alpha"], ["2","a,b"]]`. Toch faalt een snapshot-test op `Exacte bytes` meteen op Referentie B. In echte repositories, en zeker wanneer AI-agents zowel de code als de tests in dezelfde sessie schrijven, veroorzaken byte-vaste snapshots twee tegengestelde risico's:

1. **Fout-positieven bij geldige refactors:** Overschakelen naar een andere library, ander aanhalingstekensbeleid of een andere JSON-sleutelvolgorde laat CI rood uitslaan terwijl het gedrag identiek blijft.
2. **Gecorreleerde blinde vlekken:** Als de test alleen spiegelt hoe de auteur toevallig één normaal voorbeeld uitschreef, keurt hij geldige alternatieven af terwijl stille datacorruptie er gewoon doorheen glipt.

Lees de uitvoer met een onafhankelijk programma. Controleer het aantal velden, de exacte tekst, de tekencodering en de volgorde. Test beide geldige manieren om aanhalingstekens te plaatsen.

**Maken spaties een verschil?** Een programma leest `[1,2]` en `[1, 2]` als dezelfde lijst. Mag het tweede bestand dan doorgaan voor een exacte kopie van een ondertekend origineel?

??? tip "Controleer je antwoord"
    Vergelijk de ingelezen waarden voor de lijst. Als de handtekening de oorspronkelijke bytes dekt, moet elke byte gelijk blijven, ook een spatie. In een CSV-veld kan een spatie de waarde veranderen. Probeer #6.

---

## Welke fouten mist de basistest? { #survivors }

Je merkt een fout pas op als de invoer ze uitlokt en de test het resultaat controleert. Alle acht versies met een fout (`M1` tot en met `M8`) slagen voor de controle van de kopregel en het aantal rijen bij `1,ok`. Kies **Alleen de basistest (0/8)** of zet de **Voorspelmodus** aan. Voeg de controles één voor één toe en kijk welke fouten de gebruiker nog zou tegenkomen.

- **Stil dataverlies (`M4`, `M7`):** Lege eindvelden verdwijnen en dubbele sleutels overschrijven eerdere rijen zonder enige foutmelding.
- **Stille type- of coderingsverschuiving (`M5`, `M6`, `M8`):** Voorloopnullen in postcodes of ID's (`"007"`), betekenisvolle spaties (`" x "`) en gedecomponeerde Unicode (`e\u0301`) veranderen geruisloos tenzij assertions strikte stringidentiteit controleren.
- **Beschadigde vervolgsystemen (`M1`, `M2`, `M3`):** Ongequote komma's verschuiven kolommen, half ontsnapte aanhalingstekens breken strikte parsers en samengevouwen CRLF-tekens veranderen controlesommen in meerregelige velden.

Zowel bij **klassikale beoordelingen** als in **software-ontwikkeling met AI** betekent "alle tests zijn geslaagd" pas iets naast de vraag: ***welke concrete fouten zouden deze suite rood hebben gemaakt?*** Gemiste fouten tellen maakt van vaag vertrouwen een toetsbare score.

## Verder lezen

De eerste test miste een rij omdat het voorbeeld maar één nummer bevatte. [Lees hoe twee controles dezelfde fout kunnen missen](../prompts/correlated-verifier-problem.md).

- [Zeven echte faalpatronen bij AI-agents](../prompts/agent-failure-modes.md): waarom gecorreleerde zelfcontrole vals groen oplevert.
- [Context-Burn & Quota Simulator](context-burn-simulator.md): de kostprijs van verificatie en consultatie meten.
