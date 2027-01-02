# Context · `dsh-scene`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> DeepSeek Harness के लिए रीड-ओनली कॉन्टेक्स्ट प्रोवाइडर प्रोटोकॉल (रिपॉजिटरी वर्तमान संस्करण: `0.1.2`, npm पंजीकृत संस्करण: `0.1.1` — अप्रकाशित संस्करण को npm नवीनतम नहीं माना जाता)।

`dsh-scene` (उत्पाद नाम **Context**) `ctx.context` प्रोवाइडर रजिस्ट्री और समानांतर स्नैपशॉट अनुबंध प्रदान करता है: प्रत्येक प्रोवाइडर `app`, `window`, `selection`, `clipboard`, `files` का कोई भी उपसमुच्चय देता है और `snapshot()` उन्हें प्रोवाइडर नाम से मर्ज कर विफलताओं को अलग रखता है। **यह OS क्लिपबोर्ड नहीं पढ़ता** (क्लिपबोर्ड इतिहास `dsh-snip` का कार्य है)।

> npm पर `dsh-context` किसी अन्य प्रोजेक्ट का नाम है; यह मॉड्यूल `dsh-scene` के रूप में प्रकाशित है।

**DeepSeek से संबद्ध नहीं है।** DeepSeek और DeepSeek Harness अपने-अपने स्वामियों के ट्रेडमार्क हैं। यह एक स्वतंत्र सामुदायिक ओपन-सोर्स पैकेज है।

## इंस्टॉलेशन

```sh
dsh plugin --profile web add dsh-scene
```

`cordis.patch.yml` के माध्यम से माउंट होकर `ctx.context` प्रदान करता है। Node.js 22.19+ (या 24.9+), शून्य रनटाइम निर्भरताएँ।

## सेवा और स्नैपशॉट

```js
const context = ctx.get('context')

context.registerProvider({
  name: 'editor',
  get: () => ({ app: { id: 'vscode' }, selection: { chars: 42 } }),
})

context.providers()
await context.snapshot()
await context.snapshot({ providers: ['editor'] })
context.unregisterProvider('editor')
```

- सभी चयनित प्रोवाइडरों का `get()` समानांतर में चलता है और परिणाम डीप-क्लोन होते हैं।
- किसी एक प्रोवाइडर की त्रुटि `errors` में `{ provider, code, message }` के रूप में दर्ज होती है (`E_UNAVAILABLE`, `E_STATE`, `E_INVALID_ARGUMENT`)।
- डुप्लिकेट पंजीकरण पर `E_CONFLICT` और अपंजीकृत नाम पर `E_NOT_FOUND` मिलता है।

## प्रोवाइडर प्रोटोकॉल (Provider protocol)

```js
{
  name: 'editor', // ^[a-z][a-z0-9_.-]{0,63}$
  async get() {
    return { app, window, selection, clipboard, files }
  },
}
```

`name` और `get` आवश्यक हैं; यह मॉड्यूल कोई OS एक्सेस नहीं करता।

## एजेंट टूल्स

| टूल | तर्क | परिणाम |
| --- | --- | --- |
| `context_snapshot` | `providers` (वैकल्पिक सरणी) | `dsh.context.snapshot/v1` ऑब्जेक्ट |
| `context_providers` | कोई नहीं | `{ providers: [{ name, demo }] }` |
| `context_register_demo` | कोई नहीं | `{ provider: 'demo', registered, demo: true, note }` |

`context_register_demo` बिना OS एक्सेस के सिंथेटिक `demo` प्रोवाइडर पंजीकृत करता है।

## दायरा (Scope)

- **शामिल**: प्रोवाइडर पंजीकरण/निरस्तीकरण, समानांतर स्नैपशॉट, त्रुटि अलगाव, फ़ील्ड सत्यापन और तीन एजेंट टूल्स।
- **शामिल नहीं**: वास्तविक सक्रिय ऐप पहचान, विंडो गणना, टेक्स्ट चयन रीडर, OS क्लिपबोर्ड एक्सेस या नेटवर्क I/O।

## परीक्षण

```sh
cd packages/context
node --test
```

## लाइसेंस

MIT।

## DSH संगतता

- **DeepSeek Harness `0.4.0-rc.1`** के अनुकूल (Cordis 4.x जीवनचक्र और प्लगइन अनुबंध, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`)।
