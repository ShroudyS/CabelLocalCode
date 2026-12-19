<div align="center">

<img src="https://img.shields.io/badge/versi%C3%B3n-1.1.0-2563eb?style=for-the-badge" alt="Versión">
<img src="https://img.shields.io/badge/licencia-MIT-22c55e?style=for-the-badge" alt="Licencia">
<img src="https://img.shields.io/badge/plataforma-Windows%2010%20%2F%2011-0ea5e9?style=for-the-badge" alt="Plataforma">
<img src="https://img.shields.io/badge/100%25%20local-22c55e?style=for-the-badge" alt="100% local">

<br><br>

<img src="screenshots/clc-icon.png" width="120" alt="CabelLocalCode">

<h1>🚀 CabelLocalCode</h1>

<p><strong>Un asistente de programación con IA local — gratis, privado y totalmente offline</strong></p>

<p><em><strong>CLC</strong> es el nombre corto de <strong>CabelLocalCode</strong>. Solo modelos locales: sin nube, sin iniciar sesión, sin ventas adicionales.</em></p>

<p>
<a href="README.md">English</a> ·
<a href="README.ru.md">Русский</a> ·
<a href="README.zh-CN.md">中文</a> ·
<a href="README.de.md">Deutsch</a> ·
<b>Español</b> ·
<a href="README.fr.md">Français</a>
</p>

</div>

---

> **CLC = CabelLocalCode.** Los dos nombres son la misma aplicación.

> **Versión 1.1.0. El panel Local AI añade una pestaña Hugging Face para explorar repositorios GGUF públicos, comparar tamaños exactos de cuantización y comprobar el ajuste a la VRAM con una estimación del KV-cache. Elige una ventana de contexto de 4K hasta 4M (4 194 304 tokens) antes de descargar o para cualquier modelo Ollama descargado. CabelLocalCode también incluye un CLI independiente para Windows con la misma gestión de modelos locales, documentado en una [guía de uso del CLI](CLI.md). Esta versión también corrige un error 404 al chatear con modelos locales, muestra cuándo Ollama se está iniciando y el progreso de las descargas en directo en lugar de parecer roto, y traduce todos los textos del panel Local AI a todos los idiomas de la app. El instalador de Windows ahora descarga e instala Ollama automáticamente siempre que falta, incluidas las instalaciones silenciosas y las actualizaciones.**

---

## Capturas de pantalla

<div align="center">

| Página principal | Panel Local AI |
|:---:|:---:|
| <img src="screenshots/main-page.png" width="440" alt="Página principal"> | <img src="screenshots/local-ai-panel.png" width="440" alt="Panel Local AI"> |
| **Página principal** | **Panel Local AI** |

| Acerca de |
|:---:|
| <img src="screenshots/about.png" width="440" alt="Acerca de"> |
| **Acerca de** |

</div>

---

## ¿Por qué CabelLocalCode?

Los modelos se ejecutan en tu propio equipo y la app les da una gran interfaz. Tu código se queda contigo y no hay nada que pagar.

| | **CabelLocalCode** |
|---|---|
| Privacidad del código | **tu código nunca sale de tu PC** |
| Coste | **gratis para siempre** |
| Internet | **funciona sin conexión** |
| Límites | **solo tu hardware** |

---

## Funciones

