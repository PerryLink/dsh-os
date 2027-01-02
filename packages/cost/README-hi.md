# Cost · `dsh-price`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> DeepSeek Harness के लिए वैकल्पिक लागत एडाप्टर: मीटर पासथ्रू, स्थानीय USD बजट लेज़र और प्री-फ़्लाइट गेट (रिपॉजिटरी वर्तमान संस्करण: `0.1.1`, npm पंजीकृत संस्करण: `0.1.0` — अप्रकाशित संस्करण को npm नवीनतम नहीं माना जाता)।

**यह मॉड्यूल एक एडाप्टर है, मीटर नहीं।** सारांश के लिए `dsh-cost-meter` के साथ उपयोग करें। `dsh-price` (उत्पाद नाम **Cost**) केवल स्थानीय USD बजट और प्री-फ़्लाइट गेट सँभालता है; यह **टोकन नहीं गिनता, मूल्य नहीं निकालता, व्यय इतिहास नहीं सहेजता और नेटवर्क अनुरोध नहीं करता**।

> npm पर `dsh-cost` किसी अन्य प्रोजेक्ट का नाम है; यह मॉड्यूल `dsh-price` के रूप में प्रकाशित है।

**DeepSeek से संबद्ध नहीं है।** DeepSeek और DeepSeek Harness अपने-अपने स्वामियों के ट्रेडमार्क हैं। यह एक स्वतंत्र सामुदायिक ओपन-सोर्स पैकेज है।

## इंस्टॉलेशन

```sh
dsh plugin --profile web add dsh-cost-meter
dsh plugin --profile web add dsh-price
```

शून्य रनटाइम निर्भरताएँ, कोई बिल्ड नहीं, Node.js 22.19+ (या 24.9+)।

## यह क्या है / क्या नहीं

| क्षमता | `dsh-cost-meter` | Cost (`dsh-price`) |
| --- | --- | --- |
| टोकन गणना, मूल्य निर्धारण, व्यय लेज़र | हाँ | **नहीं** |
| बाहरी मीटर पढ़ना | — | हाँ (`ctx.costMeter` / `ctx.cost`) |
| स्थानीय USD बजट लेज़र | वैकल्पिक | **हाँ** (`ctx.cost`) |
| प्री-फ़्लाइट बजट गेट (`E_LIMIT`) | — | **हाँ** |
| नेटवर्क / टेलीमेट्री | अपनी नीति | **कोई नहीं** |

मीटर के बिना भी बजट लेज़र और गेट काम करते रहते हैं।

## होस्ट सेवा `ctx.cost`

```js
const cost = ctx.get('cost')

await cost.summary()
cost.setBudget({ scope: 'session:42', limitUsd: 2, period: 'session' })
cost.listBudgets()
cost.check({ scope: 'session:42', estimatedUsd: 1.5 })
// सीमा पार होने पर { allowed: false, code: 'E_LIMIT', ... }
```

- `summary()` पहले `ctx.costMeter` पढ़ता है और `today`, `month`, `total`, `budgetUsed` लौटाता है; त्रुटि कभी थ्रो नहीं करता।
- बजट `(scope, period)` द्वारा कुंजीबद्ध होते हैं (`period`: `session`/`day`/`month`/`total`); सीमा पार होने पर `E_LIMIT` लौटता है।
- डिफ़ॉल्ट इन-मेमोरी; `{ stateFile }` देने पर परमाणु JSON (संस्करण `1`) में सहेजा जाता है और क्षतिग्रस्त होने पर `E_STATE` देता है।

## एजेंट टूल्स

- `cost_summary` — कोई तर्क नहीं; `summary()` लौटाता है।
- `cost_budget_set` — आवश्यक `limitUsd`; वैकल्पिक `scope`, `period`।
- `cost_budget_check` — आवश्यक `estimatedUsd`; वैकल्पिक `scope`, `spentUsd`, `period`।

## परीक्षण

```sh
cd packages/cost
node --test
```

## लाइसेंस

MIT।

## DSH संगतता

- **DeepSeek Harness `0.4.0-rc.1`** के अनुकूल (Cordis 4.x जीवनचक्र और प्लगइन अनुबंध, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`)।
