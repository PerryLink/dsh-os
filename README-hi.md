# dsh-os

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness के लिए OS-स्तरीय प्रिमिटिव** का एक परिवार: 11 कोर मॉड्यूल (Act, Allow, Snip, Check, Nest, Trigger, Seek, Trace, Stage, Ring, Root), 5 वैकल्पिक मॉड्यूल (Help, Context, Cost, Backup, Notify), साथ में एक पतला कॉन्ट्रैक्ट, एक वैकल्पिक UI शेल, एक कैटलॉग CLI और केवल-डिपेंडेंसी वाला kit।

मॉड्यूल छोटे और स्वतंत्र रहते हैं: एक Host सेवा, ≤6 एजेंट टूल, शून्य रनटाइम डिपेंडेंसी, स्वतंत्र semver और मॉड्यूल के बीच कोई इम्पोर्ट नहीं। कॉन्ट्रैक्ट (`dsh-os-contract`) और वैकल्पिक शेल ही एकमात्र साझा परतें हैं; kit में कोई बिज़नेस कोड नहीं है।

> **DeepSeek से कोई संबद्धता नहीं।** DeepSeek और DeepSeek Harness अपने-अपने स्वामियों के ट्रेडमार्क हैं। ये स्वतंत्र कम्युनिटी पैकेज हैं, जो MIT लाइसेंस के अंतर्गत प्रकाशित हैं।

<p align="center">
  <img src="docs/assets/dsh-os-hero-en-light.webp" alt="dsh-os hero" width="720">
</p>

![dsh-os संरचना प्रवाह](docs/assets/dsh-os-flow-v5-light.svg)

![dsh-os डेमो](docs/assets/dsh-os-demo.gif)

[![टर्मिनल कार्ड: dsh-check "Check REGRESSION" प्रिंट करता है और 1 के साथ बाहर निकलता है](docs/assets/check-demo.svg)](examples/os-kit/README.md)

**10 मिनट में चलाएँ:** [`examples/os-kit`](examples/os-kit/README.md) में दो बिना-डिपेंडेंसी वाले डेमो हैं — Allow + Act + Snip (अस्वीकार → 30-मिनट का Grant → अनुमति → निरस्त → अस्वीकार) और Check रिग्रेशन गेट। `node examples/os-kit/demo.mjs` के लिए केवल Node 22+ चाहिए; कुछ भी इंस्टॉल या प्रकाशित नहीं किया जाता।

**दस्तावेज़:** [त्वरित प्रारंभ](docs/quickstart.md) ·
[AI हैंडबुक](docs/ai-handbook.md) ·
[वास्तविक-मॉडल मूल्यांकन](docs/eval-real.md) (10 परिदृश्य, 19/20) ·
[वेब अनुमोदन ब्रिज](docs/presets/web-approval.md) ·
[आर्किटेक्चर 0.3](docs/architecture-0.3.md) ·
[AI क्षमता कार्ड](docs/ai-capability-cards.md) ·
[सत्यापन योजना](docs/validation/PLAN.md) ·
[सत्यापन स्थिति](docs/validation/STATUS.md) ·
[लोकल स्मोक (0.2.0)](docs/validation/SMOKE.md) ·
[रेसिपीज़](docs/recipes/) (CI गेट, एजेंट राइट्स, क्लिपबोर्ड) ·
[समस्या निवारण](docs/troubleshooting.md)।

## पैकेज

| उत्पाद | पैकेज | स्थिति | डिज़ाइन |
|---|---|---|---|
| **Act** | `dsh-act` | 0.7.0 (एक-अनुमोदन प्रमाण) | [design](docs/design/01-act.md) |
| **Allow** | `dsh-allow` | 0.4.0 (एक-बार के ग्रांट) | [design](docs/design/02-allow.md) |
| **Snip** | `dsh-snip` | 0.4.0 (कैप्चर + टेंट) | [design](docs/design/03-snip.md) |
| **Check** | `dsh-canary` | 0.4.0 (रनर + एनवेलप) | [design](docs/design/04-check.md) |
| **Nest** | `dsh-nest` | 0.1.0 MVP | [design](docs/design/05-nest.md) |
| **Trigger** | `dsh-trigger` | 0.4.0 (पेलोड + टेंट) | [design](docs/design/06-trigger.md) |
| **Seek** | `dsh-seek` | 0.5.0 (ट्रेस + टेंट) | [design](docs/design/07-seek.md) |
| **Trace** | `dsh-record` | 0.3.0 (memento + संदर्भ सत्यापन) | [design](docs/design/08-trace.md) |
| **Stage** | `dsh-stage` | 0.2.0 (macOS/Windows एडाप्टर) | [design](docs/design/09-stage.md) |
| **Ring** | `dsh-ring` | 0.4.0 (Grant-गेटेड डिलीवरी) | [design](docs/design/10-ring.md) |
| **Root** | `dsh-runtime-env` | 0.1.2 MVP | [design](docs/design/11-root.md) |
| **Help** | `dsh-help` | 0.1.0 वैकल्पिक | इंस्टॉल डॉक्टर / पहला रन |
| **Context** | `dsh-scene` | 0.1.0 वैकल्पिक | कॉन्टेक्स्ट प्रोवाइडर प्रोटोकॉल |
| **Cost** | `dsh-price` | 0.1.0 वैकल्पिक | `dsh-cost-meter` के लिए एडाप्टर |
| **Backup** | `dsh-timecapsule` | 0.2.0 वैकल्पिक | अलाउलिस्टेड स्नैपशॉट / रिस्टोर योजना |
| **Notify** | `dsh-buzz` | 0.1.0 वैकल्पिक | चैनल रजिस्ट्री / अटेंशन राउटर |
| **Shell** | `dsh-os-shell` | 0.4.0 वैकल्पिक | इंजेक्शन-सुरक्षित अनुमोदन/गतिविधि |
| **CLI** | `dsh-os-cli` | 0.2.0 टूल | `dsh-os list/doctor/install/approvals` |
| **Contract** | `dsh-os-contract` | 0.2.0 लाइब्रेरी | result/error/handle प्रोटोकॉल |
| **Kit** | `dsh-os-kit` | 0.10.0 मेटा बंडल | 6 नवीनतम मॉड्यूल इंस्टॉल करता है |
| **Kernel** | `dsh-os-kernel` | 0.6.0 कोर | स्वच्छ एक-अनुमोदन ब्रिज |
| **MCP** | `dsh-os-mcp` | 0.2.0 टूल | डिफ़ॉल्ट रूप से केवल-पठन + लेखन अनुमोदन पथ |
| **A2A** | `dsh-os-a2a` | 0.1.0 टूल | एजेंट कार्ड + टास्क प्रोटोकॉल प्रोटोटाइप |

