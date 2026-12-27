// The one place IntroToXen loads XenCore's math. Every page reaches it through shared/xen/ji.js
// or shared/xen/tuning.js. XenCore publishes this bundle from its own repo (npm run build:lib);
// https://nickvuci.github.io/XenCore/lib/version.json names the commit that is live.
// Node tests load it through tests/xencore.mjs.
export * from 'https://nickvuci.github.io/XenCore/lib/xen-tune-core.browser.js';
