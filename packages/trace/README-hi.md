# Trace · `dsh-record`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> DeepSeek Harness के लिए ऑडिट-योग्य इन-मेमोरी दीर्घकालिक मेमोरी गवर्नेंस (`dsh-memory-protocol/v1`, `trace/1`), जिसमें उत्पत्ति, कॉन्फ़िडेंस संघर्ष सुरक्षा, सीक्रेट रिडैक्शन और `dsh://` रेफ़ सत्यापन शामिल हैं (वर्तमान रिपो संस्करण: `0.3.2`; पंजीकृत npm संस्करण: `0.3.1`; अप्रकाशित रिपो संस्करण npm नवीनतम नहीं हैं)।

**Trace `ctx.trace` और सात `trace_*` टूल के माध्यम से दीर्घकालिक मेमोरी में गवर्नेंस गार्डरेल जोड़ता है: उत्पत्ति, `ttlMs` समाप्ति, कॉन्फ़िडेंस-आधारित संघर्ष सुरक्षा, `forget` पर पाठ-रहित टॉम्बस्टोन और `dsh-memento` व `dsh-seek` के साथ वैकल्पिक एकीकरण।**

**DeepSeek से संबद्ध नहीं है।** DeepSeek और DeepSeek Harness अपने संबंधित स्वामियों के ट्रेडमार्क हैं। यह एक स्वतंत्र सामुदायिक पैकेज है।

## इंस्टॉलेशन

```sh
dsh plugin --profile web add dsh-record
```

Pure ESM, शून्य रनटाइम निर्भरता, Node.js 22.19+ (या 24.9+)।

## होस्ट सेवा `ctx.trace` और गवर्नेंस नियम

```js
apply(ctx, {
  verifyRefs: true,
  refVerifyMode: 'warn',
  verifyTimeoutMs: 10000,
})
const trace = ctx.get('trace')
```

- **उत्पत्ति और समाप्ति**: `dsh-memory-protocol/v1` (`trace/1`) को स्रोत उत्पत्ति और `ttlMs` समाप्ति के साथ लागू करता है।
- **संघर्ष सुरक्षा और रिडैक्शन**: कम कॉन्फ़िडेंस वाले ओवरराइट `trace_confidence_too_low` के साथ विफल होते हैं (`force: true` आवश्यक); `sensitivity: 'secret'` मानों को `[redacted]` में बदलता है; `forget` पाठ-रहित टॉम्बस्टोन छोड़ता है; निर्यात `trace-export-v1` प्रारूप का पालन करता है।

## Memento ब्रिज और `dsh://` रेफ़ सत्यापन

- **रीड-ओनली `dsh-memento` ब्रिज**: `importFromMemento`, `exportToMemento` और वैकल्पिक `registerAdapter()` प्रदान करता है।
- **साक्ष्य रेफ़ सत्यापन**: जब `dsh-seek` माउंट होता है, तो `verifyRefs`, `refVerifyMode` और `verifyTimeoutMs` (डिफ़ॉल्ट `10000`) के अनुसार `ctx.evidence.resolve` के माध्यम से `dsh://` संदर्भों को सत्यापित करता है।

## एजेंट टूल

| टूल | उद्देश्य |
| --- | --- |
| `trace_remember` | उत्पत्ति, कॉन्फ़िडेंस और संवेदनशीलता के साथ मेमोरी सहेजें या अपडेट करें |
| `trace_search` | सक्रिय मेमोरी प्रविष्टियाँ खोजें |
| `trace_forget` | प्रविष्टि भूलें और पाठ-रहित टॉम्बस्टोन छोड़ें |
| `trace_list` | वर्तमान मेमोरी प्रविष्टियाँ और गवर्नेंस स्थिति सूचीबद्ध करें |
| `trace_import_memento` | `dsh-memento` से रिकॉर्ड आयात करें |
| `trace_export_memento` | `trace-export-v1` / Memento प्रारूप में निर्यात करें |
| `trace_adapter_status` | Memento एडाप्टर और रेफ़-सत्यापन स्थिति देखें |

## सुरक्षा और सीमाएँ

- केवल इन-मेमोरी लेजर; `sensitivity: 'secret'` प्रविष्टियाँ पठन और निर्यात मार्गों पर `[redacted]` कर दी जाती हैं।
- `forget` पाठ को पूरी तरह हटाकर अपरिवर्तनीय टॉम्बस्टोन रखता है ताकि भूली हुई प्रविष्टियाँ पुनः प्रकट न हों।

## परीक्षण और लाइसेंस

```sh
cd packages/trace
node --test
```

लाइसेंस: MIT।

## DSH संगतता

- **DeepSeek Harness `0.4.0-rc.1`** के लिए अनुकूलित (Cordis 4.x लाइफसाइकल और प्लगइन अनुबंध, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`)।
