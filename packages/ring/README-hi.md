# Ring · `dsh-ring`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> DeepSeek Harness के लिए अनुमोदन SLA, पावती, एस्केलेशन और अपरिवर्तनीय ऑडिट रसीद मॉड्यूल, ऑप्ट-इन व Allow-Grant-नियंत्रित webhook/ntfy वितरण सहित (वर्तमान रिपॉजिटरी संस्करण: `0.4.1`; पंजीकृत npm संस्करण: `0.4.0`; अप्रकाशित संस्करण npm नवीनतम नहीं है)।

**Ring एक अनुमोदन SLA लेजर है — न कि नोटिफ़िकेशन ऐप या दूरस्थ अनुमोदन पथ।** डिफ़ॉल्ट पूरी तरह ऑफ़लाइन है: कोई चैनल सक्षम नहीं, कोई URL कॉन्फ़िगर नहीं, कोई सॉकेट खुला नहीं और हर चरण स्थानीय अपरिवर्तनीय रसीद लिखता है। `ack` अनुमोदन नहीं है, `ring_notify` केवल अलर्ट भेजता है और अंतिम निर्णय वेब/होस्ट अनुमोदन से आता है।

**DeepSeek से कोई संबद्धता नहीं है।** DeepSeek और DeepSeek Harness अपने संबंधित स्वामियों के ट्रेडमार्क हैं। यह एक स्वतंत्र समुदाय ओपन-सोर्स पैकेज है।

## इंस्टॉलेशन

```sh
dsh plugin --profile web add dsh-ring
```

शून्य रनटाइम निर्भरताएँ, शुद्ध ESM, Node.js 22.19+ (या 24.9+)।

## होस्ट सेवा `ctx.ring`

```js
const kase = ctx.ring.raise({ source: 'approval', risk: 'write' })

// 1. होस्ट पक्ष से बाहरी भेजने हेतु Grant जारी करें (Ring स्वयं Grant जारी नहीं करता)
ctx.allow.issue({ subject: 'ring:service', capability: 'ring:notify', scope: '*' })

// 2. स्पष्ट चैनल ऑप्ट-इन (कॉन्फ़िगरेशन कोई नेटवर्क I/O नहीं करता)
ctx.ring.configureChannels({
  webhook: { url: 'https://hooks.example.com/ring', secret: process.env.RING_HMAC_SECRET },
  ntfy: { topic: 'ring-alerts', baseUrl: 'https://ntfy.sh', priority: 'high' },
})

await ctx.ring.tick(Date.now())
await ctx.ring.notify(kase.id, { channel: 'webhook', subject: 'ring:service' })
ctx.ring.ack(kase.id, { by: 'alice@example.com' })
ctx.ring.resolve(kase.id, { decision: 'allowed-once' })
const receipts = ctx.ring.receipts(kase.id)
```

`raise`, `configureChannels`, `channels`, `notify`, `tick`, `ack`, `escalate`, `resolve`, `list`, `get` और `receipts` उपलब्ध हैं।

## अधिसूचना चैनल व Grant-नियंत्रित बाहरी वितरण

- **डिफ़ॉल्ट ऑफ़लाइन**: चैनल रजिस्ट्री खाली रहती है; प्लगइन कॉन्फ़िग `channels` या `configureChannels({ webhook?, ntfy?, console? })` से स्पष्ट रूप से सक्षम करें। `webhook` HMAC `X-Ring-Signature: sha256=<hex>` व 5 सेकंड टाइमआउट समर्थित है; `ntfy` का डिफ़ॉल्ट `https://ntfy.sh` है; `console` केवल stdout पर लिखता है। पेलोड में कारण, टूल तर्क, पथ, गुप्त मान या अनुमोदन कॉलबैक नहीं होते।
- **Grant गेट**: भेजने से पहले `ctx.get('allow').check({ subject, capability: 'ring:notify', scope: '*' })` जाँचा जाता है। `requireGrant` डिफ़ॉल्ट `true` है (`false` केवल परीक्षण/माइग्रेशन हेतु)। स्वचालित `tick()` प्लगइन कॉन्फ़िग `subject` उपयोग करता है और अनुमति न होने पर `blocked` रसीद लिखता है; `notify()`/`ring_notify` `subject` न होने पर `E_INVALID_ARGUMENT` और Grant न होने पर बिना रसीद `E_DENIED` (`subcode: 'grant_required'`) लौटाता है।

