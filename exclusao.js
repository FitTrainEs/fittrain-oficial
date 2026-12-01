import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.98.0/+esm';
const client = createClient('https://jtotispgnvdgfyeqtfcv.supabase.co','sb_publishable_4MdJe4SyUudAk5QTtSaTww_seq0KDGI',{auth:{flowType:'pkce',storage:sessionStorage,persistSession:true,autoRefreshToken:false,detectSessionInUrl:true,storageKey:'fittrain-exclusao-web'}});
const el=id=>document.getElementById(id);
let busy=false, session=null, finished=false;
function msg(s){el('status').textContent=s;}
function render(){el('login').hidden=!!session||finished;el('confirmar').hidden=!session||finished;el('conta').textContent=session?'Conta: '+(session.user.email||session.user.id):'';for(const b of document.querySelectorAll('button')) b.disabled=busy;el('excluir').disabled=busy||!session||!el('aceito').checked;}
async function run(fn){if(busy)return;busy=true;render();try{await fn();}catch{msg('Não foi possível concluir. Confira sua conexão e tente novamente.');}finally{busy=false;render();}}
client.auth.onAuthStateChange((_event,s)=>{session=s;render();});
el('aceito').onchange=render;
el('senha-form').onsubmit=e=>{e.preventDefault();run(async()=>{const {error}=await client.auth.signInWithPassword({email:el('email').value.trim(),password:el('senha').value});el('senha').value='';msg(error?'Não foi possível entrar. Confira seus dados.':'');});};
el('google').onclick=()=>run(async()=>{const {error}=await client.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname,queryParams:{prompt:'select_account'}}});if(error)msg('Não foi possível iniciar o acesso Google.');});
el('sair').onclick=()=>run(async()=>{await client.auth.signOut({scope:'local'});el('aceito').checked=false;msg('Você saiu sem excluir a conta.');});
el('excluir').onclick=()=>run(async()=>{if(!session||!el('aceito').checked)return;const {data,error}=await client.functions.invoke('excluir-conta',{body:{confirmacao:'EXCLUIR',motivo:el('motivo').value}});if(error||data?.sucesso!==true){let detail=data;try{if(error?.context instanceof Response)detail=await error.context.json();}catch{}msg(detail?.mensagem||'Não foi possível confirmar a exclusão. Entre novamente e tente outra vez.');return;}finished=true;msg('Sua conta foi excluída.');try{await client.auth.signOut({scope:'local'});}catch{}session=null;render();});
const {data,error}=await client.auth.getSession();session=data?.session||null;msg(error?'Entre novamente para continuar.':'');render();
