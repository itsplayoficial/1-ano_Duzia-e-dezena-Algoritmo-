const questions = [
  {
    id:"q1", tag:"Números até 20", title:"Quantos objetos há aqui?",
    lead:"Conte os presentes da festa.", visual:"🎁 🎁 🎁 🎁 🎁 🎁 🎁 🎁",
    options:["6","8","10","12"], answer:"8",
    ok:"Muito bem! Há 8 presentes.", no:"Conte novamente, apontando um presente de cada vez."
  },
  {
    id:"q2", tag:"Dezena", title:"Qual quantidade forma 1 dezena?",
    lead:"Escolha a quantidade correta.", visual:"🔵 🔵 🔵 🔵 🔵 🔵 🔵 🔵 🔵 🔵",
    options:["8","10","12","20"], answer:"10",
    ok:"Isso! 10 unidades formam 1 dezena.", no:"Lembre-se: uma dezena é formada por 10 unidades."
  },
  {
    id:"q3", tag:"Dúzia", title:"Qual quantidade forma 1 dúzia?",
    lead:"Imagine uma caixa de docinhos da festa.", visual:"🧁 🧁 🧁 🧁 🧁 🧁 🧁 🧁 🧁 🧁 🧁 🧁",
    options:["6","10","12","20"], answer:"12",
    ok:"Perfeito! 12 unidades formam 1 dúzia.", no:"Conte os docinhos de novo. Uma dúzia tem 12 unidades."
  },
  {
    id:"q4", tag:"Comparação", title:"Uma dezena ou uma dúzia: qual tem mais unidades?",
    lead:"Compare 10 e 12.", visual:"10 🔵   ×   12 🧁",
    options:["A dezena","A dúzia","São iguais","Nenhuma"], answer:"A dúzia",
    ok:"Muito bem! 12 é maior que 10, então a dúzia tem mais unidades.", no:"Compare os números: dezena = 10 e dúzia = 12."
  },
  {
    id:"q5", tag:"Algoritmos", title:"Qual deve ser o primeiro passo para guardar 10 balões?",
    lead:"Pense em uma sequência organizada.", visual:"🎈 ➜ 📦",
    options:["Separar 10 balões","Colocar a caixa no fim","Dizer que terminou","Guardar sem contar"], answer:"Separar 10 balões",
    ok:"Ótimo! Primeiro precisamos separar a quantidade pedida.", no:"Antes de guardar, precisamos separar a quantidade solicitada."
  },
  {
    id:"q6", tag:"Algoritmos", title:"Depois de separar 10 balões, o que ajuda a conferir a quantidade?",
    lead:"Escolha o passo que verifica se a dezena está correta.", visual:"🎈 🎈 🎈 ➜ ?",
    options:["Contar os balões","Trocar as cores","Apagar o número","Escolher um bolo"], answer:"Contar os balões",
    ok:"Isso! Contar ajuda a conferir se há exatamente 10 balões.", no:"Para conferir uma quantidade, precisamos contar os objetos."
  },
  {
    id:"q7", tag:"Sequência", title:"Qual sequência faz mais sentido para preparar uma dezena de balões?",
    lead:"Escolha o algoritmo organizado do início ao fim.", visual:"INÍCIO ➜ 🎈 ➜ 🔢 ➜ 📦 ➜ FIM",
    options:[
      "Separar 10 → Contar → Colocar na caixa",
      "Colocar na caixa → Separar 10 → Contar",
      "Contar → Fim → Separar 10",
      "Fim → Separar 10 → Colocar na caixa"
    ], answer:"Separar 10 → Contar → Colocar na caixa",
    ok:"Excelente! A sequência tem uma ordem lógica para cumprir a tarefa.", no:"Observe o que precisa acontecer antes de colocar os balões na caixa."
  },
  {
    id:"q8", tag:"Criação de algoritmo", title:"Para organizar 12 docinhos, qual algoritmo funciona?",
    lead:"Escolha a sequência que realmente prepara uma dúzia.", visual:"🧁 × 12",
    options:[
      "Separar 12 → Contar → Colocar na mesa",
      "Separar 10 → Colocar na mesa → Fim",
      "Colocar na mesa → Escolher 5 → Contar",
      "Contar 20 → Separar 8 → Fim"
    ], answer:"Separar 12 → Contar → Colocar na mesa",
    ok:"Parabéns! O algoritmo usa 12 unidades e uma sequência coerente.", no:"A missão pede exatamente 12 docinhos e passos em uma ordem lógica."
  }
];

