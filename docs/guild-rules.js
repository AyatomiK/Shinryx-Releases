'use strict';
// No URLs, page titles, search strings or chat content enter the progression model.
const GuildRules=(()=>{
  const actions={
    read:['globe','Відкрити 3 сторінки','Load 3 pages',3],
    veil:['shield','Переглянути захист Veil','Review Veil protection',1],
    talk:['mic','Поставити запитання Рейні','Ask Reina a question',1],
    look:['flower','Змінити тему','Change the theme',1],
    save:['bookmark','Додати закладку','Add a bookmark',1],
    play:['game','Увімкнути ігровий режим','Enter game mode',1],
    space:['switch','Змінити простір','Switch workspaces',1],
    cinema:['play','Увімкнути режим кіно на сайті','Enter theater mode on a site',1],
    studio:['hub','Відкрити Eclipse Studio','Open Eclipse Studio',1],
    pin:['tiles','Створити ярлик','Create a shortcut',1]
  };
  const schedule=[
    ['veil','talk','read'], ['space','look','save'], ['studio','play','read'],
    ['talk','space','cinema'], ['veil','look','read'], ['studio','talk','save'],
    ['space','play','read'], ['veil','cinema','look'], ['studio','space','read'],
    ['talk','play','save'], ['veil','studio','cinema'], ['look','talk','read']
  ];
  // id, action counter, target, one-time XP, insignia, name in both languages
  const medals=[
    ['oath','days',1,15,'moon','Перша клятва','First oath'],
    ['echo','talk',1,15,'mic','Голос з пітьми','Voice in the dark'],
    ['ward','veil',1,15,'shield','Під крилом','Under the wing'],
    ['ink','save',1,15,'bookmark','Чорнильна печать','Ink seal'],
    ['mirror','look',1,15,'flower','Нове обличчя','New guise'],
    ['gate','pin',1,20,'tiles','Власний портал','Personal portal'],
    ['flame','play',1,20,'game','Бойова готовність','Battle ready'],
    ['theater','cinema',1,20,'play','Темна зала','Midnight theater'],
    ['roads','space',5,25,'switch','Між світами','Between worlds'],
    ['pilgrim','read',25,30,'globe','Нічна подорож','Night journey'],
    ['archive','save',10,40,'book','Забутий архів','Forgotten archive'],
    ['dusk','perfect',1,25,'star','Від заходу до світанку','Dusk to dawn'],
    ['vigil','streak',3,45,'flame','Три ночі варти','Three nights on watch'],
    ['wanderer','read',100,60,'feather','За обрієм','Beyond the horizon'],
    ['seven','streak',7,75,'crown','Сім місяців','Seven moons'],
    ['eclipse','quests',30,100,'hub','Повне затемнення','Total eclipse']
  ];
  // Titles are cosmetic. Numeric requirements refer to levels, strings to medals.
  const titles=[
    ['moon',1,'Мандрівник','Wayfarer'],['mic','echo','Друг Рейни','Reina’s confidant'],
    ['flower','mirror','Тінь троянди','Rose shadow'],['game','flame','Ікло ночі','Night fang'],
    ['feather',2,'Ворон сутінків','Dusk raven'],['star','dusk','Ловець зірок','Star catcher'],
    ['book','archive','Хранитель знань','Lore keeper'],['shield','vigil','Вартовий безодні','Abyss warden'],
    ['flame',5,'Лицар попелу','Ash knight'],['crown','seven','Володар ночі','Sovereign of night'],
    ['hub','eclipse','Вісник затемнення','Herald of the eclipse'],['crown',10,'Монарх тіней','Shadow monarch']
  ];
  function day(now=new Date()){
    return Math.floor(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000);
  }
  function rank(xp){
    let level=1,goal=100;
    while(xp>=goal){xp-=goal;goal+=25;level++;}
    return {level,earned:xp,goal};
  }
  function available(p,i){
    const need=titles[i]?.[1];
    return typeof need==='number'?rank(p.xp).level>=need:Object.hasOwn(p.badges,need);
  }
  function fresh(name){
    return {name,xp:0,title:0,badges:{},totals:{days:0,streak:0,quests:0,perfect:0},last:null,progress:{}};
  }
  function tasks(p,date=day()){
    const current=p.last===null?date:Math.max(date,p.last);
    return schedule[current%schedule.length].map((id,i)=>{
      const goal=actions[id][3],done=p.last===current?p.progress[id]||0:0;
      return {id,done,goal,xp:20+i*10};
    });
  }
  function record(p,action,date=day()){
    const before=p.xp,start=rank(before).level,unlocked=[];
    if(action!=='enter'&&!Object.hasOwn(actions,action))throw Error('unknown event');
    if(p.last!==null&&date<p.last)return {xp:0,unlocked,changed:false};
    const newDay=p.last!==date,totals=p.totals;
    if(newDay){
      totals.streak=p.last!==null&&p.last+1===date?totals.streak+1:1;
      totals.days++;p.progress={};p.last=date;
    }
    if(action!=='enter'){
      totals[action]=(totals[action]||0)+1;
      const q=tasks(p,date).find(row=>row.id===action);
      if(q&&q.done<q.goal){
        p.progress[action]=q.done+1;
        if(p.progress[action]===q.goal){
          p.xp+=q.xp;totals.quests++;
          if(tasks(p,date).every(row=>row.done===row.goal)){
            p.xp+=35;totals.perfect++;
          }
        }
      }
    }
    for(const [id,key,target,xp] of medals){
      if(!Object.hasOwn(p.badges,id)&&totals[key]>=target){
        p.badges[id]=date;p.xp+=xp;unlocked.push(id);
      }
    }
    return {xp:p.xp-before,unlocked,levelUp:rank(p.xp).level>start,changed:newDay||action!=='enter'};
  }
  return {day,actions,medals,titles,rank,fresh,tasks,record,available};
})();
if(typeof module!=='undefined')module.exports=GuildRules;
