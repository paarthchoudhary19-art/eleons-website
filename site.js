const m=document.querySelector('.menu'),n=document.querySelector('.top nav');
if(m)m.addEventListener('click',()=>{const o=n.classList.toggle('open');m.setAttribute('aria-expanded',o)});
const q=document.getElementById('q');
if(q)q.addEventListener('input',()=>{const v=q.value.trim().toLowerCase();let c=0;
document.querySelectorAll('#dex .card').forEach(e=>{const s=e.dataset.name.includes(v);e.hidden=!s;if(s)c++});
document.getElementById('none').hidden=c>0});
