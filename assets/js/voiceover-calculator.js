/* Local-only calculator: no analytics, network requests or stored input. */
(function () {
  'use strict';
  const root = document.getElementById('voiceover-calculator');
  if (!root) return;
  const get = id => document.getElementById('vc-' + id);
  const required = ['videos', 'minutes', 'wpm', 'chars', 'buffer'];
  const number = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
  const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 4 });
  function valid(input) {
    return input.value.trim() !== '' && Number.isFinite(input.valueAsNumber) && input.validity.valid;
  }
  const download = get('download');
  const reset = get('reset');
  const status = get('download-status');
  let estimate = null;
  function showStatus(message) {
    if (!status) return;
    status.textContent = message;
    status.hidden = !message;
  }
  function update() {
    estimate = null;
    if (download) download.disabled = true;
    showStatus('');
    const price = get('price');
    const error = get('error');
    const results = get('results');
    if (required.some(id => !valid(get(id))) || (price.value.trim() !== '' && !valid(price))) {
      error.textContent = 'Enter valid numbers within the allowed ranges to see your estimate.';
      error.hidden = false;
      results.hidden = true;
      return;
    }
    error.hidden = true;
    results.hidden = false;
    const final = get('videos').valueAsNumber * get('minutes').valueAsNumber;
    const generated = final * (1 + get('buffer').valueAsNumber / 100);
    const characters = Math.ceil(generated * get('wpm').valueAsNumber * get('chars').valueAsNumber);
    get('final').textContent = number.format(final);
    get('generated').textContent = number.format(generated);
    get('total').textContent = number.format(characters);
    get('cost').textContent = price.value.trim() === '' ? 'Enter your monthly plan price.' : money.format(price.valueAsNumber / final);
    estimate = [
      'AI Tool Growth - Monthly voiceover budget estimate',
      '',
      'Videos per month: ' + get('videos').value,
      'Narrated minutes per video: ' + get('minutes').value,
      'Spoken words per minute: ' + get('wpm').value,
      'Characters per word (including spaces): ' + get('chars').value,
      'Retake buffer: ' + get('buffer').value + '%',
      'Monthly plan price: ' + (price.value.trim() === '' ? 'Not entered' : money.format(price.valueAsNumber)),
      '',
      'Final narrated minutes: ' + get('final').textContent,
      'Estimated generated minutes: ' + get('generated').textContent,
      'Estimated characters including retakes: ' + get('total').textContent,
      'Cost per final narrated minute: ' + (price.value.trim() === '' ? 'Not calculated' : get('cost').textContent),
      '',
      'Planning estimates only. Actual provider credits, taxes and licensing may differ.',
      'https://aitoolgrowth.com/posts/ai-voiceover-cost-calculator/'
    ].join('\n');
    if (download) download.disabled = false;
  }
  root.addEventListener('input', update);
  if (download) {
    download.hidden = false;
    download.addEventListener('click', () => {
      if (!estimate) return;
      try {
        const blob = new Blob([estimate], {type: 'text/plain;charset=utf-8'});
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = 'ai-voiceover-budget.txt';
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        showStatus('Budget estimate prepared for download. No narration text included.');
      } catch (error) {
        showStatus('Download could not start. You can copy the results above.');
      }
    });
  }
  if (reset) {
    reset.hidden = false;
    reset.addEventListener('click', () => {
      const fields = [...required, 'price'].map(get);
      fields.forEach(input => { input.value = input.defaultValue; });
      fields.forEach(input => input.dispatchEvent(new Event('input', {bubbles: true})));
      get('videos').focus();
      showStatus('Calculator reset to example values.');
    });
  }
  update();
}());

(function () {
  'use strict';
  const script = document.getElementById('vsc-text');
  if (!script) return;
  const get = id => document.getElementById(id);
  const number = new Intl.NumberFormat('en-US', {maximumFractionDigits:2});
  function update() {
    const value = script.value;
    const count = Array.from(value).length;
    const words = value.trim() ? value.trim().split(/\s+/u).length : 0;
    const wpm = get('vc-wpm').valueAsNumber;
    const videos = get('vc-videos').valueAsNumber;
    const buffer = get('vc-buffer').valueAsNumber;
    get('vsc-characters').textContent = number.format(count);
    get('vsc-words').textContent = number.format(words);
    get('vsc-duration').textContent = Number.isFinite(wpm) && wpm > 0 && get('vc-wpm').validity.valid ? number.format(words / wpm) : 'Enter a valid speaking speed above.';
    get('vsc-monthly').textContent = Number.isFinite(videos) && videos > 0 && Number.isFinite(buffer) && buffer >= 0 && get('vc-videos').validity.valid && get('vc-buffer').validity.valid ? number.format(Math.ceil(count * videos * (1 + buffer / 100))) : 'Enter valid video and retake values above.';
  }
  script.addEventListener('input', update);
  ['vc-wpm','vc-videos','vc-buffer'].forEach(id => get(id).addEventListener('input', update));
  update();
}());
