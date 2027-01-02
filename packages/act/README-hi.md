# Act · `dsh-act`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> DeepSeek Harness के लिए टाइप्ड एक्शन रजिस्ट्री और एजेंट एक्शन बस (रिपॉजिटरी वर्तमान संस्करण: `0.7.1`, npm पंजीकृत संस्करण: `0.7.0` — अप्रकाशित संस्करण को npm नवीनतम नहीं माना जाता)।

`dsh-act` एक **एक्शन बस** है, न कि रिपॉजिटरी टास्क रनर: प्लगइन्स एक बार टाइप्ड `ActionDescriptor` पंजीकृत करते हैं और मनुष्य, एजेंट तथा फ्रंट-एंड एक ही रजिस्ट्री और Grant, प्रीव्यू व अनडू पाइपलाइन के माध्यम से उन्हें चलाते हैं। इसमें `echo` / `now` / `list` संगतता के साथ `fs.read` / `fs.write` / `fs.list` / `fs.undo`, टेंटेड राइट के लिए डबल-Grant गेट और `os.result/v1` एनवेलप शामिल हैं।

**DeepSeek से संबद्ध नहीं है।** DeepSeek और DeepSeek Harness अपने-अपने स्वामियों के ट्रेडमार्क हैं। यह एक स्वतंत्र सामुदायिक ओपन-सोर्स पैकेज है।

## इंस्टॉलेशन

```sh
dsh plugin --profile web add dsh-act
```

शुद्ध ESM, Node.js 22+, शून्य रनटाइम निर्भरताएँ और कोई बिल्ड चरण नहीं।

## कॉन्फ़िगरेशन

प्लगइन माउंट करते समय वैकल्पिक कॉन्फ़िग ऑब्जेक्ट पास करें:

```js
apply(ctx, {
  workdir: '/home/me/project', // अनुमत रूट (पूर्ण पथ), डिफ़ॉल्ट process.cwd()
  maxReadBytes: 256 * 1024,    // डिफ़ॉल्ट 256 KiB
  maxWriteBytes: 1024 * 1024,  // डिफ़ॉल्ट 1 MiB
})
```

`workdir` माउंट के समय `realpath` से मानकीकृत होता है और एक मौजूदा डायरेक्टरी होनी चाहिए। सभी फ़ाइलसिस्टम एक्शन इसी ट्री तक सीमित रहते हैं।

## अंतर्निहित एक्शन

| id | जोखिम | तर्क | परिणाम |
| --- | --- | --- | --- |
| `echo` | read | `{ text }` | `{ text }` |
| `now` | read | `{}` | `{ now }` — ISO 8601 |
| `list` | read | `{ query? }` | `{ actions }` — id, title, risk, description? |
| `fs.read` | read | `{ path, maxBytes? }` | `{ path, size, text }` |
| `fs.write` | write | `{ path, text, create? }` | `{ path, bytes, undoToken }` |
| `fs.list` | read | `{ path, recursive?, limit? }` | `{ entries: [{ path, type, size }] }` |
| `fs.undo` | write | `{ undoToken }` | `{ path, restored, bytes }` |

- `fs.read` आउटपुट को `maxReadBytes` (डिफ़ॉल्ट 256 KiB) पर सीमित करता है; प्रति-कॉल `maxBytes` सीमा को केवल कम कर सकता है।
- `fs.write` अस्थायी फ़ाइल में लिखकर परमाणु रूप से नाम बदलता है; `maxWriteBytes` से अधिक होने पर `E_TOO_LARGE` देता है और टेंटेड कॉल के लिए `:tainted` Grant भी आवश्यक है।
- `fs.list` पूर्ण पथ लौटाता है (`limit` डिफ़ॉल्ट 200, अधिकतम 1000); `recursive: true` सिमलिंक का अनुसरण नहीं करता।
- `act_list` प्रत्येक एक्शन का `risk` लौटाता है।

## पथ सुरक्षा

प्रत्येक `path` तर्क को निम्नलिखित सभी शर्तें पूरी करनी चाहिए:

