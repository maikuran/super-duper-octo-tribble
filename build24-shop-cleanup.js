/* BUILD 24: remove incubation-time reduction products from the shop.
   The gem-priced instant-hatch action on each egg card remains available. */
(function mv24ShopCleanup(){
  const shop=$('panel-shop');
  if(shop){
    // Remove only shop offers that sell partial time reductions (e.g. 1h / 3h).
    shop.querySelectorAll('button,a,[data-mv11-buy],article,.shop-item,.mv11-shop-item').forEach(node=>{
      const text=(node.textContent||'').replace(/\s+/g,' ');
      const inShop=node.closest('#panel-shop');
      if(inShop && /(孵化|ふか).*(短縮|時間)|(?:1|３?|3)\s*時間.*(?:短縮|孵化)|(?:短縮|スキップ).*(?:1|３?|3)\s*時間/i.test(text)){
        // Do not touch the instant-hatch action; it lives in #eggArea, outside the shop.
        node.remove();
      }
    });
    const oldNote=shop.querySelector('.mv24-shop-note');
    if(!oldNote){
      const note=document.createElement('p');
      note.className='mv11-shop-note mv24-shop-note';
      note.textContent='孵化時間の部分短縮商品（1時間・3時間など）はありません。即時孵化は卵カードからジェムで利用できます。';
      shop.appendChild(note);
    }
  }
  // Re-apply cleanup whenever the shop is rebuilt; never alter egg-card actions.
  if(shop && typeof MutationObserver!=='undefined'){
    const observer=new MutationObserver(()=>{
      shop.querySelectorAll('button,a,[data-mv11-buy],article,.shop-item,.mv11-shop-item').forEach(node=>{
        const text=(node.textContent||'').replace(/\s+/g,' ');
        if(/(孵化|ふか).*(短縮|時間)|(?:1|３?|3)\s*時間.*(?:短縮|孵化)|(?:短縮|スキップ).*(?:1|３?|3)\s*時間/i.test(text)) node.remove();
      });
    });
    observer.observe(shop,{childList:true,subtree:true});
  }
  console.info('Build 24 shop cleanup loaded; instant hatch retained.');
})();
