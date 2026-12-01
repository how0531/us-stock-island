(() => {
  'use strict';

  const dialog = document.createElement('dialog');
  dialog.id = 'practiceDialog';
  dialog.setAttribute('aria-labelledby', 'practiceHeading');
  dialog.setAttribute('aria-describedby', 'practiceIntro');
  dialog.innerHTML = `
    <div class="practice-top">
      <span>聖誕市集・紙上練習</span>
      <button type="button" id="practiceClose" aria-label="關閉練習">×</button>
    </div>
    <div class="practice-body">
      <p class="practice-step" id="practiceStep"></p>
      <h2 id="practiceHeading" tabindex="-1"></h2>
      <p id="practiceIntro"></p>
      <section id="practiceWrite">
        <form id="practiceForm" method="dialog" novalidate>
          <div class="practice-fields">
            <div>
              <label for="practicePrice">每股限價（美元）</label>
              <input id="practicePrice" type="text" inputmode="decimal" autocomplete="off" maxlength="28" placeholder="例：25.10" aria-describedby="practicePriceHint practicePriceError">
              <small id="practicePriceHint">練習範圍為 0.01 至 9999.99 美元，最多兩位小數。</small>
              <p class="practice-error" id="practicePriceError" hidden></p>
            </div>
            <div>
              <label for="practiceQuantity">買進股數（整股）</label>
              <input id="practiceQuantity" type="text" inputmode="numeric" autocomplete="off" maxlength="28" placeholder="例：3" aria-describedby="practiceQuantityHint practiceQuantityError">
              <small id="practiceQuantityHint">這張練習單可填 1 至 9999 股。</small>
              <p class="practice-error" id="practiceQuantityError" hidden></p>
            </div>
          </div>
          <button id="practiceExample" class="practice-text-btn" type="button">帶入範例：每股 25.10 美元、3 股</button>
          <div class="practice-actions"><button class="practice-primary" type="submit">查看金額與成交條件</button></div>
        </form>
      </section>
      <section id="practiceReview" hidden>
        <div class="practice-receipt">
          <h3>假設全部依限價成交的交易價金</h3>
          <strong id="practiceTotal"></strong>
          <p id="practiceEquation"></p>
          <p>僅計美元價金。實際扣款另須考量費用及適用匯率。</p>
        </div>
        <ul class="practice-checks">
          <li><b>成交條件</b><span id="practiceLimitNote"></span></li>
          <li><b>交割款項</b><span>確認自己的交割幣別及帳戶可用餘額，預留足夠款項支付價金與手續費。換匯時，台幣金額會受匯率影響。</span></li>
        </ul>
        <a class="practice-source" href="https://www.sinotrade.com.tw/richclub/invest/guide/us-stock-account" target="_blank" rel="noopener noreferrer">看永豐金證券交割與換匯說明（另開視窗）</a>
        <div class="practice-actions">
          <button id="practiceEdit" type="button">返回修改</button>
          <button id="practiceFinish" class="practice-primary" type="button">完成練習</button>
        </div>
      </section>
      <section id="practiceDone" hidden>
        <div class="practice-receipt">
          <h3>你的紙上委託</h3>
          <strong id="practiceDoneTotal"></strong>
          <p id="practiceDoneNote"></p>
        </div>
        <p class="practice-next">想看看實際畫面？永豐金證券官方教學裡有大戶投 App 的「下單」與「海外」入口。你也可以回到市集，繼續逛其他攤位。</p>
        <div class="practice-actions practice-exits">
          <a href="https://www.sinotrade.com.tw/richclub/invest/guide/us-stock-account" target="_blank" rel="noopener noreferrer">看大戶投美股下單教學<span>永豐金證券官網，另開視窗</span></a>
          <button id="practiceBack" type="button">回到市集</button>
        </div>
        <button id="practiceRestart" class="practice-text-btn" type="button">重新試填一筆</button>
      </section>
    </div>`;

  const style = document.createElement('style');
  style.textContent = `
    #practiceDialog { width:min(610px,calc(100% - 24px)); max-height:90vh; max-height:90dvh; padding:0; overflow:auto; overscroll-behavior:contain; background:#fffbf2; color:#172439; border:1px solid #bba484; border-radius:12px; box-shadow:0 24px 80px #17243970; text-align:left; }
    #practiceDialog::backdrop { background:#111d30bc; }
    #practiceDialog * { box-sizing:border-box; }
    #practiceDialog [hidden] { display:none!important; }
    #practiceDialog :is(h2,h3,p,ul) { margin:0; }
    #practiceDialog .practice-top { display:flex; align-items:center; justify-content:space-between; gap:16px; background:#172439; color:#f7e6cc; padding:3px 8px 3px 22px; font-weight:700; }
    #practiceClose { border:0; width:44px; height:44px; font-size:27px; line-height:1; background:none; color:white; cursor:pointer; }
    #practiceDialog .practice-body { padding:clamp(18px,4vw,34px); }
    #practiceDialog .practice-step { color:#654c31; font-size:14px; font-weight:700; }
    #practiceHeading { font-size:clamp(27px,4vw,38px); line-height:1.25; margin:5px 0 8px!important; color:#842f38; }
    #practiceDialog .practice-fields { display:grid; grid-template-columns:1fr 1fr; gap:16px; padding-top:20px; }
    #practiceDialog label, #practiceDialog small { display:block; }
    #practiceDialog label, #practiceDialog .practice-checks b { font-weight:750; }
    #practiceDialog small { margin-top:5px; color:#3f5372; font-size:13px; }
    #practiceDialog input { display:block; min-width:0; width:100%; min-height:46px; background:#fff; color:#172439; border:1.5px solid #79899a; border-radius:5px; margin-top:5px; padding:8px 10px; font-family:inherit; font-size:18px; font-weight:600; line-height:1.35; font-variant-numeric:tabular-nums; }
    #practiceDialog input[aria-invalid=true] { border:2px solid #a33125; }
    #practiceDialog .practice-error { color:#962d20; font-size:14px; font-weight:700; margin-top:4px; }
    #practiceDialog .practice-actions { display:flex; align-items:stretch; flex-wrap:wrap; gap:9px; padding-top:16px; }
    #practiceDialog .practice-actions :is(button,a) { min-height:46px; border:1px solid #8f7963; border-radius:6px; background:#fffaf0; color:#172439; font:inherit; font-weight:700; line-height:1.4; padding:10px 16px; text-decoration:none; text-align:center; cursor:pointer; }
    #practiceDialog .practice-actions .practice-primary { background:#842f38; color:white; border-color:#842f38; }
    #practiceDialog .practice-text-btn, #practiceDialog .practice-source { display:inline-flex; min-height:44px; align-items:center; padding:6px 0; border:0; color:#782b34; background:transparent; font:inherit; font-weight:650; text-align:left; text-decoration:underline; text-underline-offset:3px; cursor:pointer; }
    #practiceDialog :is(button,a,input):focus-visible { outline:3px solid #3f5372; outline-offset:3px; }
    #practiceDialog .practice-receipt { margin:18px 0; padding:16px 18px; border:1px dashed #b48e5f; border-left:5px solid #daa360; border-radius:4px; background:#f7efdf; }
    #practiceDialog .practice-receipt h3 { font-family:inherit; font-size:15px; color:#594936; }
    #practiceDialog .practice-receipt strong { display:block; font-size:clamp(24px,5vw,36px); line-height:1.35; overflow-wrap:anywhere; font-variant-numeric:tabular-nums; }
    #practiceDialog .practice-receipt p { font-size:14px; margin:3px 0 0; }
    #practiceDialog .practice-checks { list-style:none; padding:0; }
    #practiceDialog .practice-checks li { display:grid; grid-template-columns:5em 1fr; gap:8px; padding:8px 0; border-bottom:1px solid #d6c9b3; }
    #practiceDialog .practice-exits :is(a,button) { flex:1 1 155px; }
    #practiceDialog .practice-exits span { display:block; font-weight:400; font-size:13px; }
    @media(max-width:500px) { #practiceDialog .practice-fields { grid-template-columns:1fr; gap:10px; } }
    @media(max-width:360px) { #practiceDialog .practice-checks li { grid-template-columns:1fr; gap:2px; } }
  `;
  document.head.append(style);
  document.body.append(dialog);

  const element = id => dialog.querySelector('#' + id);
  const priceField = element('practicePrice');
  const quantityField = element('practiceQuantity');
  const moneyFormat = new Intl.NumberFormat('zh-TW', {minimumFractionDigits:2, maximumFractionDigits:2});
  const money = cents => moneyFormat.format(cents / 100);
  const stages = {
    Write: ['第 1 步／填寫', '試填一筆限價單', '用一檔虛構股票練習買進。填入每股最高買價與股數，試算美元價金，未含手續費等費用及換匯成本。練習不連接帳戶，也不會送單。'],
    Review: ['第 2 步／核對', '這筆練習的美元價金是多少？', '先核對每股限價與股數。按「返回修改」就能換一組數字比較。'],
    Done: ['第 3 步／完成', '你已走完一次委託前核對', '這是紙上練習，沒有送出委託，也沒有成交或扣款。']
  };
  let trigger;

  function changeStage(key) {
    for (const name of Object.keys(stages)) element('practice' + name).hidden = name !== key;
    const [step, title, description] = stages[key];
    element('practiceStep').textContent = step;
    element('practiceHeading').textContent = title;
    element('practiceIntro').textContent = description;
    dialog.scrollTop = 0;
    if (dialog.open) element('practiceHeading').focus({preventScroll:true});
  }

  function setError(field, message) {
    const error = element(field.id + 'Error');
    field.setAttribute('aria-invalid', String(Boolean(message)));
    error.textContent = message;
    error.hidden = !message;
  }

  function resetPractice() {
    element('practiceForm').reset();
    setError(priceField, '');
    setError(quantityField, '');
    changeStage('Write');
  }

  function readOrder() {
    const price = priceField.value.trim();
    const quantity = quantityField.value.trim();
    const parts = /^(\d{1,4})(?:\.(\d{1,2}))?$/.exec(price);
    const cents = parts ? Number(parts[1]) * 100 + Number((parts[2] || '').padEnd(2, '0')) : 0;
    const shares = /^\d{1,4}$/.test(quantity) ? Number(quantity) : 0;
    setError(priceField, cents > 0 ? '' : '請填 0.01 至 9999.99 的美元數字，小數最多兩位。');
    setError(quantityField, shares > 0 ? '' : '請填 1 至 9999 的整數股數。');
    if (!cents || !shares) {
      (cents ? quantityField : priceField).focus();
      return null;
    }
    return {cents, shares, total:cents * shares};
  }

  function showReview(order) {
    const price = money(order.cents);
    const total = money(order.total) + ' 美元';
    const equation = '每股 ' + price + ' 美元 × ' + order.shares + ' 股';
    element('practiceEquation').textContent = equation;
    element('practiceTotal').textContent = total;
    element('practiceLimitNote').textContent = '這筆限價買單只能以每股 ' + price + ' 美元或更低價格成交，仍可能只成交部分股數，或完全沒有成交。';
    element('practiceDoneTotal').textContent = total;
    element('practiceDoneNote').textContent = equation + '，假設全數以限價成交，未計費用與換匯。';
    changeStage('Review');
  }

  document.addEventListener('click', event => {
    const button = event.target.closest('[data-open-practice]');
    if (!button || dialog.open) return;
    trigger = button;
    const currentDialog = document.querySelector('dialog[open]');
    if (currentDialog) currentDialog.close();
    resetPractice();
    dialog.showModal();
    element('practiceHeading').focus({preventScroll:true});
  });

  element('practiceForm').addEventListener('submit', event => {
    event.preventDefault();
    const order = readOrder();
    if (order) showReview(order);
  });
  element('practiceExample').addEventListener('click', () => {
    priceField.value = '25.10';
    quantityField.value = '3';
    setError(priceField, '');
    setError(quantityField, '');
    priceField.focus();
  });
  element('practiceEdit').addEventListener('click', () => {
    changeStage('Write');
    priceField.focus();
  });
  element('practiceFinish').addEventListener('click', () => changeStage('Done'));
  element('practiceRestart').addEventListener('click', () => {
    resetPractice();
    priceField.focus();
  });
  element('practiceClose').addEventListener('click', () => dialog.close());
  element('practiceBack').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    const candidates = [trigger, document.getElementById('heroPractice'), document.getElementById('mapMode')];
    const nextFocus = candidates.find(button => button && button.isConnected && button.getClientRects().length);
    if (nextFocus) nextFocus.focus();
    trigger = null;
  });
})();
