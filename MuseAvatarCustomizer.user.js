// ==UserScript==
// @name        MuseAvatarCustomizer.user.js
// @namespace   https://github.com/beckorz/Userscripts
// @match       *://muse.ai/*
// @author      beckorz
// @grant       none
// @version     1.1
// @description アバターのリサイズ可能なように変更(ラベルを左側に表示)
// @license     MIT
// @homepageURL https://github.com/beckorz/Userscripts
// @downloadURL https://raw.githubusercontent.com/beckorz/Userscripts/main/MuseAvatarCustomizer.user.js
// @updateURL   https://raw.githubusercontent.com/beckorz/Userscripts/main/MuseAvatarCustomizer.user.js
// ==/UserScript==

(function() {
  'use strict';

  const avatarSelector = '.relative.z-10.aspect-square.shrink-0.rounded-full.pointer-events-auto';
  const labelSelector = '.shadow-blur-elevation-01';
  // localStorageに保存するキー名
  const STORAGE_KEY = 'muse-avatar-custom-size';

  let isResizing = false;
  let activeAvatar = null;

  const log = (msg) => {
    const now = new Date();
    const time = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}.${now.getMilliseconds().toString().padStart(3, '0')}`;
    console.log(`[MuseAvatarCustomizer] ${time} - ${msg}`);
  };

  const getSavedSize = () => JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');

  const updateLabelPos = (avatar, label) => {
    if (!label || !avatar) return false;
    const rect = avatar.getBoundingClientRect();
    if (rect.width === 0) return false;

    // リサイズ時と同じ計算ロジック
    label.style.setProperty('transform', `translateX(calc(-100% - ${rect.width / 2}px - 8px))`, 'important');
    return true;
  };

  // 強制的に追従をキックする関数
  const triggerFollow = (avatar, label) => {
    log("Triggering follow manually...");
    updateLabelPos(avatar, label);
    // ブラウザにリサイズを強制発火
    window.dispatchEvent(new Event('resize'));
  };

  // マウスアップ時にリサイズ状態を解除し、サイズを保存
  window.addEventListener('mouseup', () => {
    if (isResizing && activeAvatar) {
      const rect = activeAvatar.getBoundingClientRect();
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        width: `${rect.width}px`,
        height: `${rect.height}px`
      }));
      log(`Size Saved: ${rect.width}px x ${rect.height}px`);
      setTimeout(() => { isResizing = false; }, 100);
    }
  });

  // アバターとラベルにスタイルを適用する関数
  const applyStyles = () => {
    const avatars = document.querySelectorAll(avatarSelector);

    avatars.forEach(avatar => {

      // すでに適用済みかどうかをチェック
      if (!avatar.dataset.resizableApplied) {

        avatar.dataset.resizableApplied = "true";
        const savedSize = getSavedSize();
        avatar.style.setProperty('overflow', 'hidden', 'important');
        avatar.style.setProperty('resize', 'both', 'important');
        avatar.style.setProperty('aspect-ratio', 'auto', 'important');

        // 保存されたサイズがあれば適用
        if (savedSize.width && savedSize.height) {
          avatar.style.setProperty('width', savedSize.width, 'important');
          avatar.style.setProperty('height', savedSize.height, 'important');
        }

        // マウスダウン時にリサイズ状態を開始
        avatar.addEventListener('mousedown', (e) => {
          const rect = avatar.getBoundingClientRect();
          if ((e.clientX > rect.right - 25) && (e.clientY > rect.bottom - 25)) {
            isResizing = true;
            activeAvatar = avatar;
          }
        }, { capture: true });

        // マウスアップ時にリサイズ状態を解除
        avatar.addEventListener('click', (e) => {
          if (isResizing) {
            e.stopImmediatePropagation();
            e.preventDefault();
          }
        }, { capture: true });

        // リサイズ中にスタイルが書き換えられた場合、保存されたサイズを再適用
        new MutationObserver(() => {
          if (!isResizing) {
            const savedSize = getSavedSize();
            if (savedSize.width && avatar.style.width !== savedSize.width) {
              avatar.style.setProperty('width', savedSize.width, 'important');
              avatar.style.setProperty('height', savedSize.height, 'important');
              // サイズが書き戻されたら追従を再発火
              const label = avatar.parentElement.querySelector(labelSelector);
              if (label) triggerFollow(avatar, label);
            }
          }
        }).observe(avatar, { attributes: true, attributeFilter: ['style'] });
      }

      // ラベルの位置を動的に追従させる
      const label = avatar.parentElement.querySelector(labelSelector);
      if (label && !label.dataset.followApplied) {
        label.dataset.followApplied = "true";
        label.style.setProperty('left', '50%', 'important');
        label.style.setProperty('top', '10px', 'important');
        label.style.setProperty('position', 'absolute', 'important');
        label.style.setProperty('white-space', 'nowrap', 'important');
        label.style.setProperty('z-index', '20', 'important');

        new ResizeObserver(() => updateLabelPos(avatar, label)).observe(avatar);

        // 描画が安定するまで少し待ってから「強制発火」させる
        setTimeout(() => triggerFollow(avatar, label), 300);
        setTimeout(() => triggerFollow(avatar, label), 1000);
      }
    });
  };

  // 初回適用とDOM変化の監視
  applyStyles();
  new MutationObserver(() => applyStyles()).observe(document.body, { childList: true, subtree: true });
})();
