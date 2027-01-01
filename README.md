# PhishSpot

[Open PhishSpot](https://sabbirshuvos.github.io/phishspot/) · [Call Check](https://sabbirshuvos.github.io/phishspot/#calls) · [Practice](https://sabbirshuvos.github.io/phishspot/#practice)

[![Scanner tests](https://github.com/sabbirshuvos/phishspot/actions/workflows/checks.yml/badge.svg?branch=main)](https://github.com/sabbirshuvos/phishspot/actions/workflows/checks.yml) · [Portfolio case study](https://sabbirshuvos.github.io/#phishspot)

PhishSpot helps people spot suspicious requests in messages, links and calls. The interface works in English and বাংলা. The rules recognise selected English, Bangla, Banglish and Hindi phrases, including mobile wallet impersonation, unexpected delivery charges, scholarship offers, job fees and urgent requests for codes.

## Try it

1. Choose **Message**, **Link**, **Email**, **Screenshot**, **QR code** or **Audio**. Use **Try example** for a safe demo.
2. Remove personal details and check any extracted text. Press **Scan for scams**.
3. Read the reasons, check the destination host and choose the next step. **Save PDF** downloads a summary without the original message or web address.

**Call Check** accepts a typed description, manual warning signs and UTF-8 text transcripts. For permitted recordings, use [Audio](https://sabbirshuvos.github.io/phishspot/#audio). Voice captures up to one minute after microphone permission. Audio files can be up to five minutes and 30 MB, subject to browser codec and memory support. Short, clear clips work best. PhishSpot cannot intercept calls or verify caller identity.

**Practice** covers 24 fictional messages in three sets. **Progress** includes a daily challenge, badges, seven days of activity and an optional history switch. The safety score measures practice accuracy including retries. It does not measure real-world protection.

## How it works

- The local text classifier compares words and character trigrams against curated examples using TF-IDF. Rules assign one of three warning levels. The assistant retrieves built-in safety guidance for a limited set of topics.
- Link checks parse addresses without visiting them. They do not check reputation, resolve short links or inspect attachments.
- QR decoding uses [jsQR 1.4.0](https://github.com/cozmo/jsQR) bundled for the browser. OCR uses [Tesseract.js 6.0.1](https://github.com/naptha/tesseract.js). The license texts are included in this repository. Font notices are in `fonts/`.
- Audio uses [Transformers.js 3.7.6](https://github.com/huggingface/transformers.js) with [Whisper Tiny](https://huggingface.co/onnx-community/whisper-tiny) in a browser worker. The first run needs roughly 70 MB of model and runtime downloads. OCR also downloads language and runtime data. Downloads come from jsDelivr and Hugging Face and may repeat if the browser evicts cached data.
- Model errors and unfamiliar wording can lead to missed warnings or false alarms. Review transcripts before scanning. Independently check important requests even if the scanner found no strong evidence.

## Privacy and installation

The app runs on GitHub Pages without a database, user accounts or administrator roles. It processes inputs locally. Language, theme, quiz answers and bookmarks stay in the browser profile. Scan history defaults to off. Enabling it retains up to 60 summaries with time, channel, topic and warning level. Turning it off clears the list. Other people using the same browser profile may see saved items.

Hosting and model providers receive ordinary asset requests. Feedback opens a public GitHub issue draft without attaching any scan data. Keep private information out of issues.

Use the install icon or your browser's installation menu. After the first successful cache fill, supported browsers can run text, QR, Call Check, practice and the assistant offline. Image and speech recognition may require an internet connection.

## Development

No build step is required. From the repository root run `python -m http.server 8080` and open `http://localhost:8080/`. For tests use a recent Node.js release and run `node --test verify.cjs call-check.test.cjs scans.test.cjs`.

GitHub Pages serves the root of `main`. Keep paths relative to the project. When changing cached assets, update the shell version and file list in `sw.js`. The worker only handles the PhishSpot path.

## Safety references

- [bKash fraud awareness](https://www.bkash.com/bn/page/fraud-awareness)
- [FTC phone scams](https://consumer.ftc.gov/articles/phone-scams)
- [FTC phishing guide](https://consumer.ftc.gov/articles/how-recognize-avoid-phishing-scams)

## Architecture

```mermaid
flowchart LR
    Text[Message or link] --> Scan[Rules and text matching]
    Files[Images and audio] --> Extract[Local extraction]
    Extract --> Scan
    Scan --> Review[Warning signs and next steps]
    Review --> Report[Optional PDF]
```
