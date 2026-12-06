// ==UserScript==
// @name        MuseAvatarCustomizer.user.js
// @namespace   https://github.com/beckorz/Userscripts
// @match       *://muse.ai/*
// @author      beckorz
// @grant       none
// @version     1.0
// @description アバターのリサイズに合わせ、ラベルを左側に動的追従させます
// @license     MIT
// @homepageURL https://github.com/beckorz/Userscripts
// @downloadURL https://raw.githubusercontent.com/beckorz/Userscripts/main/MuseAvatarCustomizer.user.js
// @updateURL   https://raw.githubusercontent.com/beckorz/Userscripts/main/MuseAvatarCustomizer.user.js
// ==/UserScript==

(function() {
  'use strict';

  const avatarSelector = '.relative.z-10.aspect-square.shrink-0.rounded-full';
  const labelSelector = '.shadow-blur-elevation-01';

  const applyStyles = () => {
    const avatar = document.querySelector(avatarSelector);
    if (!avatar || avatar.dataset.resizableApplied) return;

    avatar.dataset.resizableApplied = "true";

    // アバターのリサイズ設定
    avatar.style.setProperty('overflow', 'hidden', 'important');
    avatar.style.setProperty('resize', 'both', 'important');
    avatar.style.setProperty('aspect-ratio', 'auto', 'important');
    avatar.style.setProperty('min-width', '50px', 'important');
    avatar.style.setProperty('min-height', '50px', 'important');

    const label = avatar.parentElement.querySelector(labelSelector);
    if (label) {
      // 基本配置の設定（中央基準にする）
      label.style.setProperty('left', '50%', 'important');
      label.style.setProperty('right', 'auto', 'important');
      label.style.setProperty('top', '10px', 'important');
      label.style.setProperty('position', 'absolute', 'important');
      label.style.setProperty('white-space', 'nowrap', 'important');
      label.style.setProperty('width', 'auto', 'important');

      // ResizeObserver でアバターのサイズ変更を監視
      const resizeObserver = new ResizeObserver(entries => {
        for (let entry of entries) {
          const avatarWidth = entry.contentRect.width;
          // ラベル自身の幅分 + アバターの半径分、左にずらす
          // -100% (ラベル自身) - (avatarWidth/2)
          label.style.setProperty('transform', `translateX(calc(-100% - ${avatarWidth / 2}px - 8px))`, 'important');
        }
      });

      resizeObserver.observe(avatar);
    }

    // ドラッグ中のイベント伝搬停止処理（既存ロジック）
    let isResizing = false;
    avatar.addEventListener('mousedown', (e) => {
      const rect = avatar.getBoundingClientRect();
      const isBottomRight = (e.clientX > rect.right - 20) && (e.clientY > rect.bottom - 20);
      if (isBottomRight) isResizing = true;
    }, { capture: true });

    avatar.addEventListener('click', (e) => {
      if (isResizing) {
        e.stopImmediatePropagation();
        e.preventDefault();
        isResizing = false;
      }
    }, { capture: true });

    window.addEventListener('mouseup', () => {
      setTimeout(() => { isResizing = false; }, 10);
    });
  };

  applyStyles();
  const observer = new MutationObserver(applyStyles);
  observer.observe(document.body, { childList: true, subtree: true });
})();