- 🧠 **Solo modelos locales** — Ollama, LM Studio, vLLM o cualquier servidor compatible con OpenAI
- 📚 **Catálogo de modelos** — lista integrada de modelos para código con tamaños y requisitos: busca, compara y descarga desde la app mediante Ollama
- 🤗 **Hugging Face GGUF** — busca repositorios GGUF públicos, compara cada cuantización con su tamaño exacto y ajuste de VRAM, y descárgala con Ollama
- 🧠 **Ventana de contexto** — elige contexto de 4K hasta 4M (4 194 304 tokens) para una descarga o cualquier modelo Ollama guardado, en la app o en el CLI, con comprobación de KV-cache y VRAM libre
- ✅ **Comprobación de hardware** — cada modelo indica si **cabe en tu PC** (CPU, RAM, VRAM)
- 📥 **Estados de los modelos** — qué está descargado, qué está cargado y cuánta carga genera
- 📊 **Panel Local AI** — se abre desde la barra lateral y muestra en vivo la presión de CPU / RAM / VRAM, todos los modelos agrupados por estado y los mismos veredictos que el catálogo
- 🗂️ **Gestión de modelos** — descarga de la memoria un modelo cargado o elimina del disco uno descargado, directamente en el panel Local AI
- 🖥️ **Cualquier GPU y todos los servidores** — detecta adaptadores NVIDIA, AMD e Intel (y varias tarjetas), muestra el estado de cada entorno local y permite cambiar su dirección y puerto desde el panel
- 🆕 **Marca de nuevo** — los modelos recién descargados se marcan en la lista
- 🔍 **Búsqueda** — filtra por nombre, proveedor, parámetros y cuantización
- 🖥️ **App nativa para Windows** — interfaz limpia sin configurar la terminal
- 🎨 **Marca propia completa** — nombre, iconos y carpetas de datos separadas: CLC y OpenCode pueden convivir

---

## Cómo funciona

```
1. Abre CabelLocalCode
        ↓
2. La app busca Ollama / LM Studio / vLLM
        ↓
   ├── encontrado      → se conecta y lista tus modelos
   └── no encontrado   → muestra una pista breve y sigue comprobando
        ↓
3. Abre el catálogo de modelos
        ↓
4. El catálogo muestra qué modelos caben en tu PC
        ↓
5. Descarga un modelo y empieza a programar
```

> 💡 **El instalador de Windows configura Ollama por ti.** Si falta, lo descarga e instala automáticamente; si ya está, puedes indicarle su carpeta. CabelLocalCode solo habla con motores locales.

---

## Proveedores compatibles

