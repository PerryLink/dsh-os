# Trigger · `dsh-trigger`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> DeepSeek Harness के लिए डिडुप्लीकेशन, कंडीशन DSL, कूलडाउन और `agent` / `fs` / `webhook` स्रोतों के साथ इन-मेमोरी इवेंट-टू-एक्शन ट्रिगर फैब्रिक (वर्तमान रिपो संस्करण: `0.4.2`; पंजीकृत npm संस्करण: `0.4.1`; अप्रकाशित रिपो संस्करण npm नवीनतम नहीं हैं)।

**Trigger `ctx.triggers` और सात `trigger_*` टूल के माध्यम से इवेंट को एक्शन तक रूट करता है: डिडुप्लीकेशन के साथ at-least-once डिलीवरी, प्रति-ट्रिगर `cooldownMs`, 2 KiB-सीमित रिडैक्टेड पेलोड प्रोजेक्शन और स्रोत टेंट प्रसार।**

**DeepSeek से संबद्ध नहीं है।** DeepSeek और DeepSeek Harness अपने संबंधित स्वामियों के ट्रेडमार्क हैं। यह एक स्वतंत्र सामुदायिक पैकेज है।

## इंस्टॉलेशन

```sh
dsh plugin --profile web add dsh-trigger
```

Pure ESM, शून्य रनटाइम निर्भरता, Node.js 22.19+ (या 24.9+)।

## होस्ट सेवा `ctx.triggers` और निष्पादन नियम

```js
const triggers = ctx.get('triggers')
triggers.register({
  id: 'on-error',
  event: 'agent/error',
  cooldownMs: 5000,
  when: { equals: ['level', 'fatal'] },
  action: 'notify',
})
```

- केवल इन-मेमोरी; डिडुप्लीकेशन के साथ at-least-once डिलीवरी, कंडीशन DSL और प्रति-ट्रिगर `cooldownMs` प्रदान करता है।
- `runs()` प्रदर्शन `path` के साथ 2 KiB-सीमित रिडैक्टेड `payload` प्रोजेक्शन सहेजता है।

## अंतर्निहित इवेंट स्रोत

- **`agent`**: `session/event`, `agent/error` और `agent/status` की सदस्यता लेता है।
- **`fs`**: `ctx.fs.watch` पर नॉन-रिकर्सिव स्नैपशॉट डिफ़ (`debounceMs: 300`)।
- **`webhook`**: `ctx.webServer` पर `POST /os-trigger/<token>` माउंट करता है, `allowNonLoopback: true` के बिना केवल लूपबैक, `maxBodyBytes: 262144`, `replayWindowMs: 300000`, और `secretEnv` के साथ HMAC हेडर `x-dsh-trigger-signature-256` सत्यापन।

## एजेंट टूल

| टूल | उद्देश्य |
| --- | --- |
| `trigger_register` | इवेंट मैचर, कंडीशन DSL और `cooldownMs` के साथ ट्रिगर पंजीकृत करें |
| `trigger_list` | पंजीकृत ट्रिगर सूचीबद्ध करें |
| `trigger_fire` | मैन्युअल रूप से इवेंट चलाएँ (अनटेंटेड) |
| `trigger_runs` | हाल के ट्रिगर रन और 2 KiB रिडैक्टेड पेलोड प्रोजेक्शन देखें |
| `trigger_sources` | `agent` / `fs` / `webhook` इवेंट स्रोतों की स्थिति सूचीबद्ध करें |
| `trigger_source_start` | कोई इवेंट स्रोत प्रारंभ करें |
| `trigger_source_stop` | कोई इवेंट स्रोत बंद करें |

## सुरक्षा और टेंट प्रसार

- स्रोत-संचालित रन और सहेजे गए पेलोड प्रोजेक्शन दोनों में `tainted: true` और `taintSource` होते हैं; केवल मैन्युअल `trigger_fire` अनटेंटेड रहता है।
- `webhook` डिफ़ॉल्ट रूप से केवल लूपबैक अनुरोध स्वीकार करता है और HMAC सत्यापन व `replayWindowMs` से रीप्ले सुरक्षा लागू करता है।

## परीक्षण और लाइसेंस

```sh
cd packages/trigger
node --test
```

लाइसेंस: MIT।

## DSH संगतता

- **DeepSeek Harness `0.4.0-rc.1`** के लिए अनुकूलित (Cordis 4.x लाइफसाइकल और प्लगइन अनुबंध, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`)।
