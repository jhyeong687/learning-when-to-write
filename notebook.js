const locale = document.querySelector('.locale');
const links = [...document.querySelectorAll('.contents a')];
const anchors = links.map(a=>document.getElementById(a.dataset.to));
function updateIndex(){
  const y = window.innerHeight * .25;
  let idx = Math.max(0, anchors.findLastIndex(node=>node.getBoundingClientRect().top <= y));
  if(innerHeight+scrollY>=document.documentElement.scrollHeight-2) idx=anchors.length-1;
  links.forEach((a,i)=>{if(i===idx)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
  locale.hash=scrollY>anchors[0].offsetTop-120?anchors[idx].id:'';
}
window.addEventListener('scroll',updateIndex,{passive:true});
window.addEventListener('resize',updateIndex);
updateIndex();
