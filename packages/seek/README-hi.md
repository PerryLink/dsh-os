# Seek · `dsh-seek`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> DeepSeek Harness के लिए क्रॉस-सोर्स साक्ष्य खोज और सत्यापन-योग्य `dsh://` संदर्भ रेज़ोल्यूशन (वर्तमान रिपो संस्करण: `0.5.2`; पंजीकृत npm संस्करण: `0.5.1`; अप्रकाशित रिपो संस्करण npm नवीनतम नहीं हैं)।

**Seek `ctx.evidence` और चार `seek_*` टूल के माध्यम से कई स्रोतों से साक्ष्य एकत्र करता है और `os.result/v1` एनवेलप में सत्यापन-योग्य `dsh://<source>/<id>` संदर्भ जारी करता है।** प्रत्येक मर्ज की गई प्रविष्टि `tainted: true` व `taintSource` के साथ चिह्नित होती है, `Promise.allSettled` द्वारा आंशिक परिणाम सुरक्षित रहते हैं, और वैकल्पिक प्रथम-पक्ष प्रदाता स्वचालित रूप से पहचाने जा सकते हैं।

**DeepSeek से संबद्ध नहीं है।** DeepSeek और DeepSeek Harness अपने संबंधित स्वामियों के ट्रेडमार्क हैं। यह एक स्वतंत्र सामुदायिक पैकेज है।

## इंस्टॉलेशन

```sh
dsh plugin --profile web add dsh-seek
```

Pure ESM, शून्य रनटाइम निर्भरता, Node.js 22.19+ (या 24.9+)।

## होस्ट सेवा `ctx.evidence`

```js
const evidence = ctx.get('evidence')

evidence.register({
  name: 'notes',
  async search(query, { limit, offset }) {
    return [{ ref: 'dsh://notes/42', title: 'Spec', snippet: '...', score: 0.9 }]
  },
  async resolve(ref) {
    return { ref, content: 'Full note text' }
  },
})

const page = await evidence.search('spec', { limit: 10, offset: 0, timeoutMs: 10000 })
const doc = await evidence.resolve('dsh://notes/42', { timeoutMs: 10000 })
```

- मानक `os.result/v1` एनवेलप लौटाता है (`limit` डिफ़ॉल्ट `10`, अधिकतम `50`, `offset` और `timeoutMs` डिफ़ॉल्ट `10000`)।
- `Promise.allSettled` के साथ समवर्ती रूप से चलता है ताकि किसी एक प्रदाता के विफल या टाइमआउट होने पर भी आंशिक परिणाम मिलें और त्रुटियाँ `errors` में दर्ज हों।
- प्रत्येक मर्ज परिणाम `tainted: true` और `taintSource` से टैग होता है; संदर्भ `dsh://<source>/<id>` (अधिकतम 512 वर्ण) का पालन करते हैं।

## अंतर्निहित प्रथम-पक्ष प्रदाता

`seek_register_defaults` (या ऑटो-डिटेक्शन) तीन प्रथम-पक्ष प्रदाताओं को वैकल्पिक रूप से जोड़ता है:

- **`locator`**: `locator_find` (कंटेंट मोड) और `locator_resolve` (मेटाडेटा मोड) का उपयोग करता है; fail-closed `pathPrefix=<cwd>` लागू करता है और `cwd` न होने पर `E_UNAUTHORIZED` लौटाता है।
- **`memento`**: `ctx.memory.query` को केवल `scope: "user-global"` और `agentKey` के साथ क्वेरी करता है — कभी workspace स्कोप नहीं पढ़ता।
- **`trace`**: केवल सक्रिय लेजर पर `ctx.trace.search`/`list` जोड़ता है और `resolvable: true` व `tainted: true` लौटाता है।

## एजेंट टूल

| टूल | उद्देश्य |
| --- | --- |
| `seek_search` | पंजीकृत प्रदाताओं में खोज करें और `os.result/v1` पृष्ठ लौटाएँ |
| `seek_resolve` | एक `dsh://<source>/<id>` संदर्भ का पूर्ण पेलोड हल करें |
| `seek_providers` | पंजीकृत प्रदाताओं और उनकी क्षमताओं की सूची दिखाएँ |
| `seek_register_defaults` | उपलब्ध प्रथम-पक्ष प्रदाताओं (`locator` / `memento` / `trace`) का स्वतः पता लगाकर पंजीकृत करें |

## सुरक्षा और सीमाएँ

- सभी मर्ज किए गए परिणाम अविश्वसनीय (`tainted: true`, `taintSource`) चिह्नित होते हैं ताकि डाउनस्ट्रीम नीतियाँ उन्हें स्पष्ट रूप से अलग रख सकें।
- `locator` fail-closed कार्यशील निर्देशिका सीमा लागू करता है; `memento` कभी workspace मेमोरी में प्रवेश नहीं करता।
- `timeoutMs` प्रत्येक खोज या रेज़ोल्यूशन को सीमित करता है ताकि धीमे प्रदाता पाइपलाइन न रोक सकें।

## परीक्षण और लाइसेंस

```sh
cd packages/seek
node --test
```

लाइसेंस: MIT।

## DSH संगतता

- **DeepSeek Harness `0.4.0-rc.1`** के लिए अनुकूलित (Cordis 4.x लाइफसाइकल और प्लगइन अनुबंध, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`)।
