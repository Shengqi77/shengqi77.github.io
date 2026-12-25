const dialog=document.querySelector('dialog');
const player=dialog.querySelector('.player');
const previews=[...document.querySelectorAll('main video')];
const paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
const visible=new Set();
function update(){
  for(const v of previews){
    if(paused||document.hidden||dialog.open||!visible.has(v))v.pause();
    else v.play().catch(()=>{});
  }
}
const watch=new IntersectionObserver(items=>{
  for(const item of items){if(item.isIntersecting) visible.add(item.target);else visible.delete(item.target)}
  update();
},{threshold:.08});
previews.forEach(v=>watch.observe(v));
const grid=document.querySelector('.demo-grid');
grid?.addEventListener('error',()=>{
  const image=new Image();
  image.alt='OpenViTac';
  image.src=grid.closest('button').dataset.media;
  grid.replaceWith(image);
},{capture:true,once:true});
document.addEventListener('visibilitychange',update);
update();
document.querySelectorAll('[data-media]').forEach(button=>button.onclick=()=>{
  const row=button.closest('article');
  const title=row.querySelector('h4').textContent;
  dialog.querySelector('h3').textContent=title;
  dialog.querySelector('.links').replaceChildren(...Array.from(row.querySelectorAll('.links a'),node=>node.cloneNode(true)));
  dialog.querySelector('.dialog-summary').textContent=row.querySelector('.thumb span')?.textContent||'';
  const file=button.dataset.media;
  const grid=button.querySelector('.demo-grid');
  if(grid){
    const large=grid.cloneNode(true);
    player.replaceChildren(large);
    dialog.showModal();
    update();
    large.querySelectorAll('video').forEach(v=>{
      v.controls=true;
      v.muted=true;
      v.play().catch(()=>{});
    });
    return;
  }
  const video=file.endsWith('.mp4');
  const media=document.createElement(video?'video':'img');
  if(video){media.controls=true;media.playsInline=true;media.loop=true;media.muted=true}
  else media.alt=title;
  media.src=file;
  player.replaceChildren(media);
  dialog.showModal();
  update();
  if(video)media.play().catch(()=>{});
});
dialog.querySelector('.close').onclick=()=>dialog.close();
dialog.addEventListener('click',event=>{
  const r=dialog.getBoundingClientRect();
  if(event.target===dialog&&(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom))dialog.close();
});
dialog.onclose=()=>{player.replaceChildren();update()};
