---
title: Pont MCP Python sans dépendances (étude de cas krita-mcp)
description: Étude de cas et squelette JSON-RPC 2.0 en bibliothèque standard pour relier des applications de bureau via des sockets Unix en mode 0600 avec garde-fous d'annulation SHA-1 et tests bubblewrap + Xvfb.
---

# Outils sur mesure : pont MCP Python sans dépendances (étude de cas `krita-mcp`)

Ce guide présente une étude de cas sur [`krita-mcp`](https://github.com/lennertvhoy/krita-mcp) [EN], un pont Python sans dépendances pour le **Model Context Protocol (MCP)** destiné à Krita 6 (Qt6/PyQt6), accompagné d'un squelette minimal JSON-RPC 2.0 sur `stdio` utilisant uniquement la bibliothèque standard et réutilisable pour n'importe quelle application de bureau. Il s'appuie sur des sockets de domaine Unix privés à l'utilisateur (`0600`, lecture/écriture pour le propriétaire uniquement), des journaux d'annulation côté pont avec contrôle de diff de pixels par SHA-1, des tests d'intégration isolés sous `Xvfb` (affichage virtuel sans tête X Virtual Framebuffer) + `bubblewrap` (bac à sable Linux non privilégié par espaces de noms), et des schémas d'outils allégés.

## Problème

La plupart des tutoriels sur le **MCP** (Model Context Protocol, un protocole standard pour relier les modèles d'IA à des outils et données locaux) enveloppent des SDK Node ou Python comptant des dizaines de dépendances transitives et écoutent sur des ports TCP locaux (`127.0.0.1` ou `0.0.0.0`). Sur un vrai poste de bureau, cela provoque trois pannes récurrentes :

1. **Arborescences d'exécution fragiles et courses au démarrage :** Les environnements virtuels lourds cassent lors des mises à jour Python de l'hôte, et des fichiers temporaires partagés (comme deux serveurs MCP entrant en course sur un renommage fixe `state.tmp` -> `state.json`) mettent silencieusement les serveurs hors ligne.
2. **Annulation applicative cassée et valeurs par défaut dangereuses :** Les API de greffons graphiques contournent souvent la pile d'annulation native de l'application (en Python sous Krita, `Node.setPixelData`, `setOpacity` et `Filter.apply` ne s'enregistrent pas dans `Ctrl+Z`), tandis que des scripts non restreints ou des ports TCP en écoute élargissent le rayon d'impact.
3. **Le piège des 20% de taxe de contexte :** Attacher des schémas MCP globaux obèses à chaque agent gonfle chaque tour de LLM avec des milliers de jetons de schéma inutilisés (voir [Mode d'échec n°7](../prompts/agent-failure-modes.md#7-stale-gauges-20-mcp-schema-bloat-and-alert-fatigue)).

## Ce qui fonctionne vraiment

Construisez le serveur MCP comme un unique processus Python en bibliothèque standard, facile à auditer, parlant JSON-RPC 2.0 sur `stdio`, et reliez-le à un greffon interne à l'application (`agent_bridge`) via un socket de domaine Unix privé à l'utilisateur (`0600`).

```mermaid
flowchart LR
    CLI["Client MCP / CLI d'agent"] -->|"JSON-RPC 2.0 (stdio)"| MCP["krita_mcp.py (stdlib Python, ~2 700 lignes)"]
    MCP -->|"Lignes JSON (socket Unix, chmod 0600)"| BRIDGE["agent_bridge (QLocalServer sur la boucle Qt)"]
    BRIDGE -->|"Opérations séquentielles sur le thread GUI + journal d'annulation SHA-1"| KRITA["Instance Krita 6 active"]
```

Cinq garde-fous techniques rendent `krita-mcp` prévisible :

1. **Socket Unix privé avec protection contre l'écrasement d'un serveur actif :** `agent_bridge` lie `$XDG_RUNTIME_DIR/krita-mcp.sock` (ou `$KRITA_MCP_SOCKET`) avec `QLocalServer.SocketOption.UserAccessOption` (`chmod 0600`). Avant de supprimer un chemin de socket existant, `bridge.py` le sonde avec `connect()` ; si une instance vivante écoute déjà dessus, la nouvelle instance désactive son pont au lieu de détourner le socket.
2. **Journal d'annulation côté pont avec vérification SHA-1 :** Comme les modifications de pixels en Python sous Krita 6 contournent le `Ctrl+Z` natif, `agent_bridge` capture les régions de pixels remplacées (plafonnées à **48 Mo par édition**, **192 Mo par document**) et les propriétés précédentes. Lors de `krita_undo`, il calcule le hash **SHA-1** de la région courante avant de restaurer les pixels afin de ne jamais écraser silencieusement des coups de pinceau manuels intervenus entre-temps.
3. **Bornes déterministes et exécution de scripts sur opt-in explicite :** `rules.py` applique la même validation des deux côtés : chemins résolus au-delà des liens symboliques limités à `$HOME` et `/tmp`, plafonds de document à 16 384 px de côté et 100 MP, 500 formes / 20 000 points par appel de dessin, charge utile JSON maximale de 1 Mo, export `krita_view` plafonné à 2048 px, liste d'actions autorisées excluant quitter/fermer/boîtes de dialogue modales, et `krita_run_script` désactivé sauf si Krita démarre avec `KRITA_MCP_ALLOW_SCRIPT=1`.
4. **Refus de modifier `kritarc` tant que Krita est ouvert :** Krita réécrit `~/.config/kritarc` à la fermeture ; `install.sh` vérifie donc si Krita tourne et laisse `kritarc` intact plutôt que d'écrire des réglages qui disparaîtraient à la sortie.
5. **Catalogues d'outils sobres et ciblés :** Gardez chaque serveur MCP concentré sur un seul domaine (`26` outils `krita_*`), tronquez les charges utiles trop volumineuses à la frontière du broker, et ne rattachez les MCP de bureau/GUI qu'aux sessions qui font explicitement du travail graphique.

## Configuration et commandes

### Squelette minimal `stdio` JSON-RPC 2.0 en bibliothèque standard

Enregistrez cet exemple Python 3 sous `ping_server.py`. Il traite des requêtes JSON valides sur l’entrée standard et répond sur la sortie standard. Aucun logiciel de dessin n’est nécessaire.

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

Seule la requête 1 renvoie `pong`. La requête 2 conserve son numéro et signale des paramètres invalides par `-32602`. La méthode reste identique. Dans `krita_mcp.py`, `handle_call` recherche l’outil et exécute ses contrôles avant de contacter Krita. Un nom inconnu produit un résultat avec `isError`. L’extension vérifie aussi les opérations avec `rules.py`.

### Installer et vérifier `krita-mcp`

Vérifiez le pont sur socket avec zéro dépendance Python tierce :

```bash
# Close Krita before installing.
git clone https://github.com/lennertvhoy/krita-mcp.git
cd krita-mcp

./install.sh --dry-run
./install.sh
# Restart Krita and enable agent_bridge before checking.
./krita-mcp --check
```

Enregistrement minimal côté client MCP (`mcpServers` JSON) :

```json
{
  "mcpServers": {
    "krita": {
      "command": "/path/to/krita-mcp/krita-mcp"
    }
  }
}
```

### Environnement du lanceur et parité du `PATH` { #environment }

Les hôtes MCP non interactifs (processus compagnons d'IDE, lanceurs graphiques de bureau ou services systemd) chargent rarement `~/.bashrc` ou `~/.zshrc`, si bien qu'un serveur qui fonctionne dans votre terminal interactif peut échouer silencieusement au démarrage à cause d'un `PATH` tronqué ou d'un `XDG_RUNTIME_DIR` absent.

<!-- check-procedure -->
- **Vérification:** Comparez votre environnement shell interactif à un lanceur non interactif propre (`env -i HOME="$HOME" PATH="/usr/bin:/bin" XDG_RUNTIME_DIR="$XDG_RUNTIME_DIR" /path/to/krita-mcp/krita-mcp --check`).
- **Attendu:** Les deux commandes réussissent et affichent la version de Krita, le socket et l’état.
- **Si différent:** Remplacez les noms de commandes nus (`python3`, `uvx`, `node`) dans le JSON `mcpServers` par des chemins absolus, passez explicitement les variables `env` (`XDG_RUNTIME_DIR`, `KRITA_MCP_SOCKET`) dans l'enregistrement client et vérifiez les permissions `chmod 0600` sur le chemin du socket.

### Échange JSON-RPC 2.0 concret et garde d'annulation SHA-1

Les messages suivants illustrent le conflit. Les champs et valeurs des réponses sont fictifs.

```json
// 1. Client -> krita_mcp.py (stdio)
{"jsonrpc":"2.0","id":14,"method":"tools/call","params":{"name":"krita_draw_shapes","arguments":{"layer":"Ink","shapes":[{"type":"rect","x":120,"y":80,"width":240,"height":120,"stroke":"#d9a441"}]}}}

// 2. krita_mcp.py -> Client (returns region SHA-1 snapshot ID)
{"jsonrpc":"2.0","id":14,"result":{"content":[{"type":"text","text":"{\"ok\":true,\"undo_id\":\"u-0014\",\"region_sha1\":\"9f2c8e1a4b7d...\",\"bytes_saved\":115200}"}]}}

// 3. If the human paints manually over that region before `krita_undo`, the SHA-1 guard refuses to clobber it:
{"jsonrpc":"2.0","id":15,"result":{"isError":true,"content":[{"type":"text","text":"UNDO_CONFLICT: region SHA-1 changed since u-0014 (expected 9f2c8e1a4b7d, found 41a0bc93e211). Refusing to overwrite manual edits."}]}}
```

### Tests d'intégration CI sans tête sous `Xvfb` + `bubblewrap`

Krita 6.0.4 produit une erreur de segmentation sous `QT_QPA_PLATFORM=offscreen` parce que l'objet presse-papiers de Qt est nul au démarrage. Pour exécuter de vrais tests bout en bout en intégration continue (CI) sans toucher à l'instance Krita active de l'hôte ni à `~/.config`, `tests/private_krita.py` isole une instance Krita sans tête à l'intérieur de `bubblewrap` (`bwrap`) et `Xvfb` :

- Un `tmpfs` vierge sur `/tmp` (masque les verrous d'instance unique de l'hôte) et sur `/run/user/<uid>`.
- `--unshare-net`, `--unshare-ipc` et `--unshare-pid` afin que tous les processus fils meurent proprement à la sortie de `bwrap`.
- Un `HOME` temporaire privé, des répertoires `XDG_*` privés et une racine courte `/tmp/kmcp-*` (gardant les chemins de sockets locaux `AF_UNIX` largement sous la limite noyau d'environ 100 octets).
- Un affichage `Xvfb` privé (`QT_QPA_PLATFORM=xcb`, `DISPLAY=:77`).

```bash
python3 -B -m unittest -v tests.test_krita_mcp
bash -n install.sh register.sh krita-mcp
python3 -B -m py_compile krita_mcp.py kritarc_switch.py mcp_json_entry.py pykrita/agent_bridge/*.py tests/*.py
python3 -B -m unittest -v tests.test_integration
```

## Modes d'échec et limites réelles

- **Linux et Krita 6 uniquement :** `krita-mcp` dépend des sockets de domaine Unix et des API Qt6/PyQt6 de Krita 6.
- **Exécution séquentielle sur le thread GUI :** `agent_bridge` exécute tous les appels séquentiellement sur la boucle d'événements principale Qt de Krita pour éviter les plantages liés à la concurrence des threads ; les filtres lourds bloquent les appels suivants jusqu'à leur fin.
- **Coups de pinceau manuels intercalés et `krita_undo` :** Peindre manuellement entre deux éditions de l'agent déclenche volontairement la garde de discordance SHA-1 plutôt que d'effacer silencieusement votre tracé.
- **Pas de lancement automatique :** Si Krita ne tourne pas avec `agent_bridge` activé, les appels d'outils échouent proprement avec une erreur courte au lieu d'ouvrir des fenêtres graphiques de manière inattendue.
- **Périmètre sans dépendances :** La pure bibliothèque standard convient très bien aux ponts locaux `stdio` + socket Unix ; un transport HTTP/SSE (HTTP avec Server-Sent Events) distant ou OAuth justifie des bibliothèques externes ou un binaire compilé dès que la complexité augmente.

## Pour aller plus loin

- [lennertvhoy/krita-mcp](https://github.com/lennertvhoy/krita-mcp) [EN]
- [Bureau Hyprland sans tête pour agents GUI](../safety/headless-agent-desktop.md) (Hyprland est un gestionnaire de fenêtres Wayland)
- [Limites de sécurité](../safety/boundaries.md)
- [Routage IA locale contre cloud](local-vs-cloud-routing.md)