**सभी पैकेज बिना स्कोप (unscoped) के हैं।** जहाँ सटीक bare नाम पहले से लिया जा चुका था या npm के नाम-समानता नियम द्वारा अवरुद्ध था, वहाँ पैकेज एक नजदीकी bare नाम का उपयोग करता है: **Check → `dsh-canary`**, **Root → `dsh-runtime-env`**, **Trace → `dsh-record`**, **Context → `dsh-scene`**, **Cost → `dsh-price`**, **Backup → `dsh-timecapsule`**, **Notify → `dsh-buzz`**। उत्पाद के नाम Check/Root/Trace/Context/Cost/Backup/Notify ही रहते हैं।

## इंस्टॉलेशन

```sh
# one-shot: core four + Kernel + Shell
dsh plugin --profile web add dsh-os-kit

# or individually
dsh plugin --profile web add dsh-act
dsh plugin --profile web add dsh-allow
dsh plugin --profile web add dsh-snip
dsh plugin --profile web add dsh-nest
dsh plugin --profile web add dsh-trigger
dsh plugin --profile web add dsh-seek
dsh plugin --profile web add dsh-stage
dsh plugin --profile web add dsh-ring
dsh plugin --profile web add dsh-canary
dsh plugin --profile web add dsh-runtime-env
dsh plugin --profile web add dsh-record

# AI gateway kernel (capability registry + os_* verbs)
dsh plugin --profile web add dsh-os-kernel

# optional small modules
dsh plugin --profile web add dsh-help
dsh plugin --profile web add dsh-scene
dsh plugin --profile web add dsh-price
dsh plugin --profile web add dsh-timecapsule
dsh plugin --profile web add dsh-buzz
dsh plugin --profile web add dsh-os-shell

# catalog CLI (no network, prints install plans)
npm i -g dsh-os-cli
dsh-os list
dsh-os doctor
dsh-os approvals list --state ~/.dsh/allow.json

# read-only MCP server prototype
npm i -g dsh-os-mcp
dsh-os-mcp --help

# A2A agent-card/task prototype (stdio)
npm i -g dsh-os-a2a
dsh-os-a2a --help
```

## रिपॉज़िटरी संरचना

```
packages/    प्रत्येक प्रिमिटिव के लिए एक npm पैकेज
examples/    बिना डिपेंडेंसी वाले चलने योग्य डेमो
docs/        डिज़ाइन नोट्स और इम्प्लीमेंटेशन कॉन्ट्रैक्ट
scripts/     स्कैफोल्ड, टेस्ट और पब्लिश हेल्पर
```

## स्थिति

तेईस पैकेज 0.1.x–0.4.x MVP प्रदान करते हैं: सेवाएँ, एजेंट टूल, परीक्षण और एक बंडल मैनिफ़ेस्ट (जहाँ लागू हो वहाँ लाइब्रेरी/CLI)। 0.2.0 में वास्तविक एडाप्टर जोड़े गए; 0.3.0 में कर्नेल + अनुमति अनुरोध प्रवाह + Act fs क्रियाएँ + मानव निगरानी जोड़ी गई है: Check हेडलेस रनर, Snip क्लिपबोर्ड कैप्चर, Trigger agent/fs/webhook स्रोत, Seek locator/memento प्रदाता, Stage macOS/Windows विंडो, Trace memento एडाप्टर, Ring webhook/ntfy/console चैनल और React शेल। 0.4.0 में एक-बार/उपयोग-बजट वाले ग्रांट (Allow 0.4), कर्नेल लेगेसी-टूल ब्रिज, MCP लेखन अनुमोदन, सुरक्षित Check रन और चार-मॉड्यूल वाला `dsh-os-kit` 0.4 जोड़ा गया है। `node scripts/test-all.mjs` 21 सुइट चलाता है; `npm run verify` पूर्ण चार-गेट रिलीज़ जाँच चलाता है। क्या इंस्टॉल किया जा सकता है और क्या अभी भी ज्ञात सीमा है, यह जानने के लिए [0.4 रिलीज़ नोट्स](docs/community/release-notes-0.4.md) देखें।