1. पूर्ण पथ होना चाहिए (सापेक्ष पथ पर `E_PATH`)।
2. इसमें कोई NUL बाइट या `..` खंड नहीं होना चाहिए।
3. `realpath` के बाद `workdir` के भीतर होना चाहिए।
4. `workdir` के बाहर जाने वाले सिमलिंक `E_PATH_OUTSIDE` के साथ अस्वीकार किए जाते हैं।

यह पथ सीमांकन है, OS सैंडबॉक्स नहीं।

## अनुदान (Grants)

`read` एक्शन सीधे चलते हैं। `write` और `danger` एक्शन पहले वैकल्पिक `Allow` सेवा की जाँच करते हैं:

```js
const allow = ctx.get('allow')
const decision = await allow.check({
  subject: meta?.subject ?? meta?.sessionId,
  capability: 'act:invoke:fs.write',
})
```

यदि `Allow` अनुपस्थित है या अनुमति नहीं देता, तो `invoke()` फेल-क्लोज़ होकर `grant_required` लौटाता है और एक्शन नहीं चलाता।

## टेंटेड राइट्स (Tainted writes)

जब `meta.tainted === true` या गैर-रिक्त `meta.taintToken` दिया जाता है, तो `invoke()` क्रम से दो Grant जाँच करता है:

```js
await allow.check({ subject, capability: 'act:invoke:fs.write' })
await allow.check({ subject, capability: 'act:invoke:fs.write:tainted' })
```

कोई भी Grant न होने पर `grant_required` लौटता है। `preview: true` Grant जाँच से पहले चलता है और डिस्क को नहीं छूता।

## प्रीव्यू (Preview)

Grant या डिस्क लेखन से पहले लाइन डिफ़ का पूर्वावलोकन करें:

```js
await act.invoke('fs.write', { path: file, text: next }, { preview: true })
await act_invoke({ id: 'fs.write', args: { path: file, text: next }, preview: true })
```

प्रीव्यू पथ, टेक्स्ट और आकार की सीमा जाँचता है और कोई फ़ाइल नहीं लिखता।

## अनडू (Undo)

सफल `fs.write` एक बार उपयोग होने वाला `undoToken` लौटाता है:

```js
const { result } = await act.invoke('fs.write', { path: file, text: 'next' }, { subject })
await act.invoke('fs.undo', { undoToken: result.undoToken })
```

- मौजूदा फ़ाइलें परमाणु रूप से बहाल होती हैं और नई फ़ाइलें हटा दी जाती हैं।
- टोकन 5 मिनट के लिए मान्य रैंडम UUID है और केवल मेमोरी में रहता है (अधिकतम 16 प्रविष्टियाँ / 1 MiB प्रति प्रविष्टि)।
- बाहरी बदलाव मिलने पर `E_UNDO_STALE` लौटता है।

## सेवा API

प्लगइन `ctx.act` प्रदान करता है:

```js
const act = ctx.get('act')
const dispose = act.register({
  id: 'workspace.open',
  title: 'Open workspace file',
  risk: 'write',
  async execute(args, meta) {
    return { opened: args.path, session: meta?.sessionId }
  },
})
```

प्रमुख त्रुटि कोड: `E_INVALID_ARGUMENT`, `E_PATH`, `E_PATH_OUTSIDE`, `E_TOO_LARGE`, `E_NOT_FILE`, `E_NOT_DIR`, `E_NOT_FOUND`, `E_UNDO_TOKEN`, `E_UNDO_STALE`, `E_WORKDIR`।

## एजेंट टूल्स

- `act_list` — रीड-ओनली; वैकल्पिक `query` के साथ `os.result/v1` एनवेलप और `actions` सरणी लौटाता है।
- `act_invoke` — आवश्यक `id`, वैकल्पिक `args`, `preview`, `tainted`, `taintToken`।

## परीक्षण

```sh
cd packages/act
node --test
```

## लाइसेंस

MIT।

## DSH संगतता

- **DeepSeek Harness `0.4.0-rc.1`** के अनुकूल (Cordis 4.x जीवनचक्र और प्लगइन अनुबंध, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`)।
