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
  function update() {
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
  }
  root.addEventListener('input', update);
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
