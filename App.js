import React, { useEffect, useMemo, useState } from "react";
import {
  SafeAreaView, View, Text, TextInput, TouchableOpacity, ScrollView,
  StyleSheet, Alert, ActivityIndicator
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { StatusBar } from "expo-status-bar";
// Versão pessoal: os dados ficam somente neste aparelho, sem conta online.

const C = {
  bg: "#090D12", panel: "#121A22", panel2: "#18232D", line: "#263541",
  green: "#B6F23A", white: "#F4F7F8", muted: "#91A0AA", red: "#FF6B6B"
};

const EXERCISES = [
  { id:"agachamento", name:"Agachamento", group:"Pernas", level:"Iniciante", sets:3, reps:"8–12", rest:60,
    steps:["Fique em pé, com os pés aproximadamente na largura dos ombros.","Leve o quadril para trás e flexione os joelhos de forma confortável.","Mantenha o tronco firme e os pés apoiados no chão.","Empurre o chão para voltar à posição inicial."],
    tips:"Use uma cadeira atrás como referência se precisar de apoio.", errors:"Evite deixar os joelhos caírem para dentro ou arredondar excessivamente as costas." },
  { id:"flexao-inclinada", name:"Flexão inclinada", group:"Peito e braços", level:"Iniciante", sets:3, reps:"6–10", rest:60,
    steps:["Apoie as mãos em uma parede ou superfície firme e estável.","Deixe o corpo alinhado, sem deixar o quadril cair.","Flexione os cotovelos aproximando o peito do apoio.","Empurre o apoio para retornar, sem travar os cotovelos."],
    tips:"Quanto mais alta a superfície, mais fácil fica o movimento.", errors:"Não use móveis instáveis e evite prender a respiração." },
  { id:"ponte-gluteos", name:"Ponte de glúteos", group:"Glúteos", level:"Iniciante", sets:3, reps:"10–12", rest:45,
    steps:["Deite de costas, joelhos flexionados e pés apoiados.","Contraia suavemente o abdômen e os glúteos.","Eleve o quadril até formar uma linha confortável entre tronco e coxas.","Desça devagar, mantendo o controle."],
    tips:"Faça uma amplitude confortável, sem forçar a lombar.", errors:"Não arqueie excessivamente as costas no alto." },
  { id:"bird-dog", name:"Bird-dog", group:"Core e estabilidade", level:"Iniciante", sets:2, reps:"6 por lado", rest:45,
    steps:["Comece apoiado nas mãos e nos joelhos.","Estenda lentamente um braço e a perna oposta.","Mantenha o tronco estável e o olhar voltado para o chão.","Retorne e alterne os lados."],
    tips:"Priorize equilíbrio e controle, não a altura do braço ou da perna.", errors:"Evite girar o quadril ou deixar a lombar afundar." },
  { id:"prancha-joelhos", name:"Prancha com joelhos", group:"Core", level:"Iniciante", sets:2, reps:"15–25 s", rest:45,
    steps:["Apoie os antebraços e os joelhos no chão.","Alinhe cabeça, tronco e quadril.","Contraia suavemente o abdômen e respire normalmente.","Mantenha por um período confortável e descanse."],
    tips:"Interrompa antes de perder a postura.", errors:"Não prenda a respiração nem deixe a lombar ceder." },
  { id:"elevacao-panturrilha", name:"Elevação de panturrilha", group:"Panturrilhas", level:"Iniciante", sets:2, reps:"10–15", rest:45,
    steps:["Fique em pé perto de uma parede para apoio.","Eleve os calcanhares lentamente.","Pause brevemente na ponta dos pés.","Desça de forma controlada."],
    tips:"Use apoio leve para manter o equilíbrio.", errors:"Evite quicar ou fazer o movimento com pressa." }
];

const PLANS = [
  { id:"A", title:"Treino A — Corpo todo", desc:"Movimentos básicos e controle", exercises:["agachamento","flexao-inclinada","ponte-gluteos","bird-dog"] },
  { id:"B", title:"Treino B — Estabilidade", desc:"Força leve e estabilidade", exercises:["elevacao-panturrilha","prancha-joelhos","agachamento","bird-dog"] },
  { id:"C", title:"Treino C — Corpo todo", desc:"Repetição técnica dos fundamentos", exercises:["flexao-inclinada","ponte-gluteos","elevacao-panturrilha","prancha-joelhos"] }
];

function Btn({title,onPress,secondary=false,disabled=false}) {
  return <TouchableOpacity disabled={disabled} onPress={onPress} style={[s.btn,secondary && s.btnSecondary,disabled && {opacity:.45}]}>
    <Text style={[s.btnText,secondary && {color:C.green}]}>{title}</Text>
  </TouchableOpacity>;
}
function Field({label,value,onChangeText,placeholder,secureTextEntry=false,keyboardType="default"}) {
  return <View style={{marginBottom:12}}>
    <Text style={s.label}>{label}</Text>
    <TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor="#64737E"
      secureTextEntry={secureTextEntry} keyboardType={keyboardType} autoCapitalize="none" style={s.input}/>
  </View>;
}
function Header({title,sub}) {
  return <View style={{marginBottom:20}}>
    <Text style={s.brand}>CALISTENIA <Text style={{color:C.green}}>360</Text></Text>
    <Text style={s.h1}>{title}</Text>
    {!!sub && <Text style={s.muted}>{sub}</Text>}
  </View>;
}

export default function App() {
  const [user,setUser] = useState({uid:"personal-local",email:"Uso pessoal"});
  const [loading,setLoading] = useState(true);
  const [screen,setScreen] = useState("home");
  const [profile,setProfile] = useState({name:"",age:"",experience:"Iniciante",goal:"Condicionamento geral"});
  const [done,setDone] = useState([]);
  const [walks,setWalks] = useState([]);
  const [selectedPlan,setSelectedPlan] = useState(PLANS[0]);
  const [exerciseIndex,setExerciseIndex] = useState(0);
  const [setsDone,setSetsDone] = useState(0);
  const [restLeft,setRestLeft] = useState(0);
  const [timerOn,setTimerOn] = useState(false);
  const [sessionStarted,setSessionStarted] = useState(false);
  const [history,setHistory] = useState([]);
  const [weight,setWeight] = useState("");

  const currentExercise = useMemo(() => {
    const id = selectedPlan.exercises[exerciseIndex];
    return EXERCISES.find(e=>e.id===id) || EXERCISES[0];
  },[selectedPlan,exerciseIndex]);

  useEffect(() => {
    (async()=>{
      try {
        const raw = await AsyncStorage.getItem("calistenia360-personal");
        if (raw) {
          const d = JSON.parse(raw);
          setProfile(d.profile || profile);
          setDone(d.done || []);
          setWalks(d.walks || []);
          setHistory(d.history || []);
        }
      } catch(e) {
        Alert.alert("Aviso", "Não foi possível ler os dados locais deste aparelho.");
      } finally {
        setLoading(false);
      }
    })();
  },[]);

  useEffect(()=>{
    if (loading) return;
    AsyncStorage.setItem("calistenia360-personal",JSON.stringify({profile,done,walks,history})).catch(()=>{});
  },[profile,done,walks,history,loading]);

  useEffect(()=>{
    if (!timerOn || restLeft<=0) return;
    const t=setTimeout(()=>setRestLeft(v=>v-1),1000);
    return ()=>clearTimeout(t);
  },[timerOn,restLeft]);

  async function persist(next={}) {
    const data={profile,done,walks,history,...next};
    await AsyncStorage.setItem("calistenia360-personal",JSON.stringify(data));
  }
  async function markDone() {
    const today=new Date().toISOString().slice(0,10);
    const next=[...new Set([...done,today])];
    const item={date:today,plan:selectedPlan.title,exercises:selectedPlan.exercises.length};
    const hist=[item,...history].slice(0,100);
    setDone(next); setHistory(hist); await persist({done:next,history:hist});
    setSessionStarted(false); setScreen("summary");
  }
  async function addWalk() {
    const today=new Date().toISOString().slice(0,10);
    const next=[{date:today,label:"Caminhada leve"},...walks];
    setWalks(next); await persist({walks:next});
    Alert.alert("Registrado","Sua caminhada foi adicionada ao histórico.");
  }
  async function saveProfile() {
    const p={...profile,name:profile.name.trim() || (user?.email || "Atleta").split("@")[0]};
    setProfile(p); await persist({profile:p}); Alert.alert("Perfil salvo","Suas informações foram atualizadas.");
  }
  function startPlan(plan) {
    setSelectedPlan(plan); setExerciseIndex(0); setSetsDone(0); setRestLeft(0); setTimerOn(false); setSessionStarted(true); setScreen("workout");
  }
  function nextExercise() {
    if (exerciseIndex < selectedPlan.exercises.length-1) {setExerciseIndex(i=>i+1);setSetsDone(0);setRestLeft(0);setTimerOn(false);}
    else markDone();
  }
  const today = new Date().toISOString().slice(0,10);
  const weekDates = Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-d.getDay()+i);return d.toISOString().slice(0,10);});
  const countThisWeek = done.filter(d=>weekDates.includes(d)).length;
  const mmss = `${String(Math.floor(restLeft/60)).padStart(2,"0")}:${String(restLeft%60).padStart(2,"0")}`;

  if (loading) return <SafeAreaView style={s.safe}><ActivityIndicator color={C.green} size="large"/></SafeAreaView>;

  function navButton(label,target) {
    return <TouchableOpacity onPress={()=>setScreen(target)} style={[s.navItem,screen===target&&s.navActive]}>
      <Text style={[s.navText,screen===target&&{color:C.green}]}>{label}</Text>
    </TouchableOpacity>;
  }

  return <SafeAreaView style={s.safe}><StatusBar style="light"/>
    <View style={s.topbar}>
      <Text style={s.brand}>CALISTENIA <Text style={{color:C.green}}>360</Text></Text>
      <TouchableOpacity onPress={()=>setScreen("profile")}><Text style={s.avatar}>{(profile.name||user.email||"A").slice(0,1).toUpperCase()}</Text></TouchableOpacity>
    </View>
    <ScrollView contentContainerStyle={s.content}>
      {screen==="home" && <>
        <Header title={`Olá, ${profile.name || "atleta"}!`} sub="Um passo de cada vez. Seu progresso começa hoje."/>
        <View style={s.hero}>
          <Text style={s.eyebrow}>SEU FOCO DE HOJE</Text><Text style={s.heroTitle}>Movimente-se com qualidade.</Text>
          <Text style={s.muted}>Escolha uma sessão adequada ao seu nível e respeite seu ritmo.</Text>
          <Btn title="ESCOLHER MEU TREINO" onPress={()=>setScreen("plans")}/>
        </View>
        <View style={s.statsRow}>
          <View style={s.stat}><Text style={s.statNum}>{countThisWeek}</Text><Text style={s.statLabel}>TREINOS NA SEMANA</Text></View>
          <View style={s.stat}><Text style={s.statNum}>{done.length}</Text><Text style={s.statLabel}>DIAS CONCLUÍDOS</Text></View>
        </View>
        <Text style={s.section}>Esta semana</Text>
        <View style={s.week}>{weekDates.map((d,i)=><View key={d} style={[s.day,done.includes(d)&&s.dayDone]}><Text style={s.dayName}>{["D","S","T","Q","Q","S","S"][i]}</Text><Text style={[s.dayNum,done.includes(d)&&{color:C.bg}]}>{Number(d.slice(-2))}</Text><Text style={[s.dayDot,done.includes(d)&&{color:C.bg}]}>{done.includes(d)?"✓":"·"}</Text></View>)}</View>
        <View style={s.card}><Text style={s.cardTitle}>Caminhada leve</Text><Text style={s.muted}>Fez uma caminhada hoje? Registre separadamente do treino.</Text><Btn secondary title="REGISTRAR CAMINHADA" onPress={addWalk}/></View>
        <Text style={s.section}>Acesso rápido</Text><View style={s.grid2}><Btn secondary title="Biblioteca" onPress={()=>setScreen("library")}/><Btn secondary title="Meu histórico" onPress={()=>setScreen("history")}/></View>
      </>}
      {screen==="plans" && <>
        <Header title="Escolha seu treino" sub="Comece com movimentos controlados. Descanse quando precisar."/>
        {PLANS.map(p=><View key={p.id} style={s.card}><Text style={s.eyebrow}>{p.id}</Text><Text style={s.cardTitle}>{p.title}</Text><Text style={s.muted}>{p.desc} • {p.exercises.length} exercícios</Text><Btn title="COMEÇAR TREINO" onPress={()=>startPlan(p)}/></View>)}
        <Text style={s.notice}>Os planos são exemplos gerais. Ajuste intensidade e movimentos com orientação profissional, especialmente se você tiver dor, lesão ou alguma condição de saúde.</Text>
      </>}
      {screen==="workout" && <>
        <Header title={selectedPlan.title} sub={`Exercício ${exerciseIndex+1} de ${selectedPlan.exercises.length}`}/>
        <View style={s.progressTrack}><View style={[s.progressFill,{width:`${((exerciseIndex+1)/selectedPlan.exercises.length)*100}%`}]}/></View>
        <View style={s.card}>
          <Text style={s.eyebrow}>{currentExercise.group.toUpperCase()}</Text><Text style={s.heroTitle}>{currentExercise.name}</Text>
          <Text style={s.muted}>Séries sugeridas: {currentExercise.sets} • Repetições/tempo: {currentExercise.reps}</Text>
          <Text style={s.section}>Como fazer</Text>
          {currentExercise.steps.map((st,i)=><Text key={i} style={s.step}><Text style={{color:C.green,fontWeight:"900"}}>{i+1}. </Text>{st}</Text>)}
          <Text style={s.tipTitle}>DICA</Text><Text style={s.muted}>{currentExercise.tips}</Text>
          <Text style={s.tipTitle}>EVITE</Text><Text style={s.muted}>{currentExercise.errors}</Text>
          <Text style={s.notice}>Demonstração ilustrada: esta versão contém instruções escritas. Vídeos/animações reais devem ser adicionados à biblioteca antes da publicação.</Text>
        </View>
        <View style={s.card}>
          <Text style={s.cardTitle}>Séries concluídas: {setsDone}/{currentExercise.sets}</Text>
          <View style={s.grid2}><Btn secondary title="−" onPress={()=>setSetsDone(v=>Math.max(0,v-1))}/><Btn title="+ SÉRIE" onPress={()=>{setSetsDone(v=>Math.min(currentExercise.sets,v+1));setRestLeft(currentExercise.rest);setTimerOn(true);}}/></View>
          <Text style={s.section}>Descanso</Text><Text style={s.timer}>{mmss}</Text>
          <View style={s.grid2}><Btn secondary title="INICIAR / PAUSAR" onPress={()=>setTimerOn(v=>!v)}/><Btn secondary title="REINICIAR" onPress={()=>{setRestLeft(currentExercise.rest);setTimerOn(false);}}/></View>
        </View>
        <Btn title={exerciseIndex===selectedPlan.exercises.length-1?"FINALIZAR TREINO":"PRÓXIMO EXERCÍCIO"} onPress={nextExercise}/>
        <Btn secondary title="SAIR DO TREINO" onPress={()=>Alert.alert("Sair do treino?","Seu treino não será marcado como concluído.",[{text:"Continuar treinando",style:"cancel"},{text:"Sair",onPress:()=>{setSessionStarted(false);setScreen("plans");}}])}/>
      </>}
      {screen==="summary" && <>
        <Header title="Treino concluído!" sub="Boa! Consistência é mais importante que pressa."/>
        <View style={s.hero}><Text style={s.logoMark}>✓</Text><Text style={s.heroTitle}>Sessão registrada</Text><Text style={s.muted}>{selectedPlan.title} • {selectedPlan.exercises.length} exercícios</Text></View>
        <Btn title="VOLTAR AO INÍCIO" onPress={()=>setScreen("home")}/><Btn secondary title="VER HISTÓRICO" onPress={()=>setScreen("history")}/>
      </>}
      {screen==="library" && <>
        <Header title="Biblioteca de exercícios" sub="Consulte instruções, dicas e cuidados de execução."/>
        {EXERCISES.map(e=><TouchableOpacity key={e.id} style={s.card} onPress={()=>{const p={id:"L",title:e.name,exercises:[e.id]};setSelectedPlan(p);setExerciseIndex(0);setSetsDone(0);setScreen("exercise");}}>
          <Text style={s.eyebrow}>{e.group.toUpperCase()}</Text><Text style={s.cardTitle}>{e.name}</Text><Text style={s.muted}>{e.level} • {e.sets} séries • {e.reps}</Text><Text style={s.link}>VER DEMONSTRAÇÃO E INSTRUÇÕES →</Text>
        </TouchableOpacity>)}
      </>}
      {screen==="exercise" && <>
        <Header title={currentExercise.name} sub={currentExercise.group}/>
        <View style={s.card}><Text style={s.section}>Passo a passo</Text>{currentExercise.steps.map((st,i)=><Text key={i} style={s.step}>{i+1}. {st}</Text>)}<Text style={s.tipTitle}>DICA</Text><Text style={s.muted}>{currentExercise.tips}</Text><Text style={s.tipTitle}>CUIDADOS</Text><Text style={s.muted}>{currentExercise.errors}</Text></View>
        <Btn title="VOLTAR À BIBLIOTECA" onPress={()=>setScreen("library")}/>
      </>}
      {screen==="history" && <>
        <Header title="Meu histórico" sub="Seus registros ficam vinculados à sua conta."/>
        <View style={s.statsRow}><View style={s.stat}><Text style={s.statNum}>{done.length}</Text><Text style={s.statLabel}>DIAS DE TREINO</Text></View><View style={s.stat}><Text style={s.statNum}>{walks.length}</Text><Text style={s.statLabel}>CAMINHADAS</Text></View></View>
        <Text style={s.section}>Treinos concluídos</Text>
        {history.length===0?<Text style={s.muted}>Seus treinos concluídos aparecerão aqui.</Text>:history.map((h,i)=><View key={i} style={s.listRow}><Text style={s.cardTitle}>{h.plan}</Text><Text style={s.muted}>{h.date} • {h.exercises} exercícios</Text></View>)}
        <Text style={s.section}>Caminhadas</Text>
        {walks.length===0?<Text style={s.muted}>Nenhuma caminhada registrada.</Text>:walks.map((w,i)=><View key={i} style={s.listRow}><Text style={s.cardTitle}>{w.label}</Text><Text style={s.muted}>{w.date}</Text></View>)}
      </>}
      {screen==="profile" && <>
        <Header title="Meu perfil" sub="Mantenha suas informações atualizadas."/>
        <Field label="NOME" value={profile.name} onChangeText={v=>setProfile(p=>({...p,name:v}))} placeholder="Seu nome"/>
        <Field label="IDADE (OPCIONAL)" value={profile.age} onChangeText={v=>setProfile(p=>({...p,age:v}))} placeholder="Idade" keyboardType="number-pad"/>
        <Text style={s.label}>EXPERIÊNCIA</Text>
        <View style={s.grid2}>{["Iniciante","Intermediário","Avançado"].map(v=><Btn key={v} secondary={profile.experience!==v} title={v} onPress={()=>setProfile(p=>({...p,experience:v}))}/>)}</View>
        <Text style={s.label}>OBJETIVO</Text>
        {["Condicionamento geral","Força e mobilidade","Criar rotina ativa"].map(v=><TouchableOpacity key={v} onPress={()=>setProfile(p=>({...p,goal:v}))} style={[s.choice,profile.goal===v&&s.choiceActive]}><Text style={s.body}>{profile.goal===v?"✓  ":""}{v}</Text></TouchableOpacity>)}
        <Btn title="SALVAR PERFIL" onPress={saveProfile}/>
        <View style={s.card}><Text style={s.cardTitle}>Uso pessoal</Text><Text style={s.muted}>Seus registros ficam armazenados localmente neste aparelho. Não há cadastro, login ou sincronização online nesta versão.</Text></View>
      </>}
    </ScrollView>
    <View style={s.nav}>{navButton("Início","home")}{navButton("Treinos","plans")}{navButton("Biblioteca","library")}{navButton("Histórico","history")}{navButton("Perfil","profile")}</View>
  </SafeAreaView>;
}

