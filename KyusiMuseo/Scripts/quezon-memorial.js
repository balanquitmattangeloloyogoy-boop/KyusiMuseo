(function(){
'use strict';
var root=document.querySelector('.qms-page');if(!root)return;
var rooms=Array.prototype.slice.call(root.querySelectorAll('.qms-room'));
var tabs=Array.prototype.slice.call(root.querySelectorAll('[data-go]'));
var counter=document.getElementById('qms-room-counter'),active=0;
function showRoom(index){active=index;rooms.forEach(function(el,i){el.classList.toggle('is-active',i===index);});tabs.forEach(function(el,i){el.classList.toggle('is-active',i===index);el.setAttribute('aria-pressed',String(i===index));});counter.textContent=('0'+(index+1)).slice(-2)+' / 02';}
tabs.forEach(function(el){el.addEventListener('click',function(){showRoom(Number(el.getAttribute('data-go')));});});
var dialog=document.getElementById('qms-dialog'),title=document.getElementById('qms-dialog-title'),copy=document.getElementById('qms-dialog-copy'),previousFocus=null;
function openDialog(heading,message){previousFocus=document.activeElement;title.textContent=heading;copy.textContent=message;dialog.hidden=false;document.getElementById('qms-close').focus();}
function closeDialog(){dialog.hidden=true;if(previousFocus)previousFocus.focus();}
root.querySelectorAll('[data-details]').forEach(function(button){button.addEventListener('click',function(){var number=button.getAttribute('data-details');openDialog('Room '+number,'More information about this exhibition room will be added when its verified exhibit details are available.');});});
document.getElementById('qms-quiz').addEventListener('click',function(){openDialog('Museum Quiz','The quiz will be available once the questions and E-QC Passport feature are implemented.');});
document.getElementById('qms-close').addEventListener('click',closeDialog);
dialog.addEventListener('click',function(event){if(event.target===dialog)closeDialog();});
document.addEventListener('keydown',function(event){if(event.key==='Escape'&&!dialog.hidden)closeDialog();});
if('IntersectionObserver' in window){var observer=new IntersectionObserver(function(entries){entries.forEach(function(entry){if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}});},{threshold:.12});root.querySelectorAll('.qms-reveal').forEach(function(el){observer.observe(el);});}else{root.querySelectorAll('.qms-reveal').forEach(function(el){el.classList.add('is-visible');});}
showRoom(0);
})();