const $ = (id)=>document.getElementById(id);
let student = "";
let current = 0;
let session = null;
let locked = false;

const STORAGE_KEY = "algoritmoFestaResultadosV1";

function readAll(){
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
  catch { return []; }
}
function saveAll(data){ localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); }

function newSession(name){
  return {
    name,
    startedAt:new Date().toISOString(),
    completedAt:null,
    questions:questions.map(q=>({id:q.id,title:q.title,attempts:0,errors:0,correct:false,selected:[]}))
  };
}

function startQuiz(){
  const name = $("studentName").value.trim();
  if(!name){ $("studentName").focus(); alert("Digite o nome da criança para começar."); return; }
  student = name;
  session = newSession(name);
  current = 0; locked = false;
  $("studentDisplay").textContent = name;
  $("startScreen").classList.add("hidden");
  $("teacherScreen").classList.add("hidden");
  $("resultScreen").classList.add("hidden");
  $("quizScreen").classList.remove("hidden");
  renderQuestion();
}

function renderQuestion(){
  locked = false;
  $("nextBtn").classList.add("hidden");
  const q = questions[current];
  const rec = session.questions[current];
  $("progressBar").style.width = `${(current/questions.length)*100}%`;
  updateMini();

  $("questionCard").innerHTML = `
    <div class="q-head"><span class="q-num">${current+1}</span><span class="q-tag">${q.tag}</span></div>
    <h2>${q.title}</h2>
    <p class="lead">${q.lead}</p>
    <div class="${q.id==="q2" ? "visual-ten" : q.id==="q3" ? "visual-dozen" : "visual-ten"}">${q.visual}</div>
    <div class="options">
      ${q.options.map((o,i)=>`<button class="option" data-option="${escapeHtml(o)}"><span>${String.fromCharCode(65+i)}.</span> ${o}</button>`).join("")}
    </div>
    <div id="feedbackBox"></div>
  `;
  document.querySelectorAll(".option").forEach(btn=>btn.addEventListener("click", ()=>choose(btn)));
}

function choose(btn){
  if(locked) return;
  const q = questions[current];
  const rec = session.questions[current];
  const selected = btn.dataset.option;
  rec.attempts++;
  rec.selected.push(selected);

  if(selected === q.answer){
    rec.correct = true;
    locked = true;
    btn.classList.add("correct");
    document.querySelectorAll(".option").forEach(b=>{
      b.disabled = true;
      if(b.dataset.option===q.answer) b.classList.add("correct");
    });
    $("feedbackBox").innerHTML = `<div class="feedback ok">✅ ${q.ok}</div>`;
    $("nextBtn").textContent = current === questions.length-1 ? "Ver resultado" : "Próxima questão";
    $("nextBtn").classList.remove("hidden");
  } else {
    rec.errors++;
    btn.classList.add("wrong");
    btn.disabled = true;
    $("feedbackBox").innerHTML = `<div class="feedback no">🔁 ${q.no} Tente outra vez.</div>`;
  }
  updateMini();
}

function updateMini(){
  const hits = session ? session.questions.filter(x=>x.correct).length : 0;
  const errors = session ? session.questions.reduce((s,x)=>s+x.errors,0) : 0;
  $("miniHits").textContent = hits;
  $("miniErrors").textContent = errors;
}

function nextQuestion(){
  if(current < questions.length-1){
    current++;
    renderQuestion();
  }else{
    finishQuiz();
  }
}

