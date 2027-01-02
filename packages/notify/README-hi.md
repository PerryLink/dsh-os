# Notify · `dsh-buzz`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> DeepSeek Harness सूचनाओं के लिए चैनल रजिस्ट्री और स्थानीय डिलीवरी लेजर (वर्तमान रिपॉजिटरी संस्करण: `0.1.2`; पंजीकृत npm संस्करण: `0.1.1`; अप्रकाशित संस्करण npm नवीनतम नहीं है)।

**केवल रूटिंग और स्थानीय लेजर — कोई वास्तविक चैनल लागू नहीं है और कुछ भी प्रोसेस से बाहर नहीं जाता।** `ctx.notify` पंजीकृत चैनलों का प्रबंधन करता है, `send()` को रूट करता है और हर प्रयास को दर्ज करता है। npm पर `dsh-notify` पहले से किसी अन्य पैकेज के पास होने के कारण यह मॉड्यूल उत्पाद नाम **Notify** के साथ `dsh-buzz` के रूप में प्रकाशित होता है।

**DeepSeek से कोई संबद्धता नहीं है।** DeepSeek और DeepSeek Harness अपने संबंधित स्वामियों के ट्रेडमार्क हैं। यह एक स्वतंत्र समुदाय ओपन-सोर्स पैकेज है।

## इंस्टॉलेशन

```sh
dsh plugin --profile web add dsh-buzz
```

शून्य रनटाइम निर्भरताएँ, शुद्ध ESM, Node.js 22.19+ (या 24.9+)।

## होस्ट सेवा `ctx.notify`

```js
ctx.notify.registerChannel({
  name: 'im',
  async send({ id, channel, title, body, priority }) {
    // ट्रांसपोर्ट बाहरी एडेप्टर का है; कोई वास्तविक चैनल बंडल नहीं है
  },
})

await ctx.notify.send({
  channel: 'im',
  title: 'Ring escalation t2',
  body: 'Approval case 4f2c is 10 minutes old.',
  priority: 'high',
  dedupeKey: 'ring:4f2c:t2',
})

ctx.notify.history(20) // नवीनतम पहले
ctx.notify.clear()
```

| विधि | उद्देश्य |
| --- | --- |
| `registerChannel({ name, send })` | एडेप्टर पंजीकृत कर `{ name }` लौटाता है; डुप्लिकेट नाम पर `E_CONFLICT`। |
| `channels()` | पंजीकरण क्रम में चैनल नाम। |
| `send({ channel, title, body?, priority?, dedupeKey? })` | सूचना रूट कर `{ delivery, deduped }` लौटाता है; `priority` `low`/`normal`/`high`/`urgent` (डिफ़ॉल्ट `normal`); अज्ञात चैनल बिना लिखे `E_UNAVAILABLE` देता है। |
| `history(limit = 50)` | नवीनतम पहले डिलीवरी रिकॉर्ड (1–1000)। |
| `clear()` | लेजर व डिड्यूप मेमोरी साफ कर `{ cleared }` लौटाता है; पंजीकृत चैनल बने रहते हैं। |

प्रत्येक रिकॉर्ड `{ id, channel, ok, error, at }` फ़्रीज़ रहता है और कॉपी लौटती है। **एडेप्टर विफलता थ्रो नहीं होती बल्कि लेजर में दर्ज होती है**; केवल रूटिंग/इनपुट त्रुटियाँ अस्वीकार होती हैं।

## डिड्यूप व प्लगइन कॉन्फ़िग

- **वैश्विक `dedupeKey` आइडेम्पोटेंसी**: डिफ़ॉल्ट 5 मिनट की विंडो में एक कुंजी सभी चैनलों में केवल एक बार भेजी जाती है; दोहराव मूल `delivery` व `deduped: true` लौटाता है। विफल प्रयास भी कुंजी उपयोग करता है; `clear()` इसे रीसेट करता है (प्रोसेस-स्थानीय)।
- **प्लगइन कॉन्फ़िग**: `dedupeWindowMs` (धनात्मक ms) और `now` (परीक्षण क्लॉक फ़ंक्शन)।

## एजेंट टूल

| टूल | तर्क | परिणाम |
| --- | --- | --- |
| `notify_send` | `channel`, `title`, वैकल्पिक `body`, `priority`, `dedupeKey` | `{ delivery, deduped }` |
| `notify_channels` | कोई नहीं | `{ channels }` |
| `notify_history` | वैकल्पिक `limit` | `{ history }` |

## त्रुटि कोड

| कोड | अर्थ |
| --- | --- |
| `E_UNAVAILABLE` | अनुरोधित चैनल पंजीकृत नहीं है |
| `E_CONFLICT` | चैनल नाम पहले से पंजीकृत है |
| `E_INVALID_ARGUMENT` | कॉन्फ़िग, चैनल, शीर्षक, बॉडी, प्राथमिकता, कुंजी या सीमा अमान्य |

## सीमाएँ

- शुद्ध राउटर व स्थानीय लेजर: कोई नेटवर्क, स्थायीकरण, टेलीमेट्री या बंडल एडेप्टर नहीं। लेजर केवल स्थानीय प्रयास सिद्ध करता है, दूरस्थ स्वीकृति नहीं।

## परीक्षण व लाइसेंस

```sh
cd packages/notify
node --test
```

लाइसेंस: MIT।

## DSH संगतता

- **DeepSeek Harness `0.4.0-rc.1`** के लिए अनुकूलित (Cordis 4.x जीवनचक्र और प्लगइन अनुबंध, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`)।
