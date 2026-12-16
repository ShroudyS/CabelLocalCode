<div align="center">

<img src="https://img.shields.io/badge/version-1.0.3-2563eb?style=for-the-badge" alt="Version">
<img src="https://img.shields.io/badge/licence-MIT-22c55e?style=for-the-badge" alt="Licence">
<img src="https://img.shields.io/badge/plateforme-Windows%2010%20%2F%2011-0ea5e9?style=for-the-badge" alt="Plateforme">
<img src="https://img.shields.io/badge/100%25%20local-22c55e?style=for-the-badge" alt="100% local">

<br><br>

<img src="screenshots/clc-icon.png" width="120" alt="CabelLocalCode">

<h1>🚀 CabelLocalCode</h1>

<p><strong>Un assistant de programmation IA local — gratuit, privé et entièrement hors ligne</strong></p>

<p><em><strong>CLC</strong> est le nom court de <strong>CabelLocalCode</strong>. Modèles locaux uniquement : pas de cloud, pas de connexion, pas de ventes additionnelles.</em></p>

<p>
<a href="README.md">English</a> ·
<a href="README.ru.md">Русский</a> ·
<a href="README.zh-CN.md">中文</a> ·
<a href="README.de.md">Deutsch</a> ·
<a href="README.es.md">Español</a> ·
<b>Français</b>
</p>

</div>

---

> **CLC = CabelLocalCode.** Les deux noms désignent la même application.

> **Version 1.0.3. CabelLocalCode vérifie au démarrage si une version plus récente est disponible et affiche une bannière discrète avec le lien de l'installateur. Le panneau Local AI dispose aussi d'un bouton Copy diagnostics qui copie dans le presse-papiers le système, la version de CLC, les GPU et la VRAM, l'état et les ports des serveurs locaux et les modèles installés.**

---

## Pourquoi CabelLocalCode ?

Les modèles tournent sur votre propre machine et l'application leur offre une belle interface. Votre code reste chez vous et il n'y a rien à payer.

| | **CabelLocalCode** |
|---|---|
| Confidentialité du code | **votre code ne quitte jamais votre PC** |
| Coût | **gratuit pour toujours** |
| Internet | **fonctionne hors ligne** |
| Limites | **votre matériel uniquement** |

---

## Fonctionnalités

- 🧠 **Modèles locaux uniquement** — Ollama, LM Studio, vLLM ou tout serveur compatible OpenAI
- 📚 **Catalogue de modèles** — liste intégrée de modèles de code avec tailles et besoins : rechercher, comparer et télécharger depuis l'application via Ollama
- ✅ **Vérification matérielle** — chaque modèle indique s'il **tient sur votre PC** (CPU, RAM, VRAM)
- 📥 **États des modèles** — ce qui est téléchargé, ce qui est chargé et la charge produite
- 📊 **Panneau Local AI** — ouvert depuis la barre latérale, avec CPU / RAM / VRAM en direct, tous les modèles groupés par état et les mêmes verdicts que le catalogue
- 🗂️ **Gestion des modèles** — déchargez de la mémoire un modèle chargé ou supprimez du disque un modèle téléchargé, directement dans le panneau Local AI
- 🖥️ **Toute GPU, tous les serveurs** — détecte les adaptateurs NVIDIA, AMD et Intel (et plusieurs cartes), affiche l'état de chaque runtime local et permet de changer son adresse et son port directement dans le panneau
- 🆕 **Badge nouveau** — les modèles fraîchement téléchargés sont marqués dans la liste
- 🔍 **Recherche** — filtrez par nom, fournisseur, paramètres et quantification
- 🖥️ **Application Windows native** — interface soignée sans configuration du terminal
- 🎨 **Identité visuelle complète** — nom, icônes et dossiers de données distincts : CLC et OpenCode cohabitent sans conflit

---

## Fonctionnement

```
1. Lancez CabelLocalCode
        ↓
2. L'application cherche Ollama / LM Studio / vLLM
        ↓
   ├── trouvé     → connexion et liste de vos modèles
   └── introuvable → une courte astuce, puis la recherche continue
        ↓
3. Ouvrez le catalogue de modèles
        ↓
4. Le catalogue indique quels modèles tiennent sur votre PC
        ↓
5. Téléchargez un modèle et commencez à coder
```

> 💡 **L'installateur Windows configure Ollama pour vous.** S'il manque, il le télécharge et l'installe ; s'il est présent, vous pouvez indiquer son dossier. CabelLocalCode ne parle qu'à des moteurs locaux.

---

## Fournisseurs pris en charge

