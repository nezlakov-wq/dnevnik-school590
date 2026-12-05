import { useState } from 'react'
import { AuthGate } from './components/AuthGate'
import { supabase } from './lib/supabase'
import { LayoutDashboard, BookOpen, CalendarDays, ClipboardList, Users, Settings, Search, Bell, ChevronDown, ChevronLeft, ChevronRight, TrendingUp, Clock3, GraduationCap, Menu, X, Sun, Moon, CheckCircle2 } from 'lucide-react'

type Section = 'Обзор' | 'Оценки' | 'Расписание' | 'Домашние задания' | 'Мой класс'
const nav: {label: Section; icon: typeof LayoutDashboard}[] = [
  {label:'Обзор',icon:LayoutDashboard},{label:'Оценки',icon:BookOpen},{label:'Расписание',icon:CalendarDays},{label:'Домашние задания',icon:ClipboardList},{label:'Мой класс',icon:Users}
]
const marks = [{subject:'Математика',teacher:'Ирина Сергеевна',mark:'5',date:'Сегодня',tone:'green'},{subject:'Русский язык',teacher:'Ольга Викторовна',mark:'4',date:'Сегодня',tone:'blue'},{subject:'История',teacher:'Андрей Петрович',mark:'5',date:'Вчера',tone:'green'},{subject:'Физика',teacher:'Елена Дмитриевна',mark:'4',date:'Вчера',tone:'blue'}]
const tasks = [{subject:'Алгебра',title:'§ 12, номера 145–148',when:'Завтра',tag:'Важно'},{subject:'Литература',title:'Прочитать рассказ «После бала»',when:'Пятница',tag:'Чтение'},{subject:'Английский язык',title:'Workbook, page 36',when:'Понедельник',tag:'Практика'}]
const week = [{day:'ПН',date:'7',active:false},{day:'ВТ',date:'8',active:false},{day:'СР',date:'9',active:true},{day:'ЧТ',date:'10',active:false},{day:'ПТ',date:'11',active:false}]
function DashboardApp(){
 const [section,setSection]=useState<Section>('Обзор'); const [mobile,setMobile]=useState(false); const [dark,setDark]=useState(false)
 const title=section==='Обзор'?'Добро пожаловать!':section
 return <div className={dark?'app dark':'app'}>
  <aside className={mobile?'sidebar open':'sidebar'}>
   <div className="brand"><div className="brand-mark"><GraduationCap size={22}/></div><div><b>Dnevnik</b><span>School590</span></div><button className="mobile-close" onClick={()=>setMobile(false)}><X/></button></div>
   <div className="school-label">ШКОЛЬНЫЙ ПОРТАЛ</div>
   <nav>{nav.map(item=><button key={item.label} className={section===item.label?'nav-item active':'nav-item'} onClick={()=>{setSection(item.label);setMobile(false)}}><item.icon size={19}/><span>{item.label}</span>{item.label==='Домашние задания'&&<i>3</i>}</button>)}</nav>
   <div className="sidebar-bottom"><div className="help-card"><div className="help-icon">✦</div><b>Всё под контролем</b><p>Учёба, оценки и задания — в одном месте.</p></div><button className="nav-item"><Settings size={19}/><span>Настройки</span></button><div className="profile"><div className="avatar">АК</div><div className="profile-text"><b>Алексей К.</b><span>Ученик · 8 «Б» класс</span></div><ChevronDown size={16}/></div></div>
  </aside>
  {mobile&&<div className="scrim" onClick={()=>setMobile(false)}/>}
  <main className="main">
   <header className="topbar"><button className="menu-btn" onClick={()=>setMobile(true)}><Menu/></button><div className="crumb">Школьный портал <span>/</span> <b>{section}</b></div><div className="top-actions"><button className="icon-btn" onClick={()=>setDark(!dark)} aria-label="Переключить тему">{dark?<Sun size={19}/>:<Moon size={19}/>}</button><button className="icon-btn notification"><Bell size={19}/><i/></button><button className="icon-btn" title="Выйти" onClick={()=>supabase?.auth.signOut()}><X size={19}/></button><div className="top-avatar">АК</div></div></header>
   <div className="content"><div className="demo-banner">Демонстрационный макет: оценки, расписание и задания ниже пока примерные. Реальные школьные данные появятся после заполнения базы администратором.</div>
    <div className="welcome-row"><div><div className="eyebrow">СРЕДА, 9 ДЕКАБРЯ</div><h1>{title}</h1><p className="subtitle">{section==='Обзор'?'Хороший день, чтобы узнать что нового в школе.':'Вся необходимая информация о твоей учёбе.'}</p></div><div className="term-pill"><span className="term-dot"/> 2 четверть <ChevronDown size={15}/></div></div>
    {section==='Обзор'?<>
     <section className="stats-grid"><div className="stat-card"><div className="stat-top"><span>Средний балл</span><span className="stat-icon purple"><TrendingUp size={18}/></span></div><div className="stat-value">4,6 <small>/ 5</small></div><div className="stat-foot positive">↗ +0,2 <span>за эту четверть</span></div></div><div className="stat-card"><div className="stat-top"><span>Оценок получено</span><span className="stat-icon blue"><BookOpen size={18}/></span></div><div className="stat-value">28</div><div className="stat-foot">За текущую четверть</div></div><div className="stat-card"><div className="stat-top"><span>Домашние задания</span><span className="stat-icon orange"><ClipboardList size={18}/></span></div><div className="stat-value">3 <small>активных</small></div><div className="stat-foot warning">Не забудь выполнить</div></div><div className="stat-card"><div className="stat-top"><span>Посещаемость</span><span className="stat-icon green"><CheckCircle2 size={18}/></span></div><div className="stat-value">96<small>%</small></div><div className="stat-foot positive">Отличный результат!</div></div></section>
     <div className="dashboard-grid"><section className="panel grades-panel"><div className="panel-heading"><div><h2>Последние оценки</h2><p>Твои недавние результаты</p></div><button className="text-link" onClick={()=>setSection('Оценки')}>Все оценки <ChevronRight size={16}/></button></div><div className="grade-list">{marks.map((m,i)=><div className="grade-row" key={m.subject}><div className={'subject-icon s'+i}>{['М','Р','И','Ф'][i]}</div><div className="grade-info"><b>{m.subject}</b><span>{m.teacher}</span></div><div className={'grade-mark '+m.tone}>{m.mark}</div><span className="grade-date">{m.date}</span></div>)}</div></section>
      <section className="panel schedule-panel"><div className="panel-heading"><div><h2>Расписание</h2><p>Твоя учебная неделя</p></div><button className="icon-btn small"><ChevronLeft size={17}/></button><button className="icon-btn small"><ChevronRight size={17}/></button></div><div className="week-strip">{week.map(d=><div className={d.active?'week-day selected':'week-day'} key={d.day}><span>{d.day}</span><b>{d.date}</b></div>)}</div><div className="lesson-list"><div className="lesson"><time>08:30</time><div><b>Алгебра</b><span>Кабинет 204 · И. С. Петрова</span></div><em>1</em></div><div className="lesson"><time>09:25</time><div><b>Русский язык</b><span>Кабинет 112 · О. В. Смирнова</span></div><em>2</em></div><div className="lesson"><time>10:30</time><div><b>Физика</b><span>Кабинет 306 · Е. Д. Иванова</span></div><em>3</em></div></div></section>
     </div>
     <section className="panel tasks-panel"><div className="panel-heading"><div><h2>Домашние задания</h2><p>Не забудь выполнить вовремя</p></div><button className="text-link" onClick={()=>setSection('Домашние задания')}>Все задания <ChevronRight size={16}/></button></div><div className="task-grid">{tasks.map(t=><div className="task-card" key={t.subject}><div className="task-card-top"><span>{t.subject}</span><span className="task-tag">{t.tag}</span></div><b>{t.title}</b><div className="task-due"><Clock3 size={14}/> Сдать: {t.when}</div></div>)}</div></section>
    </>:<section className="panel placeholder"><div className="placeholder-icon"><BookOpen size={25}/></div><h2>{section}</h2><p>Раздел подготовлен. Подключим реальные данные школы и личные кабинеты после настройки базы данных.</p><button className="primary-btn" onClick={()=>setSection('Обзор')}>Вернуться к обзору</button></section>}
    <footer>© 2026 Dnevnik School590 <span>Электронный школьный дневник</span></footer>
   </div>
  </main>
 </div>
}
function App(){
 return <AuthGate><DashboardApp /></AuthGate>
}

export default App