function finishQuiz(){
  session.completedAt = new Date().toISOString();
  const all = readAll();
  all.push(session);
  saveAll(all);

  $("progressBar").style.width = "100%";
  $("quizScreen").classList.add("hidden");
  $("resultScreen").classList.remove("hidden");

  const correct = session.questions.filter(q=>q.correct).length;
  const errors = session.questions.reduce((s,q)=>s+q.errors,0);
  const attempts = session.questions.reduce((s,q)=>s+q.attempts,0);
  const firstTry = session.questions.filter(q=>q.correct && q.attempts===1).length;

  $("resultHeading").textContent = `Muito bem, ${student}!`;
  $("resultSummary").textContent = "Você concluiu a missão da festa e praticou números, dezena, dúzia e algoritmos.";
  $("resultGrid").innerHTML = `
    <div class="result-box"><b>${correct}/${questions.length}</b>questões concluídas</div>
    <div class="result-box"><b>${firstTry}</b>acertos de primeira</div>
    <div class="result-box"><b>${errors}</b>erros</div>
    <div class="result-box"><b>${attempts}</b>tentativas</div>
  `;
}

function showTeacher(){
  ["startScreen","quizScreen","resultScreen"].forEach(id=>$(id).classList.add("hidden"));
  $("teacherScreen").classList.remove("hidden");
  renderReport();
}

function renderReport(){
  const all = readAll();
  const body = $("reportBody");
  if(!all.length){
    body.innerHTML = `<tr><td colspan="5">Nenhum resultado salvo ainda.</td></tr>`;
    return;
  }
  body.innerHTML = all.slice().reverse().map(s=>{
    const correct = s.questions.filter(q=>q.correct).length;
    const errors = s.questions.reduce((a,q)=>a+q.errors,0);
    const attempts = s.questions.reduce((a,q)=>a+q.attempts,0);
    const details = s.questions.map((q,i)=>`Q${i+1}: ${q.correct?"✅":"—"} | erros ${q.errors} | tentativas ${q.attempts}`).join("<br>");
    return `<tr>
      <td><strong>${escapeHtml(s.name)}</strong></td>
      <td>${s.completedAt ? new Date(s.completedAt).toLocaleString("pt-BR") : "-"}</td>
      <td>${correct}/${questions.length}</td>
      <td>${errors} erros / ${attempts} tentativas</td>
      <td class="details">${details}</td>
    </tr>`;
  }).join("");
}

function downloadCSV(){
  const all = readAll();
  if(!all.length){ alert("Ainda não há resultados salvos."); return; }
  const rows = [["Criança","Data","Questão","Acertou","Erros","Tentativas","Respostas escolhidas"]];
  all.forEach(s=>{
    s.questions.forEach((q,i)=>{
      rows.push([
        s.name,
        s.completedAt ? new Date(s.completedAt).toLocaleString("pt-BR") : "",
        `Q${i+1} - ${q.title}`,
        q.correct ? "Sim" : "Não",
        q.errors,
        q.attempts,
        q.selected.join(" | ")
      ]);
    });
  });
  const csv = rows.map(r=>r.map(v=>`"${String(v).replaceAll('"','""')}"`).join(";")).join("\n");
  const blob = new Blob(["\uFEFF"+csv],{type:"text/csv;charset=utf-8;"});
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "relatorio_algoritmo_da_festa.csv";
  a.click();
  URL.revokeObjectURL(a.href);
}

function resetUI(){
  student=""; current=0; session=null;
  $("studentName").value="";
  ["quizScreen","resultScreen","teacherScreen"].forEach(id=>$(id).classList.add("hidden"));
  $("startScreen").classList.remove("hidden");
}

function clearData(){
  if(confirm("Apagar todos os resultados salvos neste navegador?")){
    localStorage.removeItem(STORAGE_KEY);
    renderReport();
  }
}

function escapeHtml(str){
  return String(str).replace(/[&<>"']/g, m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[m]));
}

$("startBtn").addEventListener("click", startQuiz);
$("teacherBtn").addEventListener("click", showTeacher);
$("nextBtn").addEventListener("click", nextQuestion);
$("restartBtn").addEventListener("click", resetUI);
$("openTeacherBtn").addEventListener("click", showTeacher);
$("closeTeacherBtn").addEventListener("click", resetUI);
$("downloadCsvBtn").addEventListener("click", downloadCSV);
$("clearDataBtn").addEventListener("click", clearData);
$("studentName").addEventListener("keydown", e=>{ if(e.key==="Enter") startQuiz(); });