const s=StyleSheet.create({
 safe:{flex:1,backgroundColor:C.bg},auth:{flexGrow:1,justifyContent:"center",padding:24},content:{padding:20,paddingBottom:30},
 topbar:{paddingHorizontal:20,paddingVertical:12,flexDirection:"row",justifyContent:"space-between",alignItems:"center",borderBottomWidth:1,borderColor:C.line},
 brand:{fontSize:13,fontWeight:"900",letterSpacing:2,color:C.white},avatar:{width:36,height:36,borderRadius:18,backgroundColor:C.green,color:C.bg,textAlign:"center",textAlignVertical:"center",fontWeight:"900",overflow:"hidden",paddingTop:8},
 logoMark:{fontSize:46,fontWeight:"900",color:C.green,letterSpacing:-3,marginBottom:16},
 h1:{fontSize:29,fontWeight:"900",color:C.white,marginTop:8,marginBottom:6},muted:{fontSize:14,color:C.muted,lineHeight:21},body:{color:C.white,fontSize:15},
 eyebrow:{color:C.green,fontSize:11,fontWeight:"900",letterSpacing:1.6,marginBottom:8},
 hero:{backgroundColor:C.panel2,borderWidth:1,borderColor:C.line,borderRadius:20,padding:20,marginBottom:16},
 heroTitle:{fontSize:23,fontWeight:"900",color:C.white,marginBottom:8},
 statsRow:{flexDirection:"row",gap:12,marginBottom:18},stat:{flex:1,backgroundColor:C.panel,borderWidth:1,borderColor:C.line,borderRadius:16,padding:16},
 statNum:{fontSize:28,fontWeight:"900",color:C.green},statLabel:{fontSize:9,color:C.muted,fontWeight:"800",letterSpacing:1,marginTop:5},
 section:{fontSize:17,fontWeight:"900",color:C.white,marginTop:14,marginBottom:12},
 week:{flexDirection:"row",justifyContent:"space-between",marginBottom:16},day:{width:"13%",backgroundColor:C.panel,borderRadius:12,paddingVertical:10,alignItems:"center",borderWidth:1,borderColor:C.line},
 dayDone:{backgroundColor:C.green,borderColor:C.green},dayName:{fontSize:10,color:C.muted,fontWeight:"800"},dayNum:{fontSize:16,color:C.white,fontWeight:"900",marginVertical:5},dayDot:{color:C.green,fontWeight:"900"},
 card:{backgroundColor:C.panel,borderWidth:1,borderColor:C.line,borderRadius:16,padding:17,marginBottom:13},
 cardTitle:{fontSize:17,fontWeight:"900",color:C.white,marginBottom:6},
 btn:{backgroundColor:C.green,borderRadius:12,paddingVertical:14,paddingHorizontal:16,alignItems:"center",justifyContent:"center",marginTop:12,minHeight:48},
 btnSecondary:{backgroundColor:"transparent",borderWidth:1,borderColor:C.green},
 btnText:{fontSize:12,fontWeight:"900",letterSpacing:1,color:C.bg},
 grid2:{flexDirection:"row",gap:10,flexWrap:"wrap"},label:{fontSize:10,color:C.green,fontWeight:"900",letterSpacing:1.3,marginBottom:7,marginTop:10},
 input:{backgroundColor:C.panel,borderWidth:1,borderColor:C.line,borderRadius:12,padding:14,color:C.white,fontSize:15},
 notice:{fontSize:12,color:C.muted,lineHeight:18,marginTop:14},
 nav:{flexDirection:"row",borderTopWidth:1,borderColor:C.line,backgroundColor:C.panel,paddingVertical:9,paddingHorizontal:4,justifyContent:"space-around"},
 navItem:{paddingVertical:7,paddingHorizontal:5,borderRadius:8},navActive:{backgroundColor:"#26351C"},navText:{fontSize:10,color:C.muted,fontWeight:"800"},
 progressTrack:{height:7,backgroundColor:C.panel2,borderRadius:8,overflow:"hidden",marginBottom:16},progressFill:{height:7,backgroundColor:C.green},
 step:{fontSize:14,color:C.white,lineHeight:22,marginBottom:10},tipTitle:{fontSize:10,color:C.green,fontWeight:"900",letterSpacing:1.2,marginTop:16,marginBottom:5},
 timer:{fontSize:42,color:C.green,fontWeight:"900",textAlign:"center",fontVariant:["tabular-nums"],marginVertical:8},
 link:{fontSize:11,color:C.green,fontWeight:"900",marginTop:12,letterSpacing:.7},
 listRow:{paddingVertical:13,borderBottomWidth:1,borderColor:C.line},
 choice:{padding:13,borderRadius:10,borderWidth:1,borderColor:C.line,marginBottom:8,backgroundColor:C.panel},
 choiceActive:{borderColor:C.green,backgroundColor:"#1A2813"}
});