| Proveedor | Qué es | Descargas en la app | Web |
|---|---|:---:|---|
| **Ollama** | La forma más sencilla de ejecutar modelos locales | ✅ | [ollama.com](https://ollama.com) |
| **LM Studio** | Interfaz gráfica para gestionar modelos | — | [lmstudio.ai](https://lmstudio.ai) |
| **vLLM** | Servidor de inferencia de alto rendimiento | — | [docs.vllm.ai](https://docs.vllm.ai) |
| **Compatible con OpenAI** | Cualquier servidor con API `/v1` | — | — |

---

## Requisitos

| | Mínimo | Recomendado |
|---|---|---|
| **CPU** | 4 núcleos | 8+ núcleos |
| **RAM** | 8 GB | 16+ GB |
| **Disco** | 10 GB libres | 30+ GB (varios modelos) |
| **GPU** | opcional | NVIDIA RTX 3060+ / AMD RX 6600+ |
| **SO** | Windows 10 / 11 | Windows 11 (actualizado) |

> 🍏 Las versiones para **macOS y Linux** están planeadas. La primera versión es para Windows 10 y 11.

---

## Instalación

1. Ejecuta `CabelLocalCode-Setup-1.1.0.exe`.
2. Elige la carpeta de instalación y decide si el instalador debe configurar **Ollama** automáticamente o usar una **carpeta de Ollama existente** (las copias ya instaladas se detectan automáticamente).
3. Abre la app, entra en el **panel Local AI** y descarga un modelo desde el catálogo; el panel muestra el inicio de Ollama y el progreso en directo.

> 🛡️ **Aún sin firmar.** SmartScreen puede mostrar «Windows protegió tu PC». Elige **Más información → Ejecutar de todas formas**: la compilación sale de este repositorio.

> 💻 `CabelLocalCode-CLI-1.1.0.exe` es una compilación de consola independiente opcional. Comparte los modelos locales y la configuración con la app de escritorio; consulta la [guía de uso del CLI](CLI.md) y el resumen rápido en [Comandos CLI](#comandos-cli).

<div align="center">

| Instalador |
|:---:|
| <img src="screenshots/installer-01-welcome.png" width="400" alt="Bienvenida"> |
| **Bienvenida** |

</div>

> 🧠 **¿Por qué Ollama?** Es el motor local que guarda y ejecuta los modelos. El instalador lo descarga de [ollama.com](https://ollama.com) y lo instala automáticamente siempre que falta —incluidas instalaciones silenciosas/desatendidas y actualizaciones—, reutiliza una instalación existente e inicia el servidor de Ollama en segundo plano para que el primer arranque esté listo. Sin internet, la instalación termina igual: instala Ollama después y CLC lo encontrará al siguiente inicio.

---

## Catálogo de modelos

| Columna | Significado |
|---|---|
| **Nombre** | nombre del modelo y una descripción breve |
| **Tamaño** | espacio en disco que necesita |
| **Parámetros · cuantización** | p. ej. `7B · Q4_K_M` |
| **Compatibilidad** | 🟢 VRAM · ⚪ solo CPU · 🔴 demasiado grande |
| **Acción** | **Descargar** con Ollama, progreso en vivo o **Instalado** |

> 🔎 **Cómo comprueba Windows** — la app lee CPU y RAM del sistema, consulta `nvidia-smi` para la VRAM exacta de las tarjetas NVIDIA y lee los adaptadores AMD, Intel y de otros fabricantes desde WMI de Windows y el registro de pantalla (VRAM exacta si Windows la guarda; AdapterRAM en caso contrario). No hace falta terminal ni herramientas extra.

### Pestaña Hugging Face

En el panel Local AI, la pestaña **Hugging Face** busca repositorios GGUF públicos, ordena por descargas o actualizaciones recientes y abre cada repositorio para ver cada cuantización con su tamaño exacto. Las etiquetas indican si los pesos y el contexto caben en la **VRAM libre**, **VRAM justa**, la RAM de la CPU o son demasiado grandes. Elige el preset de contexto (4K hasta 4M) antes de descargar; la app estima el KV-cache y la memoria total. En **Installed** puedes cambiar el contexto de cualquier modelo Ollama descargado.

Mientras Ollama está detenido, el panel lo inicia en segundo plano y muestra que se está iniciando en lugar de un error, y vuelve a consultar hasta que responde. Las descargas activas muestran estado, porcentaje y tamaño (completado/total); los errores aparecen en línea y en un aviso.

### Modelos recomendados

| Modelo | Tamaño | Necesita | Ideal para |
|---|---|---|---|
| `qwen2.5-coder:0.5b` | ~0.4 GB | 2 GB | equipos modestos, cambios pequeños |
| `qwen2.5-coder:1.5b` | ~1 GB | 4 GB | respuestas rápidas en portátil |
| `qwen2.5-coder:7b` | ~4.7 GB | 8 GB | el equilibrio ideal |
| `qwen3:8b` | ~5.2 GB | 8 GB | razonamiento general |
| `deepseek-coder:6.7b` | ~3.8 GB | 8 GB | programación sólida |
| `qwen2.5-coder:14b` | ~9 GB | 12 GB | programación exigente |

---

## Comandos CLI

> 📖 **Guía completa del CLI:** [CLI.md](CLI.md) — instalación, modos de conexión, todos los comandos y opciones, salida JSON, códigos de salida, sintaxis de la ventana de contexto y ejemplos.

`CabelLocalCode-CLI-1.1.0.exe` es una compilación de consola independiente para Windows con la misma gestión de modelos locales que la app de escritorio. Ejecútala sin argumentos para la TUI interactiva o pasa comandos `models`. Con `--standalone` inicia un servidor local propio para ese comando; con `--server <url>` se conecta a un servidor existente en lugar del servicio en segundo plano. `models pull` transmite el estado y el progreso de la descarga cada segundo.

```bash
# Estado de todos los modelos (descargados, cargados, contexto, compatibilidad)
CabelLocalCode-CLI-1.1.0.exe models status

# Solo modelos cargados ahora
CabelLocalCode-CLI-1.1.0.exe models status --loaded

# Buscar por nombre o salida legible por máquina
CabelLocalCode-CLI-1.1.0.exe models status --search qwen --json

# Catálogo integrado de modelos
CabelLocalCode-CLI-1.1.0.exe models catalog

# Buscar repositorios GGUF de Hugging Face y listar cuantizaciones
CabelLocalCode-CLI-1.1.0.exe models search qwen2.5-coder --limit 10
CabelLocalCode-CLI-1.1.0.exe models quants unsloth/Qwen3-8B-GGUF

# Descargar un modelo y fijar su contexto (hasta 4M)
CabelLocalCode-CLI-1.1.0.exe models pull qwen2.5-coder:7b --context 128K

# Cambiar el contexto de un modelo instalado (por ejemplo 128K o 4M)
CabelLocalCode-CLI-1.1.0.exe models context qwen2.5-coder:7b 4M

# Quitar de memoria o eliminar del disco
CabelLocalCode-CLI-1.1.0.exe models unload qwen2.5-coder:7b
CabelLocalCode-CLI-1.1.0.exe models delete qwen2.5-coder:7b
```

> 🧠 **Contexto hasta 4M.** Tanto el panel Local AI como `models context` aceptan recuentos exactos de tokens y sufijos K/M (`128K`, `1.5M`, `4M`) de 1 a 4 194 304 tokens. Al cambiar el contexto se descarga el modelo para que la siguiente petición use el nuevo valor.

> 📦 **Progreso y códigos de salida.** `models pull` imprime el estado de Ollama, el porcentaje y el tamaño cada segundo y termina con código distinto de cero si falla; `models search` y `models quants` también salen con código 1 ante errores de Hugging Face.

---

## Preguntas frecuentes

<details>
<summary><b>¿Necesito internet?</b></summary>

Solo para descargar un modelo. Después, la app funciona totalmente offline.
</details>

<details>
<summary><b>¿Y si no tengo Ollama?</b></summary>

El instalador de Windows puede descargarla y configurarla. Si no pudo (por ejemplo, sin internet), instálala desde [ollama.com](https://ollama.com) — CLC la encontrará al siguiente inicio. También puedes conectar un servidor LM Studio o vLLM existente.
</details>

<details>
<summary><b>¿Puedo conservar mi Ollama actual?</b></summary>

Sí. En la página de Ollama del instalador elige **Usar una instalación de Ollama existente** y selecciona la carpeta que contiene `ollama.exe`. No se descarga nada y tus modelos se quedan donde están.
</details>

<details>
<summary><b>¿Dónde se guardan los modelos?</b></summary>

En la carpeta del proveedor (por ejemplo `~/.ollama/models` para Ollama). CLC guarda sus ajustes e historial en una carpeta `cabellocalcode` aparte, así que nunca choca con un OpenCode instalado.
</details>

<details>
<summary><b>Como elimino o descargo un modelo?</b></summary>

Abre **Local AI**, busca el modelo y elige **Delete** para liberar disco o **Unload** para liberar memoria sin borrar el archivo.
</details>

<details>
<summary><b>La lista de modelos esta vacia. Que hago?</b></summary>

Abre **Local AI** y pulsa **Refresh**. Si Ollama esta instalado, CLC lo inicia por ti. Si no aparece nada tras unos segundos, cierra CLC y abrelo de nuevo: los modelos aparecen en cuanto Ollama responde.
</details>

---

## Hoja de ruta

- [x] Solo proveedores locales
- [x] Comprobación de compatibilidad de hardware
- [x] Estados: descargado / cargado / nuevo
- [x] Búsqueda de modelos
- [x] Métricas en vivo de GPU / CPU (panel Local AI)
- [x] Catálogo integrado con descargas en la app
- [x] Instalador de Windows con elección de carpeta y Ollama automática
- [x] Integración con Hugging Face GGUF
- [x] Presets de contexto con estimación de KV-cache (4K hasta 4M)
- [x] CLI independiente para Windows con comandos de modelos locales
- [ ] Sistema de hooks
- [ ] Versión para macOS
- [ ] Versión para Linux

---

## Comunidad

Únete a la comunidad de CabelLocalCode en Reddit para ver novedades, consejos y debates:

- [r/CabelLocalCode](https://www.reddit.com/r/CabelLocalCode/) — noticias, preguntas y recomendaciones de modelos
- [u/CLC_Owner](https://www.reddit.com/user/CLC_Owner/) — el mantenedor del proyecto en Reddit

---

## Licencia

[MIT](LICENSE) — úsalo, modifícalo y compártelo libremente.

---

<div align="center">

<sub>CLC · CabelLocalCode · Basado en <a href="https://github.com/anomalyco/opencode">OpenCode</a> · hecho con ❤️ para quienes valoran su privacidad</sub>

</div>
