const menu = document.querySelector('#menu')
const header = document.querySelector('.topbar')
const compact = matchMedia('(max-width: 50.6rem)')
function setMenu(open) {
  menu.setAttribute('aria-expanded',String(open))
  menu.setAttribute('aria-label',open ? 'Close navigation' : 'Open navigation')
}
menu.hidden = false
const navItems = [...header.querySelectorAll('nav a')]
menu.addEventListener('click',event=>{
  const open=menu.getAttribute('aria-expanded')==='false'
  setMenu(open)
  if (open && event.detail===0) navItems[0].focus({preventScroll:true})
})
header.addEventListener('keydown',event=>{
  const i=navItems.indexOf(event.target)
  if(i<0 || menu.getAttribute('aria-expanded')!=='true') return
  if (['ArrowDown','ArrowUp','Home','End'].includes(event.key)) {
    event.preventDefault()
    const next = event.key==='Home' ? 0 : event.key==='End' ? navItems.length-1 :
      (i + (event.key==='ArrowDown'?1:-1) + navItems.length) % navItems.length
    navItems[next].focus()
  }
})
document.addEventListener('keydown',event=>{
  if(event.key==='Escape' && menu.getAttribute('aria-expanded')==='true') {
    setMenu(false)
    menu.focus()
  }
})
for (const type of ['focusin','click']) {
  document.addEventListener(type,event=>{
    if(!header.contains(event.target) || (type==='click' && event.target.closest('a'))) setMenu(false)
  })
}
compact.addEventListener('change',event=>{ if(!event.matches) setMenu(false) })
window.addEventListener('pageshow',()=>setMenu(false))

const filters = document.querySelector('.filters')
if (filters) {
  const options = Array.from(filters.querySelectorAll('button'))
  const projects = Array.from(document.querySelectorAll('.project'))
  function select(category) {
    const active = options.some(button=>button.dataset.filter===category) ? category : 'all'
    options.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.filter===active)))
    let count = 0
    for (const project of projects) {
      project.hidden = active!=='all' && project.dataset.sector!==active
      if (!project.hidden) count++
    }
    document.querySelector('.gallery .cards').classList.toggle('single',count===1)
    document.querySelector('#count').textContent = count===1 ? '1 case study' : count+' case studies'
  }
  const restore = ()=> select(new URL(location.href).searchParams.get('sector'))
  filters.hidden = false
  restore()
  filters.addEventListener('click',event=>{
    const button = event.target.closest('button')
    if (!button || button.getAttribute('aria-pressed')==='true') return
    const category = button.dataset.filter
    const url = new URL(location.href)
    if (category==='all') url.searchParams.delete('sector')
    else url.searchParams.set('sector',category)
    history.pushState(null,'',url)
    select(category)
  })
  window.addEventListener('popstate', restore)
  window.addEventListener('pageshow', restore)
}

for (const copy of document.querySelectorAll('[data-copy]')) {
  const source = document.getElementById(copy.dataset.copy)
  const result = document.getElementById('copy-notice')
  copy.hidden=false
  copy.addEventListener('click', async ()=>{
    const text = source.value || source.textContent
    const blueprint = source.tagName==='TEXTAREA'
    try {
      await navigator.clipboard.writeText(text.trim())
      if (blueprint) source.hidden=true
      result.textContent=blueprint ? 'Workflow copied. Paste it into your planning document.' : 'Email address copied.'
    } catch {
      if (blueprint) {
        source.hidden=false
        source.focus()
        source.select()
      } else {
        const range=document.createRange()
        range.selectNodeContents(source)
        const selection=window.getSelection()
        selection.removeAllRanges()
        selection.addRange(range)
      }
      result.textContent = 'Use Copy from your device menu, or press Ctrl+C or ⌘C to copy the selected text.'
    }
  })
}
const printButton = document.querySelector('[data-print]')
if (printButton) {
  printButton.hidden=false
  printButton.addEventListener('click',()=>window.print())
}


const clocks = document.querySelector('.clocks')
if(clocks && typeof Intl!=='undefined') {
  const displays=Array.from(clocks.querySelectorAll('time')).map(time=>({
    time, formatter:new Intl.DateTimeFormat('en-US',{timeZone:time.dataset.zone,hour:'2-digit',minute:'2-digit',hourCycle:'h23',weekday:'short'})
  }))
  function tick(){
    const now=new Date()
    for(const {time,formatter} of displays) {
      const parts=Object.fromEntries(formatter.formatToParts(now).map(({type,value})=>[type,value]))
      const hour=Number(parts.hour), minute=Number(parts.minute)
      time.dateTime=now.toISOString()
      time.textContent=parts.weekday+' · '+ (hour%12 || 12)+':'+parts.minute+(hour<12?' am':' pm')
      const city=time.closest('.city')
      city.querySelector('.hour').setAttribute('transform','rotate('+(hour*30+minute*.5)+' 22 22)')
      city.querySelector('.minute').setAttribute('transform','rotate('+minute*6+' 22 22)')
    }
    clocks.hidden=false
    setTimeout(tick,60010-now.getSeconds()*1000-now.getMilliseconds())
  }
  tick()
}

