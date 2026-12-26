---
title: Koppel Krita aan AI met Python
description: Test een kleine Pythonserver en ontdek hoe je je eigen penseelstreken behoudt als je een bewerking van een AI-assistent ongedaan maakt.
lang: nl
---

# Koppel Krita aan AI met Python { #gereedschapsbouw-python-mcp-bridge-zonder-externe-pakketten-krita-mcp-praktijkcase }

Je schildert in het tekenprogramma Krita over een aanpassing van je AI-assistent. Wat gebeurt er als je de assistent vraagt die aanpassing ongedaan te maken? [De koppeling met Krita](https://github.com/lennertvhoy/krita-mcp) [EN] controleert eerst of je intussen zelf iets hebt getekend.

**Probeer eerst het Pythonvoorbeeld.** Stuur `ping` en je krijgt `pong` terug. Python 3 en een terminal met Bash volstaan. Je hebt geen extra pakketten, account of tekenprogramma nodig. Je kan de server ook voor andere programma’s gebruiken.

**Voor de koppeling** heb je Linux, Git en Krita 6 met ondersteuning voor Pythonplug-ins (Qt6/PyQt6) nodig. Sluit Krita voor je `krita-mcp` installeert. Open Krita opnieuw en schakel `agent_bridge` in.

## Waar loopt het mis? { #probleem }

Met het **Model Context Protocol (MCP)** kan een AI-assistent functies van andere programma’s aanroepen. Veel voorbeelden gebruiken een ontwikkelpakket (SDK) voor Node.js of Python dat tientallen extra pakketten installeert. Sommige openen ook een netwerkpoort (TCP) op de eigen computer (`127.0.0.1`) of op alle netwerkinterfaces (`0.0.0.0`).

1. **De server start niet meer.** Na een Pythonupdate kan een virtuele omgeving dienst weigeren. Als twee servers tegelijk `state.tmp` hernoemen naar `state.json`, kan er ongemerkt een uitvallen.
2. **Ongedaan maken lukt niet.** Krita houdt de bewerkingen van `Node.setPixelData`, `setOpacity` en `Filter.apply` in Python niet bij voor `Ctrl+Z`. Scripts zonder beperkingen of open poorten kunnen meer toegang geven dan bedoeld.
3. **Overbodige uitleg.** In [faalpatroon 7](../prompts/agent-failure-modes.md#7-stale-gauges-20-mcp-schema-bloat-and-alert-fatigue) kreeg de assistent telkens de beschrijving van alle functies mee. Duizenden stukjes tekst (tokens) bleven ongebruikt, goed voor 20% van de invoer.

## Hoe praat Python met Krita? { #wat-in-de-praktijk-werkt }

Eén Pythonproces gebruikt alleen de standaardbibliotheek. Het leest verzoeken via de standaardinvoer en schrijft antwoorden naar de standaarduitvoer (samen `stdio`). **JSON-RPC 2.0** legt vast hoe je met een nummer of naam in gestructureerde tekst (JSON) elk antwoord aan het juiste verzoek koppelt.

De plug-in ontvangt opdrachten via een Unix-socket, een lokale verbinding waar alleen de eigenaar mag lezen en schrijven (`0600`). Hij houdt de bewerkingen bij en vergelijkt vóór het herstel controlewaarden van de pixels (SHA-1). De tests draaien apart met `Xvfb` (X Virtual Framebuffer, een virtueel scherm) en `bubblewrap` (een afgeschermde Linux-omgeving zonder beheerdersrechten).

```mermaid
flowchart LR
    CLI["MCP-client / Agent-CLI"] -->|"JSON-RPC 2.0 (stdio)"| MCP["krita_mcp.py (Python stdlib, ~2.700 regels)"]
    MCP -->|"JSON-regels (Unix-socket, chmod 0600)"| BRIDGE["agent_bridge (QLocalServer op Qt event loop)"]
    BRIDGE -->|"Sequentiële GUI-thread-acties + SHA-1 undo-logboek"| KRITA["Draaiend Krita 6-venster"]
```

Vijf technische grenzen houden `krita-mcp` voorspelbaar:

1. **Privé-Unix-socket met controle op actieve luisteraar:** `agent_bridge` bindt `$XDG_RUNTIME_DIR/krita-mcp.sock` (of `$KRITA_MCP_SOCKET`) met `QLocalServer.SocketOption.UserAccessOption` (`chmod 0600`). Voordat `bridge.py` een bestaand socketpad weghaalt, test het dat met `connect()`; bedient een levende instantie dat socket al, dan schakelt het nieuwe venster zijn bridge uit in plaats van het socket te kapen.
2. **Bewerkingen bijhouden en pixels controleren met SHA-1:** Omdat pixelbewerkingen in Krita 6 via Python `Ctrl+Z` omzeilen, maakt `agent_bridge` een momentopname van vervangen pixelgebieden (begrensd op **48 MB per bewerking**, **192 MB per document**) en eerdere eigenschappen. Bij `krita_undo` hasht hij het huidige gebied eerst met **SHA-1** voordat pixels worden teruggezet, zodat handmatige penseelstreken tussendoor nooit stilzwijgend worden overschreven.
3. **Vaste limieten en optionele scripting:** `rules.py` controleert regels langs beide kanten identiek: via symlinks opgeloste bestandspaden beperkt tot `$HOME` en `/tmp`, maximaal 16.384 px per zijde en 100 MP per document, 500 vormen / 20.000 punten per tekenaanroep, maximaal 1 MB JSON-lading, maximaal 2048 px bij `krita_view`-exports, een toegelaten lijst acties zonder afsluiten/sluiten/modale dialoogvensters en `krita_run_script` uitgeschakeld tenzij Krita start met `KRITA_MCP_ALLOW_SCRIPT=1`.
4. **`kritarc` niet aanpassen zolang Krita openstaat:** Krita overschrijft `~/.config/kritarc` bij afsluiten, dus `install.sh` controleert of Krita draait en laat `kritarc` met rust in plaats van wijzigingen weg te schrijven die bij sluiten weer verdwijnen.
5. **Slanke, afgebakende toolcatalogi:** Houd elke MCP-server op één domein (`26` `krita_*`-tools), kap te grote antwoorden af aan de bridge-grens en koppel desktop- en GUI-MCP's alleen aan sessies die effectief GUI-werk uitvoeren.

## De voorbeelden uitvoeren { #configuratie-en-commandos }

### Test de Pythonserver met ping { #minimaal-json-rpc-20-stdio-skelet-uit-de-standaardbibliotheek }

Bewaar dit Python 3-voorbeeld als `ping_server.py`. Het toont hoe je geldige JSON-verzoeken via de standaardinvoer verwerkt en via de standaarduitvoer beantwoordt. Je hebt geen tekenprogramma nodig.

```python
#!/usr/bin/env python3
import json, sys

TOOLS = [{"name": "ping", "description": "Verify bridge health", "inputSchema": {"type": "object", "properties": {}, "additionalProperties": False}}]

def handle(req):
    method, req_id = req.get("method"), req.get("id")
    if "id" not in req:
        return None  # notification
    if method == "initialize":
        return {"jsonrpc": "2.0", "id": req_id, "result": {"protocolVersion": "2024-11-05", "capabilities": {"tools": {}}, "serverInfo": {"name": "stdlib-mcp", "version": "0.1"}}}
    if method == "tools/list":
        return {"jsonrpc": "2.0", "id": req_id, "result": {"tools": TOOLS}}
    if method == "tools/call":
        params = req.get("params")
        if not isinstance(params, dict) or params.get("name") != "ping":
            return {"jsonrpc": "2.0", "id": req_id,
                    "error": {"code": -32602, "message": "Unknown tool"}}
        if params.get("arguments", {}) != {}:
            return {"jsonrpc": "2.0", "id": req_id,
                    "error": {"code": -32602, "message": "ping takes no arguments"}}
        return {"jsonrpc": "2.0", "id": req_id, "result": {"content": [{"type": "text", "text": "pong"}]}}
    return None if req_id is None else {"jsonrpc": "2.0", "id": req_id, "error": {"code": -32601, "message": "Method not found"}}

for line in sys.stdin:
    if not line.strip():
        continue
    resp = handle(json.loads(line))
    if resp is not None:
        sys.stdout.write(json.dumps(resp) + "\n")
        sys.stdout.flush()
```

```bash
python3 ping_server.py <<'JSON'
{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"ping","arguments":{}}}
{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"absent","arguments":{}}}
JSON
```

Alleen verzoek 1 geeft `pong`. Verzoek 2 behoudt zijn nummer en geeft `-32602` wegens ongeldige parameters. De methode is dezelfde. In `krita_mcp.py` zoekt `handle_call` de functie op en voert de bijbehorende controles uit vóór het contact met Krita. Bij een onbekende naam bevat het resultaat `isError`. Ook de plug-in controleert bewerkingen met `rules.py`.

### Installeer en test de koppeling met Krita { #krita-mcp-installeren-en-controleren }

Controleer de socket-bridge zonder ook maar één extern Python-pakket:

```bash
# Close Krita before installing.
git clone https://github.com/lennertvhoy/krita-mcp.git
cd krita-mcp

./install.sh --dry-run
./install.sh
# Restart Krita and enable agent_bridge before checking.
./krita-mcp --check
```

Minimale registratie in een MCP-client (`mcpServers` JSON):

```json
{
  "mcpServers": {
    "krita": {
      "command": "/path/to/krita-mcp/krita-mcp"
    }
  }
}
```

### Waar zoekt de starter naar programma’s? { #environment }

Niet-interactieve MCP-hosts (IDE-sidecars, grafische starters of systemd-services) laden zelden `~/.bashrc` of `~/.zshrc`, waardoor een server die in je eigen terminal werkt toch stilzwijgend kan falen bij het starten door een uitgeklede `PATH` of een ontbrekende `XDG_RUNTIME_DIR`.

<!-- check-procedure -->
- **Controle:** Vergelijk je interactieve shell-omgeving met een schone niet-interactieve start (`env -i HOME="$HOME" PATH="/usr/bin:/bin" XDG_RUNTIME_DIR="$XDG_RUNTIME_DIR" /path/to/krita-mcp/krita-mcp --check`).
- **Verwacht:** Beide opdrachten slagen en tonen de versie van Krita, de socket en de status.
- **Indien anders:** Vervang losse commandonamen (`python3`, `uvx`, `node`) in `mcpServers`-JSON door absolute paden, geef expliciete `env`-sleutels (`XDG_RUNTIME_DIR`, `KRITA_MCP_SOCKET`) mee in de clientregistratie en controleer of de eigenaar rechten `chmod 0600` op het socketpad heeft.

### Wat als je intussen zelf hebt getekend? { #concreet-json-rpc-20-berichtenverkeer-sha-1-herstelbewaking }

De berichten hieronder illustreren het conflict. De velden en waarden van het antwoord zijn fictief.

```json
// 1. Client -> krita_mcp.py (stdio)
{"jsonrpc":"2.0","id":14,"method":"tools/call","params":{"name":"krita_draw_shapes","arguments":{"layer":"Ink","shapes":[{"type":"rect","x":120,"y":80,"width":240,"height":120,"stroke":"#d9a441"}]}}}

// 2. krita_mcp.py -> Client (returns region SHA-1 snapshot ID)
{"jsonrpc":"2.0","id":14,"result":{"content":[{"type":"text","text":"{\"ok\":true,\"undo_id\":\"u-0014\",\"region_sha1\":\"9f2c8e1a4b7d...\",\"bytes_saved\":115200}"}]}}

// 3. If the human paints manually over that region before `krita_undo`, the SHA-1 guard refuses to clobber it:
{"jsonrpc":"2.0","id":15,"result":{"isError":true,"content":[{"type":"text","text":"UNDO_CONFLICT: region SHA-1 changed since u-0014 (expected 9f2c8e1a4b7d, found 41a0bc93e211). Refusing to overwrite manual edits."}]}}
```

### Test Krita op een virtueel scherm { #headless-ci-integratietests-met-xvfb-bubblewrap }

Krita 6.0.4 crasht met een segfault onder `QT_QPA_PLATFORM=offscreen` omdat het klembordobject van Qt tijdens het opstarten null is. Om echte end-to-end-tests in CI te draaien zonder de lopende Krita-sessie of `~/.config` op de host aan te raken, isoleert `tests/private_krita.py` een headless Krita in `bubblewrap` (`bwrap`) en `Xvfb`:

- Verse `tmpfs` over `/tmp` (verbergt single-instance-locks op de host) en `/run/user/<uid>`.
- `--unshare-net`, `--unshare-ipc` en `--unshare-pid` zodat alle kindprocessen netjes stoppen zodra `bwrap` sluit.
- Eigen tijdelijke `HOME`, `XDG_*`-mappen en een kort `/tmp/kmcp-*`-anker (zodat lokale `AF_UNIX`-socketpaden ruim onder de kernellimiet van ~100 bytes blijven).
- Eigen `Xvfb`-scherm (`QT_QPA_PLATFORM=xcb`, `DISPLAY=:77`).

```bash
python3 -B -m unittest -v tests.test_krita_mcp
bash -n install.sh register.sh krita-mcp
python3 -B -m py_compile krita_mcp.py kritarc_switch.py mcp_json_entry.py pykrita/agent_bridge/*.py tests/*.py
python3 -B -m unittest -v tests.test_integration
```

## Beperkingen en oplossingen { #faalwijzen-en-eerlijke-grenzen }

- **Alleen voor Linux en Krita 6:** `krita-mcp` leunt op Unix-domain-sockets en de Qt6/PyQt6-API's van Krita 6.
- **Sequentiële uitvoering op de GUI-thread:** `agent_bridge` draait elke aanroep na elkaar op de hoofd-Qt-event-loop van Krita om thread-crashes te vermijden; zware filters blokkeren volgende aanroepen tot ze klaar zijn.
- **Handmatige penseelstreken versus `krita_undo`:** Tussen twee agentbewerkingen door zelf schilderen triggert bewust de SHA-1-conflictcontrole in plaats van je eigen penseelstreek stilzwijgend uit te wissen.
- **Geen automatische start:** Draait Krita niet met `agent_bridge` ingeschakeld, dan falen toolaanroepen netjes met een korte foutmelding in plaats van ongevraagd GUI-vensters te openen.
- **Grens van werken zonder externe pakketten:** Zuivere standaardbibliotheek past perfect bij lokale `stdio`- + Unix-socket-bruggen; vervoer op afstand via HTTP/SSE (Server-Sent Events) of OAuth rechtvaardigt wel externe bibliotheken of een gecompileerd programma zodra de complexiteit groeit.

## Verder lezen

- [lennertvhoy/krita-mcp](https://github.com/lennertvhoy/krita-mcp) `[EN]`
- [Laat een assistent op een apart bureaublad werken met Hyprland](../safety/headless-agent-desktop.md) (Hyprland is een Wayland-vensterbeheerder)
- [Veiligheidsgrenzen](../safety/boundaries.md)
- [Kiezen tussen een script, lokale AI en de cloud](local-vs-cloud-routing.md)