| Fournisseur | Description | Téléchargement dans l'app | Site |
|---|---|:---:|---|
| **Ollama** | Le moyen le plus simple d'exécuter des modèles locaux | ✅ | [ollama.com](https://ollama.com) |
| **LM Studio** | Interface graphique de gestion des modèles | — | [lmstudio.ai](https://lmstudio.ai) |
| **vLLM** | Serveur d'inférence haute performance | — | [docs.vllm.ai](https://docs.vllm.ai) |
| **Compatible OpenAI** | Tout serveur exposant une API `/v1` | — | — |

---

## Configuration requise

| | Minimum | Recommandé |
|---|---|---|
| **CPU** | 4 cœurs | 8+ cœurs |
| **RAM** | 8 Go | 16+ Go |
| **Disque** | 10 Go libres | 30+ Go (plusieurs modèles) |
| **GPU** | facultatif | NVIDIA RTX 3060+ / AMD RX 6600+ |
| **OS** | Windows 10 / 11 | Windows 11 (à jour) |

> 🍏 Les versions **macOS et Linux** sont prévues. La première version cible Windows 10 et 11.

---

## Installation

1. Lancez `CabelLocalCode-Setup-1.0.3.exe`.
2. Choisissez le dossier d'installation, puis indiquez si l'installateur doit configurer **Ollama** ou utiliser un **dossier Ollama existant**.
3. Ouvrez l'application, allez dans le **panneau Local AI** et téléchargez un modèle depuis le catalogue.

> 🛡️ **Pas encore signé.** SmartScreen peut afficher « Windows a protégé votre PC ». Choisissez **Informations complémentaires → Exécuter quand même** : la compilation vient de ce dépôt.

<div align="center">

| Installateur |
|:---:|
| <img src="screenshots/installer-01-welcome.png" width="400" alt="Bienvenue"> |
| **Bienvenue** |

</div>

> 🧠 **Pourquoi Ollama ?** C'est le moteur local qui stocke et exécute les modèles. L'installateur le télécharge depuis [ollama.com](https://ollama.com) seulement s'il manque. Sans Internet, l'installation se termine quand même : installez Ollama plus tard, CLC le trouvera au prochain lancement.

---

## Catalogue de modèles

| Colonne | Signification |
|---|---|
| **Nom** | nom du modèle et description en une ligne |
| **Taille** | espace disque nécessaire |
| **Paramètres · quantification** | p. ex. `7B · Q4_K_M` |
| **Compatibilité** | 🟢 VRAM · ⚪ CPU uniquement · 🔴 trop grand |
| **Action** | **Télécharger** via Ollama, progression en direct ou **Installé** |

> 🔎 **Comment Windows vérifie** — l'application lit le CPU et la RAM du système, interroge `nvidia-smi` pour la VRAM exacte des cartes NVIDIA et lit les adaptateurs AMD, Intel et autres depuis WMI Windows et le registre d'affichage (VRAM exacte si Windows la conserve, AdapterRAM sinon). Aucun terminal ni outil supplémentaire.

### Modèles recommandés

| Modèle | Taille | Besoin | Idéal pour |
|---|---|---|---|
| `qwen2.5-coder:0.5b` | ~0,4 Go | 2 Go | machines modestes, petites modifications |
| `qwen2.5-coder:1.5b` | ~1 Go | 4 Go | réponses rapides sur portable |
| `qwen2.5-coder:7b` | ~4,7 Go | 8 Go | le meilleur équilibre |
| `qwen3:8b` | ~5,2 Go | 8 Go | raisonnement général |
| `deepseek-coder:6.7b` | ~3,8 Go | 8 Go | programmation solide |
| `qwen2.5-coder:14b` | ~9 Go | 12 Go | programmation exigeante |

---

## FAQ

<details>
<summary><b>Faut-il Internet ?</b></summary>

Uniquement pour télécharger un modèle. Ensuite, l'application fonctionne entièrement hors ligne.
</details>

<details>
<summary><b>Et si Ollama est absent ?</b></summary>

L'installateur Windows peut le télécharger et le configurer. En cas d'échec (par exemple sans Internet), installez-le depuis [ollama.com](https://ollama.com) — CLC le trouvera au prochain lancement. Vous pouvez aussi connecter un serveur LM Studio ou vLLM existant.
</details>

<details>
<summary><b>Puis-je garder mon installation Ollama actuelle ?</b></summary>

Oui. Sur la page Ollama de l'installateur, choisissez **Utiliser une installation Ollama existante** et sélectionnez le dossier contenant `ollama.exe`. Rien n'est téléchargé et vos modèles restent en place.
</details>

<details>
<summary><b>Où sont stockés les modèles ?</b></summary>

Dans le dossier du fournisseur (par exemple `~/.ollama/models` pour Ollama). CLC conserve ses réglages et son historique dans un dossier `cabellocalcode` séparé : aucune collision avec un OpenCode installé.
</details>

<details>
<summary><b>Comment supprimer ou decharger un modele ?</b></summary>

Ouvrez **Local AI**, trouvez le modele et choisissez **Delete** pour liberer du disque ou **Unload** pour liberer la memoire en gardant le fichier.
</details>

<details>
<summary><b>La liste des modeles est vide. Que faire ?</b></summary>

Ouvrez **Local AI** et cliquez sur **Refresh**. Si Ollama est installe, CLC le demarre pour vous. Si rien n'apparait apres quelques secondes, fermez CLC et relancez-le : les modeles apparaissent des qu'Ollama repond.
</details>

---

## Feuille de route

- [x] Fournisseurs locaux uniquement
- [x] Vérification de compatibilité matérielle
- [x] États : téléchargé / chargé / nouveau
- [x] Recherche de modèles
- [x] Métriques GPU / CPU en direct (panneau Local AI)
- [x] Catalogue intégré avec téléchargement dans l'app
- [x] Installateur Windows avec choix du dossier et Ollama automatique
- [ ] Intégration Hugging Face
- [ ] Système de hooks
- [ ] Version macOS
- [ ] Version Linux
- [ ] CLI (`cabellocalcode models status`)

---

## Licence

[MIT](LICENSE) — utilisez, modifiez et partagez librement.

---

<div align="center">

<sub>CLC · CabelLocalCode · Basé sur <a href="https://github.com/anomalyco/opencode">OpenCode</a> · fait avec ❤️ pour ceux qui tiennent à leur vie privée</sub>

</div>
