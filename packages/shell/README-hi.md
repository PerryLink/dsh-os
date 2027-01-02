# OS Shell · `dsh-os-shell`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> DeepSeek Harness के लिए वैकल्पिक वेब साइडबार UI शेल, व्यू रजिस्ट्री और स्वामी-केवल JSON HTTP ब्रिज (वर्तमान रिपो संस्करण: `0.4.1`; पंजीकृत npm संस्करण: `0.4.0`; अप्रकाशित रिपो संस्करण npm नवीनतम नहीं हैं)।

**OS Shell बिना बिल्ड चरण के `ctx.osShell` व्यू रजिस्ट्री, हस्तलिखित React क्लाइंट बंडल (`ui/client.js`, `dsh.client.platform: "web"`) और स्वामी-केवल JSON HTTP ब्रिज प्रदान करता है।** इसका **OS** साइडबार पैनल Approvals, Activity, Act, Snip और Check के पाँच टैब एक साथ लाता है।

**DeepSeek से संबद्ध नहीं है।** DeepSeek और DeepSeek Harness अपने संबंधित स्वामियों के ट्रेडमार्क हैं। यह एक स्वतंत्र सामुदायिक पैकेज है।

## इंस्टॉलेशन

```sh
dsh plugin --profile web add dsh-os-shell
```

Pure ESM, शून्य रनटाइम निर्भरता, Node.js 22.19+ (या 24.9+); क्लाइंट React होस्ट द्वारा प्रदान किया जाता है।

## होस्ट सेवा `ctx.osShell` और साइडबार व्यू

```js
const shell = ctx.get('osShell')
shell.registerView({ id: 'custom', title: 'Custom', component: 'CustomView' })
shell.listViews()
```

**OS** साइडबार पैनल में पाँच टैब शामिल हैं:

- **Approvals**: लंबित अनुमति अनुरोधों की समीक्षा के लिए `allow.requests` से जुड़ता है।
- **Activity**: Allow और Act की संयुक्त ऑडिट इवेंट स्ट्रीम दिखाता है।
- **Act**: निश्चित विषय `ui:os-shell` के अंतर्गत नियंत्रित क्रियाएँ चलाता है।
- **Snip**: क्लिपबोर्ड लेजर प्रविष्टियाँ खोजता है।
- **Check**: नवीनतम डायग्नोस्टिक जाँच परिणाम दिखाता है।

## स्वामी-केवल HTTP ब्रिज

`ctx.webServer` पर `cache-control: no-store` के साथ स्वामी-केवल JSON एंडपॉइंट माउंट करता है:

- `GET /api/os-shell/snapshot`, `POST /api/os-shell/act/invoke`
- `GET /api/os-shell/snip/search`, `GET /api/os-shell/check/last`
- `GET /api/os-approvals`, `POST /api/os-approvals/:id/approve`, `POST /api/os-approvals/:id/deny`
- `GET /api/os-activity`

## एजेंट टूल

| टूल | उद्देश्य |
| --- | --- |
| `os_shell_views` | पंजीकृत OS Shell व्यू सूचीबद्ध करें |
| `os_shell_open` | किसी पंजीकृत व्यू को खोलने का अनुरोध करें |
| `os_shell_close` | किसी खुले व्यू को बंद करने का अनुरोध करें |

## सुरक्षा और सीमाएँ

- केवल इन-मेमोरी; कभी ग्रांट जारी नहीं करता या अनुरोध स्वतः स्वीकृत नहीं करता।
- Approvals के लिए मानव `by` पहचान आवश्यक है और `agent:`, `session:`, `tool:`, `plugin:`, `ui:` उपसर्गों व स्व-अनुमोदन को अस्वीकार किया जाता है।
- UI से Act कॉल निश्चित विषय `ui:os-shell` के रूप में चलते हैं और मौजूदा अनुमति गेट के अधीन रहते हैं।

## परीक्षण और लाइसेंस

```sh
cd packages/shell
node --test
```

लाइसेंस: MIT।

## DSH संगतता

- **DeepSeek Harness `0.4.0-rc.1`** के लिए अनुकूलित (Cordis 4.x लाइफसाइकल और प्लगइन अनुबंध, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`)।
