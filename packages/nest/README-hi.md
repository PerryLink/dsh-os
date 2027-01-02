# Nest · `dsh-nest`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> DeepSeek Harness के लिए संस्करणित कार्यक्षेत्र प्रोफ़ाइल लेजर: संदर्भ, अनुमति प्रीसेट, पर्यावरण संदर्भ और सत्र डिफ़ॉल्ट (वर्तमान रिपॉजिटरी संस्करण: `0.1.1`; पंजीकृत npm संस्करण: `0.1.0`; अप्रकाशित संस्करण npm नवीनतम नहीं है)।

**यह मॉड्यूल एक सत्यापित, संस्करणित प्रोफ़ाइल लेजर है — सक्रिय रनटाइम नीति लागूकर्ता नहीं।** यह संस्करणित प्रोफ़ाइल सहेजता है, `diff` से बदलाव दिखाता है और एक-चरणीय वंशानुक्रम (`global` → कार्यक्षेत्र) हल करता है; यह अभी `nest.profile.yml` नहीं खोजता और सत्र/सैंडबॉक्स में लागू नहीं करता।

**DeepSeek से कोई संबद्धता नहीं है।** DeepSeek और DeepSeek Harness अपने संबंधित स्वामियों के ट्रेडमार्क हैं। यह एक स्वतंत्र समुदाय ओपन-सोर्स पैकेज है।

## इंस्टॉलेशन

```sh
dsh plugin --profile web add dsh-nest
```

शुद्ध ESM, शून्य रनटाइम निर्भरताएँ, Node.js 22.19+ (या 24.9+)।

## होस्ट सेवा `ctx.nest`

```js
import { GLOBAL, NestService } from 'dsh-nest'

const nest = ctx.get('nest')
// या वैकल्पिक stateFile स्थायीकरण के साथ सीधे बनाएँ:
const localNest = new NestService({ stateFile: '/path/to/nest-state.json' })

nest.set(GLOBAL, { contextFiles: ['AGENTS.md'], permissionPreset: 'read-only' })
nest.set('/work/acme', { title: 'Acme', envProfile: 'root:acme-dev', skills: ['pdf'] })
nest.resolve('/work/acme') // रीड-ओनली मर्ज: global -> workspace
nest.diff('/work/acme', { title: 'Acme 2' }) // बिना लिखे बदलाव देखें
```

`set`, `get`, `list`, `resolve`, `diff` और `remove` विधियाँ उपलब्ध हैं; `stateFile` न देने पर डेटा केवल प्रोसेस मेमोरी में रहता है।

## प्रोफ़ाइल स्कीमा व वंशानुक्रम

- **स्कीमा सत्यापन**: `path` (पूर्ण पथ या `"global"`), `title`, `contextFiles`, `permissionPreset`, `envProfile` (केवल संदर्भ, गुप्त मान नहीं), `defaults` (`{ model?, reasoning? }`), `skills`, `lifecycle` (`{ ttlDays?, archiveAfterDays? }`), `owners`, `version` (पूर्णांक ≥ 1)। अमान्य मान स्थिर त्रुटि `code` फेंकते हैं।
- **एक-चरणीय वंशानुक्रम (`resolve`)**: `GLOBAL` (`"global"`) आधार है; स्केलर फ़ील्ड कार्यक्षेत्र से ओवरराइड होते हैं, `contextFiles`/`skills`/`owners` का डुप्लिकेट-रहित संघ बनता है और `defaults`/`lifecycle` शालो-मर्ज होते हैं; दोनों अनुपस्थित होने पर `E_NOT_FOUND`।

## संस्करण नियंत्रण, `diff` व स्थायीकरण

- **आशावादी संस्करण**: नया प्रोफ़ाइल `version: 1` से शुरू होता है; प्रत्येक `set()` पूरा रिकॉर्ड बदलकर संस्करण 1 बढ़ाता है; पुराना/अमान्य संस्करण `E_VERSION` देता है।
- **`diff(path, patch)`**: `set()` की तरह सत्यापित करता है और लिखे बिना `{ path, created, hasChanges, changes, current, next }` लौटाता है।
- **परमाणु स्थायीकरण**: `stateFile` सेट करने पर अस्थायी फ़ाइल + `rename` द्वारा मोड `0600` (पैरेंट `0700`) में अनएन्क्रिप्टेड JSON सहेजा जाता है; खराब स्नैपशॉट `E_STATE_INVALID` फेंकता है।

## एजेंट टूल

| टूल | तर्क | परिणाम |
| --- | --- | --- |
| `nest_set` | `path` (आवश्यक), `profile` (आवश्यक ऑब्जेक्ट) | `{ profile }` |
| `nest_get` | `path` (आवश्यक) | `{ profile }` (अनुपस्थित पर `E_NOT_FOUND`) |
| `nest_list` | कोई नहीं | `{ profiles }` |
| `nest_diff` | `path` (आवश्यक), `patch` | `diff()` परिणाम |
| `nest_remove` | `path` (आवश्यक) | `{ path, removed }` |

सभी टूल `"global"` स्वीकार करते हैं और केवल Nest लेजर को छूते हैं, कार्यक्षेत्र फ़ाइलों या अनुमतियों को नहीं।

## सीमाएँ

- कोई `nest.profile.yml` खोज या फ़ाइल वॉचिंग नहीं; कोई सत्र/सैंडबॉक्स प्रवर्तन नहीं; कोई Root, Allow या Check कॉल नहीं; कोई नेटवर्क I/O, टाइमर, एन्क्रिप्शन या मल्टी-मशीन सिंक नहीं।

## परीक्षण व लाइसेंस

```sh
cd packages/nest
node --test
```

लाइसेंस: MIT।

## DSH संगतता

- **DeepSeek Harness `0.4.0-rc.1`** के लिए अनुकूलित (Cordis 4.x जीवनचक्र और प्लगइन अनुबंध, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`)।
