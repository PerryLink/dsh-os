# Kernel · `dsh-os-kernel`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> `dsh-os` के लिए हल्का कैपेबिलिटी कर्नेल: डिस्क्रिप्टर प्रोटोकॉल, रजिस्ट्री, लेगेसी टूल ब्रिज, छह `os_*` वर्ब्स, Allow अनुमति ब्रिज, कंटेंट-हैश टेंट गेट और वैकल्पिक आइडेम्पोटेंसी जर्नल (वर्तमान रिपॉजिटरी संस्करण: `0.6.1`; पंजीकृत npm संस्करण: `0.6.0`; अप्रकाशित संस्करण npm नवीनतम नहीं है)।

`dsh-os-kernel` एक रूटिंग और प्रोटोकॉल परत है, OS कार्यान्वयन नहीं: यह क्लिपबोर्ड संग्रहीत नहीं करता, विंडो नहीं खोलता, जाँच नहीं चलाता और बिज़नेस फ़ाइलें नहीं लिखता। मॉड्यूल स्वतंत्र रूप से इंस्टॉल और हटाए जा सकते हैं।

**DeepSeek से कोई संबद्धता नहीं है।** DeepSeek और DeepSeek Harness अपने संबंधित स्वामियों के ट्रेडमार्क हैं। यह एक स्वतंत्र समुदाय ओपन-सोर्स पैकेज है।

## इंस्टॉलेशन

```sh
dsh plugin --profile web add dsh-os-kernel
```

शून्य रनटाइम निर्भरताएँ, शुद्ध ESM, Node.js 22.19+ (या 24.9+)।

## मुख्य क्षमताएँ

1. **डिस्क्रिप्टर प्रोटोकॉल**: `validateDescriptor()` / `normalizeDescriptor()` क्षमता डिस्क्रिप्टर (`id`, `title`, `summary`, `whenToUse`, `whenNotToUse`, `inputSchema`, `risk`, `permissions`, `handler` आदि) को सत्यापित व सामान्यीकृत करते हैं।
2. **रजिस्ट्री व `KernelService`**: `register`, `list`, `search`, `resolve`, `invoke`, लेज़ी एंट्री, टकराव पर `E_CONFLICT`, 9 मानकीकृत `E_*` त्रुटि वर्ग, `refreshLegacy({ scope })` और `stats()`।
3. **छह गेटवे वर्ब्स**: `os_find` (क्षमता कार्ड), `os_do` (`os.result/v1` निष्पादन), `os_request` (`ctx.allow` के माध्यम से `cap:<id>` या `cap:<id>:tainted` अनुरोध), `os_observe` (स्वीकृत Grant का एकल उपभोग व कैश), `os_help` (चरण व जोखिम), और `os_status` (मॉड्यूल व गणना)।

## अनुमति ब्रिज व कंटेंट-हैश टेंट गेट

- **Allow अनुमति ब्रिज**: `cap:<descriptor.id>` (जैसे `cap:act.fs.write`) `os_request` → `os_observe` (`subject + id + args फ़िंगरप्रिंट` द्वारा एकल कैश, कच्चे तर्क संग्रहीत नहीं) → `os_do` को जोड़ता है।
- **कंटेंट-हैश टेंट गेट**: `snip_get`, `seek_resolve`, `trigger_runs` व `taintToken` परिणामों के टेक्स्ट का SHA-256 डाइजेस्ट (अधिकतम 256, बिना प्लेनटेक्स्ट लॉग) रखता है। `act.fs.write` से पंजीकृत डाइजेस्ट लिखने के लिए बेस Grant के साथ `cap:act.fs.write:tainted` या वैध एकल-उपयोग `taintToken` (5 मिनट TTL) आवश्यक है; अन्यथा `E_DENIED` (`subcode: "grant_required"`) मिलता है। यह केवल सटीक टेक्स्ट पुन: उपयोग को रोकता है, सैंडबॉक्स का विकल्प नहीं है।

## आइडेम्पोटेंसी जर्नल व गेटवे-ओनली माउंट

- **आइडेम्पोटेंसी जर्नल**: `os_do` मेमोरी में `idempotencyKey` का पुन: उपयोग करता है; `stateFile` सेट करने पर मोड `0600` में अधिकतम 500 `{ argsHash, result }` प्रविष्टियाँ परमाणु रूप से सहेजी जाती हैं (कच्चे तर्क नहीं; समान कुंजी पर भिन्न तर्क `E_CONFLICT` देते हैं)।
- **गेटवे-ओनली माउंट**: स्कोप्ड माउंट (agent preset या `agent.ctx`) में `gatewayOnly: true` `ctx.tools.restrict` से गैर-`os_*` टूल छिपाता है, जबकि लेगेसी ब्रिज वैश्विक दृश्य से `legacy.<tool>` को सूचीबद्ध करता है (ग्लोबल माउंट फेल-क्लोज़्ड होता है)। पुराने होस्ट `legacyTools` स्पष्ट रूप से दे सकते हैं।

## माउंट व लेगेसी टूल ब्रिज

```js
import { apply } from 'dsh-os-kernel'

const kernel = apply(ctx, {
  // stateFile: '/absolute/path/kernel-idempotency.json',
  // gatewayOnly: true,
  // legacyTools: [],
})
await kernel.refreshLegacy() // वैकल्पिक: प्रथम os_find / os_status द्वारा स्वतः ट्रिगर
```

`refreshLegacy({ scope })` `os_*` को छोड़कर अन्य टूल को `fromTool()` से `legacy.<tool>` के रूप में अनुकूलित करता है (डिस्क्रिप्टर सदैव प्राथमिकता रखते हैं) और परिणामों को `os.result/v1` में सामान्यीकृत करता है।

## सीमाएँ

- **पतला कर्नेल**: कोई बिज़नेस मॉड्यूल या नेटवर्क नहीं; एकमात्र वैकल्पिक स्थायीकरण `stateFile` है।
- **स्वतंत्र मॉड्यूल**: कर्नेल किसी मॉड्यूल को आयात नहीं करता और मॉड्यूल इसके बिना भी काम करते हैं।
- **स्वतंत्र एनवेलप**: शून्य रनटाइम निर्भरताएँ; स्थानीय `lib/envelope.js` `os.result/v1` को मिरर करता है।

## परीक्षण

```sh
cd packages/kernel
node --test
```

## लाइसेंस

MIT।

## DSH संगतता

- **DeepSeek Harness `0.4.0-rc.1`** के लिए अनुकूलित (Cordis 4.x जीवनचक्र और प्लगइन अनुबंध, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`)।
