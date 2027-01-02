# Root · `dsh-runtime-env`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> DeepSeek Harness के लिए नामित और व्याख्या-योग्य एनवायरनमेंट प्रोफ़ाइल लेजर (वर्तमान रिपो संस्करण: `0.1.3`; पंजीकृत npm संस्करण: `0.1.2`; अप्रकाशित रिपो संस्करण npm नवीनतम नहीं हैं)।

**Root एक एनवायरनमेंट प्रोफ़ाइल लेजर और इंटरप्रेटर है — यह कभी `process.env` को पढ़ता या लिखता नहीं है।** `ctx.env` और पाँच `root_*` टूल इनहेरिटेंस, अस्वीकृति नियमों और प्रति-कुंजी उत्पत्ति के साथ नामित प्रोफ़ाइल रिकॉर्ड करते हैं, और प्रोसेस, शेल, प्रॉक्सी या `.env` फ़ाइलों को बदले बिना उन्हें एक प्रभावी दृश्य में हल करते हैं।

**DeepSeek से संबद्ध नहीं है।** DeepSeek और DeepSeek Harness अपने संबंधित स्वामियों के ट्रेडमार्क हैं। यह एक स्वतंत्र सामुदायिक पैकेज है।

## इंस्टॉलेशन

```sh
dsh plugin --profile web add dsh-runtime-env
```

Pure ESM, शून्य रनटाइम निर्भरता, Node.js 22.19+ (या 24.9+)।

## होस्ट सेवा `ctx.env`

```js
const env = ctx.get('env')

env.set('base', {
  vars: { NODE_ENV: 'development' },
  secretRefs: { OPENAI_API_KEY: 'cred:openai' },
  proxy: { https: 'https://127.0.0.1:7890', noProxy: 'localhost,127.0.0.1' },
  pathPrepend: ['/opt/homebrew/bin'],
  inherit: null,
  deny: ['AWS_*'],
  trust: 'user',
  scope: 'user',
})

env.set('acme-dev', {
  inherit: 'base',
  vars: { NODE_ENV: 'test' },
  pathPrepend: ['./node_modules/.bin'],
  trust: 'workspace',
  scope: 'workspace',
})

env.resolve('acme-dev')
env.explain('acme-dev', 'NODE_ENV')
```

`set`, `get`, `list`, `remove`, `resolve(name, { layer }?)`, और `explain(name, key)` प्रदान करता है, जो डीप कॉपी या संरचित उत्पत्ति लौटाते हैं।

## प्रोफ़ाइल स्कीमा और रेज़ोल्यूशन

- **सत्यापन**: वेरिएबल नाम `^[A-Z_][A-Z0-9_]*$` से मेल खाने चाहिए; `vars` सीक्रेट-जैसे मानों की जाँच करता है (`secret_in_vars` के साथ विफल, इसके बजाय `secretRefs` उपयोग करें); `proxy` एम्बेडेड यूज़रइन्फो को प्रतिबंधित करता है; `deny` केस-इनसेंसिटिव ग्लॉब (`A-Z a-z 0-9 _ . * -`, अधिकतम 128 वर्ण) का समर्थन करता है; अज्ञात फ़ील्ड अस्वीकार किए जाते हैं।
- **इनहेरिटेंस और दृश्यता सीमा**: `resolve()` पूर्वज से लक्ष्य तक `vars`/`secretRefs`, `proxy` (फ़ील्ड दर फ़ील्ड), `pathPrepend` (क्रम में डुप्लिकेट हटाकर), और `deny` (यूनियन को `denied` में हटाकर) मर्ज करता है। `{ layer }` `user < workspace < agent` लागू करता है और सीमा पार करने पर `layer_forbidden` देता है; `explain()` अस्वीकृत कुंजियों के मान उजागर नहीं करता।

## स्थायी संग्रहण

```js
apply(ctx, { stateFile: '/home/me/.dsh/root/profiles.json' })
```

`stateFile` सेट करने पर प्रत्येक `set`/`remove` पर `{ "version": 1, "profiles": [...] }` को मोड `0600` में एटॉमिक रूप से लिखा जाता है (लेखन विफलता पर मेमोरी रोलबैक होती है); दूषित स्थिति `state_invalid` फेंकती है।

## एजेंट टूल

| टूल | उद्देश्य |
| --- | --- |
| `root_set` | प्रोफ़ाइल बनाएँ या बदलें (हमेशा `trust: agent`, `scope: agent` के रूप में संग्रहीत) |
| `root_get` | एक प्रोफ़ाइल पढ़ें (न मिलने पर `profile_not_found`) |
| `root_list` | सभी प्रोफ़ाइल सूचीबद्ध करें |
| `root_resolve` | `agent` सीमा पर एक प्रोफ़ाइल हल करें (`layer` तर्क नहीं) |
| `root_explain` | `agent` सीमा पर एक कुंजी का स्रोत, ओवरराइड या अस्वीकृति कारण समझाएँ |

## सुरक्षा और सीमाएँ

- कोई एनवायरनमेंट इंजेक्शन, प्रॉक्सी इंस्टॉलेशन या क्रेडेंशियल रेज़ोल्यूशन नहीं; `root_set` `agent` से ऊपर के ट्रस्ट वाला प्रोफ़ाइल नहीं बना सकता; `vars` में सीक्रेट जाँच सर्वोत्तम-प्रयास है और क्रेडेंशियल स्टोर का विकल्प नहीं है।

## परीक्षण और लाइसेंस

```sh
cd packages/root
node --test
```

लाइसेंस: MIT।

## DSH संगतता

- **DeepSeek Harness `0.4.0-rc.1`** के लिए अनुकूलित (Cordis 4.x लाइफसाइकल और प्लगइन अनुबंध, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`)।