## SLA अवस्थाएँ व अपरिवर्तनीय रसीदें

- **डिफ़ॉल्ट श्रृंखला**: `t0 = 0 s (local)`, `t1 = 3 min (local)`, `t2 = 10 min (webhook)`, `t3 = 30 min (voice)`, 60 मिनट में समय-समाप्त (`expired`)। `ack` मामले का स्वचालित एस्केलेशन रुक जाता है; समय-समाप्त मामला केवल स्पष्ट `escalate(id, { to })` से पुनः खुलता है (`late` चिह्नित); प्रत्येक `tick` अधिकतम एक उच्चतम देय एस्केलेशन दर्ज करता है।
- **अपरिवर्तनीय रसीदें**: `kind` में `delivery`, `blocked`, `escalation`, `ack`, `decision`, `expiry` और स्थिर `dedupeKey` (`<caseId>:t<level>:<channel>`) शामिल हैं, फ़्रीज़ संग्रहीत होकर प्रतियाँ लौटती हैं।

## एजेंट टूल

| टूल | तर्क |
| --- | --- |
| `ring_raise` | `source`, वैकल्पिक `risk`, `ttlMs`, `escalationChain` |
| `ring_ack` | `id`, `by` |
| `ring_escalate` | `id`, वैकल्पिक `to` |
| `ring_list` | वैकल्पिक `status` |
| `ring_receipts` | `id` |
| `ring_channels` | कोई नहीं |
| `ring_notify` | `id`, वैकल्पिक `channel` (केवल `exec.subject` अग्रेषित) |
| `ring_tick` | वैकल्पिक `at` (एपक ms) |

जानबूझकर मॉडल-सुलभ `ring_resolve` नहीं दिया गया है; अंतिम निर्णय केवल मानव/होस्ट अनुमोदन से दर्ज होता है।

## त्रुटि कोड

| कोड | अर्थ |
| --- | --- |
| `E_STATE` | अमान्य अवस्था संक्रमण (बंद/समाप्त मामले पर सीधा `ack`/`resolve`) |
| `E_NOT_FOUND` | अज्ञात मामला `id` |
| `E_INPUT` | अमान्य तर्क, जोखिम, स्थिति, टाइमस्टैम्प, लक्ष्य या चैनल कॉन्फ़िग |
| `E_INVALID_ARGUMENT` | `requireGrant` चालू होने पर `subject` के बिना `notify()`/`ring_notify` कॉल |
| `E_DENIED` | सक्रिय `ring:notify` Grant अनुपस्थित (`subcode: 'grant_required'`) |
| `E_TTL` / `E_CHAIN` | अमान्य `ttlMs` या अमान्य/डुप्लिकेट एस्केलेशन श्रृंखला |
| `E_UNAVAILABLE` | चैनल कॉन्फ़िगर नहीं, वितरण विफल या टाइमआउट |

## सीमाएँ

- कोई स्थायीकरण, टेलीमेट्री, इनबाउंड वेब सर्वर, दूरस्थ अनुमोदन या स्वचालित नेटवर्क नहीं; टाइमआउट डिफ़ॉल्ट 5 सेकंड और विफलता कभी अनुमोदन निर्णय नहीं बनती।

## परीक्षण व लाइसेंस

```sh
cd packages/ring
node --test
```

लाइसेंस: MIT।

## DSH संगतता

- **DeepSeek Harness `0.4.0-rc.1`** के लिए अनुकूलित (Cordis 4.x जीवनचक्र और प्लगइन अनुबंध, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`)।
