import { createTreeView } from './treeRenderer.js';
import { createAnimator } from './animator.js';
import { encodeCurrent as encode, bindSystemConversion } from './system.js';
import { settings, bindSettings, describeChars, renderResult, bindPlayback, bindConvertHint } from './utils.js';
import { bindShareButton } from './utils.js';
import { setMessage } from './i18n.js';

export function initEncodeTab() {
  // モールスツリーを描画
  const view = createTreeView(document.getElementById('tree-container'));
  const animator = createAnimator(view);
  const startButton = document.getElementById('startButton');
  const inputText = document.getElementById('inputText');
  const resultDiv = document.getElementById('morseResult');
  const errorDiv = document.getElementById('encodeError');
  let canonical = '';
  let rows = [];
  let rendered = false;
  const { run, reset } = bindPlayback(document.getElementById('encode-playback'), animator, () => canonical, () => rows);
  bindSettings();
  bindShareButton(document.getElementById('encodeShare'), inputText, 'text');
  const markConverted = bindConvertHint(inputText, errorDiv, document.getElementById('encodeHint'), 'encode.hint', clearConversion);

  function clearConversion() {
    reset();
    rendered = false;
    canonical = '';
    rows = [];
    resultDiv.replaceChildren();
  }

  function convert(autoplay = true) {
    clearConversion();
    rendered = true;
    markConverted();
    setMessage(errorDiv, null);
    const result = encode(inputText.value, settings.notation);
    if (!result.ok) {
      if (result.unknownProsign) setMessage(errorDiv, 'prosign.unknown', { label: result.unknownProsign });
      else setMessage(errorDiv, settings.system === 'wabun' ? 'wabun.unsupported' : 'error.unsupported_chars',
        { list: describeChars(result.unsupported) });
      return;
    }
    if (!result.items.length) {
      setMessage(errorDiv, 'error.empty_text');
      return;
    }
    canonical = encode(inputText.value, 'ascii').morse;
    rows = renderResult(resultDiv, result.items, result.morse, 'encode');
    if (autoplay) run();
  }
  startButton.addEventListener('click', () => convert());
  startButton.addEventListener('convert-input', () => convert(false));
  document.addEventListener('notation-change', () => { if (rendered) convert(false); });
  // 詳細表の「木で非表示の文字種」を、表示する文字種の変更に合わせて描き直す。
  document.addEventListener('kinds-change', () => { if (rendered) convert(false); });
  bindSystemConversion(document.getElementById('tab-encode'), convert);
}
