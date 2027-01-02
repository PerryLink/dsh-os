# Allow · `dsh-allow`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> DeepSeek Harness के लिए निरस्त करने योग्य क्षमता अनुदान (Grant) और ऑडिट-तैयार अनुमति केंद्र (रिपॉजिटरी वर्तमान संस्करण: `0.4.2`, npm पंजीकृत संस्करण: `0.4.1` — अप्रकाशित संस्करण को npm नवीनतम नहीं माना जाता)।

`dsh-allow` होस्ट इंटरफ़ेस `ctx.allow` और मॉडल टूल्स (`request`/`wait`/`list`/`check`) प्रदान करता है। यह डिफ़ॉल्ट रूप से इन-मेमोरी है और वैकल्पिक परमाणु JSON (`fsync`) पर्सिस्टेंस का समर्थन करता है। अनुमोदन दो-चरण प्रोटोकॉल है: मॉडल केवल लंबित `Request` बना सकता है, केवल मानव `approve`/`deny` का निर्णय करता है, और अनुमोदन एक ही लेखन में उपयोग-बजट वाले `Grant` (डिफ़ॉल्ट 1 उपयोग) को बनाता है।

> **यह नियंत्रण तल है, सैंडबॉक्स नहीं। आउट-ऑफ़-टर्न प्राधिकरण Grant द्वारा किया जाता है।**

**DeepSeek से संबद्ध नहीं है।** DeepSeek और DeepSeek Harness अपने-अपने स्वामियों के ट्रेडमार्क हैं। यह एक स्वतंत्र सामुदायिक ओपन-सोर्स पैकेज है।

## इंस्टॉलेशन

```sh
dsh plugin --profile web add dsh-allow
```

शून्य रनटाइम निर्भरताएँ, कोई बिल्ड चरण नहीं, Node.js 22+।

## होस्ट इंटरफ़ेस और सेवा API

```js
import { apply } from 'dsh-allow'

const service = apply(ctx, {
  stateFile: '/path/to/allow-state.json',
  exposeAdminTools: false,
})
const allow = ctx.get('allow')
```

| विधि | परिणाम |
| --- | --- |
| `request({ subject, capability, scope = '*', ttlMs?, maxUses? = 1, reason? })` | लंबित `Request` (`maxUses` सीमा `1..100`; विशेषाधिकार फ़ील्ड पर `E_PRIVILEGED`) |
| `approve({ id, by, scope?, maxUses? = 1 })` | `requestHash` से बंधा `{ request, grant }` |
| `deny({ id, by, reason })` | `{ request }` (अंतिम और आइडेंपोटेंट) |
| `requests({ status?, subject? })` | फ़िल्टर किए गए `Request[]` |
| `wait(id, { timeoutMs?, subject? })` | पोलिंग द्वारा वर्तमान `Request` (डिफ़ॉल्ट 5s, अधिकतम 25s) |
| `issue({ subject, capability, scope = '*', ttlMs?, maxUses?, approver = 'user', evidence? })` | प्रत्यक्ष `Grant` जारी करना (एडमिन पथ) |
| `check({ subject, capability, scope })` | `{ allowed, grant?, reason, remainingUses }`; अनुमति पर 1 उपयोग घटता है |
| `revoke(id, { subject }?)` | `Grant` निरस्त करें |
| `list(filter?)` | फ़िल्टर किए गए `Grant[]` |
| `audit(limit = 100)` / `auditStats()` | ऑडिट इवेंट्स (अधिकतम 200 चेक, कुल 2000) और आँकड़े |

स्कोप `*`, प्रीफ़िक्स वाइल्डकार्ड (`repo:*`), सटीक मिलान (`repo:src`) और सरणी का समर्थन करते हैं। Grant TTL डिफ़ॉल्ट 24 घंटे (अधिकतम 30 दिन) और Request TTL डिफ़ॉल्ट 10 मिनट (अधिकतम 30 मिनट) है।

## एजेंट टूल्स

डिफ़ॉल्ट टूल्स: `allow_check`, `allow_request`, `allow_wait`, `allow_requests`। एडमिन टूल्स (`allow_issue`, `allow_approve`, `allow_deny`, `allow_revoke`, `allow_list`) केवल `exposeAdminTools: true` सेट करने पर पंजीकृत होते हैं।

- `allow_check` — `subject`/`capability`/`scope` जाँचता है और `remainingUses` लौटाता है।
- `allow_request` — लंबित `Request` बनाता है (`maxUses` डिफ़ॉल्ट 1, अधिकतम 100)।
- `allow_wait` — एक अनुरोध की स्थिति पोल करता है।
- `allow_requests` — दिए गए `subject` के लंबित अनुरोध सूचीबद्ध करता है।

## पर्सिस्टेंस

डिफ़ॉल्ट इन-मेमोरी। `config.stateFile` सेट करने पर `0600` अस्थायी फ़ाइल + `fsync` + परमाणु `rename` से सेव होता है (स्कीमा संस्करण `2`, `dsh-os approvals` CLI के अनुकूल)। क्षतिग्रस्त फ़ाइल पर `E_STATE` के साथ फेल-क्लोज़ होता है।

```sh
dsh-os approvals list --state /path/to/allow-state.json
dsh-os approvals approve req_... --by alice --state /path/to/allow-state.json
dsh-os approvals deny req_... --reason "not now" --state /path/to/allow-state.json
```

## सुरक्षा मॉडल

- **फेल क्लोज़्ड**: अज्ञात, समय-समाप्त, निरस्त, समाप्त या क्षतिग्रस्त स्थिति कभी अनुमति नहीं देती।
- **मॉडल स्व-अनुमोदन नहीं**: डिफ़ॉल्ट टूल्स अनुदान स्वीकृत या जारी नहीं कर सकते।
- **हैश बाइंडिंग और परमाणु उपभोग**: `approve` पहले `requestHash` सत्यापित करता है और डिफ़ॉल्ट 1 उपयोग देता है।
- **अस्वीकृति प्राथमिकता**: Grant DSH अस्वीकृति नीति को ओवरराइड नहीं करता; `evidence` में गुप्त कुंजियाँ न रखें।

## परीक्षण

```sh
cd packages/allow
node --test
```

## लाइसेंस

MIT।

## DSH संगतता

- **DeepSeek Harness `0.4.0-rc.1`** के अनुकूल (Cordis 4.x जीवनचक्र और प्लगइन अनुबंध, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`)।
