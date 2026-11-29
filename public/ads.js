// Ad adapter. Generic on purpose: nothing is loaded and nothing is shown while enabled is false.
// To go live: (1) get an ad network account in the owner's name and have the domain approved,
// (2) allow the network's domains in the Content-Security-Policy in functions/_middleware.js,
// (3) set ZR_CONFIG.ads.enabled = true in config.js AND the server variable ADS_ENABLED = 1,
// (4) paste the network's calls into showRewarded / showInterstitial below.
(function () {
  var cfg = (window.ZR_CONFIG && window.ZR_CONFIG.ads) || {};
  var demo = /[?&]adsdemo\b/.test(location.search) && /[?&]debug\b/.test(location.search);
  function fake(ms, label, done) {
    var d = document.createElement('div');
    d.style.cssText = 'position:fixed;inset:0;background:#000d;color:#fff;display:flex;align-items:center;justify-content:center;font:20px system-ui;z-index:99';
    d.textContent = label; document.body.appendChild(d);
    setTimeout(function () { d.remove(); done(true); }, ms);
  }
  window.ZR_ADS = {
    enabled: !!cfg.enabled || demo,
    rewardedDoubleCoins: cfg.rewardedDoubleCoins !== false,
    interstitialEveryRuns: cfg.interstitialEveryRuns || 0, // 0 = never
    // Call done(true) only when the player has watched the whole ad and earned the reward.
    showRewarded: function (done) {
      if (demo) return fake(1500, 'Demo ad...', done);
      // PASTE NETWORK CODE HERE. Example shape: network.showRewarded({onReward: function(){ done(true); }, onFail: function(){ done(false); }});
      done(false);
    },
    // Call done() when the ad is closed or failed. The game continues either way.
    showInterstitial: function (done) {
      if (demo) return fake(1000, 'Demo ad...', function () { done(); });
      // PASTE NETWORK CODE HERE.
      done();
    }
  };
})();