## विकास

```sh
node scripts/scaffold.mjs
node scripts/test-all.mjs
node scripts/publish.mjs act allow   # requires NPM_TOKEN
```

## CI और रिलीज़

CI (`.github/workflows/ci.yml`) सक्षम npm कैश के साथ Node 22 + 24 मैट्रिक्स पर चलता है, और क्रम से चार गेट निष्पादित करता है:

```sh
node scripts/test-all.mjs
node scripts/conformance.mjs
node scripts/pack-smoke.mjs
node scripts/check-versions.mjs
```

- `pack-smoke` प्रत्येक `packages/*` के लिए `npm pack --dry-run --json` चलाता है और यदि टारबॉल में `package.json`, `index.js`, `cordis.patch.yml`, `README.md` या `LICENSE` अनुपस्थित हो तो विफल हो जाता है।
- `check-versions` अमान्य `version`, ऊपरी सीमा के बिना `engines.dsh` रेंज, npmjs से भिन्न `publishConfig.registry`, या गैर-रिक्त `dependencies` होने पर विफल हो जाता है।

पैकेज परीक्षणों सहित यही क्रम स्थानीय रूप से `npm run verify` के रूप में चलता है।

रिलीज़ **कभी भी स्वचालित रूप से प्रकाशित नहीं होतीं**। `.github/workflows/release.yml` केवल `workflow_dispatch` है: यह कॉमा से अलग किया गया `package` इनपुट लेता है (जैसे `act,allow` जैसे डायरेक्टरी नाम या `dsh-act` जैसे npm नाम), Node 24 पर वही गेट चलाता है, फिर केवल चयनित पैकेजों को `npm pack` करता है और टारबॉल को बिल्ड आर्टिफ़ैक्ट के रूप में अपलोड करता है। प्रकाशन एक मैनुअल मेंटेनर चरण है: इसके लिए `NPM_TOKEN` रिपॉज़िटरी सीक्रेट (`dsh-*` प्रकाशित करने की अनुमति वाला ग्रैन्युलर npm टोकन), अनुमोदन-संरक्षित वातावरण और समीक्षित टारबॉल का स्पष्ट `npm publish` आवश्यक है। यह वर्कफ़्लो कभी `npm publish` नहीं चलाता।

## समुदाय / सत्यापन

- **सबमिशन पैकेज (तैयार, भेजा नहीं गया):** [awesome-dsh-plugin PR](docs/community/awesome-pr.md) — ठीक एक प्रविष्टि (`dsh-allow`); [dsh-market तैयारी](docs/community/dsh-market.md) — awesome मर्ज की प्रतीक्षा में। [launch.md](docs/community/launch.md) को ऐतिहासिक नोट्स के रूप में रखा गया है।
- **0.4 रिलीज़ नोट्स:** [中文 / English](docs/community/release-notes-0.4.md)।
- **सत्यापन:** [STATUS](docs/validation/STATUS.md) — 2026-11-21 तक **0/10 डिज़ाइन पार्टनर कॉल, 0/3 सक्रिय बाहरी इंस्टॉल, 0/1 Check POC**; मेंटेनर स्मोक अलग से [SMOKE.md](docs/validation/SMOKE.md) में है। कोई मनगढ़ंत डेटा नहीं।
- **आधिकारिक Discussions शोकेस:** **पोस्ट नहीं किया गया** — उपयोगकर्ता द्वारा रोकी गई क्रिया। एकमात्र सक्रिय मार्ग awesome → dsh-market है।
- **अपस्ट्रीम RFCs (सुझाव, आवश्यकताएँ नहीं):** [`ctx.actions`](docs/rfcs/ctx-actions.md), [`ctx.grant`](docs/rfcs/ctx-grant.md), [`ctx.triggers`](docs/rfcs/ctx-triggers.md)।
- **टेलीमेट्री:** [docs/telemetry.md](docs/telemetry.md) — डिफ़ॉल्ट रूप से बंद; डिफ़ॉल्ट रनटाइम कोई टेलीमेट्री या नेटवर्क कोड नहीं भेजता।
- **योगदान:** [CONTRIBUTING.md](CONTRIBUTING.md), [इश्यू टेम्पलेट](.github/ISSUE_TEMPLATE/) और [पुल रिक्वेस्ट टेम्पलेट](.github/PULL_REQUEST_TEMPLATE.md)।
- **DeepSeek से कोई संबद्धता नहीं।** DeepSeek और DeepSeek Harness अपने-अपने स्वामियों के ट्रेडमार्क हैं।

## लाइसेंस

MIT।
